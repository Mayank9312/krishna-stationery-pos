import { useEffect, useState } from "react";
import axios from "axios";

function Dashboard() {
  const [data, setData] = useState({
    totalProducts: 0,
    totalStock: 0,
    totalBills: 0,
    totalRevenue: 0,
    lowStock: [],
  });

  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    fetchDashboard();
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const fetchDashboard = async () => {
    try {
      // ✅ Clean Code: Token ab automatically main.jsx se chala jayega!
      const res = await axios.get("http://localhost:5000/api/dashboard");
      setData(res.data);
    } catch (err) {
      console.log(err);
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8 animate-fade-in">
      
      {/* 🚀 Modern Welcome Header */}
      <div className="bg-white/80 backdrop-blur-xl rounded-3xl p-8 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100 flex flex-col md:flex-row justify-between items-center gap-4">
        <div>
          <h1 className="text-4xl font-black bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
            Welcome Back, Admin! 👋
          </h1>
          <p className="text-slate-500 mt-2 font-medium tracking-wide">
            Krishna Stationery Management System
          </p>
        </div>
        <div className="text-right bg-slate-50 px-6 py-3 rounded-2xl border border-slate-100 shadow-inner">
          <h2 className="text-indigo-600 font-bold text-lg">
            📅 {currentTime.toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'short', day: 'numeric' })}
          </h2>
          <h2 className="text-slate-700 font-extrabold text-2xl mt-1 tracking-wider">
            🕒 {currentTime.toLocaleTimeString('en-IN')}
          </h2>
        </div>
      </div>

      {/* 📊 Stylish 3D Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Products Card */}
        <div className="bg-gradient-to-br from-blue-500 to-indigo-600 text-white p-6 rounded-3xl shadow-lg shadow-indigo-200 hover:-translate-y-2 hover:shadow-2xl transition-all duration-300 relative overflow-hidden group">
          <div className="absolute -right-6 -top-6 text-white/20 text-8xl group-hover:scale-110 transition-transform duration-500">📦</div>
          <h2 className="text-blue-100 font-medium text-lg tracking-wide relative z-10">Total Products</h2>
          <p className="text-5xl font-black mt-2 relative z-10">{data.totalProducts}</p>
        </div>

        {/* Stock Card */}
        <div className="bg-gradient-to-br from-emerald-400 to-teal-500 text-white p-6 rounded-3xl shadow-lg shadow-teal-200 hover:-translate-y-2 hover:shadow-2xl transition-all duration-300 relative overflow-hidden group">
          <div className="absolute -right-6 -top-6 text-white/20 text-8xl group-hover:scale-110 transition-transform duration-500">📚</div>
          <h2 className="text-teal-100 font-medium text-lg tracking-wide relative z-10">Total Stock</h2>
          <p className="text-5xl font-black mt-2 relative z-10">{data.totalStock}</p>
        </div>

        {/* Bills Card */}
        <div className="bg-gradient-to-br from-amber-400 to-orange-500 text-white p-6 rounded-3xl shadow-lg shadow-orange-200 hover:-translate-y-2 hover:shadow-2xl transition-all duration-300 relative overflow-hidden group">
          <div className="absolute -right-6 -top-6 text-white/20 text-8xl group-hover:scale-110 transition-transform duration-500">🧾</div>
          <h2 className="text-orange-100 font-medium text-lg tracking-wide relative z-10">Total Bills</h2>
          <p className="text-5xl font-black mt-2 relative z-10">{data.totalBills}</p>
        </div>

        {/* Revenue Card */}
        <div className="bg-gradient-to-br from-rose-400 to-pink-500 text-white p-6 rounded-3xl shadow-lg shadow-pink-200 hover:-translate-y-2 hover:shadow-2xl transition-all duration-300 relative overflow-hidden group">
          <div className="absolute -right-6 -top-6 text-white/20 text-8xl group-hover:scale-110 transition-transform duration-500">💰</div>
          <h2 className="text-pink-100 font-medium text-lg tracking-wide relative z-10">Total Revenue</h2>
          <p className="text-5xl font-black mt-2 relative z-10">₹{data.totalRevenue}</p>
        </div>
      </div>

      {/* ⚠️ Sleek Low Stock Alert Table */}
      <div className="bg-white rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-rose-100 p-8">
        <div className="flex items-center gap-3 mb-6">
          <span className="text-3xl animate-pulse">⚠️</span>
          <h2 className="text-2xl font-black text-slate-800">Low Stock Alert</h2>
        </div>

        {data.lowStock && data.lowStock.length > 0 ? (
          <div className="overflow-hidden rounded-2xl border border-rose-100">
            <table className="w-full text-left border-collapse">
              <thead className="bg-rose-50 text-rose-700">
                <tr>
                  <th className="p-4 font-bold uppercase tracking-wider text-sm">Product Name</th>
                  <th className="p-4 font-bold uppercase tracking-wider text-sm">Quantity Left</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-rose-50">
                {data.lowStock.map((item) => (
                  <tr key={item.id} className="hover:bg-rose-50/50 transition-colors">
                    <td className="p-4 font-semibold text-slate-700">{item.product_name}</td>
                    <td className="p-4 font-black text-rose-600 flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-rose-500"></span>
                      {item.quantity}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="bg-emerald-50 text-emerald-700 p-6 rounded-2xl font-bold flex items-center justify-center gap-2">
            <span className="text-2xl">✅</span> All products are well stocked!
          </div>
        )}
      </div>
    </div>
  );
}

export default Dashboard;