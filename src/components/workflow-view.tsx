"use client"

import "@xyflow/react/dist/style.css"

import type { Edge as FlowEdge, Node as FlowNode } from "@xyflow/react"
import { PencilIcon, Trash2Icon } from "lucide-react"

import { Canvas } from "@/components/ai-elements/canvas"
import { Connection } from "@/components/ai-elements/connection"
import { Controls } from "@/components/ai-elements/controls"
import { Edge } from "@/components/ai-elements/edge"
import { Node, NodeContent, NodeDescription, NodeHeader, NodeTitle } from "@/components/ai-elements/node"
import { Panel } from "@/components/ai-elements/panel"
import { Toolbar } from "@/components/ai-elements/toolbar"
import { Button } from "@/components/ui/button"
import type { ChatDataParts } from "@/lib/chat-types"

type StepData = { label: string; description: string; handles: { target: boolean; source: boolean } }

const nodeTypes = {
  step: ({ data }: { data: StepData }) => (
    <Node handles={data.handles} className="w-48">
      <NodeHeader>
        <NodeTitle>{data.label}</NodeTitle>
        <NodeDescription>{data.description}</NodeDescription>
      </NodeHeader>
      <NodeContent className="text-xs text-muted-foreground">
        {data.handles.target ? "Runs after the previous step" : "Entry point"}
      </NodeContent>
      {/* Shown when the node is selected. */}
      <Toolbar>
        <Button size="icon-xs" variant="ghost" aria-label="Edit step">
          <PencilIcon />
        </Button>
        <Button size="icon-xs" variant="ghost" aria-label="Delete step">
          <Trash2Icon />
        </Button>
      </Toolbar>
    </Node>
  ),
}

const edgeTypes = { animated: Edge.Animated, temporary: Edge.Temporary }

export function WorkflowView({ data }: { data: ChatDataParts["workflow"] }) {
  const sources = new Set(data.edges.map((e) => e.source))
  const targets = new Set(data.edges.map((e) => e.target))
  const nodes: FlowNode<StepData>[] = data.nodes.map((n) => ({
    id: n.id,
    type: "step",
    position: { x: n.x, y: n.y },
    data: { label: n.label, description: n.description, handles: { source: sources.has(n.id), target: targets.has(n.id) } },
  }))
  const edges: FlowEdge[] = data.edges.map((e) => ({ id: e.id, source: e.source, target: e.target, type: e.kind }))

  return (
    <div className="h-80 overflow-hidden rounded-lg border">
      <Canvas
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        connectionLineComponent={Connection}
        proOptions={{ hideAttribution: true }}
      >
        <Controls showInteractive={false} />
        <Panel position="top-left" className="px-2 py-1 text-xs font-medium">
          Support workflow
        </Panel>
      </Canvas>
    </div>
  )
}
