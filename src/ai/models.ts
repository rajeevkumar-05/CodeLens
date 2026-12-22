export type ProviderId = "anthropic" | "groq";

export const PROVIDERS: Record<ProviderId, { name: string; keyHint: string; keyUrl: string; note: string; models: { id: string; label: string }[] }> = {
  anthropic: {
    name: "Anthropic",
    keyHint: "sk-ant-…",
    keyUrl: "https://platform.claude.com/settings/keys",
    note: "Best review quality. Billed to your own account.",
    models: [
      { id: "claude-opus-5-6", label: "Claude Opus 5.6" },
      { id: "claude-sonnet-5-6", label: "Claude Sonnet 5.6" },
      { id: "claude-haiku-5-5", label: "Claude Haiku 5.5" },
    ],
  },
  groq: {
    name: "Groq",
    keyHint: "gsk_…",
    keyUrl: "https://console.groq.com/keys",
    note: "Has a free tier. Its small token allowance limits a review to the first part of a large change.",
    models: [
      { id: "openai/gpt-oss-120b", label: "GPT-OSS 120B" },
      { id: "openai/gpt-oss-20b", label: "GPT-OSS 20B" },
    ],
  },
};
