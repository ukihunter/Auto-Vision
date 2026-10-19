import { NextRequest, NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { askVehicleAI } from "@/lib/ai/gemini";
import { AIDecision, AIMessageRole } from "@/generated/prisma/browser";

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

    // ---------------------------------------------------------
    // Ask Gemini — handle temporary failures gracefully
    // ---------------------------------------------------------

    let result;

    try {
      result = await askVehicleAI(message, messages);
    } catch (error: unknown) {
      const apiError = error as {
        status?: number;
        statusCode?: number;
        message?: string;
      };

      const errorMessage = apiError?.message ?? "";

      const isTemporaryError =
        apiError?.status === 503 ||
        apiError?.statusCode === 503 ||
        apiError?.status === 429 ||
        apiError?.statusCode === 429 ||
        /"code"\s*:\s*(503|429)/.test(errorMessage) ||
        /high demand|UNAVAILABLE|RESOURCE_EXHAUSTED/i.test(errorMessage);

      if (!isTemporaryError) {
        throw error;
      }

      console.warn(
        "Gemini temporarily unavailable. Returning a friendly chat message.",
      );

      const friendlyMessage =
        "Sorry, the model is overloaded. Please try again in a few minutes";

      const responseTime = Date.now() - startedAt;

      // Save the friendly response as a normal assistant message.
      const assistantMessage = await prisma.aIMessage.create({
        data: {
          conversationId: conversation.id,
          role: AIMessageRole.assistant,
          content: friendlyMessage,
          responseTime,
        },
      });

      // Update the conversation timestamp and title.
      await prisma.aIConversation.update({
        where: {
          id: conversation.id,
        },
        data: {
          updatedAt: new Date(),
          ...(conversation.title
            ? {}
            : {
                title:
                  message.length > 60 ? `${message.slice(0, 57)}...` : message,
              }),
        },
      });

      // Return HTTP 200 instead of HTTP 500.
      return NextResponse.json({
        conversationId: conversation.id,
        message: friendlyMessage,
        responseTime,
        messageId: assistantMessage.id,
        temporary: true,
      });
    }

    if (
      !result ||
      typeof result.answer !== "string" ||
      result.answer.trim().length === 0
    ) {
      throw new Error("AI returned an invalid response.");
    }

    // ---------------------------------------------------------
    // Validate AI scores
    // ---------------------------------------------------------

    const confidence =
      Number.isInteger(result.confidence) &&
      result.confidence >= 0 &&
      result.confidence <= 100
        ? result.confidence
        : null;

    const accuracy =
      Number.isInteger(result.accuracy) &&
      result.accuracy >= 0 &&
      result.accuracy <= 100
        ? result.accuracy
        : null;

    // ---------------------------------------------------------
    // Determine AI decision
    // ---------------------------------------------------------

    const isOffTopic =
      result.answer.trim() ===
      "I’m Auto-Vision AI, so I can only help with vehicle-related questions. Try asking me about a car, motorcycle, vehicle problem, maintenance issue, pricing, inspection, specifications, or buying decision.";

    const decision = isOffTopic ? AIDecision.REJECTED : AIDecision.ALLOWED;

    // ---------------------------------------------------------
    // Calculate response time
    // ---------------------------------------------------------

    const responseTime = Date.now() - startedAt;

    // ---------------------------------------------------------
    // Save ASSISTANT message
    // ---------------------------------------------------------

    const assistantMessage = await prisma.aIMessage.create({
      data: {
        conversationId: conversation.id,
        role: AIMessageRole.assistant,
        content: result.answer.trim(),
        category: result.category,

        // New AI metrics
        confidence,
        accuracy,

        // Decision
        decision,

        // Performance
        responseTime,
      },
    });

    // ---------------------------------------------------------
    // Update conversation
    // ---------------------------------------------------------

    await prisma.aIConversation.update({
      where: {
        id: conversation.id,
      },
      data: {
        updatedAt: new Date(),

        // Give newly created conversations a useful title.
        ...(conversation.title
          ? {}
          : {
              title:
                message.length > 60 ? `${message.slice(0, 57)}...` : message,
            }),
      },
    });

    // ---------------------------------------------------------
    // Return response
    // ---------------------------------------------------------

    return NextResponse.json({
      conversationId: conversation.id,

      message: result.answer.trim(),

      category: result.category,

      confidence,

      accuracy,

      decision,

      responseTime,

      messageId: assistantMessage.id,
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
