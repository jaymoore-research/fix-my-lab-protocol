/**
 * LLM abstraction – Anthropic only.
 * Reads API key from ANTHROPIC_API_KEY env var.
 */
import Anthropic from "@anthropic-ai/sdk";

/* ── Helpers ───────────────────────────────────────────────────── */

/** Strip optional code fences and parse JSON from an LLM response. */
export function parseJsonResponse(raw: string): unknown {
  let text = raw.trim();
  if (text.startsWith("```")) {
    text = text.replace(/^```(?:json)?\s*\n?/, "").replace(/\n?```\s*$/, "");
  }
  return JSON.parse(text);
}

/* ── Types ─────────────────────────────────────────────────────── */

export interface TokenUsage {
  input_tokens: number;
  output_tokens: number;
}

type TextPart = { type: "text"; text: string };
type ImagePart = { type: "image"; mediaType: string; base64Data: string };
export type ContentPart = TextPart | ImagePart;
export type MessageContent = string | ContentPart[];

export interface LLMMessage {
  role: "user" | "assistant";
  content: MessageContent;
}

interface ChatOptions {
  model: string;
  system?: string;
  messages: LLMMessage[];
  maxTokens: number;
}

export interface ChatResult {
  text: string;
  usage: TokenUsage;
}

export interface ChatStream {
  onText(callback: (chunk: string) => void): void;
  done(): Promise<TokenUsage>;
}

/* ── Lazy client ──────────────────────────────────────────────── */

let _anthropic: Anthropic | null = null;

function getAnthropicClient(): Anthropic {
  if (!_anthropic) {
    const key = process.env.ANTHROPIC_API_KEY;
    if (!key) throw new Error("ANTHROPIC_API_KEY is not configured");
    _anthropic = new Anthropic({ apiKey: key });
  }
  return _anthropic;
}

/** Check the required API key is present before starting work. */
export function requireApiKey(_model: string): string | null {
  if (!process.env.ANTHROPIC_API_KEY) return "ANTHROPIC_API_KEY is not configured";
  return null;
}

/* ── Content conversion ────────────────────────────────────────── */

function toAnthropicContent(
  content: MessageContent,
): string | Anthropic.MessageCreateParams["messages"][0]["content"] {
  if (typeof content === "string") return content;
  return content.map((part): Anthropic.ContentBlockParam => {
    if (part.type === "text") return { type: "text", text: part.text };
    return {
      type: "image",
      source: {
        type: "base64",
        media_type: part.mediaType as "image/jpeg" | "image/png" | "image/webp" | "image/gif",
        data: part.base64Data,
      },
    };
  });
}

/* ── Non-streaming completion ──────────────────────────────────── */

export async function chatComplete(opts: ChatOptions): Promise<ChatResult> {
  const client = getAnthropicClient();
  const resp = await client.messages.create({
    model: opts.model,
    max_tokens: opts.maxTokens,
    ...(opts.system ? { system: opts.system } : {}),
    messages: opts.messages.map((m) => ({
      role: m.role,
      content: toAnthropicContent(m.content),
    })),
  });
  const text = resp.content[0].type === "text" ? resp.content[0].text : "";
  return { text, usage: { input_tokens: resp.usage.input_tokens, output_tokens: resp.usage.output_tokens } };
}

/* ── Streaming completion ──────────────────────────────────────── */

export function chatStream(opts: ChatOptions): ChatStream {
  const client = getAnthropicClient();
  const stream = client.messages.stream({
    model: opts.model,
    max_tokens: opts.maxTokens,
    ...(opts.system ? { system: opts.system } : {}),
    messages: opts.messages.map((m) => ({
      role: m.role,
      content: toAnthropicContent(m.content),
    })),
  });
  return {
    onText(cb) { stream.on("text", cb); },
    async done() {
      const msg = await stream.finalMessage();
      return { input_tokens: msg.usage.input_tokens, output_tokens: msg.usage.output_tokens };
    },
  };
}
