/** The chatbot answers free-text questions only when an AI key is set. */
export function chatEnabled() {
  return Boolean(process.env.ANTHROPIC_API_KEY);
}
