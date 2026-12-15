import { describe, expect, it } from "vitest"

import { POST } from "./route"

function chat(body: unknown) {
  return POST(
    new Request("http://localhost/api/chat", {
      method: "POST",
      body: typeof body === "string" ? body : JSON.stringify(body),
    })
  )
}

describe("POST /api/chat", () => {
  it("replies to a message", async () => {
    const res = await chat({ message: "hello" })
    expect(res.status).toBe(200)
    expect(await res.json()).toEqual({ reply: "Echo: hello" })
  })

  it.each([{ message: "   " }, { message: 42 }, {}, "not json"])(
    "rejects invalid input %j with 400",
    async (body) => {
      const res = await chat(body)
      expect(res.status).toBe(400)
    }
  )
})
