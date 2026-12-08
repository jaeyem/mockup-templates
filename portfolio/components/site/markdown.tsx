import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

/**
 * Renders case-study Markdown. Raw HTML in the source is ignored (react-markdown's default),
 * so content saved from the admin can't inject scripts.
 */
export function Markdown({ children }: { children: string }) {
  return (
    <div className="prose-case">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          a: ({ href, children: c }) => {
            const external = href?.startsWith("http");
            return (
              <a href={href} {...(external ? { rel: "noopener noreferrer", target: "_blank" } : {})}>
                {c}
              </a>
            );
          },
          // Case studies start at h2: the page title is the only h1.
          h1: ({ children: c }) => <h2>{c}</h2>,
        }}
      >
        {children}
      </ReactMarkdown>
    </div>
  );
}
