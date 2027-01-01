import { describe, expect, it } from "vitest";
import { htmlToMarkdown, notFoundMarkdown, titleOf } from "./markdown";

const ORIGIN = "https://www.getlinea.app";

const PAGE = `<!DOCTYPE html><html><head><title>About &amp; more | Linea Labs</title>
<script>window.secret = 1</script><style>.x{}</style></head>
<body><header><nav><a href="/nav-only">Nav only</a></nav></header>
<main><h1>About us</h1><p>We build <strong>Linea</strong>.</p>
<svg><path d="M0"/></svg><!-- a comment -->
<img alt="" src="/decor.png"><img alt="The console" src="/_next/image?url=%2Flinea%2Fconsole.png&amp;w=1920&amp;q=75">
<a href="/runtime"><span>Runtime</span><span>The host that runs the graph</span></a><a href="/replay">Replay</a>
<pre><code>const run = await linea.start()</code></pre>
</main><footer>Footer only</footer><script>1</script></body></html>`;

describe("titleOf", () => {
  it("decodes the page title", () => {
    expect(titleOf(PAGE)).toBe("About & more | Linea Labs");
  });
  it("is null without one", () => {
    expect(titleOf("<p>x</p>")).toBeNull();
  });
});

describe("htmlToMarkdown", () => {
  const markdown = htmlToMarkdown(PAGE, ORIGIN);

  it("keeps only the content of <main>", () => {
    expect(markdown.startsWith("# About us\n")).toBe(true);
    expect(markdown).toContain("We build **Linea**.");
    expect(markdown).not.toContain("Nav only");
    expect(markdown).not.toContain("Footer only");
  });

  it("drops scripts, styles, SVG and comments", () => {
    expect(markdown).not.toContain("window.secret");
    expect(markdown).not.toContain("M0");
    expect(markdown).not.toContain("a comment");
  });

  it("makes links absolute and keeps adjacent links apart", () => {
    expect(markdown).toContain(`(${ORIGIN}/runtime)`);
    expect(markdown).toContain(`(${ORIGIN}/replay)`);
    expect(markdown).not.toMatch(/\)\[/);
  });

  it("keeps the words of a card apart", () => {
    expect(markdown).toContain("Runtime The host that runs the graph");
  });

  it("drops decorative images and resolves Next's image proxy to the real path", () => {
    expect(markdown).not.toContain("decor.png");
    expect(markdown).toContain(`![The console](${ORIGIN}/linea/console.png)`);
  });

  it("keeps code blocks", () => {
    expect(markdown).toContain("const run = await linea.start()");
  });

  it("leads with the page title when the content has no H1 of its own", () => {
    const titled = htmlToMarkdown(
      "<html><head><title>Docs | Linea</title></head><body><main><p>No heading here</p></main></body></html>",
      ORIGIN,
    );
    expect(titled.startsWith("# Docs | Linea\n\nNo heading here")).toBe(true);
  });

  it("keeps the source of a diagram that is only drawn in the browser", () => {
    const diagram = htmlToMarkdown(
      '<html><body><main><h1>Post</h1><figure><div role="img" aria-label="Flow"><div class="animate-pulse"></div><pre hidden><code class="language-mermaid">flowchart LR\n  A --> B</code></pre></div><figcaption>How it flows</figcaption></figure></main></body></html>',
      ORIGIN,
    );
    expect(diagram).toContain("flowchart LR");
    expect(diagram).toContain("A --> B");
    expect(diagram).toContain("How it flows");
  });

  it("leaves out demos and second copies, and keeps what follows them", () => {
    const page = htmlToMarkdown(
      '<main><p>What the demo shows.</p><div><div inert="" aria-hidden="true"><div>Fake <div>screen</div></div></div><p>After it</p></div><details class="x" data-twice="true"><p>Again</p></details><p>The end</p></main>',
      ORIGIN,
    );
    expect(page).toMatch(/What the demo shows\.\s+After it\s+The end/);
    expect(page).not.toMatch(/Fake|screen|Again/);
  });

  it("is never empty, even for a page without <main>", () => {
    const bare = htmlToMarkdown("<html><body><p>Only a body</p></body></html>", ORIGIN);
    expect(bare).toContain("Only a body");
  });
});

describe("notFoundMarkdown", () => {
  const body = notFoundMarkdown("/nope", ORIGIN, "https://docs.getlinea.app/docs");

  it("explains the error in more than a few words", () => {
    expect(body).toContain("# 404");
    expect(body).toContain("`/nope`");
    expect(body.length).toBeGreaterThan(20);
  });

  it("links llms.txt, the sitemap and the docs", () => {
    expect(body).toContain(`(${ORIGIN}/llms.txt)`);
    expect(body).toContain(`(${ORIGIN}/sitemap.xml)`);
    expect(body).toContain("(https://docs.getlinea.app/docs)");
  });
});
