import SEO from '../components/SEO.jsx';

const posts = [
  {
    slug: 'how-to-pack-fragile-parcels',
    title: 'How to Pack Fragile Parcels for Same-Day Delivery',
    excerpt: 'Simple tips to keep glassware, electronics, and gifts safe in transit.',
    date: '2026-12-17',
  },
  {
    slug: 'choosing-the-right-delivery-zone',
    title: 'Understanding ErrandBay Delivery Zones & Pricing',
    excerpt: 'How our flat zone rates and weight tiers keep local courier costs predictable.',
    date: '2026-12-17',
  },
];

export default function BlogPage() {
  return (
    <main className="max-w-3xl mx-auto px-6 py-12">
      <SEO
        title="Blog | ErrandBay"
        description="Delivery tips, e-commerce guides, and updates from the ErrandBay team."
      />
      <h1 className="text-3xl font-bold tracking-tight">ErrandBay Blog</h1>
      <div className="mt-8 grid gap-6">
        {posts.map((post) => (
          <article key={post.slug} className="bg-white border border-slate-200 rounded-xl p-6">
            <p className="text-xs text-slate-500">{post.date}</p>
            <h2 className="mt-1 text-xl font-semibold">{post.title}</h2>
            <p className="mt-2 text-slate-600">{post.excerpt}</p>
          </article>
        ))}
      </div>
    </main>
  );
}