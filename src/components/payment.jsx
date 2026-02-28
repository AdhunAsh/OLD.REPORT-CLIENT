import axios from "axios";
import { useAuth } from "@clerk/clerk-react";
import { backendUrl } from "../App";
import { useContext } from "react";
import { ShopContext } from "../context/ShopContext";
import { toast } from "react-toastify";

/**
 * PaymentButton
 * Props:
 *   amount      – final payable amount in INR (post-coupon if applicable)
 *   disabled    – boolean
 *   couponCode  – optional string, forwarded to create-order & verify-payment
 */
const PaymentButton = ({ amount, disabled, couponCode }) => {
    const { getToken } = useAuth();
    const { loadRazorpay, navigate } = useContext(ShopContext);

    const handlePayment = async () => {
        const res = await loadRazorpay();
        if (!res) {
            alert("Razorpay SDK failed to load.");
            return;
        }

        const token = await getToken();

        try {
            const orderPayload = { amount };
            if (couponCode) orderPayload.coupon_code = couponCode;

            const { data } = await axios.post(
                `${backendUrl}create-order/`,
                orderPayload,
                {
                    headers: { Authorization: `Bearer ${token}` },
                }
            );

            const options = {
                key: data.razorpay_key,
                amount: data.amount,
                currency: "INR",
                name: "Your Store",
                description: "Payment for order",
                order_id: data.order_id,
                handler: async function (response) {
                    try {
                        const freshToken = await getToken();
                        const verifyPayload = { ...response };
                        if (couponCode) verifyPayload.coupon_code = couponCode;

                        await axios.post(
                            `${backendUrl}verify-payment/`,
                            verifyPayload,
                            {
                                headers: { Authorization: `Bearer ${freshToken}` },
                            }
                        );
                        toast.success("Payment Verified");
                        navigate("/orders");
                    } catch (err) {
                        toast.error("Payment Verification Failed");
                    }
                },
                prefill: {
                    name: data.name || "John Doe",
                    email: data.email || "john@example.com",
                    contact: data.phone || "9999999999",
                },
                theme: { color: "#3399cc" },
            };

            const rzp = new window.Razorpay(options);
            rzp.open();
        } catch (err) {
            const errorMsg =
                err.response?.data?.error ||
                err.response?.data?.detail ||
                "Failed to create order";
            toast.error(errorMsg);
        }
    };

    return (
        <button
            disabled={disabled}
            className={`bg-black text-white w-full px-16 items-center py-3 text-sm ${
                disabled ? "bg-gray-400 cursor-not-allowed" : "bg-black active:bg-gray-600"
            }`}
            onClick={handlePayment}
        >
            Pay ₹{amount}
        </button>
    );
};

export default PaymentButton;
