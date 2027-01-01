"use client";

import { useEffect, useId, useState } from "react";

type RenderState =
  | { status: "loading" }
  | { status: "ready"; svg: string }
  | { status: "error" };

/** Node classes authors can apply with `A:::ai` (mirrors the builder's node categories). */
const THEME_CSS = `
  .node, .node *, .cluster, .cluster * { filter: none !important; }
  .node .label-container { rx: 8px; ry: 8px; stroke-width: 1px; }
  .node.ai .label-container { stroke: #1f1813; }
  .node.integration .label-container { stroke: #2f5668; fill: #e6edee; }
  .node.logic .label-container { stroke: #8a3c1a; fill: #f6e6d8; }
  .node.data .label-container { stroke: #3a6a3c; fill: #e8eedd; }
  .node.sky .label-container { stroke: #3f4f9a; fill: #e7e8f2; }
  .node.fail .label-container { stroke: #a3281c; fill: #f8e2da; }
  .node.muted .label-container { stroke-dasharray: 5 4; fill: transparent; }
  .node.muted .nodeLabel { color: #5f5347; }
  .cluster rect { rx: 12px; ry: 12px; stroke: rgba(31,24,19,0.25) !important; stroke-width: 1px !important; stroke-dasharray: 4 4; fill: rgba(31,24,19,0.02) !important; }
  .cluster-label .nodeLabel { color: #5f5347; font-size: 12px; font-weight: 600; }
  .edgeLabel, .edgeLabel p { color: #5f5347; font-size: 12px; }
`;

/** Keep Mermaid's own pixel size. Stretching a tall chart to the column width scales its height with it. */
function presentSvg(svg: string) {
  const width = Number(svg.match(/max-width:\s*([\d.]+)px/)?.[1]);
  const box = svg.match(/viewBox="[-\d.]+ [-\d.]+ ([-\d.]+) ([-\d.]+)"/);
  if (!Number.isFinite(width) || width <= 0 || !box) return svg;
  const height = Math.round((Number(box[2]) / Number(box[1])) * width);
  return svg
    .replace(/\swidth="[^"]*"/, "")
    .replace(/\sheight="[^"]*"/, "")
    .replace(/\sstyle="[^"]*"/, "")
    .replace(
      "<svg",
      `<svg width="${width}" height="${height}" style="max-width:100%;height:auto"`,
    );
}

let initialized = false;

async function loadMermaid() {
  // Lazy-loaded: the library is large and only posts with a diagram need it.
  const { default: mermaid } = await import("mermaid");
  if (!initialized) {
    mermaid.initialize({
      startOnLoad: false,
      securityLevel: "strict",
      theme: "base",
      fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif",
      themeVariables: {
        darkMode: false,
        background: "transparent",
        dropShadow: "none",
        fontSize: "14px",
        primaryColor: "#fffaf1",
        primaryTextColor: "#1f1813",
        primaryBorderColor: "#a8988a",
        secondaryColor: "#f3e9da",
        tertiaryColor: "#fcf8f0",
        mainBkg: "#fffaf1",
        nodeBorder: "#a8988a",
        lineColor: "#7a6c60",
        textColor: "#40362e",
        clusterBkg: "rgba(31,24,19,0.02)",
        clusterBorder: "#a8988a",
        edgeLabelBackground: "#fcf8f0",
        actorBkg: "#fffaf1",
        actorBorder: "#a8988a",
        actorTextColor: "#1f1813",
        signalColor: "#5f5347",
        signalTextColor: "#40362e",
        noteBkgColor: "#f3e9da",
        noteBorderColor: "#a8988a",
        noteTextColor: "#40362e",
      },
      themeCSS: THEME_CSS,
      flowchart: { curve: "basis", padding: 12, nodeSpacing: 28, rankSpacing: 36 },
      sequence: { mirrorActors: false },
    });
    initialized = true;
  }
  return mermaid;
}

export function MermaidDiagram({
  code,
  caption,
}: {
  code: string;
  caption?: string;
}) {
  // Mermaid uses the id as a DOM id and CSS selector, so strip React's colons.
  const id = `mermaid-${useId().replace(/[^a-zA-Z0-9-]/g, "")}`;
  const [state, setState] = useState<RenderState>({ status: "loading" });

  useEffect(() => {
    let cancelled = false;

    loadMermaid()
      .then((mermaid) => mermaid.render(id, code))
      .then(({ svg }) => {
        if (!cancelled) setState({ status: "ready", svg: presentSvg(svg) });
      })
      .catch(() => {
        if (!cancelled) setState({ status: "error" });
      });

    return () => {
      cancelled = true;
    };
  }, [id, code]);

  return (
    <figure className="my-8">
      <div
        role="img"
        aria-label={caption ?? "Diagram"}
        className="rounded-[10px] bg-card px-4 py-8 ring-1 ring-white/10 sm:px-8"
      >
        {state.status === "ready" ? (
          <div
            className="flex justify-center [&_svg]:h-auto [&_svg]:max-w-full"
            dangerouslySetInnerHTML={{ __html: state.svg }}
          />
        ) : state.status === "error" ? (
          <pre className="font-mono text-xs leading-6 whitespace-pre-wrap text-muted">
            {code}
          </pre>
        ) : (
          <>
            <div aria-hidden className="mx-auto h-48 max-w-md animate-pulse rounded-lg bg-white/[0.03]" />
            {/* The diagram is drawn in the browser, so the server HTML carries its source for readers that never run
                scripts (the Markdown rendition of the page, crawlers). Hidden: it is not shown to anyone. */}
            <pre hidden>
              <code className="language-mermaid">{code}</code>
            </pre>
          </>
        )}
      </div>
      {caption ? (
        <figcaption className="mt-3 text-center text-sm text-muted">
          {caption}
        </figcaption>
      ) : null}
    </figure>
  );
}
