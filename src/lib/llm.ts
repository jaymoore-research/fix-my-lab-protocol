/**
 * Thin multi-provider LLM abstraction.
 * Auto-routes to Anthropic or OpenAI based on model name.
 * Reads API keys from ANTHROPIC_API_KEY / OPENAI_API_KEY env vars.
 */
import Anthropic from "@anthropic-ai/sdk";
import OpenAI from "openai";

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

/* ── Provider detection ────────────────────────────────────────── */

function getProvider(model: string): "openai" | "anthropic" {
  if (
    model.startsWith("gpt-") ||
    model.startsWith("o1") ||
    model.startsWith("o3") ||
    model.startsWith("o4") ||
    model.startsWith("chatgpt-")
  ) {
    return "openai";
  }
  return "anthropic";
}

/* ── Lazy clients ──────────────────────────────────────────────── */

let _anthropic: Anthropic | null = null;
let _openai: OpenAI | null = null;

function getAnthropicClient(): Anthropic {
  if (!_anthropic) {
    const key = process.env.ANTHROPIC_API_KEY;
    if (!key) throw new Error("ANTHROPIC_API_KEY is not configured");
    _anthropic = new Anthropic({ apiKey: key });
  }
  return _anthropic;
}

function getOpenAIClient(): OpenAI {
  if (!_openai) {
    const key = process.env.OPENAI_API_KEY;
    if (!key) throw new Error("OPENAI_API_KEY is not configured");
    _openai = new OpenAI({ apiKey: key });
  }
  return _openai;
}

/** Check the required API key is present before starting work. */
export function requireApiKey(model: string): string | null {
  const provider = getProvider(model);
  if (provider === "openai" && !process.env.OPENAI_API_KEY) return "OPENAI_API_KEY is not configured";
  if (provider === "anthropic" && !process.env.ANTHROPIC_API_KEY) return "ANTHROPIC_API_KEY is not configured";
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

function toOpenAIContent(
  content: MessageContent,
): string | OpenAI.ChatCompletionContentPart[] {
  if (typeof content === "string") return content;
  return content.map((part): OpenAI.ChatCompletionContentPart => {
    if (part.type === "text") return { type: "text", text: part.text };
    return {
      type: "image_url",
      image_url: { url: `data:${part.mediaType};base64,${part.base64Data}` },
    };
  });
}

/* ── Non-streaming completion ──────────────────────────────────── */

export async function chatComplete(opts: ChatOptions): Promise<ChatResult> {
  const provider = getProvider(opts.model);

  if (provider === "anthropic") {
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

  // OpenAI
  const client = getOpenAIClient();
  const messages: OpenAI.ChatCompletionMessageParam[] = [];
  if (opts.system) messages.push({ role: "system", content: opts.system });
  for (const m of opts.messages) {
    messages.push({
      role: m.role,
      content: toOpenAIContent(m.content),
    } as OpenAI.ChatCompletionMessageParam);
  }
  const resp = await client.chat.completions.create({
    model: opts.model,
    max_tokens: opts.maxTokens,
    messages,
  });
  return {
    text: resp.choices[0]?.message?.content ?? "",
    usage: {
      input_tokens: resp.usage?.prompt_tokens ?? 0,
      output_tokens: resp.usage?.completion_tokens ?? 0,
    },
  };
}

/* ── Streaming completion ──────────────────────────────────────── */

/**
 * Start a streaming completion. Usage pattern matches the existing code:
 *   const s = chatStream(opts);
 *   s.onText((chunk) => { ... });
 *   const usage = await s.done();
 */
export function chatStream(opts: ChatOptions): ChatStream {
  const provider = getProvider(opts.model);

  if (provider === "anthropic") {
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

  // OpenAI — kick off the request immediately, but defer iteration until done()
  const client = getOpenAIClient();
  const messages: OpenAI.ChatCompletionMessageParam[] = [];
  if (opts.system) messages.push({ role: "system", content: opts.system });
  for (const m of opts.messages) {
    messages.push({
      role: m.role,
      content: toOpenAIContent(m.content),
    } as OpenAI.ChatCompletionMessageParam);
  }
  const streamPromise = client.chat.completions.create({
    model: opts.model,
    max_tokens: opts.maxTokens,
    messages,
    stream: true,
    stream_options: { include_usage: true },
  });

  let textCallback: ((chunk: string) => void) | null = null;

  return {
    onText(cb) { textCallback = cb; },
    async done() {
      const stream = await streamPromise;
      let usage: TokenUsage = { input_tokens: 0, output_tokens: 0 };
      for await (const chunk of stream) {
        const delta = chunk.choices[0]?.delta?.content;
        if (delta && textCallback) textCallback(delta);
        if (chunk.usage) {
          usage = {
            input_tokens: chunk.usage.prompt_tokens ?? 0,
            output_tokens: chunk.usage.completion_tokens ?? 0,
          };
        }
      }
      return usage;
    },
  };
}
