import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { UserRole, UserStatus } from "@/generated/prisma/client";

async function requireAdmin() {
  const session = await auth();

  if (!session?.user?.id) {
    return {
      error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }),
    };
  }

  if (session.user.role !== "ADMIN") {
    return {
      error: NextResponse.json({ error: "Forbidden" }, { status: 403 }),
    };
  }

  return {
    userId: session.user.id,
  };
}

function serializeUser(user: {
  id: string;
  name: string | null;
  email: string;
  role: UserRole;
  status: UserStatus;
  lastActiveAt: Date | null;
  createdAt: Date;
}) {
  const name = user.name?.trim() || "Unnamed User";

  const avatar =
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join("") || "U";

  return {
    id: user.id,
    name,
    email: user.email,
    role: user.role,
    status: user.status,
    lastActiveAt: user.lastActiveAt,
    createdAt: user.createdAt,
    avatar,
  };
}

/**
 * GET /api/admin/users
 *
 * Returns all users.
 */
export async function GET() {
  const authResult = await requireAdmin();

  if ("error" in authResult) {
    return authResult.error;
  }

  try {
    const users = await prisma.user.findMany({
      orderBy: {
        createdAt: "desc",
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        status: true,
        lastActiveAt: true,
        createdAt: true,
      },
    });

    return NextResponse.json({
      users: users.map(serializeUser),
    });
  } catch (error) {
    console.error("GET /api/admin/users:", error);

    return NextResponse.json(
      {
        error: "Failed to load users",
      },
      {
        status: 500,
      },
    );
  }
}

/**
 * POST /api/admin/users
 *
 * Creates a new user.
 */
export async function POST(request: NextRequest) {
  const authResult = await requireAdmin();

  if ("error" in authResult) {
    return authResult.error;
  }

  try {
    const body = await request.json();

    const name = typeof body.name === "string" ? body.name.trim() : "";

    const email =
      typeof body.email === "string" ? body.email.trim().toLowerCase() : "";

    const password = typeof body.password === "string" ? body.password : "";

    if (!name) {
      return NextResponse.json({ error: "Name is required" }, { status: 400 });
    }

    if (!email || !email.includes("@")) {
      return NextResponse.json(
        { error: "Valid email is required" },
        { status: 400 },
      );
    }

    if (password.length < 8) {
      return NextResponse.json(
        {
          error: "Password must contain at least 8 characters",
        },
        { status: 400 },
      );
    }

    const role: UserRole =
      body.role === "ADMIN" ? UserRole.ADMIN : UserRole.USER;

    const status: UserStatus =
      body.status === "SUSPENDED"
        ? UserStatus.SUSPENDED
        : body.status === "PENDING"
          ? UserStatus.PENDING
          : UserStatus.ACTIVE;

    const existingUser = await prisma.user.findUnique({
      where: {
        email,
      },
      select: {
        id: true,
      },
    });

    if (existingUser) {
      return NextResponse.json(
        {
          error: "A user with this email already exists",
        },
        { status: 409 },
      );
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const user = await prisma.user.create({
      data: {
        name,
        email,
        password: passwordHash,
        role,
        status,
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        status: true,
        lastActiveAt: true,
        createdAt: true,
      },
    });

    return NextResponse.json(
      {
        user: serializeUser(user),
      },
      {
        status: 201,
      },
    );
  } catch (error) {
    console.error("POST /api/admin/users:", error);

    return NextResponse.json(
      {
        error: "Failed to create user",
      },
      {
        status: 500,
      },
    );
  }
}

/**
 * PATCH /api/admin/users
 *
 * Updates an existing user.
 */
export async function PATCH(request: NextRequest) {
  const authResult = await requireAdmin();

  if ("error" in authResult) {
    return authResult.error;
  }

  try {
    const body = await request.json();

    const id = typeof body.id === "string" ? body.id : "";

    if (!id) {
      return NextResponse.json(
        {
          error: "User ID is required",
        },
        {
          status: 400,
        },
      );
    }

    const existingUser = await prisma.user.findUnique({
      where: {
        id,
      },
      select: {
        id: true,
        email: true,
        role: true,
        status: true,
      },
    });

    if (!existingUser) {
      return NextResponse.json(
        {
          error: "User not found",
        },
        {
          status: 404,
        },
      );
    }

    const data: {
      name?: string;
      email?: string;
      role?: UserRole;
      status?: UserStatus;
      password?: string;
    } = {};

    /*
     * Name
     */
    if (typeof body.name === "string") {
      const name = body.name.trim();

      if (!name) {
        return NextResponse.json(
          {
            error: "Name cannot be empty",
          },
          {
            status: 400,
          },
        );
      }

      data.name = name;
    }

    /*
     * Email
     */
    if (typeof body.email === "string") {
      const email = body.email.trim().toLowerCase();

      if (!email || !email.includes("@")) {
        return NextResponse.json(
          {
            error: "Valid email is required",
          },
          {
            status: 400,
          },
        );
      }

      const duplicate = await prisma.user.findFirst({
        where: {
          email,
          NOT: {
            id,
          },
        },
        select: {
          id: true,
        },
      });

      if (duplicate) {
        return NextResponse.json(
          {
            error: "Email is already in use",
          },
          {
            status: 409,
          },
        );
      }

      data.email = email;
    }

    /*
     * Role
     */
    if (body.role === "ADMIN" || body.role === "USER") {
      data.role = body.role as UserRole;
    }

    /*
     * Status
     */
    if (
      body.status === "ACTIVE" ||
      body.status === "SUSPENDED" ||
      body.status === "PENDING"
    ) {
      data.status = body.status as UserStatus;
    }

    /*
     * Password
     */
    if (typeof body.password === "string" && body.password.length > 0) {
      if (body.password.length < 8) {
        return NextResponse.json(
          {
            error: "Password must contain at least 8 characters",
          },
          {
            status: 400,
          },
        );
      }

      data.password = await bcrypt.hash(body.password, 12);
    }

    /*
     * Prevent an admin from removing
     * their own administrator privileges.
     */
    if (id === authResult.userId && data.role === UserRole.USER) {
      return NextResponse.json(
        {
          error: "You cannot remove your own administrator privileges.",
        },
        {
          status: 400,
        },
      );
    }

    /*
     * Prevent an admin from suspending
     * their own account.
     */
    if (id === authResult.userId && data.status === UserStatus.SUSPENDED) {
      return NextResponse.json(
        {
          error: "You cannot suspend your own account.",
        },
        {
          status: 400,
        },
      );
    }

    /*
     * Don't perform an empty update.
     */
    if (Object.keys(data).length === 0) {
      return NextResponse.json(
        {
          error: "No changes were provided",
        },
        {
          status: 400,
        },
      );
    }

    const user = await prisma.user.update({
      where: {
        id,
      },
      data,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        status: true,
        lastActiveAt: true,
        createdAt: true,
      },
    });

    return NextResponse.json({
      user: serializeUser(user),
    });
  } catch (error) {
    console.error("PATCH /api/admin/users:", error);

    return NextResponse.json(
      {
        error: "Failed to update user",
      },
      {
        status: 500,
      },
    );
  }
}

/**
 * DELETE /api/admin/users?id=<userId>
 *
 * Deletes a user.
 */
export async function DELETE(request: NextRequest) {
  const authResult = await requireAdmin();

  if ("error" in authResult) {
    return authResult.error;
  }

  try {
    const { searchParams } = new URL(request.url);

    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        {
          error: "User ID is required",
        },
        {
          status: 400,
        },
      );
    }

    /*
     * Prevent deleting yourself.
     */
    if (id === authResult.userId) {
      return NextResponse.json(
        {
          error: "You cannot delete your own account.",
        },
        {
          status: 400,
        },
      );
    }

    const user = await prisma.user.findUnique({
      where: {
        id,
      },
      select: {
        id: true,
        role: true,
        status: true,
      },
    });

    if (!user) {
      return NextResponse.json(
        {
          error: "User not found",
        },
        {
          status: 404,
        },
      );
    }

    /*
     * Don't allow deleting the last
     * non-suspended administrator.
     */
    if (user.role === UserRole.ADMIN) {
      const adminCount = await prisma.user.count({
        where: {
          role: UserRole.ADMIN,
          status: {
            not: UserStatus.SUSPENDED,
          },
        },
      });

      if (adminCount <= 1) {
        return NextResponse.json(
          {
            error: "Cannot delete the last active administrator.",
          },
          {
            status: 400,
          },
        );
      }
    }

    await prisma.user.delete({
      where: {
        id,
      },
    });

    return NextResponse.json({
      success: true,
    });
  } catch (error) {
    console.error("DELETE /api/admin/users:", error);

    return NextResponse.json(
      {
        error: "Failed to delete user",
      },
      {
        status: 500,
      },
    );
  }
}
