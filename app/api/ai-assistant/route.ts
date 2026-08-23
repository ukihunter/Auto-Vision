import { NextRequest, NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { askVehicleAI } from "@/lib/ai/gemini";
import { AIMessageRole } from "@/generated/prisma/browser";

type ConversationMessage = {
  role: "user" | "assistant";
  content: string;
};

type RequestBody = {
  message?: unknown;
  messages?: unknown;
  conversationId?: unknown;
};

const MAX_MESSAGE_LENGTH = 2000;
const MAX_HISTORY_MESSAGES = 10;
const MAX_HISTORY_MESSAGE_LENGTH = 4000;

export async function POST(request: NextRequest) {
  const startedAt = Date.now();

  try {
    const body = (await request.json()) as RequestBody;

    // ---------------------------------------------------------
    // Validate current message
    // ---------------------------------------------------------

    if (typeof body.message !== "string" || body.message.trim().length === 0) {
      return NextResponse.json(
        {
          error: "A message is required.",
        },
        {
          status: 400,
        },
      );
    }

    const message = body.message.trim();

    if (message.length > MAX_MESSAGE_LENGTH) {
      return NextResponse.json(
        {
          error: `Message must be ${MAX_MESSAGE_LENGTH} characters or less.`,
        },
        {
          status: 400,
        },
      );
    }

    // ---------------------------------------------------------
    // Validate conversation ID
    // ---------------------------------------------------------

    const conversationId =
      typeof body.conversationId === "string" &&
      body.conversationId.trim().length > 0
        ? body.conversationId.trim()
        : null;

    // ---------------------------------------------------------
    // Validate conversation history
    // ---------------------------------------------------------

    const messages: ConversationMessage[] = Array.isArray(body.messages)
      ? body.messages
          .filter(isConversationMessage)
          .map((item) => ({
            role: item.role,
            content: item.content.trim(),
          }))
          .filter((item) => item.content.length > 0)
          .map((item) => ({
            ...item,
            content: item.content.slice(0, MAX_HISTORY_MESSAGE_LENGTH),
          }))
          .slice(-MAX_HISTORY_MESSAGES)
      : [];

    // ---------------------------------------------------------
    // Find or create conversation
    // ---------------------------------------------------------

    let conversation;

    if (conversationId) {
      conversation = await prisma.aIConversation.findUnique({
        where: {
          id: conversationId,
        },
      });

      if (!conversation) {
        return NextResponse.json(
          {
            error: "Conversation not found.",
          },
          {
            status: 404,
          },
        );
      }
    } else {
      conversation = await prisma.aIConversation.create({
        data: {},
      });
    }

    // ---------------------------------------------------------
    // Save USER message
    // ---------------------------------------------------------

    await prisma.aIMessage.create({
      data: {
        conversationId: conversation.id,
        role: AIMessageRole.user,
        content: message,
      },
    });

    // ---------------------------------------------------------
    // Ask Gemini
    // ---------------------------------------------------------

    const result = await askVehicleAI(message, messages);

    if (
      !result ||
      typeof result.answer !== "string" ||
      result.answer.trim().length === 0
    ) {
      throw new Error("AI returned an invalid response.");
    }

    const responseTime = Date.now() - startedAt;

    // ---------------------------------------------------------
    // Save ASSISTANT message
    // ---------------------------------------------------------

    await prisma.aIMessage.create({
      data: {
        conversationId: conversation.id,
        role: AIMessageRole.assistant,
        content: result.answer.trim(),
        category: result.category,
        responseTime,
      },
    });

    // ---------------------------------------------------------
    // Return response
    // ---------------------------------------------------------

    return NextResponse.json({
      conversationId: conversation.id,
      message: result.answer.trim(),
      category: result.category,
      responseTime,
    });
  } catch (error) {
    console.error("AI assistant error:", error);

    return NextResponse.json(
      {
        error: "Unable to process your vehicle question right now.",
      },
      {
        status: 500,
      },
    );
  }
}

function isConversationMessage(value: unknown): value is ConversationMessage {
  if (!value || typeof value !== "object") {
    return false;
  }

  const message = value as Record<string, unknown>;

  return (
    (message.role === "user" || message.role === "assistant") &&
    typeof message.content === "string"
  );
}
