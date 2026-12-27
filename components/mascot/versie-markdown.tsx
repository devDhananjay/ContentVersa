"use client";

import ReactMarkdown from "react-markdown";
import rehypeHighlight from "rehype-highlight";

export default function VersieMarkdown({ text }: { text: string }) {
  return (
    <div className="space-y-2 break-words [&_ol]:list-decimal [&_ol]:pl-5 [&_ul]:list-disc [&_ul]:pl-5 [&_pre]:overflow-x-auto [&_pre]:rounded-lg [&_pre]:bg-muted [&_pre]:p-2 [&_.hljs-keyword]:text-purple-600 dark:[&_.hljs-keyword]:text-purple-400 [&_.hljs-string]:text-emerald-700 dark:[&_.hljs-string]:text-emerald-300">
      <ReactMarkdown
        skipHtml
        rehypePlugins={[rehypeHighlight]}
        disallowedElements={["img"]}
        components={{ a: ({ children }) => <span>{children}</span> }}
      >
        {text}
      </ReactMarkdown>
    </div>
  );
}
