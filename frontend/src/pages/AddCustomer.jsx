import { useState } from "react";
import axios from "axios";

function AddCustomer() {
  const [formData, setFormData] = useState({
    customer_name: "", phone: "", email: "", address: "",
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post("http://localhost:5000/api/customers/add", formData);
      alert(res.data.message);
      setFormData({ customer_name: "", phone: "", email: "", address: "" });
    } catch (err) {
      console.log(err);
      alert("Error Adding Customer");
    }
  };

  return (
    <div className="max-w-3xl mx-auto animate-fade-in">
      <div className="bg-white/80 backdrop-blur-xl rounded-3xl p-10 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100">
        <div className="flex items-center gap-4 mb-8">
          <div className="w-16 h-16 bg-gradient-to-tr from-indigo-500 to-purple-500 rounded-2xl flex items-center justify-center text-white text-3xl shadow-lg shadow-indigo-200">
            👤
          </div>
          <div>
            <h1 className="text-3xl font-black text-slate-800">Add Customer</h1>
            <p className="text-slate-500 font-medium mt-1">Register a new client in your directory.</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="md:col-span-2">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-2">Customer Name</label>
              <input type="text" name="customer_name" required placeholder="Enter full name" value={formData.customer_name} onChange={handleChange} className="w-full bg-slate-50 border-transparent focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 p-4 rounded-xl outline-none transition-all font-bold text-slate-700" />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-2">Phone Number</label>
              <input type="text" name="phone" placeholder="10-digit number" value={formData.phone} onChange={handleChange} className="w-full bg-slate-50 border-transparent focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 p-4 rounded-xl outline-none transition-all font-semibold text-slate-700" />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-2">Email Address</label>
              <input type="email" name="email" placeholder="example@email.com" value={formData.email} onChange={handleChange} className="w-full bg-slate-50 border-transparent focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 p-4 rounded-xl outline-none transition-all font-semibold text-slate-700" />
            </div>

            <div className="md:col-span-2">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-2">Billing Address</label>
              <textarea name="address" placeholder="Enter complete address" rows="3" value={formData.address} onChange={handleChange} className="w-full bg-slate-50 border-transparent focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 p-4 rounded-xl outline-none transition-all font-semibold text-slate-700 resize-none" />
            </div>
          </div>

          <button type="submit" className="w-full bg-slate-800 hover:bg-slate-900 text-white font-black text-lg px-6 py-4 rounded-xl shadow-lg transition-all active:scale-[0.98] mt-4 flex justify-center items-center gap-2">
            ✅ Save Customer
          </button>
        </form>
      </div>
    </div>
  );
}

export default AddCustomer;