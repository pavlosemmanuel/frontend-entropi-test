import React, { useEffect, useState } from "react";
import { getOrder } from "../api";
import type { Order } from "../api";
import { CheckCircle2, Clock, XCircle, CreditCard, Receipt } from "lucide-react";

interface OrderStatusCardProps {
  orderId: string;
}

export const OrderStatusCard: React.FC<OrderStatusCardProps> = ({ orderId }) => {
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!orderId) return;

    const fetchOrder = async () => {
      try {
        setError(null);
        const data = await getOrder(orderId);
        setOrder(data);
      } catch (err: any) {
        setError(err.message || "Failed to fetch order");
      } finally {
        setLoading(false);
      }
    };

    fetchOrder();
    const interval = setInterval(fetchOrder, 3000); // Poll every 3 seconds for real-time feel

    return () => clearInterval(interval);
  }, [orderId]);

  if (loading && !order) {
    return (
      <div className="w-full h-48 bg-white/50 animate-pulse rounded-2xl flex items-center justify-center border border-white/20 shadow-xl backdrop-blur-md">
        <div className="text-slate-400 font-medium">Loading status...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="w-full bg-red-50/80 rounded-2xl p-6 border border-red-100 shadow-sm">
        <div className="text-red-500 font-medium flex items-center gap-2">
          <XCircle className="w-5 h-5" />
          {error}
        </div>
      </div>
    );
  }

  if (!order) return null;

  // Derive payout and fees (simulated for UI since we only have amount)
  // We'll assume a 2.9% + 0.30 fee structure for the example if we want, or just show the amount.
  // The user prompt said: "Show order amount, fees, payout, payment status".
  // Since the backend API doesn't provide fee/payout explicitly in `getOrder`, we calculate it for display.
  const amountVal = parseFloat(order.amount) || 0;
  const feeVal = (amountVal * 0.029) + 0.30;
  const payoutVal = amountVal - feeVal;

  return (
    <div className="w-full bg-white/70 backdrop-blur-xl rounded-3xl p-6 md:p-8 shadow-2xl shadow-indigo-100/50 border border-white/80 transition-all duration-300 hover:shadow-indigo-200/50">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h2 className="text-2xl font-bold bg-gradient-to-br from-slate-900 to-slate-600 bg-clip-text text-transparent">
            Order Status
          </h2>
          <p className="text-sm text-slate-500 mt-1 flex items-center gap-1.5 font-medium">
            <Receipt className="w-4 h-4" /> #{order.id.slice(0, 8)}...
          </p>
        </div>
        <div className={`px-4 py-2 rounded-full font-semibold text-sm flex items-center gap-2 capitalize shadow-sm
          ${order.paymentStatus === 'succeeded' || order.paymentStatus === 'paid' ? 'bg-emerald-100/80 text-emerald-700 border border-emerald-200/50' : 
            order.paymentStatus === 'pending' ? 'bg-amber-100/80 text-amber-700 border border-amber-200/50' : 
            'bg-red-100/80 text-red-700 border border-red-200/50'}`}>
          {order.paymentStatus === 'succeeded' || order.paymentStatus === 'paid' ? <CheckCircle2 className="w-4 h-4" /> : 
           order.paymentStatus === 'pending' ? <Clock className="w-4 h-4 animate-pulse" /> : <XCircle className="w-4 h-4" />}
          {order.paymentStatus}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-gradient-to-br from-indigo-50 to-blue-50/50 p-5 rounded-2xl border border-indigo-100/50">
          <p className="text-sm text-indigo-600/80 font-semibold mb-1 uppercase tracking-wider">Amount</p>
          <p className="text-3xl font-bold text-slate-800">${amountVal.toFixed(2)}</p>
        </div>
        <div className="bg-gradient-to-br from-rose-50 to-orange-50/50 p-5 rounded-2xl border border-rose-100/50">
          <p className="text-sm text-rose-600/80 font-semibold mb-1 uppercase tracking-wider">Estimated Fees</p>
          <p className="text-3xl font-bold text-slate-800">${feeVal.toFixed(2)}</p>
        </div>
        <div className="bg-gradient-to-br from-emerald-50 to-teal-50/50 p-5 rounded-2xl border border-emerald-100/50">
          <p className="text-sm text-emerald-600/80 font-semibold mb-1 uppercase tracking-wider">Net Payout</p>
          <p className="text-3xl font-bold text-slate-800">${payoutVal.toFixed(2)}</p>
        </div>
      </div>
      
      <div className="mt-8 pt-6 border-t border-slate-100 flex items-center justify-between">
        <div className="flex items-center gap-3 text-sm text-slate-500 font-medium">
          <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center">
            <CreditCard className="w-5 h-5 text-slate-400" />
          </div>
          <div>
            <p className="text-slate-800 font-semibold capitalize">{order.paymentMethod}</p>
            <p className="text-xs">Customer: {order.customerId.slice(0, 8)}...</p>
          </div>
        </div>
        <div className="text-xs text-slate-400 font-medium bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-100">
          v{order.version}
        </div>
      </div>
    </div>
  );
};
