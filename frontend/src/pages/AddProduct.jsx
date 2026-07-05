import { useState } from "react";
import axios from "axios";

function AddProduct() {
  const [formData, setFormData] = useState({
    product_name: "",
    category: "Miscellaneous",
    hsn: "",
    gst: 0,
    unit: "Pcs",
    rate: "",
    selling_price: "",
    mrp: "",
    quantity: "",
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post("http://localhost:5000/api/products/add", formData);
      alert(res.data.message);
      setFormData({
        product_name: "", category: "Miscellaneous", hsn: "", gst: 0, unit: "Pcs",
        rate: "", selling_price: "", mrp: "", quantity: "",
      });
    } catch (err) {
      console.log(err);
      alert("Error Adding Product");
    }
  };

  return (
    <div className="max-w-4xl mx-auto animate-fade-in">
      <div className="bg-white/80 backdrop-blur-xl rounded-3xl p-8 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100">
        <h1 className="text-3xl font-black bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent flex items-center gap-3 mb-8">
          <span>➕</span> Add New Product
        </h1>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="md:col-span-2">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-2">Product Name</label>
              <input type="text" name="product_name" required value={formData.product_name} onChange={handleChange} className="w-full bg-slate-50 border-transparent focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 p-4 rounded-xl outline-none transition-all font-bold text-slate-700" placeholder="e.g. Apsara Pencils Box" />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-2">Category</label>
              <input type="text" name="category" value={formData.category} onChange={handleChange} className="w-full bg-slate-50 border-transparent focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 p-4 rounded-xl outline-none transition-all font-semibold text-slate-700" />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-2">HSN Code</label>
                <input type="text" name="hsn" value={formData.hsn} onChange={handleChange} className="w-full bg-slate-50 border-transparent focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 p-4 rounded-xl outline-none transition-all font-semibold text-slate-700" />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-2">GST (%)</label>
                <input type="number" name="gst" value={formData.gst} onChange={handleChange} className="w-full bg-slate-50 border-transparent focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 p-4 rounded-xl outline-none transition-all font-semibold text-slate-700" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-2">Purchase Rate (₹)</label>
                <input type="number" name="rate" required value={formData.rate} onChange={handleChange} className="w-full bg-slate-50 border-transparent focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 p-4 rounded-xl outline-none transition-all font-semibold text-slate-700" />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-2">Unit</label>
                <select name="unit" value={formData.unit} onChange={handleChange} className="w-full bg-slate-50 border-transparent focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 p-4 rounded-xl outline-none transition-all font-semibold text-slate-700">
                  <option value="Pcs">Pcs</option>
                  <option value="Box">Box</option>
                  <option value="Pkt">Packet</option>
                  <option value="Dozen">Dozen</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-2">Selling Price (₹)</label>
                <input type="number" name="selling_price" required value={formData.selling_price} onChange={handleChange} className="w-full bg-slate-50 border-transparent focus:bg-white focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 p-4 rounded-xl outline-none transition-all font-bold text-emerald-600" />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-2">MRP (₹)</label>
                <input type="number" name="mrp" required value={formData.mrp} onChange={handleChange} className="w-full bg-slate-50 border-transparent focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 p-4 rounded-xl outline-none transition-all font-semibold text-slate-700 line-through decoration-slate-400" />
              </div>
            </div>

            <div className="md:col-span-2">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-2">Initial Stock Quantity</label>
              <input type="number" name="quantity" required value={formData.quantity} onChange={handleChange} className="w-full bg-slate-50 border-transparent focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 p-4 rounded-xl outline-none transition-all font-black text-indigo-600 text-lg" placeholder="Enter stock amount" />
            </div>
          </div>

          <button type="submit" className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-black text-lg px-6 py-4 rounded-xl shadow-lg shadow-indigo-200 hover:shadow-indigo-300 transition-all active:scale-[0.98] mt-4">
            Save Product
          </button>
        </form>
      </div>
    </div>
  );
}

export default AddProduct;