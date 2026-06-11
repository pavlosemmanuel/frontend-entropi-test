import React, { useState } from 'react';
import { Search } from 'lucide-react';
import { OrderStatusCard } from './components/OrderStatusCard';
import { LedgerAuditTrail } from './components/LedgerAuditTrail';

function App() {
  const [searchInput, setSearchInput] = useState('');
  const [orderId, setOrderId] = useState('order_123'); // Default mock ID to try

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchInput.trim()) {
      setOrderId(searchInput.trim());
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 relative font-sans text-slate-800">
      {/* Background decorations */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-indigo-200/40 blur-3xl mix-blend-multiply pointer-events-none" />
      <div className="absolute top-[20%] right-[-5%] w-[30%] h-[50%] rounded-full bg-rose-200/40 blur-3xl mix-blend-multiply pointer-events-none" />
      
      <div className="max-w-5xl mx-auto px-4 py-12 relative z-10">
        <header className="mb-12 text-center md:text-left flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <h1 className="text-4xl font-extrabold tracking-tight bg-gradient-to-r from-indigo-600 to-indigo-400 bg-clip-text text-transparent mb-2">
              Payment Dashboard
            </h1>
            <p className="text-slate-500 font-medium">Real-time order status and ledger audit trail</p>
          </div>
          
          <form onSubmit={handleSearch} className="w-full md:w-80 relative group">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
            </div>
            <input
              type="text"
              className="block w-full pl-10 pr-4 py-3 border border-slate-200 rounded-2xl leading-5 bg-white/60 backdrop-blur-sm placeholder-slate-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all shadow-sm"
              placeholder="Enter Order ID to view..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
            />
            <button type="submit" className="hidden">Search</button>
          </form>
        </header>

        <main className="space-y-8">
          <OrderStatusCard orderId={orderId} />
          <LedgerAuditTrail orderId={orderId} />
        </main>
      </div>
    </div>
  );
}

export default App;
