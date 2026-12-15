import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"

import { TooltipProvider } from "@/components/ui/tooltip"
import { ArtifactAction } from "./artifact"
import { MessageAction } from "./message"
import { OpenIn, OpenInTrigger } from "./open-in-chat"
import { PromptInputButton } from "./prompt-input"

function countButtons(html: string) {
  return (html.match(/<button\b/g) ?? []).length
}

describe("TooltipTrigger render prop (C4)", () => {
  it("renders a single button without nesting for MessageAction", () => {
    const html = renderToStaticMarkup(
      <MessageAction tooltip="Copy" label="Copy">
        Copy
      </MessageAction>
    )
    expect(countButtons(html)).toBe(1)
  })

  it("renders a single button without nesting for ArtifactAction", () => {
    const html = renderToStaticMarkup(
      <ArtifactAction tooltip="Download file" label="Download">
        Download
      </ArtifactAction>
    )
    expect(countButtons(html)).toBe(1)
  })

  it("renders a single button without nesting for PromptInputButton", () => {
    const html = renderToStaticMarkup(
      <TooltipProvider>
        <PromptInputButton tooltip="Attach">Attach</PromptInputButton>
      </TooltipProvider>
    )
    expect(countButtons(html)).toBe(1)
  })

  it("renders a single button without nesting for OpenInTrigger", () => {
    const html = renderToStaticMarkup(
      <OpenIn query="hello">
        <OpenInTrigger />
      </OpenIn>
    )
    expect(countButtons(html)).toBe(1)
  })
})
