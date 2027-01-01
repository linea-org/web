import type { CSSProperties } from "react";
import { GLASS_INNER } from "@/components/landing/framed-shot";

type NodeStatus = "done" | "retried" | "waiting";

type GraphNode = {
  id: string;
  kind: string;
  title: string;
  x: number;
  y: number;
  accent: string;
  status: NodeStatus;
};

const NODE_W = 150;
const NODE_H = 44;

const NODES: GraphNode[] = [
  { id: "trigger", kind: "Trigger", title: "Ticket received", x: 200, y: 40, accent: "var(--stage-sky)", status: "done" },
  { id: "model", kind: "Model", title: "Classify intent", x: 200, y: 116, accent: "var(--stage-sky)", status: "done" },
  { id: "tool", kind: "Tool call", title: "Look up order", x: 112, y: 196, accent: "var(--stage-floor)", status: "retried" },
  { id: "http", kind: "HTTP", title: "Fetch refund policy", x: 288, y: 196, accent: "var(--stage-mist)", status: "done" },
  { id: "approval", kind: "Approval", title: "Refund over $50", x: 200, y: 276, accent: "var(--stage-mist)", status: "waiting" },
];

/** The same run, left to right, for wide frames. */
const WIDE_NODES: GraphNode[] = NODES.map((node) => ({
  ...node,
  ...{
    trigger: { x: 95, y: 100 },
    model: { x: 325, y: 100 },
    tool: { x: 565, y: 54 },
    http: { x: 565, y: 146 },
    approval: { x: 805, y: 100 },
  }[node.id],
}));

const WIDE_EDGES = [
  "M170 100 L250 100",
  "M400 100 C445 100 445 54 490 54",
  "M400 100 C445 100 445 146 490 146",
  "M640 54 C685 54 685 100 730 100",
  "M640 146 C685 146 685 100 730 100",
];

const WIDE_PULSES = [
  { path: "M170 100 L400 100 C445 100 445 54 490 54 L640 54 C685 54 685 100 730 100", begin: "0s" },
  { path: "M170 100 L400 100 C445 100 445 146 490 146 L640 146 C685 146 685 100 730 100", begin: "-1.6s" },
];

const EDGES = [
  "M200 62 L200 94",
  "M200 138 C200 162 112 150 112 174",
  "M200 138 C200 162 288 150 288 174",
  "M112 218 C112 242 200 230 200 254",
  "M288 218 C288 242 200 230 200 254",
];

// Each pulse travels one branch end to end; nodes are drawn on top, so it disappears while "inside" a step.
const PULSES = [
  { path: "M200 62 L200 138 C200 162 112 150 112 174 L112 218 C112 242 200 230 200 254", begin: "0s" },
  { path: "M200 62 L200 138 C200 162 288 150 288 174 L288 218 C288 242 200 230 200 254", begin: "-1.6s" },
];

function StatusMark({ status, x, y }: { status: NodeStatus; x: number; y: number }) {
  switch (status) {
    case "done":
      return (
        <g transform={`translate(${x} ${y})`}>
          <circle r="7" fill="rgb(157 189 228 / 0.16)" stroke="var(--stage-sky)" strokeWidth="1" />
          <path d="M-3 0.2 -0.9 2.3 3.2 -2" fill="none" stroke="var(--stage-sky)" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      );
    case "retried":
      return (
        <g transform={`translate(${x} ${y})`}>
          <rect x="-24" y="-8" width="32" height="16" rx="8" fill="rgb(196 92 50 / 0.18)" stroke="var(--stage-floor)" strokeWidth="1" />
          <text x="-8" y="3.2" textAnchor="middle" fontSize="8.5" fontWeight="500" fill="#f0a27f">
            retry
          </text>
        </g>
      );
    case "waiting":
      return (
        <g transform={`translate(${x} ${y})`}>
          <circle r="7" fill="none" stroke="var(--stage-mist)" strokeWidth="1" strokeDasharray="2.5 2.5" />
          <circle r="2.5" fill="var(--stage-mist)">
            <animate attributeName="opacity" values="1;0.25;1" dur="1.8s" repeatCount="indefinite" />
          </circle>
        </g>
      );
    default: {
      const _never: never = status;
      return _never;
    }
  }
}

function Node({ node, index }: { node: GraphNode; index: number }) {
  const left = node.x - NODE_W / 2;
  const top = node.y - NODE_H / 2;

  return (
    // --i orders the scroll-in light-up (.lp-run-node in globals.css).
    <g className="lp-run-node" style={{ "--i": index } as CSSProperties}>
      <rect x={left} y={top} width={NODE_W} height={NODE_H} rx="9" fill="#111111" stroke="rgb(255 255 255 / 0.12)" />
      <rect x={left + 10} y={top + 12} width="3" height="20" rx="1.5" fill={node.accent} />
      <text x={left + 20} y={top + 17} fontSize="8.5" fill="#a1a1aa">
        {node.kind}
      </text>
      <text x={left + 20} y={top + 31} fontSize="11" fontWeight="500" fill="#f4f4f5">
        {node.title}
      </text>
      <StatusMark status={node.status} x={left + NODE_W - 16} y={node.y} />
    </g>
  );
}

function Graph({
  id,
  viewBox,
  nodes,
  edges,
  pulses,
  className = "",
}: {
  id: string;
  viewBox: string;
  nodes: GraphNode[];
  edges: string[];
  pulses: { path: string; begin: string }[];
  className?: string;
}) {
  return (
    <svg viewBox={viewBox} className={`w-full font-sans ${className}`}>
      <defs>
        <radialGradient id={id}>
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="45%" stopColor="#9dbde4" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#9dbde4" stopOpacity="0" />
        </radialGradient>
      </defs>
      {edges.map((d) => (
        <path key={d} d={d} fill="none" stroke="rgb(255 255 255 / 0.18)" strokeWidth="1.25" />
      ))}
      <g className="motion-reduce:hidden">
        {pulses.map((pulse) => (
          <circle key={pulse.begin} r="6" fill={`url(#${id})`}>
            <animateMotion dur="3.2s" begin={pulse.begin} repeatCount="indefinite" path={pulse.path} />
          </circle>
        ))}
      </g>
      {nodes.map((node, index) => (
        <Node key={node.id} node={node} index={index} />
      ))}
    </svg>
  );
}

/**
 * A support-agent run mid-flight: checkpointed steps, one retry, and a pending approval.
 * Fills its container: left to right from `md`, top to bottom on phones or with `stack`.
 */
export function RunGraph({ stack = false }: { stack?: boolean }) {
  return (
    <div aria-hidden className={`lp-run-graph ${GLASS_INNER} bg-[#0a0a0a]`}>
      <div className="flex items-center justify-between border-b border-white/10 px-4 py-2.5 text-xs">
        <span className="flex items-center gap-2 font-medium text-foreground">
          <span className="relative flex size-2">
            <span className="absolute inset-0 rounded-full bg-[#9dbde4] opacity-60 motion-safe:animate-ping" />
            <span className="relative size-2 rounded-full bg-[#9dbde4]" />
          </span>
          Run #2041
        </span>
        <span className="text-muted">4 of 5 steps checkpointed</span>
      </div>
      <Graph
        id="run-graph-pulse"
        viewBox="0 0 400 316"
        nodes={NODES}
        edges={EDGES}
        pulses={PULSES}
        className={stack ? "block" : "block md:hidden"}
      />
      {stack ? null : (
        <Graph
          id="run-graph-pulse-wide"
          viewBox="0 0 900 200"
          nodes={WIDE_NODES}
          edges={WIDE_EDGES}
          pulses={WIDE_PULSES}
          className="hidden md:block"
        />
      )}
    </div>
  );
}
