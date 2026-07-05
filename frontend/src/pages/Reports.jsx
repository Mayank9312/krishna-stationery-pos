import { useEffect, useState } from "react";
import axios from "axios";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";

function Reports() {
  const [report, setReport] = useState({
    totalBills: 0,
    totalRevenue: 0,
    topProducts: [],
  });
  const [totalProfit, setTotalProfit] = useState(0);

  useEffect(() => {
    fetchReport();
    fetchProfit();
  }, []);

  const fetchReport = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/reports");
      setReport(res.data);
    } catch (err) { console.log(err); }
  };

  const fetchProfit = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/reports/summary");
      setTotalProfit(res.data.totalProfit);
    } catch (err) { console.log(err); }
  };

  const exportProducts = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/reports/export-products");
      if (res.data.length === 0) return alert("No Products Found");
      const worksheet = XLSX.utils.json_to_sheet(res.data);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "Products");
      const excelBuffer = XLSX.write(workbook, { bookType: "xlsx", type: "array" });
      const file = new Blob([excelBuffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=UTF-8" });
      saveAs(file, "Products_Report.xlsx");
    } catch (err) { console.log(err); alert("Failed to export products."); }
  };

  const exportSales = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/reports/export-sales");
      if (res.data.length === 0) return alert("No Sales Found");
      const worksheet = XLSX.utils.json_to_sheet(res.data);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "Sales");
      const excelBuffer = XLSX.write(workbook, { bookType: "xlsx", type: "array" });
      const file = new Blob([excelBuffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=UTF-8" });
      saveAs(file, "Sales_Report.xlsx");
    } catch (err) { console.log(err); alert("Failed to export sales."); }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8 animate-fade-in">
      
      {/* Header & Export Buttons */}
      <div className="flex flex-col md:flex-row justify-between items-center gap-6 bg-white/80 backdrop-blur-xl p-6 rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100">
        <h1 className="text-3xl font-black bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent flex items-center gap-3">
          <span>📊</span> Sales Reports
        </h1>
        <div className="flex gap-4 w-full md:w-auto">
          <button onClick={exportProducts} className="flex-1 md:flex-none bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white font-bold px-6 py-3 rounded-xl shadow-lg shadow-emerald-200 transition-all active:scale-95 flex items-center justify-center gap-2">
            📦 Export Products
          </button>
          <button onClick={exportSales} className="flex-1 md:flex-none bg-gradient-to-r from-blue-500 to-indigo-500 hover:from-blue-600 hover:to-indigo-600 text-white font-bold px-6 py-3 rounded-xl shadow-lg shadow-blue-200 transition-all active:scale-95 flex items-center justify-center gap-2">
            💰 Export Sales
          </button>
        </div>
      </div>

      {/* 3D Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-gradient-to-br from-indigo-500 to-purple-600 text-white p-6 rounded-3xl shadow-lg shadow-indigo-200 hover:-translate-y-2 transition-all duration-300 relative overflow-hidden group">
          <div className="absolute -right-4 -top-4 text-white/20 text-8xl group-hover:scale-110 transition-transform duration-500">💰</div>
          <h2 className="text-indigo-100 font-medium tracking-wide relative z-10">Total Revenue</h2>
          <p className="text-5xl font-black mt-2 relative z-10">₹{report.totalRevenue}</p>
        </div>

        <div className="bg-gradient-to-br from-blue-400 to-cyan-500 text-white p-6 rounded-3xl shadow-lg shadow-cyan-200 hover:-translate-y-2 transition-all duration-300 relative overflow-hidden group">
          <div className="absolute -right-4 -top-4 text-white/20 text-8xl group-hover:scale-110 transition-transform duration-500">🧾</div>
          <h2 className="text-cyan-100 font-medium tracking-wide relative z-10">Total Bills</h2>
          <p className="text-5xl font-black mt-2 relative z-10">{report.totalBills}</p>
        </div>

        <div className="bg-gradient-to-br from-emerald-400 to-green-500 text-white p-6 rounded-3xl shadow-lg shadow-green-200 hover:-translate-y-2 transition-all duration-300 relative overflow-hidden group">
          <div className="absolute -right-4 -top-4 text-white/20 text-8xl group-hover:scale-110 transition-transform duration-500">📈</div>
          <h2 className="text-green-100 font-medium tracking-wide relative z-10">Total Profit</h2>
          <p className="text-5xl font-black mt-2 relative z-10">₹{totalProfit}</p>
        </div>
      </div>

      {/* Top Selling Products Table */}
      <div className="bg-white rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100 p-8">
        <h2 className="text-2xl font-black text-slate-800 mb-6 flex items-center gap-3">
          <span>🏆</span> Top Selling Products
        </h2>
        <div className="overflow-hidden rounded-2xl border border-slate-100">
          <table className="w-full text-left whitespace-nowrap">
            <thead className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider">
              <tr>
                <th className="p-4 font-bold">Product Name</th>
                <th className="p-4 font-bold">Total Sold</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {report.topProducts && report.topProducts.length > 0 ? (
                report.topProducts.map((item, index) => (
                  <tr key={index} className="hover:bg-indigo-50/50 transition-colors">
                    <td className="p-4 font-semibold text-slate-700">{item.product_name}</td>
                    <td className="p-4 font-black text-indigo-600 flex items-center gap-2">
                      <span className="bg-indigo-100 text-indigo-700 px-3 py-1 rounded-full text-sm">{item.totalSold} Units</span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="2" className="p-8 text-center text-slate-400 font-medium">No top products found yet.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default Reports;