"use client"

import { useState } from "react"
import { CopyIcon, DownloadIcon, ExternalLinkIcon, RefreshCwIcon } from "lucide-react"

import {
  Artifact,
  ArtifactAction,
  ArtifactActions,
  ArtifactContent,
  ArtifactDescription,
  ArtifactHeader,
  ArtifactTitle,
} from "@/components/ai-elements/artifact"
import { CodeBlock, CodeBlockCopyButton } from "@/components/ai-elements/code-block"
import { JSXPreview, JSXPreviewContent, JSXPreviewError } from "@/components/ai-elements/jsx-preview"
import {
  WebPreview,
  WebPreviewBody,
  WebPreviewConsole,
  WebPreviewNavigation,
  WebPreviewNavigationButton,
  WebPreviewUrl,
} from "@/components/ai-elements/web-preview"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import type { ChatDataParts } from "@/lib/chat-types"

export function ArtifactPart({ data }: { data: ChatDataParts["artifact"] }) {
  const [reloads, setReloads] = useState(0)
  const download = () => {
    const url = URL.createObjectURL(new Blob([data.code], { type: "text/plain" }))
    const link = Object.assign(document.createElement("a"), { href: url, download: data.title })
    link.click()
    URL.revokeObjectURL(url)
  }
  return (
    <Artifact>
      <ArtifactHeader>
        <div>
          <ArtifactTitle>{data.title}</ArtifactTitle>
          <ArtifactDescription>{data.description}</ArtifactDescription>
        </div>
        <ArtifactActions>
          <ArtifactAction icon={CopyIcon} label="Copy" tooltip="Copy code" onClick={() => void navigator.clipboard.writeText(data.code)} />
          <ArtifactAction icon={DownloadIcon} label="Download" tooltip="Download file" onClick={download} />
        </ArtifactActions>
      </ArtifactHeader>
      <ArtifactContent className="p-0">
        <Tabs defaultValue="preview" className="gap-0">
          <TabsList className="m-2">
            <TabsTrigger value="preview">Preview</TabsTrigger>
            <TabsTrigger value="jsx">Live JSX</TabsTrigger>
            <TabsTrigger value="code">Code</TabsTrigger>
          </TabsList>
          <TabsContent value="preview">
            <WebPreview defaultUrl="preview://pricing-card" className="h-80 rounded-none border-x-0 border-b-0">
              <WebPreviewNavigation>
                <WebPreviewNavigationButton tooltip="Reload" onClick={() => setReloads((n) => n + 1)}>
                  <RefreshCwIcon className="size-4" />
                </WebPreviewNavigationButton>
                <WebPreviewUrl readOnly />
                <WebPreviewNavigationButton tooltip="Open in new tab" onClick={() => window.open(URL.createObjectURL(new Blob([data.html], { type: "text/html" })))}>
                  <ExternalLinkIcon className="size-4" />
                </WebPreviewNavigationButton>
              </WebPreviewNavigation>
              <WebPreviewBody key={reloads} srcDoc={data.html} sandbox="" title={data.title} />
              <WebPreviewConsole logs={[{ level: "log", message: "Rendered PricingCard", timestamp: new Date() }]} />
            </WebPreview>
          </TabsContent>
          <TabsContent value="jsx" className="p-4">
            <JSXPreview jsx={data.jsx}>
              <JSXPreviewContent />
              <JSXPreviewError />
            </JSXPreview>
          </TabsContent>
          <TabsContent value="code">
            <CodeBlock className="rounded-none border-x-0 border-b-0" code={data.code} language="tsx" showLineNumbers>
              <CodeBlockCopyButton />
            </CodeBlock>
          </TabsContent>
        </Tabs>
      </ArtifactContent>
    </Artifact>
  )
}
