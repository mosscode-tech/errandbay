import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

const SAFE_PROTOCOL = /^(https?:|mailto:)/i;

function isSafeHref(href) {
  const value = String(href || '').trim();
  if (!value) return false;
  if (value.startsWith('/') || value.startsWith('#')) return true;
  return SAFE_PROTOCOL.test(value);
}

function SafeLink({ href, children, ...props }) {
  if (!isSafeHref(href)) {
    return <span>{children}</span>;
  }
  const isExternal = SAFE_PROTOCOL.test(String(href).trim());
  if (!isExternal) {
    return (
      <a href={href} {...props}>
        {children}
      </a>
    );
  }
  return (
    <a href={href} target="_blank" rel="noopener noreferrer nofollow" {...props}>
      {children}
    </a>
  );
}

export default function SafeMarkdown({ children, components, ...rest }) {
  return (
    <ReactMarkdown
      skipHtml
      remarkPlugins={[remarkGfm]}
      components={{ a: SafeLink, ...(components || {}) }}
      {...rest}
    >
      {children ?? ''}
    </ReactMarkdown>
  );
}
