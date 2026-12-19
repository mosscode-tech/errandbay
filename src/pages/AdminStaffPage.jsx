import { useCallback, useEffect, useMemo, useState } from 'react';
import { toast } from 'react-toastify';
import { FiBox, FiLock, FiRefreshCw, FiShield, FiTruck, FiUserPlus } from 'react-icons/fi';
import SEO from '../components/SEO.jsx';
import StaffLoginCard from '../components/admin/StaffLoginCard.jsx';
import ShipmentFilters from '../components/admin/ShipmentFilters.jsx';
import ShipmentsTable from '../components/admin/ShipmentsTable.jsx';
import ShipmentDetailsModal from '../components/admin/ShipmentDetailsModal.jsx';
import ProductsManagerSection from '../components/admin/ProductsManagerSection.jsx';
import StaffManagerSection from '../components/admin/StaffManagerSection.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/$/, '');

export default function AdminStaffPage() {
  const { token, user, loading: authLoading, isStaffOrAdmin, isAdmin, logout } = useAuth();

  const [activeTab, setActiveTab] = useState('shipments');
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

  const loadShipments = useCallback(async () => {
    if (!token || !isStaffOrAdmin) return;
    setLoadingShipments(true);
    try {
      const res = await fetch(`${API_URL}/api/admin/shipments`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Failed to load shipments');

      const list = data.shipments || [];
      setShipments(list);
      const nextStatuses = {};
      for (const s of list) nextStatuses[s.trackingCode] = s.status;
      setStatusDrafts(nextStatuses);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoadingShipments(false);
    }
  }, [token, isStaffOrAdmin]);

  const loadProductsAndCategories = useCallback(async () => {
    if (!token || !isAdmin) return;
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
      if (!prodRes.ok) throw new Error(prodData.error || 'Failed to load products');
      if (!catRes.ok) throw new Error(catData.error || 'Failed to load categories');
      setProducts(prodData.products || []);
      setCategories(catData.categories || []);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoadingProducts(false);
    }
  }, [token, isAdmin]);

  const loadStaffUsers = useCallback(async () => {
    if (!token || !isAdmin) return;
    setLoadingUsers(true);
    try {
      const res = await fetch(`${API_URL}/api/admin/users`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Failed to load staff users');
      setStaffUsers(data.users || []);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoadingUsers(false);
    }
  }, [token, isAdmin]);

  useEffect(() => {
    if (token && isStaffOrAdmin) loadShipments();
    else setShipments([]);
  }, [token, isStaffOrAdmin, loadShipments]);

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
    if (activeTab === 'products') return loadProductsAndCategories();
    if (activeTab === 'staff') return loadStaffUsers();
    return loadShipments();
  }

  async function handleInspectDetails(code) {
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
      if (!res.ok) throw new Error(data.error || 'Failed to load shipment details');
      setSelectedDetails(data.details);
    } catch (err) {
      toast.error(err.message);
      setDetailsModalOpen(false);
    } finally {
      setLoadingDetails(false);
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
                  onClick={() => setActiveTab('staff')}
                  className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium ${
                    activeTab === 'staff'
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  <FiUserPlus /> Team &amp; Add Staff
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
          ) : activeTab === 'products' ? (
            <ProductsManagerSection
              apiUrl={API_URL}
              token={token}
              products={products}
              categories={categories}
              loading={loadingProducts}
              onChanged={loadProductsAndCategories}
            />
          ) : (
            <StaffManagerSection
              apiUrl={API_URL}
              token={token}
              staffUsers={staffUsers}
              loading={loadingUsers}
              onChanged={loadStaffUsers}
            />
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
            setDetailsModalOpen(false);
            setSelectedDetails(null);
          }}
        />
      )}
    </main>
  );
}