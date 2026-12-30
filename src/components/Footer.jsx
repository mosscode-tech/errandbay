import { Link } from 'react-router-dom';
import {
  FiShoppingBag,
  FiPackage,
  FiSearch,
  FiBookOpen,
  FiHelpCircle,
  FiInfo,
  FiMail,
  FiPhone,
  FiMapPin,
  FiArrowUp,
} from 'react-icons/fi';

export default function Footer() {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, left: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-slate-900 text-slate-300 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="sm:col-span-2 lg:col-span-1">
            <Link
              to="/"
              onClick={scrollToTop}
              aria-label="ErrandBay Home"
              className="inline-flex items-center shrink-0"
            >
              <img
                src="/favicon2.png"
                alt="ErrandBay"
                className="h-7 w-10 min-[193px]:h-8 min-[193px]:w-12 min-[267px]:h-10 min-[267px]:w-16 min-[331px]:h-12 min-[331px]:w-20 min-[427px]:h-16 min-[427px]:w-24 object-contain"
              />
            </Link>
            <p className="text-sm text-slate-400 mt-3 leading-relaxed">
              Shop everyday essentials, book reliable local parcel delivery, and
              track your orders in real time.
            </p>
          </div>

          {/* Services */}
          <div>
            <h4 className="text-white text-xs font-semibold uppercase tracking-wider mb-3">
              Services
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link
                  to="/shop"
                  className="inline-flex items-center gap-2 hover:text-white transition-colors"
                >
                  <FiShoppingBag className="text-slate-400" /> Shop Essentials
                </Link>
              </li>
              <li>
                <Link
                  to="/parcel-delivery"
                  className="inline-flex items-center gap-2 hover:text-white transition-colors"
                >
                  <FiPackage className="text-slate-400" /> Parcel Delivery
                </Link>
              </li>
              <li>
                <Link
                  to="/track"
                  className="inline-flex items-center gap-2 hover:text-white transition-colors"
                >
                  <FiSearch className="text-slate-400" /> Track Order
                </Link>
              </li>
            </ul>
          </div>

          {/* Company */}
          <div>
            <h4 className="text-white text-xs font-semibold uppercase tracking-wider mb-3">
              Company
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link
                  to="/about"
                  className="inline-flex items-center gap-2 hover:text-white transition-colors"
                >
                  <FiInfo className="text-slate-400" /> About Us
                </Link>
              </li>
              <li>
                <Link
                  to="/faq"
                  className="inline-flex items-center gap-2 hover:text-white transition-colors"
                >
                  <FiHelpCircle className="text-slate-400" /> FAQ
                </Link>
              </li>
              <li>
                <Link
                  to="/blog"
                  className="inline-flex items-center gap-2 hover:text-white transition-colors"
                >
                  <FiBookOpen className="text-slate-400" /> Blog &amp; Guides
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-white text-xs font-semibold uppercase tracking-wider mb-3">
              Contact
            </h4>
            <ul className="space-y-2.5 text-sm text-slate-400">
              <li className="inline-flex items-center gap-2">
                <FiMapPin className="shrink-0" />
                <span>Nairobi, Kenya</span>
              </li>
              <li>
                <a
                  href="mailto:support@errandbay.co.ke"
                  className="inline-flex items-center gap-2 hover:text-white transition-colors"
                >
                  <FiMail className="shrink-0" />
                  <span>_________</span>
                </a>
              </li>
              <li>
                <a
                  href="tel:+254140333434"
                  className="inline-flex items-center gap-2 hover:text-white transition-colors"
                >
                  <FiPhone className="shrink-0" />
                  <span>+254 140 333 434</span>
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-10 pt-6 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <p>&copy; {new Date().getFullYear()} ErrandBay. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <Link to="/faq" className="hover:text-slate-300 transition-colors">
              Help Center
            </Link>
            <Link to="/" className="hover:text-slate-300 transition-colors">
              Home
            </Link>
            <button
              type="button"
              onClick={scrollToTop}
              className="inline-flex items-center gap-1 text-slate-300 hover:text-white transition-colors"
            >
              <FiArrowUp /> Top
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}