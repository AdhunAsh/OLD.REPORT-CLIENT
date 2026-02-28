import React, { useContext, useEffect, useState } from "react";
import { ShopContext } from "../context/ShopContext";
import Title from "../components/Title";
import { useAuth } from "@clerk/clerk-react";
import axiosInstance from "../axios";
import { toast } from "react-toastify";
import CartLoader from "../components/loaders/CartLoader";
import { Copy, Tag } from "lucide-react";

const Orders = () => {
    const { products, currency } = useContext(ShopContext);
    const { getToken } = useAuth();
    const [orders, setorders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showTooltip, setShowTooltip] = useState({});

    const orderData = async () => {
        try {
            const token = await getToken();
            const response = await axiosInstance.get("/order-list/", {
                headers: { Authorization: `bearer ${token}` },
            });
            if (response.data) setorders(response.data);
        } catch (error) {
            toast.error(error);
        } finally {
            setLoading(false);
        }
    };

    const getStatus = (status) => {
        let color = "bg-gray-500";
        if (status === "delivered") color = "bg-green-500";
        else if (status === "pending") color = "bg-yellow-500";
        else if (status === "cancelled") color = "bg-red-500";
        return (
            <div className="flex items-center gap-2">
                <span className={`w-2 h-2 rounded-full ${color}`}></span>
                <span className="text-gray-700 capitalize">{status}</span>
            </div>
        );
    };

    const copyToClipboard = (text) => navigator.clipboard.writeText(text);

    const toggleTooltip = (orderId) => {
        setShowTooltip(prev => ({ ...prev, [orderId]: true }));
        setTimeout(() => {
            setShowTooltip(prev => ({ ...prev, [orderId]: false }));
        }, 5000);
    };

    useEffect(() => { orderData(); }, []);

    return (
        <div className="border-t border-b pt-10 px-4 sm:px-10">
            <div className="text-2xl mb-4">
                <Title text1={"MY"} text2={"ORDERS"} />
            </div>

            <div className="min-h-[140px]">
                {loading ? (
                    <CartLoader />
                ) : orders.length === 0 ? (
                    <p className="text-center text-gray-500 mt-10 mb-10">No orders found.</p>
                ) : (
                    orders
                        .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
                        .map((order) => {
                            const hasDiscount = order.coupon_code && order.discount_amount > 0;
                            const discountINR = hasDiscount
                                ? (order.discount_amount / 100).toFixed(2)
                                : null;
                            const totalINR = (order.total_amount / 100).toFixed(2);

                            // Original total before discount (total_amount + discount_amount)
                            const originalINR = hasDiscount
                                ? ((order.total_amount + order.discount_amount) / 100).toFixed(2)
                                : totalINR;

                            return (
                                <div
                                    key={order.id}
                                    className="flex flex-col gap-3 py-4 border-t"
                                >
                                    {/* Order header */}
                                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                                        <div>
                                            <p className="text-gray-500 text-sm">
                                                Date:{" "}
                                                {new Date(order.created_at).toLocaleDateString("en-US", {
                                                    day: "2-digit",
                                                    month: "short",
                                                    year: "numeric",
                                                })}
                                            </p>
                                            {order.consignment_number && (
                                                <div className="flex items-center gap-2 mt-1">
                                                    <span className="text-gray-600 text-sm">
                                                        Tracking: {order.consignment_number}
                                                    </span>
                                                    <div className="relative">
                                                        <button
                                                            onClick={() => {
                                                                copyToClipboard(order.consignment_number);
                                                                toggleTooltip(order.id);
                                                            }}
                                                            className="p-1 hover:bg-gray-100 rounded transition-colors"
                                                        >
                                                            <Copy size={14} className="text-gray-600" />
                                                        </button>
                                                        {showTooltip[order.id] && (
                                                            <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-4 py-3 bg-black text-white text-xs rounded z-10 w-64">
                                                                <div className="text-center">
                                                                    Use India Post official website to track your order<br />
                                                                    <a
                                                                        href="https://www.indiapost.gov.in/home"
                                                                        target="_blank"
                                                                        rel="noopener noreferrer"
                                                                        className="text-blue-300 hover:text-blue-200 underline"
                                                                    >
                                                                        indiapost
                                                                    </a>
                                                                </div>
                                                                <div className="absolute top-full left-1/2 transform -translate-x-1/2 border-4 border-transparent border-t-black"></div>
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            )}
                                        </div>

                                        <div className="flex flex-col sm:items-end gap-1 text-sm">
                                            {getStatus(order.delivery_status)}
                                            {hasDiscount ? (
                                                <>
                                                    <span className="text-gray-400 line-through text-xs">
                                                        {currency}{originalINR}
                                                    </span>
                                                    <span className="text-green-600 text-xs flex items-center gap-1">
                                                        <Tag size={11} />
                                                        {order.coupon_code} &minus; {currency}{discountINR}
                                                    </span>
                                                    <span className="text-base font-semibold text-black">
                                                        {currency}{totalINR}
                                                    </span>
                                                </>
                                            ) : (
                                                <span className="text-base font-semibold text-black">
                                                    {currency}{totalINR}
                                                </span>
                                            )}
                                        </div>
                                    </div>

                                    {/* All items in this order */}
                                    <div className="flex flex-col gap-3">
                                        {order.items.map((item, i) => (
                                            <div key={i} className="flex items-start gap-4 text-sm">
                                                <img
                                                    src={item.image || "/placeholder.jpg"}
                                                    alt={item.product}
                                                    className="w-14 sm:w-16 object-cover rounded"
                                                />
                                                <div>
                                                    <p className="font-semibold text-base">{item.product}</p>
                                                    <div className="flex gap-4 mt-1 text-sm text-gray-600">
                                                        <span>Qty: {item.quantity}</span>
                                                        <span>Size: {item.size}</span>
                                                        <span>{currency}{(item.quantity * item.price / 100).toFixed(2)}</span>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            );
                        })
                )}
            </div>
        </div>
    );
};

export default Orders;
