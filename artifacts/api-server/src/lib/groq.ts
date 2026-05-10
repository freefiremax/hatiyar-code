import Groq from "groq-sdk";
import { logger } from "./logger";

let groqClient: Groq | null = null;

function getGroq(): Groq | null {
  if (groqClient) return groqClient;
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    logger.warn("GROQ_API_KEY not set — AI features disabled");
    return null;
  }
  groqClient = new Groq({ apiKey });
  return groqClient;
}

export const MODEL = "llama3-8b-8192";

export async function groqChat(
  messages: Array<{ role: "system" | "user" | "assistant"; content: string }>,
  maxTokens = 512
): Promise<string> {
  const client = getGroq();
  if (!client) return "AI features are not configured yet.";

  try {
    const completion = await client.chat.completions.create({
      model: MODEL,
      messages,
      max_tokens: maxTokens,
    });
    return completion.choices[0]?.message?.content ?? "";
  } catch (err) {
    logger.error({ err }, "Groq API error");
    throw new Error("AI service error");
  }
}
