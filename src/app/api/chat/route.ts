export async function POST(request: Request) {
  const body: unknown = await request.json().catch(() => null)
  const message =
    body && typeof body === "object" && "message" in body ? body.message : null

  if (typeof message !== "string" || !message.trim()) {
    return Response.json(
      { error: "message must be a non-empty string" },
      { status: 400 }
    )
  }

  // shortcut: echo stub, no LLM. Replace with a model call when a provider is chosen.
  return Response.json({ reply: `Echo: ${message}` })
}
