import React, { useState } from "react";
import axiosInstance from "../axios";
import { useAuth } from "@clerk/clerk-react";
import { Tag, X, CheckCircle, Loader2 } from "lucide-react";

/**
 * CouponSection – self-contained coupon input widget for checkout.
 *
 * Props:
 *   cartTotal        – number, current subtotal in INR
 *   onCouponApplied  – fn({ code, couponId, discountAmount, finalTotal })
 *   onRemove         – fn() called when user removes the coupon
 *   appliedCoupon    – null | { code, couponId, discountAmount, finalTotal }
 */
const CouponSection = ({ cartTotal, onCouponApplied, onRemove, appliedCoupon }) => {
  const { getToken } = useAuth();
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleApply = async () => {
    const trimmed = code.trim().toUpperCase();
    if (!trimmed) return;

    setLoading(true);
    setError("");

    try {
      const token = await getToken();
      const res = await axiosInstance.post(
        "/apply-coupon/",
        { code: trimmed },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      const data = res.data;
      if (data.valid) {
        onCouponApplied({
          code: data.code,
          couponId: data.coupon_id,
          discountAmount: data.discount_amount,
          finalTotal: data.final_total,
        });
        setCode("");
      } else {
        setError(data.message || "Invalid coupon code");
      }
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        err.response?.data?.detail ||
        "Something went wrong. Please try again.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleRemove = () => {
    setCode("");
    setError("");
    onRemove();
  };

  // ── Applied state ──────────────────────────────────────────────
  if (appliedCoupon) {
    return (
      <div className="mt-4 mb-2 animate-fadeIn">
        <div className="flex items-center justify-between gap-2 px-4 py-3 border border-green-400 bg-green-50 rounded-lg">
          <div className="flex items-center gap-2">
            <CheckCircle size={16} className="text-green-600 shrink-0" />
            <span className="text-sm font-semibold text-green-700 tracking-wide font-mono">
              {appliedCoupon.code}
            </span>
            <span className="text-xs text-green-600">applied</span>
          </div>
          <button
            onClick={handleRemove}
            className="flex items-center gap-1 text-xs text-gray-500 hover:text-red-600 transition-colors ml-auto"
            aria-label="Remove coupon"
          >
            <X size={14} />
            Remove
          </button>
        </div>
      </div>
    );
  }

  // ── Default / input state ──────────────────────────────────────
  return (
    <div className="mt-4 mb-2">
      <p className="text-xs font-medium text-gray-500 uppercase tracking-widest mb-2 flex items-center gap-1">
        <Tag size={13} />
        Have a coupon?
      </p>

      <div className="flex gap-2">
        <input
          type="text"
          value={code}
          onChange={(e) => {
            setCode(e.target.value.toUpperCase());
            if (error) setError("");
          }}
          onKeyDown={(e) => e.key === "Enter" && !loading && handleApply()}
          placeholder="Enter coupon code"
          className={`flex-1 border rounded-lg px-3 py-2.5 text-sm font-mono tracking-wider uppercase placeholder:normal-case placeholder:font-sans placeholder:tracking-normal focus:outline-none focus:ring-2 focus:ring-black transition-shadow ${
            error ? "border-red-400 focus:ring-red-400" : "border-gray-300"
          }`}
          aria-label="Coupon code input"
          aria-invalid={!!error}
        />
        <button
          onClick={handleApply}
          disabled={loading || !code.trim()}
          className="px-4 py-2.5 bg-black text-white text-sm rounded-lg hover:bg-gray-800 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors flex items-center gap-2 whitespace-nowrap"
        >
          {loading ? (
            <>
              <Loader2 size={14} className="animate-spin" />
              Applying…
            </>
          ) : (
            "Apply"
          )}
        </button>
      </div>

      {error && (
        <p className="mt-1.5 text-xs text-red-600 animate-fadeIn" role="alert">
          {error}
        </p>
      )}
    </div>
  );
};

export default CouponSection;
