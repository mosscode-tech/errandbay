import { useEffect } from 'react';

const NOINDEX_DIRECTIVES =
  'noindex, nofollow, noarchive, nosnippet, noai, noimageai';

function upsertMeta(attrName, attrValue, content) {
  let el = document.head.querySelector(`meta[${attrName}="${attrValue}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonical(href) {
  let link = document.head.querySelector('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

export default function SEO({
  title,
  description,
  schema = null,
  noindex = false,
  canonicalUrl = null,
}) {
  useEffect(() => {
    if (title) {
      document.title = title;
    }

    if (description) {
      upsertMeta('name', 'description', description);
    }

    const robotsValue = noindex ? NOINDEX_DIRECTIVES : 'index, follow';
    upsertMeta('name', 'robots', robotsValue);
    upsertMeta('name', 'googlebot', robotsValue);

    const resolvedCanonical =
      canonicalUrl || `${window.location.origin}${window.location.pathname}`;
    upsertCanonical(resolvedCanonical);

    const scriptId = 'errandbay-jsonld';
    const existingScript = document.getElementById(scriptId);

    if (schema && !noindex) {
      const script = existingScript || document.createElement('script');
      script.id = scriptId;
      script.type = 'application/ld+json';
      script.textContent = JSON.stringify(schema);
      if (!existingScript) {
        document.head.appendChild(script);
      }
    } else if (existingScript) {
      existingScript.remove();
    }
  }, [title, description, schema, noindex, canonicalUrl]);

  return null;
}