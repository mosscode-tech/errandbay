import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "react-toastify";
import { FiMapPin, FiPlus, FiRefreshCw, FiTruck } from "react-icons/fi";

const SERVICE_MODES = [
  "AGENT_TO_AGENT",
  "AGENT_TO_DOOR",
  "DOOR_TO_AGENT",
  "DOOR_TO_DOOR",
];

export default function AdminParcelRatesTab({ apiUrl, token }) {
  const [subTab, setSubTab] = useState("rates");
  const [loading, setLoading] = useState(false);

  const [rates, setRates] = useState([]);
  const [zones, setZones] = useState([]);
  const [sizeTiers, setSizeTiers] = useState([]);
  const [agents, setAgents] = useState([]);

  const [rateForm, setRateForm] = useState({
    originZoneId: "",
    destinationZoneId: "",
    sizeTierId: "",
    serviceMode: "AGENT_TO_AGENT",
    baseFeeKes: "250",
    agentHandlingFeeKes: "0",
    estimatedHours: "24",
  });

  const [zoneForm, setZoneForm] = useState({ code: "", name: "", county: "" });
  const [editingZoneId, setEditingZoneId] = useState(null);

  const [agentForm, setAgentForm] = useState({
    zoneId: "",
    code: "",
    businessName: "",
    contactName: "",
    phone: "",
    addressLine: "",
    landmark: "",
    commissionPct: "15",
    supportsDropoff: true,
    supportsPickup: true,
  });

  const loadSeqRef = useRef(0);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      loadSeqRef.current += 1;
    };
  }, []);

  const loadAll = useCallback(async () => {
    if (!token) return;
    const seq = ++loadSeqRef.current;
    setLoading(true);
    try {
      const [ratesRes, agentsRes] = await Promise.all([
        fetch(`${apiUrl}/api/admin/parcel-rates`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
        fetch(`${apiUrl}/api/admin/agents`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
      ]);
      const ratesData = await ratesRes.json().catch(() => ({}));
      const agentsData = await agentsRes.json().catch(() => ({}));
      if (!mountedRef.current || seq !== loadSeqRef.current) return;
      if (!ratesRes.ok)
        throw new Error(ratesData.error || "Failed to load parcel rates");
      if (!agentsRes.ok)
        throw new Error(agentsData.error || "Failed to load agents");

      setRates(ratesData.rates || []);
      setZones(ratesData.zones || []);
      setSizeTiers(ratesData.sizeTiers || []);
      setAgents(agentsData.agents || []);

      if (ratesData.zones?.[0]?.id) {
        setRateForm((prev) => ({
          ...prev,
          originZoneId: prev.originZoneId || ratesData.zones[0].id,
          destinationZoneId: prev.destinationZoneId || ratesData.zones[0].id,
          sizeTierId: prev.sizeTierId || ratesData.sizeTiers?.[0]?.id || "",
        }));
        setAgentForm((prev) => ({
          ...prev,
          zoneId: prev.zoneId || ratesData.zones[0].id,
        }));
      }
    } catch (err) {
      if (mountedRef.current && seq === loadSeqRef.current) {
        toast.error(err.message);
      }
    } finally {
      if (mountedRef.current && seq === loadSeqRef.current) {
        setLoading(false);
      }
    }
  }, [apiUrl, token]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  async function handleSaveRate(e) {
    e.preventDefault();
    try {
      const res = await fetch(`${apiUrl}/api/admin/parcel-rates`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...rateForm,
          baseFeeKes: Number(rateForm.baseFeeKes),
          agentHandlingFeeKes: Number(rateForm.agentHandlingFeeKes),
          estimatedHours: Number(rateForm.estimatedHours),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!mountedRef.current) return;
      if (!res.ok) throw new Error(data.error || "Failed to save rate");
      toast.success("Route rate saved");
      loadAll();
    } catch (err) {
      if (mountedRef.current) toast.error(err.message);
    }
  }

  async function handleToggleRateActive(rate) {
    try {
      const res = await fetch(`${apiUrl}/api/admin/parcel-rates/${rate.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ isActive: !rate.isActive }),
      });
      const data = await res.json().catch(() => ({}));
      if (!mountedRef.current) return;
      if (!res.ok) throw new Error(data.error || "Failed to update rate");
      loadAll();
    } catch (err) {
      if (mountedRef.current) toast.error(err.message);
    }
  }

  async function handleCreateAgent(e) {
    e.preventDefault();
    try {
      const res = await fetch(`${apiUrl}/api/admin/agents`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...agentForm,
          commissionPct: Number(agentForm.commissionPct),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!mountedRef.current) return;
      if (!res.ok) throw new Error(data.error || "Failed to add agent");
      toast.success(`Added agent ${data.agent.code}`);
      setAgentForm((prev) => ({
        ...prev,
        code: "",
        businessName: "",
        contactName: "",
        phone: "",
        addressLine: "",
        landmark: "",
      }));
      loadAll();
    } catch (err) {
      if (mountedRef.current) toast.error(err.message);
    }
  }

  async function handleToggleAgentActive(agent) {
    try {
      const res = await fetch(`${apiUrl}/api/admin/agents/${agent.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ isActive: !agent.isActive }),
      });
      const data = await res.json().catch(() => ({}));
      if (!mountedRef.current) return;
      if (!res.ok) throw new Error(data.error || "Failed to update agent");
      loadAll();
    } catch (err) {
      if (mountedRef.current) toast.error(err.message);
    }
  }

  async function handleSaveZone(e) {
    e.preventDefault();
    try {
      const url = editingZoneId
        ? `${apiUrl}/api/admin/zones/${editingZoneId}`
        : `${apiUrl}/api/admin/zones`;
      const method = editingZoneId ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(zoneForm),
      });
      const data = await res.json().catch(() => ({}));
      if (!mountedRef.current) return;
      if (!res.ok) throw new Error(data.error || "Failed to save destination");

      toast.success(
        editingZoneId ? "Destination updated" : `Added ${data.zone.name}`,
      );
      setZoneForm({ code: "", name: "", county: "" });
      setEditingZoneId(null);
      loadAll();
    } catch (err) {
      if (mountedRef.current) toast.error(err.message);
    }
  }

  async function handleToggleZoneActive(zone) {
    try {
      const res = await fetch(`${apiUrl}/api/admin/zones/${zone.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ isActive: !zone.isActive }),
      });
      const data = await res.json().catch(() => ({}));
      if (!mountedRef.current) return;
      if (!res.ok)
        throw new Error(data.error || "Failed to update destination");
      loadAll();
    } catch (err) {
      if (mountedRef.current) toast.error(err.message);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSubTab("rates")}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium ${
              subTab === "rates"
                ? "bg-slate-900 text-white"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            }`}
          >
            <FiTruck /> Route &amp; Size Rates ({rates.length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab("agents")}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium ${
              subTab === "agents"
                ? "bg-slate-900 text-white"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            }`}
          >
            <FiMapPin /> Pickup &amp; Drop-off Agents ({agents.length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab("zones")}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium ${
              subTab === "zones"
                ? "bg-slate-900 text-white"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            }`}
          >
            <FiMapPin /> Destinations ({zones.length})
          </button>
        </div>

        <button
          type="button"
          onClick={loadAll}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 px-3 py-2 text-xs font-medium hover:bg-slate-50"
        >
          <FiRefreshCw className={loading ? "animate-spin" : ""} /> Refresh
        </button>
      </div>

      {subTab === "rates" ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <form
            onSubmit={handleSaveRate}
            className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-5 space-y-3"
          >
            <h3 className="font-semibold text-slate-900 flex items-center gap-2">
              <FiPlus /> Upsert Route Rate
            </h3>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Origin Zone
              </label>
              <select
                required
                value={rateForm.originZoneId}
                onChange={(e) =>
                  setRateForm((p) => ({ ...p, originZoneId: e.target.value }))
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
              >
                {zones.map((z) => (
                  <option key={z.id} value={z.id}>
                    {z.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Destination Zone
              </label>
              <select
                required
                value={rateForm.destinationZoneId}
                onChange={(e) =>
                  setRateForm((p) => ({
                    ...p,
                    destinationZoneId: e.target.value,
                  }))
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
              >
                {zones.map((z) => (
                  <option key={z.id} value={z.id}>
                    {z.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Size Tier
                </label>
                <select
                  required
                  value={rateForm.sizeTierId}
                  onChange={(e) =>
                    setRateForm((p) => ({ ...p, sizeTierId: e.target.value }))
                  }
                  className="w-full rounded-lg border border-slate-300 px-2.5 py-2 text-sm bg-white"
                >
                  {sizeTiers.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.code}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Service Mode
                </label>
                <select
                  value={rateForm.serviceMode}
                  onChange={(e) =>
                    setRateForm((p) => ({ ...p, serviceMode: e.target.value }))
                  }
                  className="w-full rounded-lg border border-slate-300 px-2.5 py-2 text-sm bg-white"
                >
                  {SERVICE_MODES.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Base KES
                </label>
                <input
                  type="number"
                  min="0"
                  required
                  value={rateForm.baseFeeKes}
                  onChange={(e) =>
                    setRateForm((p) => ({ ...p, baseFeeKes: e.target.value }))
                  }
                  className="w-full rounded-lg border border-slate-300 px-2.5 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Handling
                </label>
                <input
                  type="number"
                  min="0"
                  value={rateForm.agentHandlingFeeKes}
                  onChange={(e) =>
                    setRateForm((p) => ({
                      ...p,
                      agentHandlingFeeKes: e.target.value,
                    }))
                  }
                  className="w-full rounded-lg border border-slate-300 px-2.5 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  ETA (hrs)
                </label>
                <input
                  type="number"
                  min="1"
                  value={rateForm.estimatedHours}
                  onChange={(e) =>
                    setRateForm((p) => ({
                      ...p,
                      estimatedHours: e.target.value,
                    }))
                  }
                  className="w-full rounded-lg border border-slate-300 px-2.5 py-2 text-sm"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full rounded-lg bg-slate-900 text-white py-2.5 text-sm font-medium hover:bg-slate-800"
            >
              Save Route Rate
            </button>
          </form>

          <div className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500 border-b border-slate-200">
                  <tr>
                    <th className="px-4 py-3">Route</th>
                    <th className="px-4 py-3">Size / Mode</th>
                    <th className="px-4 py-3">Base Fee</th>
                    <th className="px-4 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {rates.length === 0 ? (
                    <tr>
                      <td
                        colSpan={4}
                        className="px-4 py-8 text-center text-slate-500"
                      >
                        No route rates configured yet.
                      </td>
                    </tr>
                  ) : (
                    rates.map((r) => (
                      <tr key={r.id} className="hover:bg-slate-50/70">
                        <td className="px-4 py-3 font-medium text-slate-900">
                          {r.originZoneName} &rarr; {r.destinationZoneName}
                        </td>
                        <td className="px-4 py-3 text-xs text-slate-600">
                          <span className="font-semibold text-slate-800">
                            {r.sizeCode}
                          </span>{" "}
                          · {r.serviceMode}
                        </td>
                        <td className="px-4 py-3 tabular-nums font-semibold">
                          KES{" "}
                          {(
                            Number(r.baseFeeKes) + Number(r.agentHandlingFeeKes)
                          ).toLocaleString()}
                        </td>
                        <td className="px-4 py-3">
                          <button
                            type="button"
                            onClick={() => handleToggleRateActive(r)}
                            className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                              r.isActive
                                ? "bg-emerald-50 text-emerald-700"
                                : "bg-amber-50 text-amber-700"
                            }`}
                          >
                            {r.isActive ? "Active" : "Paused"}
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : subTab === "zones" ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <form
            onSubmit={handleSaveZone}
            className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-5 space-y-3"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-slate-900 flex items-center gap-2">
                <FiPlus />
                {editingZoneId ? "Edit Destination" : "Add Destination"}
              </h3>
              {editingZoneId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingZoneId(null);
                    setZoneForm({ code: "", name: "", county: "" });
                  }}
                  className="text-xs text-slate-500 hover:text-slate-900"
                >
                  Cancel
                </button>
              )}
            </div>

            <input
              type="text"
              required
              disabled={Boolean(editingZoneId)}
              placeholder="Code (e.g. THIKA_TOWN)"
              value={zoneForm.code}
              onChange={(e) =>
                setZoneForm((p) => ({ ...p, code: e.target.value }))
              }
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm disabled:bg-slate-100"
            />
            <input
              type="text"
              required
              placeholder="Display Name (e.g. Thika Town)"
              value={zoneForm.name}
              onChange={(e) =>
                setZoneForm((p) => ({ ...p, name: e.target.value }))
              }
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              type="text"
              required
              placeholder="County (e.g. Kiambu)"
              value={zoneForm.county}
              onChange={(e) =>
                setZoneForm((p) => ({ ...p, county: e.target.value }))
              }
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />

            <button
              type="submit"
              className="w-full rounded-lg bg-slate-900 text-white py-2.5 text-sm font-medium hover:bg-slate-800"
            >
              {editingZoneId ? "Save Changes" : "Add Destination"}
            </button>
          </form>

          <div className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500 border-b border-slate-200">
                  <tr>
                    <th className="px-4 py-3">Code</th>
                    <th className="px-4 py-3">Destination</th>
                    <th className="px-4 py-3">County</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {zones.length === 0 ? (
                    <tr>
                      <td
                        colSpan={5}
                        className="px-4 py-8 text-center text-slate-500"
                      >
                        No destinations configured yet.
                      </td>
                    </tr>
                  ) : (
                    zones.map((z) => (
                      <tr key={z.id} className="hover:bg-slate-50/70">
                        <td className="px-4 py-3 font-mono text-xs text-slate-600">
                          {z.code}
                        </td>
                        <td className="px-4 py-3 font-medium text-slate-900">
                          {z.name}
                        </td>
                        <td className="px-4 py-3 text-slate-600">{z.county}</td>
                        <td className="px-4 py-3">
                          <button
                            type="button"
                            onClick={() => handleToggleZoneActive(z)}
                            className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                              z.isActive
                                ? "bg-emerald-50 text-emerald-700"
                                : "bg-amber-50 text-amber-700"
                            }`}
                          >
                            {z.isActive ? "Active" : "Paused"}
                          </button>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingZoneId(z.id);
                              setZoneForm({
                                code: z.code,
                                name: z.name,
                                county: z.county,
                              });
                            }}
                            className="text-xs font-medium text-slate-700 hover:underline"
                          >
                            Edit
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <form
            onSubmit={handleCreateAgent}
            className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-5 space-y-3"
          >
            <h3 className="font-semibold text-slate-900 flex items-center gap-2">
              <FiPlus /> Add Pickup / Drop-off Agent
            </h3>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Zone
              </label>
              <select
                required
                value={agentForm.zoneId}
                onChange={(e) =>
                  setAgentForm((p) => ({ ...p, zoneId: e.target.value }))
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
              >
                {zones.map((z) => (
                  <option key={z.id} value={z.id}>
                    {z.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Agent Code
                </label>
                <input
                  type="text"
                  placeholder="AGT-NRB-005"
                  value={agentForm.code}
                  onChange={(e) =>
                    setAgentForm((p) => ({ ...p, code: e.target.value }))
                  }
                  className="w-full rounded-lg border border-slate-300 px-2.5 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Commission %
                </label>
                <input
                  type="number"
                  min="0"
                  max="50"
                  step="0.5"
                  value={agentForm.commissionPct}
                  onChange={(e) =>
                    setAgentForm((p) => ({
                      ...p,
                      commissionPct: e.target.value,
                    }))
                  }
                  className="w-full rounded-lg border border-slate-300 px-2.5 py-2 text-sm"
                />
              </div>
            </div>

            <input
              type="text"
              required
              placeholder="Business / Shop Name"
              value={agentForm.businessName}
              onChange={(e) =>
                setAgentForm((p) => ({ ...p, businessName: e.target.value }))
              }
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              type="text"
              placeholder="Contact Person"
              value={agentForm.contactName}
              onChange={(e) =>
                setAgentForm((p) => ({ ...p, contactName: e.target.value }))
              }
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              type="text"
              required
              placeholder="Phone (e.g. 0712345678)"
              value={agentForm.phone}
              onChange={(e) =>
                setAgentForm((p) => ({ ...p, phone: e.target.value }))
              }
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              type="text"
              required
              placeholder="Street / Building / Stall"
              value={agentForm.addressLine}
              onChange={(e) =>
                setAgentForm((p) => ({ ...p, addressLine: e.target.value }))
              }
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              type="text"
              placeholder="Landmark (optional)"
              value={agentForm.landmark}
              onChange={(e) =>
                setAgentForm((p) => ({ ...p, landmark: e.target.value }))
              }
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />

            <div className="flex gap-4 text-xs text-slate-700 pt-1">
              <label className="flex items-center gap-1.5">
                <input
                  type="checkbox"
                  checked={agentForm.supportsDropoff}
                  onChange={(e) =>
                    setAgentForm((p) => ({
                      ...p,
                      supportsDropoff: e.target.checked,
                    }))
                  }
                />
                Accepts Drop-offs
              </label>
              <label className="flex items-center gap-1.5">
                <input
                  type="checkbox"
                  checked={agentForm.supportsPickup}
                  onChange={(e) =>
                    setAgentForm((p) => ({
                      ...p,
                      supportsPickup: e.target.checked,
                    }))
                  }
                />
                Offers Pickups
              </label>
            </div>

            <button
              type="submit"
              className="w-full rounded-lg bg-slate-900 text-white py-2.5 text-sm font-medium hover:bg-slate-800"
            >
              Add Agent Point
            </button>
          </form>

          <div className="lg:col-span-8 space-y-3">
            {agents.length === 0 ? (
              <div className="bg-white border border-dashed border-slate-300 rounded-2xl p-8 text-center text-sm text-slate-500">
                No pickup/drop-off agents added yet.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {agents.map((a) => (
                  <div
                    key={a.id}
                    className="bg-white border border-slate-200 rounded-2xl p-4 space-y-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                          {a.code} · {a.zoneName}
                        </p>
                        <h4 className="font-semibold text-sm text-slate-900 truncate">
                          {a.businessName}
                        </h4>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleToggleAgentActive(a)}
                        className={`shrink-0 text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                          a.isActive
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-amber-50 text-amber-700"
                        }`}
                      >
                        {a.isActive ? "Active" : "Paused"}
                      </button>
                    </div>
                    <p className="text-xs text-slate-600">{a.addressLine}</p>
                    <p className="text-xs text-slate-500">
                      {a.phone} · {a.commissionPct}% comm.
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}