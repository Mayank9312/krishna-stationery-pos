import { useState, useEffect, useRef } from "react";
import axios from "axios";
import { useParams } from "react-router-dom";

function CustomerLedger() {
  const { id } = useParams(); 
  const [customer, setCustomer] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [products, setProducts] = useState([]); 
  
  // Form States
  const [amount, setAmount] = useState("");
  const [quantity, setQuantity] = useState("1"); // ✅ Qty State Added
  const [type, setType] = useState("dubit"); 
  const [notes, setNotes] = useState("");
  
  // Smart Search Product States
  const [searchProduct, setSearchProduct] = useState("");
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [showDropdown, setShowDropdown] = useState(false);

  const dropdownRef = useRef(null);

  useEffect(() => {
    fetchLedger();
    fetchProducts();

    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [id]);

  const fetchLedger = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get(`http://localhost:5000/api/khata/ledger/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setCustomer(res.data.customer);
      setTransactions(res.data.transactions);
    } catch (err) {
      console.log(err);
    }
  };

  const fetchProducts = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get("http://localhost:5000/api/billing/products", {
        headers: { Authorization: `Bearer ${token}` }
      });
      setProducts(res.data);
    } catch (err) {
      console.log(err);
    }
  };

  const filteredProducts = products.filter(p => 
    p.product_name.toLowerCase().includes(searchProduct.toLowerCase())
  );

  const handleSelectProduct = (product) => {
    setSelectedProduct(product);
    setSearchProduct(product.product_name);
    setAmount(product.selling_price * quantity); // Auto total amount set
    setShowDropdown(false);
  };

  // ✅ Qty change hone par auto amount update ho
  const handleQuantityChange = (e) => {
    const qty = e.target.value;
    setQuantity(qty);
    if (selectedProduct) {
      setAmount(selectedProduct.selling_price * Number(qty));
    }
  };

  const handleAddTransaction = async (e) => {
    e.preventDefault();
    if (!amount || amount <= 0) return alert("Enter a valid amount");

    // ✅ Form pass details string including quantity
    let detailsWithQty = notes || "";
    if (type === "dubit" && selectedProduct) {
      const qtySuffix = ` [Qty: ${quantity}]`;
      detailsWithQty = notes ? `${notes}${qtySuffix}` : `${selectedProduct.product_name}${qtySuffix}`;
    }

    try {
      const token = localStorage.getItem("token");
      await axios.post("http://localhost:5000/api/khata/add-transaction", {
        customer_id: id,
        type,
        amount: Number(amount),
        notes: detailsWithQty,
        product_name: selectedProduct ? selectedProduct.product_name : ""
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      alert("Transaction Saved Successfully!");
      setAmount("");
      setQuantity("1");
      setNotes("");
      setSearchProduct("");
      setSelectedProduct(null);
      setType("dubit");
      fetchLedger(); 
    } catch (err) {
      console.log(err);
      alert("Error saving transaction");
    }
  };

  if (!customer) {
    return (
      <div className="flex justify-center items-center h-[60vh]">
        <h2 className="text-2xl font-bold text-slate-400 animate-pulse">Loading Khata...</h2>
      </div>
    );
  }

  const safeBalance = customer?.balance_amount !== undefined ? Number(customer.balance_amount) : 0;

  return (
    <div className="max-w-7xl mx-auto grid grid-cols-1 xl:grid-cols-3 gap-8 animate-fade-in">
      
      {/* 🧾 Left: Profile & Transaction Form */}
      <div className="xl:col-span-1 bg-white p-8 rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100 h-fit space-y-6">
        <div>
          <span className="text-xs bg-indigo-50 text-indigo-600 font-black px-3 py-1 rounded-lg tracking-wider uppercase">Khata Ledger</span>
          <h2 className="text-3xl font-black text-slate-800 mt-2 truncate">{customer.customer_name}</h2>
          <p className="text-sm text-slate-400 font-bold mt-1">📞 {customer.phone || "No Phone Number"}</p>
        </div>

        {/* Balance Box */}
        <div className={`p-6 rounded-2xl border-2 ${safeBalance > 0 ? 'bg-rose-50 border-rose-100' : 'bg-emerald-50 border-emerald-100'}`}>
          <p className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-1">Total Pending Balance</p>
          <h3 className={`text-4xl font-black ${safeBalance > 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
            ₹{safeBalance.toFixed(2)}
          </h3>
          <p className="text-[10px] font-bold text-slate-400 uppercase mt-2">
            {safeBalance > 0 ? '⚠️ Customer has to pay' : '🎉 Account is clear / in advance'}
          </p>
        </div>

        <form onSubmit={handleAddTransaction} className="space-y-4 pt-4 border-t border-slate-100">
          <h4 className="text-base font-black text-slate-700">➕ Add Transaction Entry</h4>
          
          <div className="grid grid-cols-2 gap-3 bg-slate-50 p-2 rounded-xl border border-slate-100">
            <button 
              type="button" 
              onClick={() => setType("dubit")}
              className={`py-2.5 rounded-lg text-xs font-black uppercase tracking-wider transition-all ${type === "dubit" ? "bg-rose-500 text-white shadow-md shadow-rose-200" : "text-slate-500 hover:bg-white"}`}
            >
              ⬆️ Udhaar (Given)
            </button>
            <button 
              type="button" 
              onClick={() => setType("credit")}
              className={`py-2.5 rounded-lg text-xs font-black uppercase tracking-wider transition-all ${type === "credit" ? "bg-emerald-500 text-white shadow-md shadow-emerald-200" : "text-slate-500 hover:bg-white"}`}
            >
              ⬇️ Jama (Received)
            </button>
          </div>

          {/* SMART PRODUCT SEARCH FIELD */}
          {type === "dubit" && (
            <div className="relative" ref={dropdownRef}>
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1">Select Product (Udhaar Item)</label>
              <input
                type="text"
                className="w-full bg-slate-50 border-transparent focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 p-3 rounded-xl outline-none transition-all font-semibold text-slate-700"
                placeholder="🔍 Search bought item name..."
                value={searchProduct}
                onChange={(e) => {
                  setSearchProduct(e.target.value);
                  setShowDropdown(true);
                  setSelectedProduct(null);
                }}
                onClick={() => setShowDropdown(true)}
              />
              
              {showDropdown && (
                <div className="absolute z-30 w-full mt-2 bg-white border border-slate-100 rounded-xl shadow-[0_8px_30px_rgb(0,0,0,0.12)] max-h-48 overflow-y-auto custom-scrollbar">
                  {filteredProducts.length > 0 ? (
                    filteredProducts.map((item) => (
                      <div 
                        key={item.id} 
                        onClick={() => handleSelectProduct(item)}
                        className="p-3 hover:bg-indigo-50 cursor-pointer border-b border-slate-50 last:border-0 flex justify-between items-center"
                      >
                        <div>
                          <p className="font-bold text-slate-700 text-xs">{item.product_name}</p>
                          <p className="text-[10px] text-slate-400 font-medium">Stock: {item.quantity}</p>
                        </div>
                        <span className="font-black text-indigo-600 text-xs">₹{item.selling_price}</span>
                      </div>
                    ))
                  ) : (
                    <div className="p-3 text-center text-slate-400 font-medium italic text-xs">No items found</div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* ✅ QUANTITY FIELD (Hidden if taking payment/jama) */}
          {type === "dubit" && (
            <div>
              <label className="text-xs font-bold text-slate-400 uppercase block mb-1">Quantity</label>
              <input 
                type="number" 
                min="1"
                value={quantity}
                onChange={handleQuantityChange}
                className="w-full bg-slate-50 focus:bg-white focus:ring-2 focus:ring-indigo-200 p-3 rounded-xl outline-none font-black text-slate-700 text-lg border-transparent focus:border-indigo-500 transition-all"
              />
            </div>
          )}

          <div>
            <label className="text-xs font-bold text-slate-400 uppercase block mb-1">Amount (₹)</label>
            <input 
              type="number" 
              required
              min="0.1"
              step="0.01"
              onWheel={(e) => e.currentTarget.blur()}
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full bg-slate-50 focus:bg-white focus:ring-2 focus:ring-indigo-200 p-3 rounded-xl outline-none font-black text-slate-700 text-lg border-transparent focus:border-indigo-500 transition-all"
              placeholder="Enter Amount"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-slate-400 uppercase block mb-1">Notes / Description (Optional)</label>
            <input 
              type="text" 
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full bg-slate-50 focus:bg-white focus:ring-2 focus:ring-indigo-200 p-3 rounded-xl outline-none font-semibold text-slate-700 border-transparent focus:border-indigo-500 transition-all"
              placeholder="Ex: Remaining balance paid, extra notebook..."
            />
          </div>

          <button 
            type="submit" 
            className={`w-full text-white font-black py-4 rounded-xl shadow-lg transition-all active:scale-[0.98] ${type === "dubit" ? "bg-rose-600 hover:bg-rose-700 shadow-rose-100" : "bg-emerald-600 hover:bg-emerald-700 shadow-emerald-100"}`}
          >
            Save Entry
          </button>
        </form>
      </div>

      {/* 📖 Right: Passbook / Transaction History */}
      <div className="xl:col-span-2 bg-slate-50 p-8 rounded-3xl shadow-inner border border-slate-200 flex flex-col h-fit">
        <h2 className="text-2xl font-black text-slate-800 mb-6">📖 Hisab-Kitab (Transaction Ledger)</h2>

        <div className="overflow-x-auto bg-white rounded-2xl shadow-sm border border-slate-100 max-h-[550px] overflow-y-auto custom-scrollbar">
          <table className="w-full text-left whitespace-nowrap">
            <thead className="bg-slate-100 text-slate-500 text-xs uppercase tracking-wider sticky top-0">
              <tr>
                <th className="p-4 font-bold">Date & Time</th>
                <th className="p-4 font-bold">Entry Details</th>
                <th className="p-4 font-bold text-center">Type</th>
                <th className="p-4 font-bold text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {transactions.map((t) => (
                <tr key={t.id} className="hover:bg-slate-50 transition-colors">
                  <td className="p-4 font-bold text-slate-400 text-xs tracking-wide">
                    {new Date(t.transaction_date).toLocaleString("en-IN", { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: true })}
                  </td>
                  <td className="p-4 font-semibold text-slate-600 whitespace-normal min-w-[200px]">
                    {t.notes}
                  </td>
                  <td className="p-4 text-center">
                    <span className={`text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-wider ${t.type === 'dubit' ? 'bg-rose-100 text-rose-600' : 'bg-emerald-100 text-emerald-600'}`}>
                      {t.type === 'dubit' ? 'Udhaar (Dr)' : 'Jama (Cr)'}
                    </span>
                  </td>
                  <td className={`p-4 font-black text-right ${t.type === 'dubit' ? 'text-rose-600' : 'text-emerald-600'}`}>
                    ₹{t.amount.toFixed(2)}
                  </td>
                </tr>
              ))}
              {transactions.length === 0 && (
                <tr>
                  <td colSpan="4" className="p-12 text-center text-slate-400 font-medium italic">
                    No ledger entries found for this customer.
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

export default CustomerLedger;