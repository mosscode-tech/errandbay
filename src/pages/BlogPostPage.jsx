import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { FiArrowLeft, FiClock, FiEye, FiRefreshCw, FiShare2 } from 'react-icons/fi';
import { toast } from 'react-toastify';
import { apiRequest } from '../api/client.js';
import SafeMarkdown from '../components/SafeMarkdown.jsx';
import SEO from '../components/SEO.jsx';

function formatDate(value) {
  if (!value) return '';
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return '';
  return parsed.toLocaleDateString('en-KE', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

export default function BlogPostPage() {
  const { slug } = useParams();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    const controller = new AbortController();
    setLoading(true);
    setNotFound(false);
    setError('');
    setPost(null);

    apiRequest(`/api/blog/${encodeURIComponent(slug || '')}`, {
      signal: controller.signal,
    })
      .then((data) => {
        if (!active) return;
        if (data?.post) {
          setPost(data.post);
        } else {
          setNotFound(true);
        }
      })
      .catch((err) => {
        if (!active || err?.name === 'AbortError') return;
        if (err.status === 404 || /not found/i.test(err.message || '')) {
          setNotFound(true);
        } else {
          setError(err.message || 'Failed to load this article');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [slug, reloadKey]);

  const articleJsonLd = useMemo(() => {
    if (!post) return null;
    const json = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: post.title,
      description: post.excerpt || undefined,
      image: post.coverImageUrl ? [post.coverImageUrl] : undefined,
      datePublished: post.publishedAt || undefined,
      dateModified: post.updatedAt || post.publishedAt || undefined,
      author: post.authorName
        ? { '@type': 'Person', name: post.authorName }
        : { '@type': 'Organization', name: 'ErrandBay' },
    });
    // Prevent a crafted title/excerpt from closing the script tag.
    return json ? json.replace(/</g, '\\u003c') : null;
  }, [post]);

  async function handleCopyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.success('Article link copied');
    } catch {
      toast.info(window.location.href);
    }
  }

  if (loading) {
    return (
      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-10 space-y-4 animate-pulse">
        <div className="h-4 w-28 bg-slate-200 rounded" />
        <div className="h-9 w-4/5 bg-slate-200 rounded" />
        <div className="h-64 w-full bg-slate-200 rounded-2xl" />
        <div className="space-y-2 pt-2">
          <div className="h-4 w-full bg-slate-100 rounded" />
          <div className="h-4 w-11/12 bg-slate-100 rounded" />
          <div className="h-4 w-3/4 bg-slate-100 rounded" />
        </div>
      </main>
    );
  }

  if (error && !post) {
    return (
      <main className="max-w-2xl mx-auto px-4 sm:px-6 py-16 text-center space-y-4">
        <SEO
          title="Article Unavailable | ErrandBay"
          description="This blog post could not be loaded right now."
          noindex
        />
        <h1 className="text-2xl font-bold text-slate-900">Couldn&apos;t load this article</h1>
        <p className="text-sm text-slate-500">{error}</p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => setReloadKey((k) => k + 1)}
            className="inline-flex items-center gap-2 rounded-xl bg-slate-900 text-white px-4 py-2.5 text-sm font-medium hover:bg-slate-800"
          >
            <FiRefreshCw /> Try again
          </button>
          <Link
            to="/blog"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            <FiArrowLeft /> Back to Journal
          </Link>
        </div>
      </main>
    );
  }

  if (notFound || !post) {
    return (
      <main className="max-w-2xl mx-auto px-4 sm:px-6 py-16 text-center space-y-4">
        <SEO
          title="Article Not Found | ErrandBay"
          description="This blog post could not be found."
          noindex
        />
        <h1 className="text-2xl font-bold text-slate-900">Article not found</h1>
        <p className="text-sm text-slate-500">
          The post may have been moved, archived, or never published.
        </p>
        <Link
          to="/blog"
          className="inline-flex items-center gap-2 rounded-xl bg-slate-900 text-white px-4 py-2.5 text-sm font-medium hover:bg-slate-800"
        >
          <FiArrowLeft /> Back to Journal
        </Link>
      </main>
    );
  }

  const publishedDate = formatDate(post.publishedAt);

  return (
    <main className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
      <SEO
        title={`${post.title} | ErrandBay Journal`}
        description={post.excerpt || `${post.category} guide from ErrandBay.`}
      />

      {articleJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: articleJsonLd }}
        />
      )}

      <div className="mb-5">
        <Link
          to="/blog"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900"
        >
          <FiArrowLeft /> All articles
        </Link>
      </div>

      <article className="space-y-6">
        <header className="space-y-3">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <span className="font-semibold text-slate-900 bg-slate-100 px-2.5 py-0.5 rounded-full">
              {post.category}
            </span>
            {publishedDate && <span>{publishedDate}</span>}
            <span>·</span>
            <span className="inline-flex items-center gap-1">
              <FiClock /> {post.readingTimeMinutes || 1} min read
            </span>
            <span>·</span>
            <span className="inline-flex items-center gap-1">
              <FiEye /> {post.viewsCount || 0} views
            </span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 leading-tight">
            {post.title}
          </h1>

          {post.excerpt && (
            <p className="text-base text-slate-600 leading-relaxed">{post.excerpt}</p>
          )}

          <div className="flex items-center justify-between pt-2 border-t border-slate-200 text-xs text-slate-500">
            <span>By {post.authorName || 'ErrandBay Editorial'}</span>
            <button
              type="button"
              onClick={handleCopyLink}
              className="inline-flex items-center gap-1.5 font-medium text-slate-700 hover:text-slate-900"
            >
              <FiShare2 /> Share link
            </button>
          </div>
        </header>

        {post.coverImageUrl && (
          <figure className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-100">
            <img
              src={post.coverImageUrl}
              alt={post.coverImageAlt || post.title}
              className="w-full max-h-[420px] object-cover"
            />
          </figure>
        )}

        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 text-slate-800 space-y-4 leading-relaxed [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-slate-900 [&_h2]:pt-4 [&_h3]:text-lg [&_h3]:font-semibold [&_h3]:text-slate-900 [&_h3]:pt-3 [&_p]:text-[15px] [&_a]:text-slate-900 [&_a]:underline [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:space-y-1.5 [&_ol]:list-decimal [&_ol]:pl-5 [&_ol]:space-y-1.5 [&_blockquote]:border-l-4 [&_blockquote]:border-slate-300 [&_blockquote]:pl-4 [&_blockquote]:italic [&_blockquote]:text-slate-600 [&_code]:bg-slate-100 [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:rounded [&_code]:text-xs [&_pre]:bg-slate-900 [&_pre]:text-slate-100 [&_pre]:p-4 [&_pre]:rounded-xl [&_pre]:overflow-x-auto [&_pre_code]:bg-transparent [&_pre_code]:p-0 [&_table]:w-full [&_table]:border-collapse [&_table]:text-sm [&_th]:border [&_th]:border-slate-200 [&_th]:bg-slate-50 [&_th]:px-3 [&_th]:py-2 [&_th]:text-left [&_td]:border [&_td]:border-slate-200 [&_td]:px-3 [&_td]:py-2">
          <SafeMarkdown>{post.contentMarkdown || ''}</SafeMarkdown>
        </div>

        {Array.isArray(post.tags) && post.tags.length > 0 && (
          <footer className="flex flex-wrap gap-2 pt-1">
            {post.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700"
              >
                #{tag}
              </span>
            ))}
          </footer>
        )}
      </article>
    </main>
  );
}
