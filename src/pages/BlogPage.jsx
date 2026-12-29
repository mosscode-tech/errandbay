import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FiArrowRight, FiClock, FiEye, FiSearch } from "react-icons/fi";
import { apiRequest } from "../api/client.js";
import SEO from "../components/SEO.jsx";

const CATEGORIES = [
  "All",
  "Logistics",
  "Seller Guides",
  "Agent Network",
  "Pricing & Rates",
  "Finance & Operations",
  "Announcements",
];

const PAGE_SIZE = 9;

const FALLBACK_POSTS = [
  {
    slug: "how-to-pack-fragile-parcels",
    title: "How to Pack Fragile Parcels for Same-Day Delivery",
    excerpt: "Simple tips to keep glassware, electronics, and gifts safe in transit.",
    category: "Seller Guides",
    readingTimeMinutes: 3,
    viewsCount: 0,
    publishedAt: "2026-12-17",
  },
  {
    slug: "choosing-the-right-delivery-zone",
    title: "Understanding ErrandBay Delivery Zones & Pricing",
    excerpt:
      "How our route rates, size tiers, and declared-value cover keep courier costs predictable.",
    category: "Pricing & Rates",
    readingTimeMinutes: 4,
    viewsCount: 0,
    publishedAt: "2026-12-17",
  },
];

function formatDate(value) {
  if (!value) return "";
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return "";
  return parsed.toLocaleDateString("en-KE", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export default function BlogPage() {
  const [posts, setPosts] = useState([]);
  const [usingFallback, setUsingFallback] = useState(false);
  const [category, setCategory] = useState("All");
  const [searchInput, setSearchInput] = useState("");
  const [query, setQuery] = useState("");
  const [offset, setOffset] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      const nextQuery = searchInput.trim();
      setQuery((prev) => {
        if (prev !== nextQuery) setOffset(0);
        return nextQuery;
      });
    }, 250);
    return () => clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    let active = true;
    const controller = new AbortController();
    const isAppending = offset > 0;
    if (isAppending) setLoadingMore(true);
    else setLoading(true);

    const params = new URLSearchParams({
      limit: String(PAGE_SIZE),
      offset: String(offset),
    });
    if (category !== "All") params.set("category", category);
    if (query) params.set("q", query);

    apiRequest(`/api/blog?${params.toString()}`, { signal: controller.signal })
      .then((data) => {
        if (!active) return;
        const incoming = Array.isArray(data?.posts) ? data.posts : [];
        const hasActiveFilter = category !== "All" || Boolean(query);

        if (incoming.length === 0 && !isAppending && !hasActiveFilter) {
          setPosts(FALLBACK_POSTS);
          setUsingFallback(true);
          setHasMore(false);
          return;
        }

        setUsingFallback(false);
        setPosts((prev) => {
          if (!isAppending) return incoming;
          const seen = new Set(prev.map((p) => p.id || p.slug));
          const deduped = incoming.filter((p) => !seen.has(p.id || p.slug));
          return [...prev, ...deduped];
        });
        setHasMore(incoming.length === PAGE_SIZE);
      })
      .catch((err) => {
        if (!active || err?.name === 'AbortError') return;
        if (!isAppending) {
          setPosts(FALLBACK_POSTS);
          setUsingFallback(true);
        }
        setHasMore(false);
      })
      .finally(() => {
        if (!active) return;
        setLoading(false);
        setLoadingMore(false);
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [category, query, offset]);

  function handleCategorySelect(nextCategory) {
    setCategory(nextCategory);
    setOffset(0);
  }

  function handleResetFilters() {
    setCategory("All");
    setSearchInput("");
    setQuery("");
    setOffset(0);
  }

  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <SEO
        title="Blog | ErrandBay"
        description="Delivery tips, e-commerce guides, and updates from the ErrandBay team."
      />

      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            ErrandBay Blog
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Delivery tips, e-commerce guides, and updates from the ErrandBay team.
          </p>
        </div>

        <label className="relative w-full md:w-72">
          <FiSearch className="text-slate-400 text-sm absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search articles..."
            className="w-full rounded-xl border border-slate-300 pl-9 pr-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/10"
          />
        </label>
      </header>

      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => handleCategorySelect(cat)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
              category === cat
                ? "bg-slate-900 text-white"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {usingFallback && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs text-amber-800">
          Showing starter guides while live blog posts are unavailable.
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div
              key={idx}
              className="bg-white border border-slate-200 rounded-2xl p-6 space-y-3 animate-pulse"
            >
              <div className="h-3 w-24 bg-slate-200 rounded" />
              <div className="h-5 w-4/5 bg-slate-200 rounded" />
              <div className="h-3 w-full bg-slate-100 rounded" />
            </div>
          ))}
        </div>
      ) : posts.length === 0 ? (
        <div className="bg-white border border-dashed border-slate-300 rounded-2xl p-10 text-center space-y-3">
          <div className="space-y-1">
            <p className="text-sm font-semibold text-slate-800">
              No articles match your filter.
            </p>
            <p className="text-xs text-slate-500">
              Try clearing your search or switching back to All categories.
            </p>
          </div>
          <button
            type="button"
            onClick={handleResetFilters}
            className="inline-flex items-center rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <>
          <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {posts.map((post, idx) => {
              const key = post.id || post.slug || idx;
              const dateText = formatDate(post.publishedAt || post.date);
              return (
                <article
                  key={key}
                  className="group bg-white border border-slate-200 rounded-2xl overflow-hidden flex flex-col hover:border-slate-300 transition"
                >
                  {post.coverImageUrl && (
                    <Link
                      to={`/blog/${post.slug}`}
                      className="block overflow-hidden bg-slate-100"
                    >
                      <img
                        src={post.coverImageUrl}
                        alt={post.coverImageAlt || post.title}
                        loading="lazy"
                        className="w-full h-44 object-cover group-hover:scale-[1.02] transition duration-300"
                      />
                    </Link>
                  )}

                  <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-xs text-slate-500">
                        <span className="font-semibold text-slate-700">
                          {post.category || "Logistics"}
                        </span>
                        <span>{dateText}</span>
                      </div>

                      <h2 className="text-xl font-semibold text-slate-900 leading-snug">
                        <Link to={`/blog/${post.slug}`} className="hover:underline">
                          {post.title}
                        </Link>
                      </h2>

                      {post.excerpt && (
                        <p className="text-sm text-slate-600 leading-relaxed">
                          {post.excerpt}
                        </p>
                      )}
                    </div>

                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                      <div className="flex items-center gap-3">
                        <span className="inline-flex items-center gap-1">
                          <FiClock /> {post.readingTimeMinutes || 1} min read
                        </span>
                        {!usingFallback && (
                          <span className="inline-flex items-center gap-1">
                            <FiEye /> {post.viewsCount || 0} views
                          </span>
                        )}
                      </div>

                      <Link
                        to={`/blog/${post.slug}`}
                        className="inline-flex items-center gap-1 font-semibold text-slate-900 hover:underline"
                      >
                        Read <FiArrowRight />
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </section>

          {hasMore && (
            <div className="flex justify-center pt-2">
              <button
                type="button"
                disabled={loadingMore}
                onClick={() => setOffset((prev) => prev + PAGE_SIZE)}
                className="rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-medium text-slate-800 hover:bg-slate-50 disabled:opacity-50"
              >
                {loadingMore ? "Loading..." : "Load more articles"}
              </button>
            </div>
          )}
        </>
      )}
    </main>
  );
}