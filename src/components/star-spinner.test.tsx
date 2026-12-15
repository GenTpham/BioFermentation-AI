import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"

import { FRAMES, StarSpinner } from "./star-spinner"

describe("StarSpinner", () => {
  it("cycles the glyphs forward then back", () => {
    expect(FRAMES.join(" ")).toBe("· ✢ ✳ ✶ ✻ ✽ ✻ ✶ ✳ ✢")
  })

  it("announces itself as a status and hides the glyph from screen readers", () => {
    const html = renderToStaticMarkup(<StarSpinner />)
    expect(html).toContain('role="status"')
    expect(html).toContain('aria-label="Assistant is responding"')
    expect(html).toContain('aria-hidden="true">·</span>')
  })
})
