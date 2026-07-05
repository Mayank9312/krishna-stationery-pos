import { useEffect, useState } from "react";
import axios from "axios";

function ShopUse() {
  const [products, setProducts] = useState([]);
  const [history, setHistory] = useState([]);
  const [formData, setFormData] = useState({
    product_id: "",
    product_name: "",
    quantity: "",
    remark: "Used for shop packaging/admin work",
  });

  useEffect(() => {
    fetchProducts();
    fetchHistory();
  }, []);

  const fetchProducts = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/products");
      setProducts(res.data);
    } catch (err) { console.log(err); }
  };

  const fetchHistory = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/shop-use/history");
      setHistory(res.data);
    } catch (err) { console.log(err); }
  };

  const handleProductChange = (e) => {
    const selectedId = e.target.value;
    const selectedProduct = products.find(p => p.id === Number(selectedId));
    setFormData({
      ...formData,
      product_id: selectedId,
      product_name: selectedProduct ? selectedProduct.product_name : "",
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post("http://localhost:5000/api/shop-use", formData);
      alert(res.data.message);
      setFormData({ product_id: "", product_name: "", quantity: "", remark: "Used for shop packaging/admin work" });
      fetchProducts(); // Stock update dikhane ke liye
      fetchHistory(); // Table refresh karne ke liye
    } catch (err) {
      alert(err.response?.data?.message || "Failed to process");
    }
  };

  return (
    <div className="max-w-7xl mx-auto flex flex-col xl:flex-row gap-8 animate-fade-in">
      
      {/* 🛠️ Left: Deduct Form */}
      <div className="flex-1 bg-white/80 backdrop-blur-xl p-8 rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100 h-fit">
        <div className="flex items-center gap-4 mb-8">
          <div className="w-14 h-14 bg-gradient-to-tr from-amber-500 to-orange-500 rounded-2xl flex items-center justify-center text-white text-2xl shadow-lg shadow-orange-200">
            🛠️
          </div>
          <div>
            <h2 className="text-2xl font-black text-slate-800">Shop Use Items</h2>
            <p className="text-slate-500 font-medium text-sm">Deduct inventory for internal shop use.</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 block">Select Product</label>
            <select
              required
              value={formData.product_id}
              onChange={handleProductChange}
              className="w-full bg-slate-50 border-transparent focus:bg-white focus:border-orange-500 focus:ring-2 focus:ring-orange-200 p-4 rounded-xl outline-none transition-all font-bold text-slate-700 cursor-pointer"
            >
              <option value="">-- Choose an item --</option>
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.product_name} (Stock: {p.quantity})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 block">Quantity Taken</label>
            <input
              type="number"
              required
              min="1"
              value={formData.quantity}
              onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
              className="w-full bg-slate-50 border-transparent focus:bg-white focus:border-orange-500 focus:ring-2 focus:ring-orange-200 p-4 rounded-xl outline-none transition-all font-black text-orange-600 text-lg"
              placeholder="e.g. 2"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 block">Reason / Remark</label>
            <input
              type="text"
              required
              value={formData.remark}
              onChange={(e) => setFormData({ ...formData, remark: e.target.value })}
              className="w-full bg-slate-50 border-transparent focus:bg-white focus:border-orange-500 focus:ring-2 focus:ring-orange-200 p-4 rounded-xl outline-none transition-all font-semibold text-slate-700"
            />
          </div>

          <button type="submit" className="w-full bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white font-black text-lg px-6 py-4 rounded-xl shadow-lg shadow-orange-200 hover:shadow-orange-300 transition-all active:scale-[0.98]">
            ➖ Deduct From Stock
          </button>
        </form>
      </div>

      {/* 📋 Right: History Table */}
      <div className="flex-[1.5] bg-white rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100 p-4 h-fit">
        <h3 className="text-xl font-bold text-slate-800 p-4">Recent Shop Use History</h3>
        <div className="overflow-x-auto rounded-2xl border border-slate-100">
          <table className="w-full text-left whitespace-nowrap">
            <thead className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider">
              <tr>
                <th className="p-4 font-bold">Date</th>
                <th className="p-4 font-bold">Item Name</th>
                <th className="p-4 font-bold text-center">Qty Deducted</th>
                <th className="p-4 font-bold">Remark</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {history.map((record) => {
                const dateObj = new Date(record.use_date.includes("Z") ? record.use_date : `${record.use_date} UTC`);
                return (
                  <tr key={record.id} className="hover:bg-orange-50/30 transition-colors">
                    <td className="p-4 font-semibold text-slate-500">{dateObj.toLocaleDateString("en-IN")}</td>
                    <td className="p-4 font-bold text-slate-700">{record.product_name}</td>
                    <td className="p-4 font-black text-center text-orange-600 bg-orange-50/50">{record.quantity}</td>
                    <td className="p-4 font-medium text-slate-500 truncate max-w-[200px]">{record.remark}</td>
                  </tr>
                );
              })}
              {history.length === 0 && (
                <tr>
                  <td colSpan="4" className="p-8 text-center text-slate-400 font-medium italic">No internal shop usage recorded yet.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}

export default ShopUse;