import React, { useEffect, useState } from "react";
import { getOrderLedger } from "../api";
import type { LedgerEntry } from "../api";
import { ArrowDownRight, ArrowUpRight, Activity } from "lucide-react";

interface LedgerAuditTrailProps {
  orderId: string;
}

export const LedgerAuditTrail: React.FC<LedgerAuditTrailProps> = ({ orderId }) => {
  const [ledger, setLedger] = useState<LedgerEntry[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    if (!orderId) return;

    const fetchLedger = async () => {
      try {
        const data = await getOrderLedger(orderId);
        setLedger(data || []);
      } catch (err) {
        console.error("Failed to fetch ledger", err);
      } finally {
        setLoading(false);
      }
    };

    fetchLedger();
    const interval = setInterval(fetchLedger, 3000);

    return () => clearInterval(interval);
  }, [orderId]);

  if (loading && ledger.length === 0) {
    return (
      <div className="w-full h-64 bg-white/50 animate-pulse rounded-2xl flex items-center justify-center border border-white/20 shadow-xl backdrop-blur-md mt-6">
        <div className="text-slate-400 font-medium">Loading ledger...</div>
      </div>
    );
  }

  if (ledger.length === 0) {
    return (
      <div className="w-full bg-white/70 backdrop-blur-xl rounded-3xl p-8 shadow-xl mt-6 border border-white/80 text-center">
        <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4">
          <Activity className="w-8 h-8 text-slate-300" />
        </div>
        <h3 className="text-slate-600 font-semibold">No ledger entries found</h3>
        <p className="text-slate-400 text-sm mt-1">Transactions will appear here once processed.</p>
      </div>
    );
  }

  // Calculate running balance chronologically
  let runningBalance = 0;
  const ledgerWithBalance = [...ledger]
    .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime())
    .map((entry) => {
      const debit = parseFloat(entry.debit || "0");
      const credit = parseFloat(entry.credit || "0");
      // Assuming balance = sum(debit) - sum(credit) based on the backend verifyLedgerBalance
      runningBalance = runningBalance + debit - credit;
      return { ...entry, runningBalance };
    });

  return (
    <div className="w-full bg-white/70 backdrop-blur-xl rounded-3xl p-6 md:p-8 shadow-xl shadow-slate-200/40 border border-white/80 mt-6 overflow-hidden relative">
      <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-bl from-indigo-50/50 to-transparent rounded-bl-full pointer-events-none -z-10" />
      
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2.5 bg-indigo-50 rounded-xl">
          <Activity className="w-5 h-5 text-indigo-500" />
        </div>
        <h2 className="text-xl font-bold text-slate-800">Ledger Audit Trail</h2>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-100 text-slate-400 text-xs uppercase tracking-wider">
              <th className="py-4 px-4 font-semibold w-1/4">Timestamp</th>
              <th className="py-4 px-4 font-semibold w-1/4">Account</th>
              <th className="py-4 px-4 font-semibold text-right">Debit</th>
              <th className="py-4 px-4 font-semibold text-right">Credit</th>
              <th className="py-4 px-4 font-semibold text-right">Balance</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50/80">
            {ledgerWithBalance.reverse().map((entry) => {
              const date = new Date(entry.timestamp);
              const isDebit = entry.debit && parseFloat(entry.debit) > 0;
              const isCredit = entry.credit && parseFloat(entry.credit) > 0;

              return (
                <tr key={entry.id} className="hover:bg-slate-50/50 transition-colors group">
                  <td className="py-4 px-4">
                    <div className="text-sm font-medium text-slate-700">
                      {date.toLocaleDateString()}
                    </div>
                    <div className="text-xs text-slate-400 font-mono">
                      {date.toLocaleTimeString()}
                    </div>
                  </td>
                  <td className="py-4 px-4">
                    <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-semibold bg-slate-100 text-slate-600">
                      {entry.account}
                    </span>
                  </td>
                  <td className="py-4 px-4 text-right">
                    {isDebit ? (
                      <div className="flex items-center justify-end gap-1.5 text-emerald-600 font-medium">
                        <ArrowDownRight className="w-4 h-4" />
                        ${parseFloat(entry.debit!).toFixed(2)}
                      </div>
                    ) : (
                      <span className="text-slate-300">-</span>
                    )}
                  </td>
                  <td className="py-4 px-4 text-right">
                    {isCredit ? (
                      <div className="flex items-center justify-end gap-1.5 text-rose-500 font-medium">
                        <ArrowUpRight className="w-4 h-4" />
                        ${parseFloat(entry.credit!).toFixed(2)}
                      </div>
                    ) : (
                      <span className="text-slate-300">-</span>
                    )}
                  </td>
                  <td className="py-4 px-4 text-right">
                    <span className={`font-bold ${entry.runningBalance === 0 ? 'text-slate-400' : 'text-slate-800'}`}>
                      ${entry.runningBalance.toFixed(2)}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
