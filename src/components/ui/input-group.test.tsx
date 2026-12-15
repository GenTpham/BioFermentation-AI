import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"

import { InputGroup, InputGroupButton, InputGroupTextarea } from "./input-group"

describe("InputGroup (C3)", () => {
  it("scopes disabled opacity to input-group-control rather than any disabled button", () => {
    const html = renderToStaticMarkup(
      <InputGroup>
        <InputGroupTextarea placeholder="Type here" />
        <InputGroupButton disabled>Send</InputGroupButton>
      </InputGroup>
    )
    expect(html).not.toContain("has-disabled:")
    expect(html).toContain("has-[[data-slot=input-group-control]:disabled]:opacity-50")
  })
})
