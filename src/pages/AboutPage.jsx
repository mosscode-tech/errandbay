import SEO from '../components/SEO.jsx';

export default function AboutPage() {
  return (
    <main className="max-w-3xl mx-auto px-6 py-12">
      <SEO
        title="About ErrandBay | E-Commerce & Parcel Delivery"
        description="Learn how ErrandBay combines convenient online shopping with fast, reliable local parcel delivery."
      />
      <h1 className="text-3xl font-bold tracking-tight">About ErrandBay</h1>
      <p className="mt-4 text-slate-600 leading-relaxed">
        ErrandBay was built to take the hassle out of everyday shopping and local deliveries.
        Whether you are ordering essentials from our store or sending a parcel across town,
        our goal is simple: transparent pricing, quick dispatch, and live tracking from pickup to doorstep.
      </p>
    </main>
  );
}