import React from 'react';
import ReactMarkdown, { type Components } from 'react-markdown';
import remarkGfm from 'remark-gfm';

const components: Components = {
  h1: ({ children }) => (
    <h1 className="mt-8 mb-4 font-heading text-3xl font-bold text-[#1C1C42] dark:text-white">{children}</h1>
  ),
  h2: ({ children }) => (
    <h2 className="mt-8 mb-3 font-heading text-2xl font-bold text-[#1C1C42] dark:text-white">{children}</h2>
  ),
  h3: ({ children }) => (
    <h3 className="mt-6 mb-2 font-heading text-xl font-bold text-[#1C1C42] dark:text-white">{children}</h3>
  ),
  p: ({ children }) => (
    <p className="mb-4 text-base leading-relaxed text-gray-700 dark:text-gray-200">{children}</p>
  ),
  a: ({ href, children }) => {
    const external = !!href && /^https?:\/\//i.test(href);
    return (
      <a
        href={href}
        target={external ? '_blank' : undefined}
        rel={external ? 'noopener noreferrer' : undefined}
        className="font-semibold text-[#4705ED] underline underline-offset-2 transition-colors hover:text-[#FE007A] dark:text-[#00E19B] dark:hover:text-[#FE007A]"
      >
        {children}
      </a>
    );
  },
  ul: ({ children }) => (
    <ul className="mb-4 list-disc space-y-2 pl-6 text-gray-700 dark:text-gray-200 marker:text-[#FE007A]">{children}</ul>
  ),
  ol: ({ children }) => (
    <ol className="mb-4 list-decimal space-y-2 pl-6 text-gray-700 dark:text-gray-200 marker:text-[#FE007A]">{children}</ol>
  ),
  li: ({ children }) => <li className="leading-relaxed">{children}</li>,
  strong: ({ children }) => <strong className="font-bold text-[#1C1C42] dark:text-white">{children}</strong>,
  blockquote: ({ children }) => (
    <blockquote className="my-6 border-l-4 border-[#FE007A]/50 bg-[#FE007A]/5 px-4 py-2 italic text-gray-700 dark:text-gray-200">
      {children}
    </blockquote>
  ),
  code: ({ children, className }) =>
    className ? (
      <code className={className}>{children}</code>
    ) : (
      <code className="rounded bg-gray-100 px-1.5 py-0.5 text-sm text-[#1C1C42] dark:bg-[#232252] dark:text-white">
        {children}
      </code>
    ),
  pre: ({ children }) => (
    <pre className="mb-4 overflow-x-auto rounded-xl bg-[#0D0C22] p-4 text-sm text-gray-100">{children}</pre>
  ),
  img: ({ src, alt }) => (
    <img
      src={src}
      alt={alt ?? ''}
      loading="lazy"
      className="my-6 h-auto w-full rounded-xl border border-gray-200 dark:border-[#232252]"
    />
  ),
  hr: () => <hr className="my-8 border-gray-200 dark:border-[#232252]" />,
  table: ({ children }) => (
    <div className="my-6 overflow-x-auto">
      <table className="w-full border-collapse text-left text-sm">{children}</table>
    </div>
  ),
  th: ({ children }) => (
    <th className="border-b border-gray-200 px-3 py-2 font-bold text-[#1C1C42] dark:border-[#232252] dark:text-white">
      {children}
    </th>
  ),
  td: ({ children }) => (
    <td className="border-b border-gray-100 px-3 py-2 text-gray-700 dark:border-[#232252] dark:text-gray-200">
      {children}
    </td>
  ),
};

export const Markdown: React.FC<{ content: string }> = ({ content }) => (
  <div className="text-base">
    <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
      {content}
    </ReactMarkdown>
  </div>
);
