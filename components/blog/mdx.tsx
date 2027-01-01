import {
  Children,
  isValidElement,
  type ComponentPropsWithoutRef,
  type ReactNode,
} from "react";
import Link from "next/link";
import { CodeSwitcher } from "@/components/code/code-switcher";
import { langLabel } from "@/components/code/lang-label";
import { PlatformShot } from "@/components/media/platform-shot";
import { SwitchableCode } from "@/components/code/switchable-code";
import { textFrom } from "@/components/code/text-from";
import { highlightCode } from "@/lib/highlight";

export async function Pre({
  children,
}: ComponentPropsWithoutRef<"pre">) {
  const child = Children.toArray(children)[0];
  const className =
    isValidElement<{ className?: string }>(child) && child.props.className
      ? child.props.className
      : "";
  const lang = className.replace("language-", "") || "text";
  const code = textFrom(child).replace(/\n$/, "");
  const html = await highlightCode(code, lang);

  return (
    <CodeSwitcher
      className="my-8"
      options={[{ id: lang, label: langLabel(lang), code, html }]}
    />
  );
}

export function MdImage({
  src,
  alt = "",
  width,
  height,
  caption,
}: {
  src?: string;
  alt?: string;
  /** Pixel size of the file, so the browser reserves the right space before it loads. */
  width?: number;
  height?: number;
  /** One line shown under the image. */
  caption?: string;
}) {
  if (!src) {
    return null;
  }

  const frame = (
    <span className="block overflow-hidden rounded-[10px] ring-1 ring-white/10">
      <PlatformShot
        src={src}
        alt={alt}
        width={width}
        height={height}
        sizes="(min-width: 768px) 42rem, 100vw"
      />
    </span>
  );

  if (!caption) {
    return <span className="my-8 block">{frame}</span>;
  }

  return (
    <figure className="my-8">
      {frame}
      <figcaption className="mt-3 text-center text-sm text-muted">{caption}</figcaption>
    </figure>
  );
}

function hasMdImage(node: ReactNode): boolean {
  return Children.toArray(node).some((child) => {
    if (!isValidElement(child)) {
      return false;
    }

    if (child.type === MdImage || child.type === "img") {
      return true;
    }

    if (
      typeof child.props === "object" &&
      child.props &&
      "src" in child.props &&
      typeof child.props.src === "string"
    ) {
      return true;
    }

    if (
      typeof child.props === "object" &&
      child.props &&
      "children" in child.props
    ) {
      return hasMdImage(child.props.children as ReactNode);
    }

    return false;
  });
}

export const mdxComponents = {
  h2: (props: ComponentPropsWithoutRef<"h2">) => (
    <h2
      className="mt-14 scroll-mt-24 font-serif text-[1.75rem] leading-[1.12] tracking-[-0.02em] text-balance sm:text-[2.125rem]"
      {...props}
    />
  ),
  h3: (props: ComponentPropsWithoutRef<"h3">) => (
    <h3
      className="mt-10 scroll-mt-24 text-lg leading-snug font-semibold tracking-[-0.01em] sm:text-xl"
      {...props}
    />
  ),
  p: ({ children, ...props }: ComponentPropsWithoutRef<"p">) =>
    hasMdImage(children) ? (
      <>{children}</>
    ) : (
      <p
        className="mt-5 text-[1.0625rem] leading-[1.7] sm:text-[1.125rem] sm:leading-[1.65] text-pretty text-soft"
        {...props}
      >
        {children}
      </p>
    ),
  a: ({ href = "", children, ...props }: ComponentPropsWithoutRef<"a">) => {
    const className =
      "text-foreground underline decoration-accent/50 underline-offset-4 hover:decoration-foreground";

    if (href.startsWith("/")) {
      return (
        <Link href={href} className={className}>
          {children}
        </Link>
      );
    }

    const external = /^https?:\/\//.test(href);

    return (
      <a
        href={href}
        className={className}
        {...(external ? { target: "_blank", rel: "noreferrer" } : {})}
        {...props}
      >
        {children}
      </a>
    );
  },
  ul: (props: ComponentPropsWithoutRef<"ul">) => (
    <ul
      className="mt-5 list-disc space-y-2 pl-5 text-[1.0625rem] leading-[1.7] sm:text-[1.125rem] sm:leading-[1.65] text-soft marker:text-accent"
      {...props}
    />
  ),
  ol: (props: ComponentPropsWithoutRef<"ol">) => (
    <ol
      className="mt-5 list-decimal space-y-2 pl-6 text-[1.0625rem] leading-[1.7] sm:text-[1.125rem] sm:leading-[1.65] text-soft marker:text-accent"
      {...props}
    />
  ),
  li: (props: ComponentPropsWithoutRef<"li">) => <li className="pl-1" {...props} />,
  strong: (props: ComponentPropsWithoutRef<"strong">) => (
    <strong className="font-semibold text-foreground" {...props} />
  ),
  code: (props: ComponentPropsWithoutRef<"code">) => (
    <code
      className="rounded-[5px] bg-white/[0.07] px-1.5 py-0.5 font-mono text-[0.875em] text-foreground ring-1 ring-white/10"
      {...props}
    />
  ),
  blockquote: (props: ComponentPropsWithoutRef<"blockquote">) => (
    <blockquote
      className="my-8 border-l-2 border-accent pl-5 text-xl leading-8 text-foreground [&_p]:text-inherit"
      {...props}
    />
  ),
  hr: () => <hr className="my-12 border-white/10" />,
  pre: Pre,
  img: MdImage,
  CodeSwitcher: SwitchableCode,
  table: (props: ComponentPropsWithoutRef<"table">) => (
    <div className="my-8 overflow-x-auto rounded-[10px] border border-white/10 bg-card">
      <table className="w-full text-left text-sm leading-[1.375rem] sm:text-[0.9375rem] sm:leading-6" {...props} />
    </div>
  ),
  thead: (props: ComponentPropsWithoutRef<"thead">) => (
    <thead className="bg-white/[0.04]" {...props} />
  ),
  th: (props: ComponentPropsWithoutRef<"th">) => (
    <th className="border-b border-white/10 px-3 py-3 font-medium sm:px-4" {...props} />
  ),
  td: (props: ComponentPropsWithoutRef<"td">) => (
    <td
      className="border-b border-white/10 px-3 py-3 align-top text-soft sm:px-4 [tr:last-child_&]:border-b-0"
      {...props}
    />
  ),
};
