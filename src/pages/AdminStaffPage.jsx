import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { toast } from 'react-toastify';
import {
  FiBox,
  FiClock,
  FiFileText,
  FiLock,
  FiMapPin,
  FiRefreshCw,
  FiShield,
  FiTruck,
  FiUserPlus,
} from 'react-icons/fi';
import SEO from '../components/SEO.jsx';
import StaffLoginCard from '../components/admin/StaffLoginCard.jsx';
import ShipmentFilters from '../components/admin/ShipmentFilters.jsx';
import ShipmentsTable from '../components/admin/ShipmentsTable.jsx';
import ShipmentDetailsModal from '../components/admin/ShipmentDetailsModal.jsx';
import ProductsManagerSection from '../components/admin/ProductsManagerSection.jsx';
import StaffManagerSection from '../components/admin/StaffManagerSection.jsx';
import AdminParcelRatesTab from '../components/admin/AdminParcelRatesTab.jsx';
import AdminBlogTab from '../components/admin/AdminBlogTab.jsx';
import AdminAuditLogTab from '../components/admin/AdminAuditLogTab.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/$/, '');
const ADMIN_ONLY_TABS = new Set(['products', 'parcelRates', 'staff', 'audit']);

export default function AdminStaffPage() {
  const { token, user, loading: authLoading, isStaffOrAdmin, isAdmin, logout } = useAuth();

  const [activeTab, setActiveTab] = useState('shipments');
  const [parcelRatesRefreshKey, setParcelRatesRefreshKey] = useState(0);
  const [blogRefreshKey, setBlogRefreshKey] = useState(0);
  const [auditRefreshKey, setAuditRefreshKey] = useState(0);

  const [shipments, setShipments] = useState([]);
  const [loadingShipments, setLoadingShipments] = useState(false);
  const [statusDrafts, setStatusDrafts] = useState({});

  const [query, setQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(false);

  const [staffUsers, setStaffUsers] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(false);

  const [detailsModalOpen, setDetailsModalOpen] = useState(false);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [savingPayment, setSavingPayment] = useState(false);
  const [selectedDetails, setSelectedDetails] = useState(null);

  const mountedRef = useRef(true);
  const shipmentsSeqRef = useRef(0);
  const productsSeqRef = useRef(0);
  const usersSeqRef = useRef(0);
  const detailsSeqRef = useRef(0);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      shipmentsSeqRef.current += 1;
      productsSeqRef.current += 1;
      usersSeqRef.current += 1;
      detailsSeqRef.current += 1;
    };
  }, []);

  const loadShipments = useCallback(async () => {
    if (!token || !isStaffOrAdmin) return;
    const seq = ++shipmentsSeqRef.current;
    setLoadingShipments(true);
    try {
      const res = await fetch(`${API_URL}/api/admin/shipments`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json().catch(() => ({}));
      if (!mountedRef.current || seq !== shipmentsSeqRef.current) return;
      if (!res.ok) throw new Error(data.error || 'Failed to load shipments');

      const list = data.shipments || [];
      setShipments(list);
      const nextStatuses = {};
      for (const s of list) nextStatuses[s.trackingCode] = s.status;
      setStatusDrafts(nextStatuses);
    } catch (err) {
      if (mountedRef.current && seq === shipmentsSeqRef.current) {
        toast.error(err.message);
      }
    } finally {
      if (mountedRef.current && seq === shipmentsSeqRef.current) {
        setLoadingShipments(false);
      }
    }
  }, [token, isStaffOrAdmin]);

  const loadProductsAndCategories = useCallback(async () => {
    if (!token || !isAdmin) return;
    const seq = ++productsSeqRef.current;
    setLoadingProducts(true);
    try {
      const [prodRes, catRes] = await Promise.all([
        fetch(`${API_URL}/api/admin/products`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
        fetch(`${API_URL}/api/admin/categories`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
      ]);
      const prodData = await prodRes.json().catch(() => ({}));
      const catData = await catRes.json().catch(() => ({}));
      if (!mountedRef.current || seq !== productsSeqRef.current) return;
      if (!prodRes.ok) throw new Error(prodData.error || 'Failed to load products');
      if (!catRes.ok) throw new Error(catData.error || 'Failed to load categories');
      setProducts(prodData.products || []);
      setCategories(catData.categories || []);
    } catch (err) {
      if (mountedRef.current && seq === productsSeqRef.current) {
        toast.error(err.message);
      }
    } finally {
      if (mountedRef.current && seq === productsSeqRef.current) {
        setLoadingProducts(false);
      }
    }
  }, [token, isAdmin]);

  const loadStaffUsers = useCallback(async () => {
    if (!token || !isAdmin) return;
    const seq = ++usersSeqRef.current;
    setLoadingUsers(true);
    try {
      const res = await fetch(`${API_URL}/api/admin/users`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json().catch(() => ({}));
      if (!mountedRef.current || seq !== usersSeqRef.current) return;
      if (!res.ok) throw new Error(data.error || 'Failed to load staff users');
      setStaffUsers(data.users || []);
    } catch (err) {
      if (mountedRef.current && seq === usersSeqRef.current) {
        toast.error(err.message);
      }
    } finally {
      if (mountedRef.current && seq === usersSeqRef.current) {
        setLoadingUsers(false);
      }
    }
  }, [token, isAdmin]);

  useEffect(() => {
    if (!token || !isStaffOrAdmin) {
      setActiveTab('shipments');
      setShipments([]);
      return;
    }
    if (!isAdmin && ADMIN_ONLY_TABS.has(activeTab)) {
      setActiveTab('shipments');
    }
  }, [token, isStaffOrAdmin, isAdmin, activeTab]);

  useEffect(() => {
    if (!token || !isStaffOrAdmin) return;
    if (activeTab === 'shipments') loadShipments();
  }, [token, isStaffOrAdmin, activeTab, loadShipments]);

  useEffect(() => {
    if (!token || !isAdmin) return;
    if (activeTab === 'products') loadProductsAndCategories();
    if (activeTab === 'staff') loadStaffUsers();
  }, [token, isAdmin, activeTab, loadProductsAndCategories, loadStaffUsers]);

  const filteredShipments = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return shipments.filter((s) => {
      if (typeFilter !== 'all' && s.shipmentType !== typeFilter) return false;
      if (statusFilter !== 'all' && s.status !== statusFilter) return false;
      if (!needle) return true;
      const haystack = [
        s.trackingCode,
        s.orderNumber,
        s.customerName,
        s.parcelRecipient,
        s.zoneLabel,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return haystack.includes(needle);
    });
  }, [shipments, query, typeFilter, statusFilter]);

  function handleRefresh() {
    if (activeTab === 'products' && isAdmin) return loadProductsAndCategories();
    if (activeTab === 'staff' && isAdmin) return loadStaffUsers();
    if (activeTab === 'parcelRates' && isAdmin) {
      setParcelRatesRefreshKey((k) => k + 1);
      return;
    }
    if (activeTab === 'blog') {
      setBlogRefreshKey((k) => k + 1);
      return;
    }
    if (activeTab === 'audit' && isAdmin) {
      setAuditRefreshKey((k) => k + 1);
      return;
    }
    return loadShipments();
  }

  async function handleInspectDetails(code) {
    const seq = ++detailsSeqRef.current;
    setDetailsModalOpen(true);
    setLoadingDetails(true);
    setSelectedDetails(null);
    try {
      const res = await fetch(
        `${API_URL}/api/admin/shipments/${encodeURIComponent(code)}/details`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      const data = await res.json().catch(() => ({}));
      if (!mountedRef.current || seq !== detailsSeqRef.current) return;
      if (!res.ok) throw new Error(data.error || 'Failed to load shipment details');
      setSelectedDetails(data.details);
    } catch (err) {
      if (!mountedRef.current || seq !== detailsSeqRef.current) return;
      toast.error(err.message);
      setDetailsModalOpen(false);
    } finally {
      if (mountedRef.current && seq === detailsSeqRef.current) {
        setLoadingDetails(false);
      }
    }
  }

  async function handleUpdatePayment(code, paymentStatus) {
    setSavingPayment(true);
    try {
      const res = await fetch(
        `${API_URL}/api/admin/shipments/${encodeURIComponent(code)}/payment`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ paymentStatus }),
        }
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Payment update failed');

      toast.success(`Payment marked as ${data.order.paymentStatus}`);
      setSelectedDetails((prev) =>
        prev ? { ...prev, paymentStatus: data.order.paymentStatus } : prev
      );
      loadShipments();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSavingPayment(false);
    }
  }

  async function handleSaveStatus(code) {
    try {
      const res = await fetch(
        `${API_URL}/api/admin/shipments/${encodeURIComponent(code)}/status`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ status: statusDrafts[code] }),
        }
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Update failed');

      toast.success(`${code} updated to ${data.shipment.status}`);
      loadShipments();
    } catch (err) {
      toast.error(err.message);
    }
  }

  const isRefreshing = loadingShipments || loadingProducts || loadingUsers;

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
      <SEO title="Staff Dispatch Console | ErrandBay" description="Internal operations view." noindex />

      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div className="flex items-center gap-3">
          <FiShield className="text-2xl text-slate-700" />
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Admin &amp; Staff Console</h1>
            <p className="text-sm text-slate-500">Excluded from indexing · JWT role-protected dispatch</p>
          </div>
        </div>

        {token && isStaffOrAdmin && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium bg-slate-100 text-slate-700 px-3 py-2 rounded-lg">
              {user?.fullName} ({user?.role})
            </span>
            <button
              type="button"
              onClick={handleRefresh}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium hover:bg-slate-50"
            >
              <FiRefreshCw className={isRefreshing ? 'animate-spin' : ''} />
              Refresh
            </button>
            <button
              type="button"
              onClick={logout}
              className="inline-flex items-center gap-2 rounded-lg bg-slate-900 text-white px-3.5 py-2 text-sm font-medium hover:bg-slate-800"
            >
              <FiLock /> Sign Out
            </button>
          </div>
        )}
      </div>

      {authLoading ? (
        <p className="text-slate-500">Checking session...</p>
      ) : !token || !isStaffOrAdmin ? (
        <StaffLoginCard />
      ) : (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-3">
            <button
              type="button"
              onClick={() => setActiveTab('shipments')}
              className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium ${
                activeTab === 'shipments'
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              <FiTruck /> Shipments ({filteredShipments.length})
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('blog')}
              className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium ${
                activeTab === 'blog'
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              <FiFileText /> Blog
            </button>

            {isAdmin && (
              <>
                <button
                  type="button"
                  onClick={() => setActiveTab('products')}
                  className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium ${
                    activeTab === 'products'
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  <FiBox /> Products ({products.length})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('parcelRates')}
                  className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium ${
                    activeTab === 'parcelRates'
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  <FiMapPin /> Parcel Rates &amp; Agents
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('staff')}
                  className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium ${
                    activeTab === 'staff'
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  <FiUserPlus /> Team &amp; Add Staff
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('audit')}
                  className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium ${
                    activeTab === 'audit'
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  <FiClock /> Audit Log
                </button>
              </>
            )}
          </div>

          {activeTab === 'shipments' ? (
            <div className="space-y-4">
              <ShipmentFilters
                query={query}
                typeFilter={typeFilter}
                statusFilter={statusFilter}
                onQueryChange={setQuery}
                onTypeChange={setTypeFilter}
                onStatusChange={setStatusFilter}
              />
              <ShipmentsTable
                shipments={filteredShipments}
                loading={loadingShipments}
                statusDrafts={statusDrafts}
                onStatusChange={(code, value) =>
                  setStatusDrafts((prev) => ({ ...prev, [code]: value }))
                }
                onSaveStatus={handleSaveStatus}
                onInspectDetails={handleInspectDetails}
              />
            </div>
          ) : activeTab === 'blog' ? (
            <AdminBlogTab
              key={blogRefreshKey}
              apiUrl={API_URL}
              token={token}
              isAdmin={isAdmin}
            />
          ) : activeTab === 'products' && isAdmin ? (
            <ProductsManagerSection
              apiUrl={API_URL}
              token={token}
              products={products}
              categories={categories}
              loading={loadingProducts}
              onChanged={loadProductsAndCategories}
            />
          ) : activeTab === 'parcelRates' && isAdmin ? (
            <AdminParcelRatesTab
              key={parcelRatesRefreshKey}
              apiUrl={API_URL}
              token={token}
            />
          ) : activeTab === 'staff' && isAdmin ? (
            <StaffManagerSection
              apiUrl={API_URL}
              token={token}
              staffUsers={staffUsers}
              loading={loadingUsers}
              onChanged={loadStaffUsers}
            />
          ) : activeTab === 'audit' && isAdmin ? (
            <AdminAuditLogTab
              key={auditRefreshKey}
              apiUrl={API_URL}
              token={token}
            />
          ) : (
            <div className="bg-white border border-slate-200 rounded-2xl p-6 text-sm text-slate-600">
              Admin access is required for this section. Showing shipments instead.
            </div>
          )}
        </div>
      )}

      {detailsModalOpen && (
        <ShipmentDetailsModal
          details={selectedDetails}
          loading={loadingDetails}
          savingPayment={savingPayment}
          onUpdatePayment={handleUpdatePayment}
          onClose={() => {
            detailsSeqRef.current += 1;
            setDetailsModalOpen(false);
            setLoadingDetails(false);
            setSelectedDetails(null);
          }}
        />
      )}
    </main>
  );
}