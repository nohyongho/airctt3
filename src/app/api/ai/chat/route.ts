import { streamChatResponse } from "@/lib/ai/agent";
import { getAuthenticatedUser, unauthorizedResponse } from "@/lib/auth/helpers";
import { createTextStreamResponse } from "ai";

export async function POST(request: Request) {
  const { user, error } = await getAuthenticatedUser();
  if (error || !user) return unauthorizedResponse();

  const { messages, context } = await request.json();

  if (!messages || !Array.isArray(messages)) {
    return new Response(JSON.stringify({ error: "messages required" }), {
      status: 400,
    });
  }

  const result = await streamChatResponse(messages, context);

  return createTextStreamResponse({
    textStream: result.textStream,
  });
}
