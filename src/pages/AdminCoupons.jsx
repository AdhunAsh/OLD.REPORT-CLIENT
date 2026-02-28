import React, { useEffect, useState } from "react";
import { useAuth } from "@clerk/clerk-react";
import axiosInstance from "../axios";
import { toast } from "react-toastify";
import Title from "../components/Title";
import {
    Plus,
    Pencil,
    Trash2,
    X,
    Loader2,
    AlertTriangle,
} from "lucide-react";

// ─── helpers ────────────────────────────────────────────────────────────────
const fmt = (val, prefix = "₹") =>
    val == null ? "—" : `${prefix}${Number(val).toLocaleString("en-IN")}`;

const EMPTY_FORM = {
    code: "",
    discount_type: "flat",
    discount_value: "",
    max_discount_cap: "",
    min_order_amount: "",
    max_order_amount: "",
    max_uses: "",
    max_uses_per_user: "",
    is_active: true,
};

// ─── Live Preview ────────────────────────────────────────────────────────────
const LivePreview = ({ form }) => {
    const { discount_type, discount_value, max_discount_cap, min_order_amount, max_order_amount } = form;
    if (!discount_value) return null;

    let desc = "";
    if (discount_type === "flat") {
        desc = `₹${discount_value} off`;
    } else {
        desc = `${discount_value}% off${max_discount_cap ? `, max ₹${max_discount_cap} discount` : ""}`;
    }

    const minAmt = min_order_amount ? `₹${min_order_amount}` : "any amount";
    const maxAmt = max_order_amount ? ` – ₹${max_order_amount}` : "";
    const range = `Applicable on orders from ${minAmt}${maxAmt}.`;

    return (
        <div className="mt-3 p-3 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-600 italic">
            ✨ {desc}. {range}
        </div>
    );
};

// ─── Status Toggle ───────────────────────────────────────────────────────────
const StatusToggle = ({ coupon, onToggle }) => (
    <button
        onClick={() => onToggle(coupon)}
        className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${
            coupon.is_active ? "bg-black" : "bg-gray-300"
        }`}
        aria-label="Toggle active status"
    >
        <span
            className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow transition-transform ${
                coupon.is_active ? "translate-x-4" : "translate-x-1"
            }`}
        />
    </button>
);

// ─── Modal ───────────────────────────────────────────────────────────────────
const CouponModal = ({ initial, onClose, onSave }) => {
    const [form, setForm] = useState(initial ?? EMPTY_FORM);
    const [saving, setSaving] = useState(false);
    const [fieldError, setFieldError] = useState("");

    const isEdit = !!initial?.id;

    const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

    const handleSubmit = async (e) => {
        e.preventDefault();
        setFieldError("");

        // Validation
        if (!form.code.trim()) return setFieldError("Code is required.");
        if (!form.discount_value || Number(form.discount_value) <= 0)
            return setFieldError("Discount value must be > 0.");
        if (form.discount_type === "percentage" && Number(form.discount_value) > 100)
            return setFieldError("Percentage discount cannot exceed 100.");
        if (
            form.max_order_amount &&
            form.min_order_amount &&
            Number(form.max_order_amount) < Number(form.min_order_amount)
        )
            return setFieldError("Max order amount must be ≥ min order amount.");

        setSaving(true);
        await onSave(form);
        setSaving(false);
    };

    const inputCls =
        "w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-black";
    const labelCls = "block text-xs font-medium text-gray-700 mb-1";

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                {/* Header */}
                <div className="flex items-center justify-between px-6 py-4 border-b">
                    <h2 className="text-lg font-semibold">{isEdit ? "Edit Coupon" : "Create Coupon"}</h2>
                    <button onClick={onClose} className="p-1 hover:bg-gray-100 rounded-full transition-colors">
                        <X size={18} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="px-6 py-5 space-y-5">
                    {/* Code */}
                    <div>
                        <label className={labelCls}>Code *</label>
                        <input
                            className={`${inputCls} font-mono tracking-widest uppercase`}
                            placeholder="e.g. SAVE20"
                            value={form.code}
                            onChange={(e) => set("code", e.target.value.toUpperCase().replace(/[^A-Z0-9-]/g, ""))}
                            required
                        />
                    </div>

                    {/* Type + Value */}
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className={labelCls}>Discount Type *</label>
                            <select
                                className={inputCls}
                                value={form.discount_type}
                                onChange={(e) => set("discount_type", e.target.value)}
                            >
                                <option value="flat">Flat Amount</option>
                                <option value="percentage">Percentage</option>
                            </select>
                        </div>
                        <div>
                            <label className={labelCls}>
                                Discount Value * {form.discount_type === "percentage" ? "(max 100)" : "(₹)"}
                            </label>
                            <input
                                type="number"
                                min="0.01"
                                max={form.discount_type === "percentage" ? 100 : undefined}
                                step="0.01"
                                className={inputCls}
                                placeholder="0"
                                value={form.discount_value}
                                onChange={(e) => set("discount_value", e.target.value)}
                                required
                            />
                        </div>
                    </div>

                    {/* Max Discount Cap — only for percentage */}
                    {form.discount_type === "percentage" && (
                        <div>
                            <label className={labelCls}>Max Discount Cap (₹) — optional</label>
                            <input
                                type="number"
                                min="0"
                                className={inputCls}
                                placeholder="Leave blank for no cap"
                                value={form.max_discount_cap}
                                onChange={(e) => set("max_discount_cap", e.target.value)}
                            />
                        </div>
                    )}

                    {/* Order amount range */}
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className={labelCls}>Min Order Amount (₹)</label>
                            <input
                                type="number"
                                min="0"
                                className={inputCls}
                                placeholder="0"
                                value={form.min_order_amount}
                                onChange={(e) => set("min_order_amount", e.target.value)}
                            />
                        </div>
                        <div>
                            <label className={labelCls}>Max Order Amount (₹) — optional</label>
                            <input
                                type="number"
                                min="0"
                                className={inputCls}
                                placeholder="No limit"
                                value={form.max_order_amount}
                                onChange={(e) => set("max_order_amount", e.target.value)}
                            />
                        </div>
                    </div>

                    {/* Usage limits */}
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className={labelCls}>Global Usage Limit (0 = unlimited)</label>
                            <input
                                type="number"
                                min="0"
                                className={inputCls}
                                placeholder="0"
                                value={form.max_uses}
                                onChange={(e) => set("max_uses", e.target.value)}
                            />
                        </div>
                        <div>
                            <label className={labelCls}>Per-User Limit (0 = unlimited)</label>
                            <input
                                type="number"
                                min="0"
                                className={inputCls}
                                placeholder="0"
                                value={form.max_uses_per_user}
                                onChange={(e) => set("max_uses_per_user", e.target.value)}
                            />
                        </div>
                    </div>

                    {/* Active toggle */}
                    <div className="flex items-center gap-3">
                        <button
                            type="button"
                            onClick={() => set("is_active", !form.is_active)}
                            className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${
                                form.is_active ? "bg-black" : "bg-gray-300"
                            }`}
                        >
                            <span
                                className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow transition-transform ${
                                    form.is_active ? "translate-x-4" : "translate-x-1"
                                }`}
                            />
                        </button>
                        <span className="text-sm text-gray-700">Active</span>
                    </div>

                    {/* Live preview */}
                    <LivePreview form={form} />

                    {fieldError && (
                        <p className="text-sm text-red-600 flex items-center gap-1">
                            <AlertTriangle size={14} /> {fieldError}
                        </p>
                    )}

                    {/* Actions */}
                    <div className="flex justify-end gap-3 pt-2">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-4 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={saving}
                            className="px-6 py-2 text-sm bg-black text-white rounded-lg hover:bg-gray-800 disabled:opacity-50 transition-colors flex items-center gap-2"
                        >
                            {saving && <Loader2 size={14} className="animate-spin" />}
                            {isEdit ? "Save Changes" : "Create Coupon"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

// ─── Delete Confirm ──────────────────────────────────────────────────────────
const DeleteDialog = ({ coupon, onClose, onConfirm, deleting }) => (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6">
            <div className="flex items-start gap-3 mb-4">
                <div className="p-2 bg-red-100 rounded-full">
                    <AlertTriangle size={20} className="text-red-600" />
                </div>
                <div>
                    <h3 className="font-semibold text-gray-900">Delete Coupon</h3>
                    <p className="text-sm text-gray-600 mt-1">
                        Are you sure you want to delete coupon{" "}
                        <span className="font-mono font-bold">{coupon.code}</span>? This action cannot be undone.
                    </p>
                </div>
            </div>
            <div className="flex justify-end gap-3">
                <button
                    onClick={onClose}
                    className="px-4 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                >
                    Cancel
                </button>
                <button
                    onClick={onConfirm}
                    disabled={deleting}
                    className="px-5 py-2 text-sm bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 transition-colors flex items-center gap-2"
                >
                    {deleting && <Loader2 size={14} className="animate-spin" />}
                    Delete
                </button>
            </div>
        </div>
    </div>
);

// ─── Main Page ───────────────────────────────────────────────────────────────
const AdminCoupons = () => {
    const { getToken } = useAuth();
    const [coupons, setCoupons] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editCoupon, setEditCoupon] = useState(null);
    const [deleteCoupon, setDeleteCoupon] = useState(null);
    const [deleting, setDeleting] = useState(false);

    const authHeaders = async () => {
        const token = await getToken();
        return { Authorization: `Bearer ${token}` };
    };

    const fetchCoupons = async () => {
        setLoading(true);
        try {
            const headers = await authHeaders();
            const res = await axiosInstance.get("/coupons/", { headers });
            setCoupons(res.data ?? []);
        } catch {
            toast.error("Failed to load coupons.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchCoupons(); }, []);

    const handleSave = async (form) => {
        const headers = await authHeaders();
        const payload = {
            code: form.code,
            discount_type: form.discount_type,
            discount_value: Number(form.discount_value),
            is_active: form.is_active,
            ...(form.max_discount_cap !== "" && { max_discount_cap: Number(form.max_discount_cap) }),
            ...(form.min_order_amount !== "" && { min_order_amount: Number(form.min_order_amount) }),
            ...(form.max_order_amount !== "" && { max_order_amount: Number(form.max_order_amount) }),
            ...(form.max_uses !== "" && { max_uses: Number(form.max_uses) }),
            ...(form.max_uses_per_user !== "" && { max_uses_per_user: Number(form.max_uses_per_user) }),
        };

        try {
            if (form.id) {
                await axiosInstance.put(`/coupons/${form.id}/`, payload, { headers });
                toast.success("Coupon updated.");
            } else {
                await axiosInstance.post("/coupons/", payload, { headers });
                toast.success("Coupon created.");
            }
            setShowModal(false);
            setEditCoupon(null);
            fetchCoupons();
        } catch (err) {
            const msg = err.response?.data?.detail || err.response?.data?.message || "Failed to save coupon.";
            if (msg.toLowerCase().includes("already exists") || msg.toLowerCase().includes("unique")) {
                toast.error("A coupon with this code already exists.");
            } else {
                toast.error(msg);
            }
        }
    };

    const handleToggle = async (coupon) => {
        try {
            const headers = await authHeaders();
            await axiosInstance.put(`/coupons/${coupon.id}/`, { is_active: !coupon.is_active }, { headers });
            setCoupons((prev) =>
                prev.map((c) => (c.id === coupon.id ? { ...c, is_active: !c.is_active } : c))
            );
        } catch {
            toast.error("Failed to update status.");
        }
    };

    const handleDelete = async () => {
        setDeleting(true);
        try {
            const headers = await authHeaders();
            await axiosInstance.delete(`/coupons/${deleteCoupon.id}/`, { headers });
            toast.success("Coupon deleted.");
            setDeleteCoupon(null);
            fetchCoupons();
        } catch {
            toast.error("Failed to delete coupon.");
        } finally {
            setDeleting(false);
        }
    };

    const openCreate = () => { setEditCoupon(null); setShowModal(true); };
    const openEdit = (c) => { setEditCoupon(c); setShowModal(true); };

    const typeBadge = (type) =>
        type === "flat" ? (
            <span className="inline-block px-2 py-0.5 text-xs font-semibold bg-blue-100 text-blue-700 rounded-full">
                flat
            </span>
        ) : (
            <span className="inline-block px-2 py-0.5 text-xs font-semibold bg-purple-100 text-purple-700 rounded-full">
                %
            </span>
        );

    const dispValue = (c) =>
        c.discount_type === "flat" ? `₹${c.discount_value}` : `${c.discount_value}%`;

    const dispUsed = (c) => {
        const max = c.max_uses === 0 ? "∞" : c.max_uses;
        return `${c.times_used} / ${max}`;
    };

    return (
        <div className="pt-10 min-h-[80vh]">
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
                <div className="text-2xl">
                    <Title text1={"COUPON"} text2={"MANAGEMENT"} />
                </div>
                <button
                    onClick={openCreate}
                    className="flex items-center gap-2 bg-black text-white px-4 py-2 rounded-lg text-sm hover:bg-gray-800 transition-colors"
                >
                    <Plus size={16} />
                    Create Coupon
                </button>
            </div>

            {/* Table */}
            {loading ? (
                <div className="flex justify-center py-20">
                    <Loader2 size={28} className="animate-spin text-gray-400" />
                </div>
            ) : coupons.length === 0 ? (
                <p className="text-center text-gray-500 py-16">No coupons yet. Create one!</p>
            ) : (
                <div className="overflow-x-auto rounded-xl border border-gray-200">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="bg-gray-50 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                                <th className="px-4 py-3">Code</th>
                                <th className="px-4 py-3">Type</th>
                                <th className="px-4 py-3">Value</th>
                                <th className="px-4 py-3">Cap</th>
                                <th className="px-4 py-3">Min Order</th>
                                <th className="px-4 py-3">Max Order</th>
                                <th className="px-4 py-3">Max Uses</th>
                                <th className="px-4 py-3">Per User</th>
                                <th className="px-4 py-3">Used</th>
                                <th className="px-4 py-3">Status</th>
                                <th className="px-4 py-3">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {coupons.map((c) => (
                                <tr key={c.id} className="hover:bg-gray-50 transition-colors">
                                    <td className="px-4 py-3 font-mono font-semibold tracking-wider">{c.code}</td>
                                    <td className="px-4 py-3">{typeBadge(c.discount_type)}</td>
                                    <td className="px-4 py-3">{dispValue(c)}</td>
                                    <td className="px-4 py-3">{fmt(c.max_discount_cap)}</td>
                                    <td className="px-4 py-3">{fmt(c.min_order_amount)}</td>
                                    <td className="px-4 py-3">{fmt(c.max_order_amount)}</td>
                                    <td className="px-4 py-3">
                                        {c.max_uses === 0 ? "Unlimited" : c.max_uses}
                                    </td>
                                    <td className="px-4 py-3">
                                        {c.max_uses_per_user === 0 ? "Unlimited" : c.max_uses_per_user}
                                    </td>
                                    <td className="px-4 py-3 text-gray-500">{dispUsed(c)}</td>
                                    <td className="px-4 py-3">
                                        <StatusToggle coupon={c} onToggle={handleToggle} />
                                    </td>
                                    <td className="px-4 py-3">
                                        <div className="flex items-center gap-2">
                                            <button
                                                onClick={() => openEdit(c)}
                                                className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors text-gray-600 hover:text-black"
                                                aria-label="Edit"
                                            >
                                                <Pencil size={14} />
                                            </button>
                                            <button
                                                onClick={() => setDeleteCoupon(c)}
                                                className="p-1.5 hover:bg-red-50 rounded-lg transition-colors text-gray-400 hover:text-red-600"
                                                aria-label="Delete"
                                            >
                                                <Trash2 size={14} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Modals */}
            {showModal && (
                <CouponModal
                    initial={editCoupon}
                    onClose={() => { setShowModal(false); setEditCoupon(null); }}
                    onSave={handleSave}
                />
            )}
            {deleteCoupon && (
                <DeleteDialog
                    coupon={deleteCoupon}
                    onClose={() => setDeleteCoupon(null)}
                    onConfirm={handleDelete}
                    deleting={deleting}
                />
            )}
        </div>
    );
};

export default AdminCoupons;
