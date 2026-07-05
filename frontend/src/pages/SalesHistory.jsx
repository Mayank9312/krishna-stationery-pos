import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

function SalesHistory() {
  const [sales, setSales] = useState([]);
  const [search, setSearch] = useState("");
  const [filterDate, setFilterDate] = useState(""); // ✅ New Date Filter State
  const navigate = useNavigate();

  useEffect(() => {
    fetchSales();
  }, []);

  const fetchSales = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/billing/sales");
      setSales(res.data);
    } catch (err) { console.log(err); }
  };

  // ✅ Smart Filter Logic (Search + Date)
  const filteredSales = sales.filter((sale) => {
    // 1. Search Match
    const matchesSearch = (sale.customer_name || "").toLowerCase().includes(search.toLowerCase()) || sale.id.toString().includes(search);
    
    // 2. Date Match
    let matchesDate = true;
    if (filterDate) {
      // Convert SQLite datetime to YYYY-MM-DD for comparison
      const rawDate = sale.sale_date.includes("Z") || sale.sale_date.includes("+") ? sale.sale_date : `${sale.sale_date} UTC`;
      const localDateStr = new Date(rawDate).toLocaleDateString("en-CA"); // Gets YYYY-MM-DD format in local timezone
      matchesDate = localDateStr === filterDate;
    }

    return matchesSearch && matchesDate;
  });

  // ✅ Calculate Daily Summary
  const totalSalesAmount = filteredSales.reduce((sum, sale) => sum + Number(sale.total_amount), 0);
  const totalBillsCount = filteredSales.length;

  return (
    <div className="max-w-7xl mx-auto space-y-6 animate-fade-in">
      
      {/* Header & Filters */}
      <div className="bg-white/80 backdrop-blur-xl rounded-3xl p-8 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100 flex flex-col md:flex-row justify-between items-center gap-6">
        <h1 className="text-3xl font-black bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent flex items-center gap-3">
          <span>📋</span> Sales History
        </h1>
        
        <div className="flex flex-col sm:flex-row w-full md:w-auto gap-4">
          {/* 📅 Date Picker */}
          <div className="relative w-full sm:w-48">
            <span className="absolute left-4 top-3.5 text-slate-400">📅</span>
            <input
              type="date"
              value={filterDate}
              onChange={(e) => setFilterDate(e.target.value)}
              className="w-full pl-11 pr-4 py-3 bg-slate-50 border-transparent focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 rounded-2xl outline-none transition-all font-bold text-slate-700 shadow-inner"
            />
          </div>

          {/* 🔍 Search Bar */}
          <div className="relative w-full sm:w-72">
            <span className="absolute left-4 top-3.5 text-slate-400">🔍</span>
            <input
              type="text"
              placeholder="Search Bill ID or Name..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-11 pr-4 py-3 bg-slate-50 border-transparent focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 rounded-2xl outline-none transition-all font-medium text-slate-700 shadow-inner"
            />
          </div>
        </div>
      </div>

      {/* 📊 Summary Cards (Shows dynamically based on date/search) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-indigo-50 p-6 rounded-3xl border border-indigo-100 flex justify-between items-center shadow-sm">
          <div>
            <p className="text-xs font-bold text-indigo-400 uppercase tracking-widest mb-1">Total Revenue</p>
            <h3 className="text-3xl font-black text-indigo-700">₹{totalSalesAmount.toFixed(2)}</h3>
          </div>
          <div className="text-4xl">💰</div>
        </div>
        
        <div className="bg-emerald-50 p-6 rounded-3xl border border-emerald-100 flex justify-between items-center shadow-sm">
          <div>
            <p className="text-xs font-bold text-emerald-400 uppercase tracking-widest mb-1">Bills Generated</p>
            <h3 className="text-3xl font-black text-emerald-700">{totalBillsCount}</h3>
          </div>
          <div className="text-4xl">🧾</div>
        </div>
      </div>

      {/* Modern Table */}
      <div className="bg-white rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100 p-2">
        <div className="overflow-x-auto rounded-2xl">
          <table className="w-full text-left whitespace-nowrap">
            <thead className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider">
              <tr>
                <th className="p-5 font-bold">Bill ID</th>
                <th className="p-5 font-bold">Customer</th>
                <th className="p-5 font-bold">Total Amount</th>
                <th className="p-5 font-bold">Date & Time</th>
                <th className="p-5 font-bold text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredSales.map((sale) => {
                const rawDate = sale.sale_date.includes("Z") || sale.sale_date.includes("+") ? sale.sale_date : `${sale.sale_date} UTC`;
                const niceDate = new Date(rawDate).toLocaleString("en-IN", { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: true });

                return (
                  <tr key={sale.id} className="hover:bg-slate-50 transition-colors group">
                    <td className="p-5">
                      <span className="bg-indigo-50 text-indigo-700 px-3 py-1.5 rounded-lg font-black text-sm">#{sale.id}</span>
                    </td>
                    <td className="p-5 font-bold text-slate-700">{sale.customer_name}</td>
                    <td className="p-5 font-black text-emerald-600">₹{sale.total_amount}</td>
                    <td className="p-5 text-sm font-medium text-slate-500">{niceDate}</td>
                    <td className="p-5 text-center">
                      <button
                        onClick={() => navigate(`/receipt/${sale.id}`)}
                        className="bg-indigo-100 hover:bg-indigo-600 text-indigo-700 hover:text-white px-4 py-2 rounded-xl text-sm font-bold transition-all shadow-sm active:scale-95"
                      >
                        📄 View Receipt
                      </button>
                    </td>
                  </tr>
                );
              })}
              {filteredSales.length === 0 && (
                <tr>
                  <td colSpan="5" className="p-10 text-center text-slate-400 font-medium italic">
                    {filterDate ? `No sales records found for ${filterDate}.` : "No sales records found."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default SalesHistory;