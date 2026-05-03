import Anthropic from "@anthropic-ai/sdk";

const MODEL      = "claude-sonnet-4-5";
const MAX_TOKENS = 8000;

function getClient() {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey || apiKey === "sk-ant-your-key-here") {
    throw new Error(
      "ANTHROPIC_API_KEY is not set. Add it to backend/.env and restart."
    );
  }
  return new Anthropic({ apiKey });
}

export async function callClaude(systemPrompt, userPrompt, maxTokens = MAX_TOKENS) {
  const client   = getClient();
  const response = await client.messages.create({
    model:      MODEL,
    max_tokens: maxTokens,
    system:     systemPrompt,
    messages:   [{ role: "user", content: userPrompt }],
  });
  return response.content[0].text;
}

export async function streamClaude(systemPrompt, userPrompt, res, maxTokens = MAX_TOKENS) {
  const client = getClient();
  const stream = await client.messages.stream({
    model:      MODEL,
    max_tokens: maxTokens,
    system:     systemPrompt,
    messages:   [{ role: "user", content: userPrompt }],
  });

  let fullText = "";
  for await (const chunk of stream) {
    if (chunk.type === "content_block_delta" && chunk.delta.type === "text_delta") {
      const token = chunk.delta.text;
      fullText   += token;
      res.write(`data: ${JSON.stringify({ type: "token", content: token })}\n\n`);
    }
  }
  res.write(`data: ${JSON.stringify({ type: "done", fullContent: fullText })}\n\n`);
  return fullText;
}

export function setSSEHeaders(res) {
  res.setHeader("Content-Type",      "text/event-stream");
  res.setHeader("Cache-Control",     "no-cache");
  res.setHeader("Connection",        "keep-alive");
  res.setHeader("X-Accel-Buffering", "no");
  res.flushHeaders();
}
