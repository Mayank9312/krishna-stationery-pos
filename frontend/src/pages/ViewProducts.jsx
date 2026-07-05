import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

function ViewProducts() {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/products");
      setProducts(res.data);
    } catch (err) { console.log(err); }
  };

  const deleteProduct = async (id) => {
    if (window.confirm("Are you sure you want to delete this product?")) {
      try {
        await axios.delete(`http://localhost:5000/api/products/delete/${id}`);
        fetchProducts();
      } catch (err) { alert("Failed to delete"); }
    }
  };

  const filteredProducts = products.filter((item) =>
    (item.product_name || "").toLowerCase().includes(search.toLowerCase()) ||
    (item.item_code || "").toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto space-y-6 animate-fade-in">
      <div className="bg-white/80 backdrop-blur-xl rounded-3xl p-8 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100 flex flex-col md:flex-row justify-between items-center gap-6">
        <h1 className="text-3xl font-black bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent flex items-center gap-3">
          <span>📦</span> Inventory
        </h1>
        <div className="w-full md:w-96 relative">
          <span className="absolute left-4 top-3.5 text-slate-400">🔍</span>
          <input
            type="text"
            placeholder="Search Name or Code..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-11 pr-4 py-3 bg-slate-50 border-transparent focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 rounded-2xl outline-none transition-all font-medium text-slate-700 shadow-inner"
          />
        </div>
      </div>

      <div className="bg-white rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100 p-2">
        <div className="overflow-x-auto rounded-2xl">
          <table className="w-full text-left whitespace-nowrap">
            <thead className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider">
              <tr>
                <th className="p-5 font-bold">Code / S.No</th>
                <th className="p-5 font-bold">Product Name</th>
                <th className="p-5 font-bold">Category</th>
                <th className="p-5 font-bold">Purchase</th>
                <th className="p-5 font-bold">Price</th>
                <th className="p-5 font-bold text-center">Stock</th>
                <th className="p-5 font-bold text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredProducts.map((product, index) => (
                <tr key={product.id} className="hover:bg-slate-50 transition-colors group">
                  <td className="p-5 font-bold text-slate-400">{product.item_code || index + 1}</td>
                  <td className="p-5 font-bold text-indigo-600">{product.product_name}</td>
                  <td className="p-5 font-medium text-slate-500">
                    <span className="bg-slate-100 px-3 py-1 rounded-full text-xs">{product.category || "Misc"}</span>
                  </td>
                  <td className="p-5 font-medium text-slate-500">₹{product.rate || 0}</td>
                  <td className="p-5 font-black text-emerald-600">₹{product.selling_price}</td>
                  <td className="p-5 text-center">
                    <span className={`px-4 py-1.5 rounded-xl font-bold text-sm ${product.quantity <= 10 ? 'bg-rose-100 text-rose-600' : 'bg-indigo-50 text-indigo-700'}`}>
                      {product.quantity}
                    </span>
                  </td>
                  <td className="p-5 text-center flex justify-center gap-2">
                    <button onClick={() => navigate(`/edit/${product.id}`)} className="bg-blue-100 hover:bg-blue-500 text-blue-600 hover:text-white px-4 py-2 rounded-xl text-sm font-bold transition-all">
                      ✏️ Edit
                    </button>
                    <button onClick={() => deleteProduct(product.id)} className="bg-rose-100 hover:bg-rose-500 text-rose-600 hover:text-white px-4 py-2 rounded-xl text-sm font-bold transition-all">
                      🗑️ Delete
                    </button>
                  </td>
                </tr>
              ))}
              {filteredProducts.length === 0 && (
                <tr><td colSpan="7" className="p-10 text-center text-slate-400 font-medium italic">No products found in inventory.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default ViewProducts;