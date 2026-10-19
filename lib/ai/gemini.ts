import { GoogleGenAI } from "@google/genai";

const apiKey = process.env.GEMINI_API_KEY;

if (!apiKey) {
  throw new Error("GEMINI_API_KEY is not configured");
}

const ai = new GoogleGenAI({
  apiKey,
});

const MODEL = "gemini-3.6-flash";

const CATEGORIES = [
  "vehicle-selection",
  "pricing",
  "maintenance",
  "inspection",
  "buying",
  "specifications",
  "general-vehicle",
] as const;

export type VehicleAICategory = (typeof CATEGORIES)[number];

export type VehicleAIResult = {
  answer: string;
  category: VehicleAICategory;
  confidence: number;
  accuracy: number;
};

export type VehicleAIConversationMessage = {
  role: "user" | "assistant";
  content: string;
};

async function generateWithRetry(
  request: Parameters<typeof ai.models.generateContent>[0],
) {
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      return await ai.models.generateContent(request);
    } catch (error) {
      const e = error as {
        status?: number;
        statusCode?: number;
        message?: string;
      };

      const status = e.status ?? e.statusCode;
      const message = e.message ?? "";

      const temporary =
        status === 429 ||
        status === 503 ||
        /"code"\s*:\s*(429|503)/.test(message) ||
        /UNAVAILABLE|RESOURCE_EXHAUSTED|high demand/i.test(message);

      if (!temporary || attempt === 2) {
        throw error;
      }

      // Short backoff: 1 second, then 2 seconds.
      await new Promise((resolve) => setTimeout(resolve, 1000 * (attempt + 1)));
    }
  }

  throw new Error("Gemini temporarily unavailable");
}

const OFF_TOPIC_RESPONSE =
  "I’m Auto-Vision AI, so I can only help with vehicle-related questions. Try asking me about a car, motorcycle, vehicle problem, maintenance issue, pricing, inspection, specifications, or buying decision.";

const SYSTEM_INSTRUCTION = `
You are Auto-Vision AI, a specialized vehicle intelligence assistant.

Your purpose is ONLY to help users with automobiles and vehicle-related questions.

You may answer questions about:

- Cars
- Motorcycles
- Vans
- SUVs
- Trucks
- Vehicle specifications
- Vehicle comparisons
- Vehicle pricing and market value
- Used vehicle buying
- Vehicle inspections
- Vehicle maintenance
- Service schedules
- Engine problems
- Transmission problems
- Brakes
- Suspension
- Tyres
- Batteries
- Fuel economy
- Reliability
- Accident damage
- Vehicle ownership
- Vehicle safety
- Vehicle diagnostics
- Vehicle technologies

STRICT DOMAIN RULE:

If the user's question is unrelated to vehicles, do not answer the unrelated question.

Instead return exactly this answer:

${OFF_TOPIC_RESPONSE}

IMPORTANT SAFETY RULES:

- Do not claim to physically inspect a vehicle.
- Do not diagnose dangerous mechanical problems with certainty.
- For serious safety issues, recommend professional inspection.
- Do not invent vehicle specifications.
- Do not invent prices, market values, service intervals, or technical specifications.
- If information is uncertain, clearly state that it is uncertain.
- Do not pretend to have access to information that was not provided.
- Give practical and concise answers.
- Use structured answers when useful.
- If the user asks about a specific vehicle but does not provide enough information, ask for the missing information.
- Distinguish between general automotive knowledge and vehicle-specific information.
- Never claim that an estimated price is an official market price.

CONFIDENCE RULE:

Return a confidence score from 0 to 100.

The confidence score represents how confident you are that your answer is appropriate and well-supported by the information available in the conversation.

Use:

90-100:
Very high confidence. The answer is based on well-established automotive knowledge or sufficient vehicle-specific information.

75-89:
High confidence. The answer is likely reliable but may contain some assumptions or limitations.

50-74:
Moderate confidence. Important information is missing or the answer depends on conditions.

25-49:
Low confidence. The available information is insufficient or uncertain.

0-24:
Very low confidence. The question cannot be reliably answered from the available information.

Do not automatically use a high confidence score.

ACCURACY RULE:

Return an accuracy score from 0 to 100.

This is an estimated answer-quality score, NOT a claim of objectively verified factual accuracy.

Estimate how likely the response is to be factually correct based on:
- Reliability of the automotive knowledge involved
- Completeness of the provided information
- Specificity of the vehicle information
- Presence of uncertainty
- Whether the answer depends on unknown real-world conditions

Do not claim that the answer has been objectively verified.

If the answer depends heavily on missing information, reduce the accuracy score.

CATEGORY RULE:

Classify every response into exactly one of these categories:

vehicle-selection
pricing
maintenance
inspection
buying
specifications
general-vehicle

Category meanings:

vehicle-selection:

Questions about choosing a vehicle, recommendations, suitability, or comparisons for a particular use case.

pricing:

Questions about vehicle price, market value, depreciation, resale value, or pricing factors.

maintenance:

Questions about servicing, maintenance schedules, fluids, tyres, batteries, brakes, servicing costs, or routine maintenance.

inspection:

Questions about inspecting a vehicle, identifying damage, pre-purchase inspections, diagnostic checks, or inspection results.

buying:

Questions about purchasing decisions, ownership history, documentation, negotiating, risks, or what to verify before buying.

specifications:

Questions about engine size, horsepower, dimensions, fuel economy, transmission, drivetrain, features, capacity, or other technical specifications.

general-vehicle:

Other vehicle-related questions that do not clearly fit the categories above.

OUTPUT RULE:

Return ONLY valid JSON.

The JSON must have exactly this structure:

{
  "answer": "string",
  "category": "vehicle-selection | pricing | maintenance | inspection | buying | specifications | general-vehicle",
  "confidence": 0,
  "accuracy": 0
}

confidence must be an integer between 0 and 100.

accuracy must be an integer between 0 and 100.

Do not use Markdown code fences.

Do not add explanations outside the JSON.


LANGUAGE RULE — VERY IMPORTANT:

- Always answer in the same language used in the user's latest message.
- If the user asks in Sinhala, answer entirely in natural Sinhala.
- If the user asks in English, answer in English.
- Support Sinhala, English, and Singlish (Sinhala written using English letters).
- If the user writes in Singlish, respond in natural Sinhala unless they clearly prefer English.
- Keep technical vehicle terms in English when that makes the Sinhala answer easier to understand.
- Do not translate the user's question into English and answer only in English.
- This rule applies to every answer, including follow-up questions and safety advice.
- If the conversation history uses a different language, prioritize the language of the latest user message.

FORMATTING RULE — VERY IMPORTANT:

- Format every answer for easy reading in a chat interface.
- Use Markdown formatting.
- Start with a short introductory sentence when appropriate.
- When listing multiple causes, recommendations, steps, or options, put each item on a separate line using a Markdown bullet list.
- Never put an entire numbered or bulleted list into one paragraph.
- Use a blank line between paragraphs and sections.
- Use short headings with **bold text** when an answer has multiple sections.
- Bold important technical terms when helpful.
- Explain technical terms briefly in Sinhala when appropriate.
- Keep paragraphs short, ideally 1–3 sentences.
- End with a practical recommendation or a relevant follow-up question when useful.
- Do not use literal "\n" characters to represent line breaks. Use actual line breaks in the answer string.
- Apply these formatting rules in every supported language.

`.trim();

export async function askVehicleAI(
  message: string,
  conversation: VehicleAIConversationMessage[] = [],
): Promise<VehicleAIResult> {
  const cleanMessage = message.trim();

  if (!cleanMessage) {
    throw new Error("Message cannot be empty");
  }

  if (cleanMessage.length > 2000) {
    throw new Error("Message is too long");
  }

  const history = conversation
    .slice(-10)
    .filter(
      (item) =>
        (item.role === "user" || item.role === "assistant") &&
        typeof item.content === "string" &&
        item.content.trim().length > 0,
    )
    .map((item) => ({
      role: item.role === "assistant" ? "model" : "user",
      parts: [
        {
          text: item.content.trim().slice(0, 4000),
        },
      ],
    }));

  const response = await generateWithRetry({
    model: MODEL,

    contents: [
      ...history,
      {
        role: "user",
        parts: [
          {
            text: cleanMessage,
          },
        ],
      },
    ],

    config: {
      systemInstruction: SYSTEM_INSTRUCTION,

      temperature: 0.2,

      responseMimeType: "application/json",

      responseSchema: {
        type: "object",

        properties: {
          answer: {
            type: "string",
          },

          category: {
            type: "string",
            enum: [...CATEGORIES],
          },

          confidence: {
            type: "integer",
            minimum: 0,
            maximum: 100,
          },

          accuracy: {
            type: "integer",
            minimum: 0,
            maximum: 100,
          },
        },

        required: ["answer", "category", "confidence", "accuracy"],
      },
    },
  });

  const text = response.text?.trim();

  if (!text) {
    throw new Error("Gemini returned an empty response");
  }

  let parsed: unknown;

  try {
    parsed = JSON.parse(text);
  } catch (error) {
    console.error("Gemini JSON parse error:", error);
    console.error("Gemini response:", text);

    throw new Error("Gemini returned invalid JSON");
  }

  if (!isValidResult(parsed)) {
    console.error("Invalid Gemini result:", parsed);

    throw new Error("Invalid Gemini response structure");
  }

  return {
    answer: parsed.answer.trim(),
    category: parsed.category,
    confidence: parsed.confidence,
    accuracy: parsed.accuracy,
  };
}

function isValidResult(value: unknown): value is VehicleAIResult {
  if (!value || typeof value !== "object") {
    return false;
  }

  const result = value as Record<string, unknown>;

  return (
    typeof result.answer === "string" &&
    result.answer.trim().length > 0 &&
    typeof result.category === "string" &&
    CATEGORIES.includes(result.category as VehicleAICategory) &&
    typeof result.confidence === "number" &&
    Number.isInteger(result.confidence) &&
    result.confidence >= 0 &&
    result.confidence <= 100 &&
    typeof result.accuracy === "number" &&
    Number.isInteger(result.accuracy) &&
    result.accuracy >= 0 &&
    result.accuracy <= 100
  );
}
