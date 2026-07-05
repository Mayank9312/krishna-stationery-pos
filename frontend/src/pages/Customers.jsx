import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

function Customers() {
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    fetchCustomers();
  }, []);

  const fetchCustomers = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/customers");
      setCustomers(res.data);
    } catch (err) { 
      console.log(err); 
    }
  };

  const filteredCustomers = customers.filter((item) =>
    (item.customer_name || "").toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto space-y-6 animate-fade-in">
      
      {/* Header & Search */}
      <div className="bg-white/80 backdrop-blur-xl rounded-3xl p-8 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100 flex flex-col md:flex-row justify-between items-center gap-6">
        <h1 className="text-3xl font-black bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent flex items-center gap-3">
          <span>👥</span> Customers Directory
        </h1>
        <div className="w-full md:w-96 relative">
          <span className="absolute left-4 top-3.5 text-slate-400">🔍</span>
          <input
            type="text"
            placeholder="Search Customer..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-11 pr-4 py-3 bg-slate-50 border-transparent focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 rounded-2xl outline-none transition-all font-medium text-slate-700 shadow-inner"
          />
        </div>
      </div>

      {/* Modern Table */}
      <div className="bg-white rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100 p-2">
        <div className="overflow-x-auto rounded-2xl">
          <table className="w-full text-left whitespace-nowrap">
            <thead className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider">
              <tr>
                <th className="p-5 font-bold">S.No</th>
                <th className="p-5 font-bold">Name</th>
                <th className="p-5 font-bold">Phone</th>
                <th className="p-5 font-bold">Email</th>
                <th className="p-5 font-bold">Address</th>
                <th className="p-5 font-bold text-center">Khata Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredCustomers.length > 0 ? (
                filteredCustomers.map((customer, index) => (
                  <tr key={customer.id} className="hover:bg-slate-50 transition-colors group">
                    <td className="p-5 font-bold text-slate-400">{index + 1}</td>
                    <td className="p-5 font-bold text-indigo-600 group-hover:text-indigo-700">
                      {customer.customer_name}
                    </td>
                    <td className="p-5 font-medium text-slate-600">{customer.phone || "-"}</td>
                    <td className="p-5 text-slate-500">{customer.email || "-"}</td>
                    <td className="p-5 text-slate-500 max-w-xs truncate">{customer.address || "-"}</td>
                    <td className="p-5 text-center">
                      <button 
                        onClick={() => navigate(`/customer-ledger/${customer.id}`)}
                        className="bg-indigo-50 hover:bg-indigo-500 text-indigo-600 hover:text-white px-4 py-2.5 rounded-xl text-xs font-black transition-all shadow-sm active:scale-[0.95]"
                      >
                        📖 View Khata
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="p-10 text-center text-slate-400 font-medium italic">
                    No customers found matching "{search}"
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

export default Customers;