import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"

import { FRAMES, ThinkingSpinner } from "./thinking-spinner"

const markup = (i: number) => renderToStaticMarkup(FRAMES[i])

describe("ThinkingSpinner", () => {
  it("looks left, right and blinks", () => {
    expect(FRAMES).toHaveLength(8)
    expect(new Set(FRAMES.map((_, i) => markup(i))).size).toBeGreaterThan(4)
    expect(FRAMES.some((_, i) => markup(i).includes("M5 9.5H7"))).toBe(true)
  })

  it("announces itself as a status and hides the drawing from screen readers", () => {
    const html = renderToStaticMarkup(<ThinkingSpinner />)
    expect(html).toContain('role="status"')
    expect(html).toContain('aria-label="Assistant is responding"')
    expect(html).toContain('aria-hidden="true"')
    expect(html).toContain(markup(0))
  })
})
