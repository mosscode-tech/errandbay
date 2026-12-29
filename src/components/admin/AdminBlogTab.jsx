import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "react-toastify";
import SafeMarkdown from "../SafeMarkdown.jsx";
import {
  ALLOWED_IMAGE_ACCEPT,
  uploadAdminImage,
} from "../../utils/imageUpload.js";
import {
  FiEdit2,
  FiEye,
  FiFileText,
  FiPlus,
  FiRefreshCw,
  FiTrash2,
  FiUpload,
} from "react-icons/fi";

const STATUS_FILTERS = ["ALL", "DRAFT", "PUBLISHED", "ARCHIVED"];
const PRESET_CATEGORIES = [
  "Logistics",
  "Seller Guides",
  "Agent Network",
  "Pricing & Rates",
  "Announcements",
];

const EMPTY_FORM = {
  title: "",
  slug: "",
  category: "Logistics",
  status: "DRAFT",
  excerpt: "",
  tagsText: "",
  coverImageUrl: "",
  coverImageAlt: "",
  contentMarkdown: "",
};

function toSlugPreview(value) {
  return String(value || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 90);
}

export default function AdminBlogTab({ apiUrl, token, isAdmin = false }) {
  const [posts, setPosts] = useState([]);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [busyPostId, setBusyPostId] = useState(null);

  const [editingId, setEditingId] = useState(null);
  const [previewMode, setPreviewMode] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);

  const loadSeqRef = useRef(0);

  useEffect(
    () => () => {
      loadSeqRef.current += 1;
    },
    [],
  );

  const loadPosts = useCallback(async () => {
    if (!token) return;
    const seq = ++loadSeqRef.current;
    setLoading(true);
    setLoadError("");
    try {
      const qs =
        statusFilter !== "ALL"
          ? `?status=${encodeURIComponent(statusFilter)}`
          : "";
      const res = await fetch(`${apiUrl}/api/admin/blog${qs}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json().catch(() => ({}));
      if (seq !== loadSeqRef.current) return;
      if (!res.ok) throw new Error(data.error || "Failed to load blog posts");
      setPosts(data.posts || []);
    } catch (err) {
      if (seq !== loadSeqRef.current) return;
      setLoadError(err.message);
      toast.error(err.message);
    } finally {
      if (seq === loadSeqRef.current) setLoading(false);
    }
  }, [apiUrl, token, statusFilter]);

  useEffect(() => {
    loadPosts();
  }, [loadPosts]);

  const categorySuggestions = useMemo(() => {
    const merged = new Set(PRESET_CATEGORIES);
    for (const post of posts) {
      if (post.category) merged.add(String(post.category).trim());
    }
    return [...merged];
  }, [posts]);

  const slugPreview = useMemo(
    () => toSlugPreview(form.slug || form.title),
    [form.slug, form.title],
  );

  const parsedTags = useMemo(
    () =>
      form.tagsText
        .split(",")
        .map((t) => t.trim().toLowerCase())
        .filter(Boolean),
    [form.tagsText],
  );

  function resetEditor() {
    setEditingId(null);
    setPreviewMode(false);
    setForm(EMPTY_FORM);
  }

  function startEdit(post) {
    setEditingId(post.id);
    setPreviewMode(false);
    setForm({
      title: post.title || "",
      slug: post.slug || "",
      category: post.category || "Logistics",
      status: post.status || "DRAFT",
      excerpt: post.excerpt || "",
      tagsText: Array.isArray(post.tags) ? post.tags.join(", ") : "",
      coverImageUrl: post.coverImageUrl || "",
      coverImageAlt: post.coverImageAlt || "",
      contentMarkdown: post.contentMarkdown || "",
    });
  }

  async function handleCoverUpload(e) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file || uploadingImage) return;

    setUploadingImage(true);
    try {
      const data = await uploadAdminImage({ apiUrl, token, file });

      setForm((prev) => ({
        ...prev,
        coverImageUrl: data.url,
        coverImageAlt: prev.coverImageAlt || file.name.replace(/\.[^.]+$/, ""),
      }));
      toast.success("Cover image uploaded");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setUploadingImage(false);
    }
  }

  async function handleSavePost(e) {
    e.preventDefault();
    if (saving) return;
    if (!form.title.trim() || !form.contentMarkdown.trim()) {
      toast.error("Title and Markdown content are required");
      return;
    }

    setSaving(true);
    try {
      const payload = {
        title: form.title.trim(),
        slug: slugPreview || undefined,
        category: form.category.trim() || "Logistics",
        status: form.status,
        excerpt: form.excerpt.trim(),
        tags: parsedTags,
        coverImageUrl: form.coverImageUrl.trim() || null,
        coverImageAlt: form.coverImageAlt.trim(),
        contentMarkdown: form.contentMarkdown,
      };

      const url = editingId
        ? `${apiUrl}/api/admin/blog/${editingId}`
        : `${apiUrl}/api/admin/blog`;
      const method = editingId ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Failed to save blog post");

      toast.success(
        editingId ? "Blog post updated" : `Saved "${data.post.title}"`,
      );
      resetEditor();
      loadPosts();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleQuickStatus(post, nextStatus) {
    if (busyPostId) return;
    setBusyPostId(post.id);
    try {
      const res = await fetch(`${apiUrl}/api/admin/blog/${post.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Failed to update status");
      toast.success(`Marked as ${nextStatus.toLowerCase()}`);
      await loadPosts();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusyPostId(null);
    }
  }

  async function handleDeletePost(post) {
    if (!isAdmin || busyPostId) return;
    if (!window.confirm(`Delete "${post.title}"? This cannot be undone.`)) {
      return;
    }
    setBusyPostId(post.id);
    try {
      const res = await fetch(`${apiUrl}/api/admin/blog/${post.id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Failed to delete post");
      toast.success("Post deleted");
      if (editingId === post.id) resetEditor();
      await loadPosts();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusyPostId(null);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {STATUS_FILTERS.map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
                statusFilter === status
                  ? "bg-slate-900 text-white"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              {status === "ALL" ? `All (${posts.length})` : status}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={loadPosts}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 px-3 py-2 text-xs font-medium hover:bg-slate-50"
        >
          <FiRefreshCw className={loading ? "animate-spin" : ""} /> Refresh
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Editor Column */}
        <form
          onSubmit={handleSavePost}
          className="lg:col-span-6 bg-white border border-slate-200 rounded-2xl p-5 space-y-3.5"
        >
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-semibold text-slate-900 flex items-center gap-2">
              <FiPlus /> {editingId ? "Edit Blog Post" : "New Blog Post"}
            </h3>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPreviewMode((v) => !v)}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                <FiEye /> {previewMode ? "Write" : "Preview"}
              </button>
              {editingId && (
                <button
                  type="button"
                  onClick={resetEditor}
                  className="text-xs text-slate-500 hover:text-slate-900"
                >
                  New / Cancel
                </button>
              )}
            </div>
          </div>

          <input
            type="text"
            required
            placeholder="Post title (e.g. How Agent-to-Agent Delivery Cuts Costs)"
            value={form.title}
            onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <div className="sm:col-span-2">
              <label className="block text-[11px] font-medium text-slate-500 mb-1">
                Slug Preview: /blog/{slugPreview || "your-post-slug"}
              </label>
              <input
                type="text"
                placeholder="custom-slug (optional)"
                value={form.slug}
                onChange={(e) => setForm((p) => ({ ...p, slug: e.target.value }))}
                className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-mono"
              />
            </div>

            <div>
              <label className="block text-[11px] font-medium text-slate-500 mb-1">
                Status
              </label>
              <select
                value={form.status}
                onChange={(e) =>
                  setForm((p) => ({ ...p, status: e.target.value }))
                }
                className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs bg-white font-medium"
              >
                <option value="DRAFT">DRAFT</option>
                <option value="PUBLISHED">PUBLISHED</option>
                <option value="ARCHIVED">ARCHIVED</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <label className="block text-[11px] font-medium text-slate-500 mb-1">
                Category (editable)
              </label>
              <input
                type="text"
                list="blog-category-suggestions"
                placeholder="e.g. Logistics or Packaging Tips"
                value={form.category}
                onChange={(e) =>
                  setForm((p) => ({ ...p, category: e.target.value }))
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
              />
              <datalist id="blog-category-suggestions">
                {categorySuggestions.map((c) => (
                  <option key={c} value={c} />
                ))}
              </datalist>
            </div>

            <div>
              <label className="block text-[11px] font-medium text-slate-500 mb-1">
                Tags (comma-separated)
              </label>
              <input
                type="text"
                placeholder="nairobi, mombasa, sellers"
                value={form.tagsText}
                onChange={(e) =>
                  setForm((p) => ({ ...p, tagsText: e.target.value }))
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <label className="text-[11px] font-medium text-slate-500">
                Cover Image URL
              </label>
              <label className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 hover:underline cursor-pointer">
                <FiUpload />
                {uploadingImage ? "Uploading..." : "Upload File"}
                <input
                  type="file"
                  accept={ALLOWED_IMAGE_ACCEPT}
                  disabled={uploadingImage}
                  onChange={handleCoverUpload}
                  className="hidden"
                />
              </label>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <input
                type="url"
                placeholder="https://res.cloudinary.com/..."
                value={form.coverImageUrl}
                onChange={(e) =>
                  setForm((p) => ({ ...p, coverImageUrl: e.target.value }))
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                type="text"
                placeholder="Cover image alt text"
                value={form.coverImageAlt}
                onChange={(e) =>
                  setForm((p) => ({ ...p, coverImageAlt: e.target.value }))
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <textarea
            rows={2}
            placeholder="Short excerpt for cards and SEO meta description..."
            value={form.excerpt}
            onChange={(e) => setForm((p) => ({ ...p, excerpt: e.target.value }))}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />

          {previewMode ? (
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 min-h-[220px] space-y-3">
              {form.coverImageUrl && (
                <img
                  src={form.coverImageUrl}
                  alt={form.coverImageAlt || form.title || "Cover preview"}
                  className="w-full h-44 object-cover rounded-lg"
                />
              )}

              <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
                <span className="font-semibold text-slate-800 bg-white border border-slate-200 px-2 py-0.5 rounded-full">
                  {form.category || "Logistics"}
                </span>
                <span>{form.status}</span>
                <span>/blog/{slugPreview || "your-post-slug"}</span>
              </div>

              <h4 className="text-xl font-bold text-slate-900">
                {form.title || "Untitled Post"}
              </h4>

              {form.excerpt && (
                <p className="text-sm text-slate-600 italic">{form.excerpt}</p>
              )}

              <div className="border-t border-slate-200 pt-3 text-slate-800 space-y-3 leading-relaxed [&_h1]:text-2xl [&_h1]:font-bold [&_h1]:text-slate-900 [&_h2]:text-lg [&_h2]:font-bold [&_h2]:text-slate-900 [&_h2]:pt-2 [&_h3]:text-base [&_h3]:font-semibold [&_h3]:text-slate-900 [&_h3]:pt-1.5 [&_p]:text-sm [&_a]:text-slate-900 [&_a]:underline [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:space-y-1 [&_ol]:list-decimal [&_ol]:pl-5 [&_ol]:space-y-1 [&_blockquote]:border-l-4 [&_blockquote]:border-slate-300 [&_blockquote]:pl-3 [&_blockquote]:italic [&_blockquote]:text-slate-600 [&_code]:bg-slate-200/70 [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:rounded [&_code]:text-xs [&_pre]:bg-slate-900 [&_pre]:text-slate-100 [&_pre]:p-3 [&_pre]:rounded-lg [&_pre]:overflow-x-auto [&_pre_code]:bg-transparent [&_pre_code]:p-0 [&_table]:w-full [&_table]:border-collapse [&_table]:text-xs [&_th]:border [&_th]:border-slate-300 [&_th]:bg-white [&_th]:px-2.5 [&_th]:py-1.5 [&_th]:text-left [&_td]:border [&_td]:border-slate-300 [&_td]:bg-white [&_td]:px-2.5 [&_td]:py-1.5">
                {form.contentMarkdown.trim() ? (
                  <SafeMarkdown>{form.contentMarkdown}</SafeMarkdown>
                ) : (
                  <p className="text-sm text-slate-400">Nothing written yet.</p>
                )}
              </div>

              {parsedTags.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {parsedTags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full bg-white border border-slate-200 px-2.5 py-0.5 text-[11px] text-slate-600"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <textarea
              required
              rows={9}
              placeholder="Write your article in Markdown..."
              value={form.contentMarkdown}
              onChange={(e) =>
                setForm((p) => ({ ...p, contentMarkdown: e.target.value }))
              }
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono"
            />
          )}

          <button
            type="submit"
            disabled={saving || uploadingImage}
            className="w-full rounded-lg bg-slate-900 text-white py-2.5 text-sm font-medium hover:bg-slate-800 disabled:opacity-50"
          >
            {saving
              ? "Saving..."
              : editingId
                ? "Save Changes"
                : form.status === "PUBLISHED"
                  ? "Publish Post"
                  : "Save Draft"}
          </button>
        </form>

        {/* Posts List Column */}
        <div className="lg:col-span-6 bg-white border border-slate-200 rounded-2xl overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500 flex items-center gap-1.5">
              <FiFileText /> Posts ({posts.length})
            </span>
          </div>

          {loadError && posts.length === 0 ? (
            <div className="p-8 text-center text-sm space-y-3">
              <p className="text-rose-600">{loadError}</p>
              <button
                type="button"
                onClick={loadPosts}
                className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                Try again
              </button>
            </div>
          ) : posts.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500">
              {loading ? "Loading blog posts..." : "No blog posts in this view yet."}
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {posts.map((post) => (
                <div
                  key={post.id}
                  className="p-4 flex items-start justify-between gap-3 hover:bg-slate-50/70"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                          post.status === "PUBLISHED"
                            ? "bg-emerald-50 text-emerald-700"
                            : post.status === "ARCHIVED"
                              ? "bg-slate-100 text-slate-600"
                              : "bg-amber-50 text-amber-700"
                        }`}
                      >
                        {post.status}
                      </span>
                      <span className="text-[11px] text-slate-500">
                        {post.category} · {post.readingTimeMinutes || 1} min ·{" "}
                        {post.viewsCount || 0} views
                      </span>
                    </div>
                    <h4 className="font-semibold text-sm text-slate-900 truncate">
                      {post.title}
                    </h4>
                    <p className="text-xs font-mono text-slate-400 truncate">
                      /blog/{post.slug}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {post.status !== "PUBLISHED" ? (
                      <button
                        type="button"
                        disabled={busyPostId === post.id}
                        onClick={() => handleQuickStatus(post, "PUBLISHED")}
                        className="rounded-md bg-emerald-50 text-emerald-700 px-2.5 py-1 text-xs font-medium hover:bg-emerald-100 disabled:opacity-50"
                      >
                        Publish
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={busyPostId === post.id}
                        onClick={() => handleQuickStatus(post, "DRAFT")}
                        className="rounded-md bg-amber-50 text-amber-700 px-2.5 py-1 text-xs font-medium hover:bg-amber-100 disabled:opacity-50"
                      >
                        Unpublish
                      </button>
                    )}

                    <button
                      type="button"
                      disabled={busyPostId === post.id}
                      onClick={() => startEdit(post)}
                      aria-label={`Edit ${post.title}`}
                      className="rounded-md border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100 disabled:opacity-50"
                    >
                      <FiEdit2 className="text-xs" />
                    </button>

                    {isAdmin && (
                      <button
                        type="button"
                        disabled={busyPostId === post.id}
                        onClick={() => handleDeletePost(post)}
                        aria-label={`Delete ${post.title}`}
                        className="rounded-md border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50 disabled:opacity-50"
                      >
                        <FiTrash2 className="text-xs" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}