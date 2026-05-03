import dotenv from "dotenv";
dotenv.config();

/**
 * claudeClient.js — Router
 *
 * Exports callClaude, streamClaude, and setSSEHeaders.
 * When MOCK_MODE=true in .env, routes to mockClient (no API key needed).
 * When MOCK_MODE is not set, routes to the real Anthropic client.
 *
 * Every step module imports from this file — they never need to change.
 */

const isMock = process.env.MOCK_MODE === "true";

let _callClaude, _streamClaude, _setSSEHeaders;

if (isMock) {
  const mock = await import("./mockClient.js");
  _callClaude    = mock.callClaude;
  _streamClaude  = mock.streamClaude;
  _setSSEHeaders = mock.setSSEHeaders;
  console.log("⚡ MOCK_MODE enabled — no API calls will be made");
} else {
  const real = await import("./realClaudeClient.js");
  _callClaude    = real.callClaude;
  _streamClaude  = real.streamClaude;
  _setSSEHeaders = real.setSSEHeaders;
}

export const callClaude    = _callClaude;
export const streamClaude  = _streamClaude;
export const setSSEHeaders = _setSSEHeaders;

/**
 * Validates env on startup.
 * Skipped entirely in mock mode.
 */
export function validateEnv() {
  if (isMock) {
    console.log("⚡ MOCK_MODE=true — skipping API key validation");
    return;
  }

  const key = process.env.ANTHROPIC_API_KEY;
  if (!key || key === "sk-ant-your-key-here") {
    console.error("\n❌  ANTHROPIC_API_KEY is missing or not set in backend/.env");
    console.error("    1. Open backend/.env");
    console.error("    2. Set ANTHROPIC_API_KEY=sk-ant-api03-...");
    console.error("    3. Restart the server");
    console.error("\n    Or set MOCK_MODE=true to test without an API key.\n");
    process.exit(1);
  }
  console.log("✓ ANTHROPIC_API_KEY found");
}
