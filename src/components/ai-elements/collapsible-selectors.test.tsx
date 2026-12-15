import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"

import { Queue, QueueSection, QueueSectionLabel, QueueSectionTrigger } from "./queue"
import { Sandbox, SandboxContent, SandboxHeader, SandboxTabs, SandboxTabsBar, SandboxTabsList, SandboxTabsTrigger } from "./sandbox"
import { Tool, ToolContent, ToolHeader } from "./tool"

describe("Base UI collapsible and tab selectors (C5)", () => {
  it("uses Base UI data-panel-open / data-open / data-closed in Tool", () => {
    const html = renderToStaticMarkup(
      <Tool defaultOpen>
        <ToolHeader state="output-available" type="tool-listFiles" />
        <ToolContent>Body</ToolContent>
      </Tool>
    )
    expect(html).not.toContain("data-[state=")
    expect(html).toContain("group-data-[panel-open]:rotate-180")
    expect(html).toContain("data-open:animate-in")
    expect(html).toContain("data-closed:animate-out")
    expect(html).toContain("data-panel-open")
  })

  it("uses Base UI data-active in SandboxTabsTrigger and data-panel-open in SandboxHeader", () => {
    const html = renderToStaticMarkup(
      <Sandbox>
        <SandboxHeader state="output-available" title="price.ts" />
        <SandboxContent>
          <SandboxTabs defaultValue="code">
            <SandboxTabsBar>
              <SandboxTabsList>
                <SandboxTabsTrigger value="code">Code</SandboxTabsTrigger>
              </SandboxTabsList>
            </SandboxTabsBar>
          </SandboxTabs>
        </SandboxContent>
      </Sandbox>
    )
    expect(html).not.toContain("data-[state=")
    expect(html).toContain("group-data-[panel-open]:rotate-180")
    expect(html).toContain("data-active:border-primary")
    expect(html).toContain("data-active")
  })

  it("rotates QueueSectionLabel chevron using group-data-[panel-open]", () => {
    const html = renderToStaticMarkup(
      <Queue>
        <QueueSection defaultOpen>
          <QueueSectionTrigger>
            <QueueSectionLabel count={2} label="Todo" />
          </QueueSectionTrigger>
        </QueueSection>
      </Queue>
    )
    expect(html).not.toContain("data-[state=")
    expect(html).toContain("-rotate-90")
    expect(html).toContain("group-data-[panel-open]:rotate-0")
  })
})
