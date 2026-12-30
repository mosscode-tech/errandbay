import SEO from '../components/SEO.jsx';

const faqs = [
  {
    q: 'How fast is parcel delivery?',
    a: 'Same-day delivery is available across our active Nairobi zones when booked before the daily cut-off time.',
  },
  {
    q: 'Can I track both store orders and parcels?',
    a: 'Yes. Every e-commerce order and parcel booking gets a unique tracking code (e.g., EB-1001) on our Track page.',
  },
  {
    q: 'How do I pay for orders or deliveries?',
    a: 'We are currently working on M-Pesa integration, which is not yet available. After you place your order, our team will contact you with the payment method.',
  },
  {
    q: 'How can I contact support?',
    a: 'For support or inquiries, reach us on 0140333434.',
  },
  {
    q: 'Do you have a physical store?',
    a: 'No, we do not have a physical store. We source products directly from trusted wholesalers and deliver them to you.',
  },
];

export default function FaqPage() {
  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: { '@type': 'Answer', text: item.a },
    })),
  };

  return (
    <main className="max-w-3xl mx-auto px-6 py-12">
      <SEO
        title="FAQ | ErrandBay"
        description="Answers to common questions about ErrandBay shopping, parcel delivery zones, pricing, and tracking."
        schema={faqSchema}
      />
      <h1 className="text-3xl font-bold tracking-tight">Frequently Asked Questions</h1>
      <div className="mt-8 space-y-6">
        {faqs.map((item) => (
          <div key={item.q} className="bg-white border border-slate-200 rounded-xl p-5">
            <h2 className="font-semibold text-lg">{item.q}</h2>
            <p className="mt-2 text-slate-600">{item.a}</p>
          </div>
        ))}
      </div>
    </main>
  );
}