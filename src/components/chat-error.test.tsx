import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"

import { ChatErrorAlert, formatChatError } from "./chat"

describe("ChatErrorAlert (C1)", () => {
  it("formats plain, JSON, and empty error messages", () => {
    expect(formatChatError(new Error("Internal Server Error"))).toBe("Internal Server Error")
    expect(formatChatError(new Error('{"error":"Rate limit exceeded"}'))).toBe("Rate limit exceeded")
    expect(formatChatError(new Error('{"message":"Service unavailable"}'))).toBe("Service unavailable")
    expect(formatChatError(new Error(""))).toBe("Unable to get a response. Please try again.")
  })

  it("renders a destructive alert with role=alert and a Retry button", () => {
    const html = renderToStaticMarkup(
      <ChatErrorAlert error={new Error("Server error 500")} onRetry={() => {}} />
    )
    expect(html).toContain('role="alert"')
    expect(html).toContain("Something went wrong")
    expect(html).toContain("Server error 500")
    expect(html).toContain("Retry")
    expect(html).toContain("<button")
  })
})
