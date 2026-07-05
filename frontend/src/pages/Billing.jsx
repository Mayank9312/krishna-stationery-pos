import { useEffect, useState, useRef } from "react";
import axios from "axios";

function Billing() {
  const [products, setProducts] = useState([]);
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState(""); 
  
  // Smart Search States
  const [searchProduct, setSearchProduct] = useState("");
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [showDropdown, setShowDropdown] = useState(false);
  
  const [quantity, setQuantity] = useState("");
  const [cart, setCart] = useState([]);
  const [discount, setDiscount] = useState(0);
  const [isBillGenerated, setIsBillGenerated] = useState(false);
  const [billDate, setBillDate] = useState("");

  const dropdownRef = useRef(null);
  const barcodeBuffer = useRef(""); // Barcode Scanner gun input capture karne ke liye
  const lastKeyTime = useRef(null);

  useEffect(() => {
    fetchProducts();
    
    // Click outside to close dropdown
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    
    // ✅ D-MART STYLE BARCODE SCANNER EVENT LISTENER
    const handleScannerInput = (e) => {
      // Agar bill generate ho gaya hai, toh scanner block rahega
      if (isBillGenerated) return;

      // Dropdowns ya inputs me typing chal rahi ho toh scanner input trigger na ho
      if (document.activeName === 'input' || document.activeElement.tagName === 'INPUT') return;

      const currentTime = new Date().getTime();

      // Scanner gun bohot fast ek-ek karke characters bhejti hai (10-30ms ke andar)
      if (lastKeyTime.current && currentTime - lastKeyTime.current > 50) {
        barcodeBuffer.current = ""; // Agar typing slow hai (user type kar raha hai), toh buffer reset
      }
      lastKeyTime.current = currentTime;

      // Enter key (Enter press event) matlab barcode scan complete ho gaya!
      if (e.key === "Enter") {
        e.preventDefault();
        const scannedCode = barcodeBuffer.current.trim();
        
        if (scannedCode) {
          handleBarcodeScanned(scannedCode);
        }
        barcodeBuffer.current = "";
      } else if (e.key.length === 1) {
        barcodeBuffer.current += e.key; // Character store karte raho jab tak Enter na aaye
      }
    };

    window.addEventListener("keypress", handleScannerInput);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keypress", handleScannerInput);
    };
  }, [products, cart, isBillGenerated]);

  const fetchProducts = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/billing/products");
      setProducts(res.data);
    } catch (err) { console.log(err); }
  };

  const filteredProducts = products.filter(p => 
    p.product_name.toLowerCase().includes(searchProduct.toLowerCase()) || 
    (p.item_code && p.item_code.toLowerCase().includes(searchProduct.toLowerCase()))
  );

  const handleSelectProduct = (product) => {
    setSelectedProduct(product);
    setSearchProduct(product.product_name);
    setShowDropdown(false);
  };

  const removeItem = (index) => {
    const updatedCart = [...cart];
    updatedCart.splice(index, 1);
    setCart(updatedCart);
  };

  // ⚡ D-MART AUTO-ADD TO CART MECHANISM (Called via search click or Barcode scanner)
  const addItemToCart = (productToAdd, qtyToAdd = 1) => {
    if (productToAdd.quantity <= 0) {
      return alert(`⚠️ ${productToAdd.product_name} is out of stock!`);
    }

    // Check if item already exists in cart
    const existingCartItemIndex = cart.findIndex(item => item.id === productToAdd.id);

    if (existingCartItemIndex !== -1) {
      // Item already in cart, check stock limits
      const updatedCart = [...cart];
      const currentCartQty = updatedCart[existingCartItemIndex].buyQuantity;
      
      if (currentCartQty + qtyToAdd > productToAdd.quantity) {
        return alert(`Only ${productToAdd.quantity} items available in stock!`);
      }

      updatedCart[existingCartItemIndex].buyQuantity += qtyToAdd;
      updatedCart[existingCartItemIndex].total = updatedCart[existingCartItemIndex].selling_price * updatedCart[existingCartItemIndex].buyQuantity;
      setCart(updatedCart);
    } else {
      // Brand new item being added to cart
      if (qtyToAdd > productToAdd.quantity) {
        return alert(`Only ${productToAdd.quantity} items available in stock!`);
      }

      const total = productToAdd.selling_price * qtyToAdd;
      setCart([...cart, { ...productToAdd, buyQuantity: qtyToAdd, total }]);
    }
  };

  // 🔍 Barcode Match Logic
  const handleBarcodeScanned = (code) => {
    // Database ke saare products me se item_code dhundho
    const matchedProduct = products.find(p => p.item_code && p.item_code.toUpperCase() === code.toUpperCase());

    if (matchedProduct) {
      addItemToCart(matchedProduct, 1); // Auto increment qty if already there
    } else {
      alert(`❌ Product with Barcode/Code [${code}] not found in inventory!`);
    }
  };

  const addToCart = () => {
    if (!selectedProduct || !quantity) return alert("Select Product and Quantity");
    if (Number(quantity) > selectedProduct.quantity) return alert(`Only ${selectedProduct.quantity} items available in stock`);

    addItemToCart(selectedProduct, Number(quantity));
    
    // Reset selection inputs
    setSelectedProduct(null);
    setSearchProduct("");
    setQuantity("");
  };

  const grandTotal = cart.reduce((sum, item) => sum + item.total, 0);
  const discountAmount = (grandTotal * Number(discount || 0)) / 100;
  const finalTotal = grandTotal - discountAmount;

  const generateBill = async () => {
    if (!customerName) return alert("Please Enter Customer Name");
    if (cart.length === 0) return alert("Cart is Empty");

    try {
      await axios.post("http://localhost:5000/api/billing/generate", {
        customer_name: customerName,
        cart: cart,
        discount: Number(discount),
      });
      
      setBillDate(new Date().toLocaleString("en-IN", { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: true }));
      setIsBillGenerated(true);
      alert("Bill Generated Successfully! Stock Updated.");
      fetchProducts(); 
    } catch (err) {
      console.log(err);
      alert("Failed to Generate Bill");
    }
  };

  const startNewBill = () => {
    setCustomerName("");
    setCustomerPhone("");
    setCart([]);
    setSelectedProduct(null);
    setSearchProduct("");
    setQuantity("");
    setDiscount(0);
    setIsBillGenerated(false);
  };

  const shareOnWhatsApp = () => {
    let msg = `=========================\n`;
    msg += `🛍️ *KRISHNA STATIONERY* 🛍️\n`;
    msg += `=========================\n`;
    msg += `*Customer:* ${customerName}\n`;
    msg += `*Date:* ${billDate || new Date().toLocaleDateString()}\n`;
    msg += `-----------------------------------------\n`;
    msg += `*Items Bill:*\n`;
    
    cart.forEach((item, index) => {
      msg += `🔹 ${item.product_name}\n`;
      msg += `      ${item.buyQuantity} x ₹${item.selling_price} = *₹${item.total}*\n`;
    });
    
    msg += `-----------------------------------------\n`;
    msg += `*Subtotal:* ₹${grandTotal.toFixed(2)}\n`;
    if (discount > 0) msg += `*Discount (${discount}%):* -₹${discountAmount.toFixed(2)}\n`;
    msg += `👉 *Final Total: ₹${finalTotal.toFixed(2)}*\n`;
    msg += `=========================\n`;
    msg += `🙏 *Thank You For Your Business!* \n`;
    msg += `📌 *Visit Again!*`;

    const encodedMsg = encodeURIComponent(msg);
    const waUrl = customerPhone ? `https://wa.me/91${customerPhone}?text=${encodedMsg}` : `https://wa.me/?text=${encodedMsg}`;
    window.open(waUrl, "_blank");
  };

  return (
    <div className="w-full relative">
      
      <style>
        {`
          #print-section { display: none; }

          @media print {
            * { visibility: hidden !important; }
            html, body {
              margin: 0 !important;
              padding: 0 !important;
              background: white !important;
              width: 100% !important;
            }
            #print-section, #print-section * {
              visibility: visible !important;
            }
            #print-section {
              display: block !important;
              position: fixed !important;
              top: 0 !important;
              left: 0 !important;
              width: 100vw !important;
              margin: 0 !important;
              padding: 25px !important;
              box-sizing: border-box !important;
              z-index: 99999 !important;
            }
            #print-table {
              table-layout: fixed !important;
              width: 100% !important;
            }
            #print-table th, #print-table td {
              white-space: normal !important;
              word-wrap: break-word !important;
            }
            @page { margin: 0.5cm; size: auto; }
          }
        `}
      </style>

      {/* ==================================================================== */}
      {/* 🛍️ SECTION 1: SCREEN VIEW */}
      {/* ==================================================================== */}
      <div className="max-w-7xl mx-auto flex flex-col xl:flex-row gap-8 animate-fade-in print:hidden">
        
        {/* Left Side: Form */}
        <div className="flex-1 bg-white p-8 rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100 h-fit relative">
          {isBillGenerated && (
            <div className="absolute inset-0 bg-white/70 backdrop-blur-sm z-20 rounded-3xl flex items-center justify-center flex-col">
              <div className="text-6xl mb-4 animate-bounce">✅</div>
              <h2 className="text-2xl font-black text-emerald-600 mb-2">Bill Saved & Ready!</h2>
              <p className="text-slate-500 font-medium mb-6">Choose an option on the right side or start fresh.</p>
              <button onClick={startNewBill} className="bg-slate-800 hover:bg-slate-900 text-white font-bold px-6 py-3 rounded-xl shadow-lg transition-all transform hover:scale-105">
                ➕ New Bill (Clear Screen)
              </button>
            </div>
          )}

          <h2 className="text-3xl font-black text-slate-800 mb-6 flex items-center justify-between">
            <span className="flex items-center gap-3">🛒 New Bill</span>
            <span className="text-xs bg-indigo-50 text-indigo-700 font-black px-3 py-1.5 rounded-xl border border-indigo-100 animate-pulse">
              <span className="text-sm">⚡</span> SCANNER READY
            </span>
          </h2>

          {/* Instrucions */}
          <div className="bg-indigo-50/60 border border-indigo-100 p-3.5 rounded-xl mb-6 text-xs text-indigo-900 font-bold flex items-start gap-2.5">
            <span className="text-base">⌨️</span>
            <span>Keep this window in focus and use your Barcode Scanner Gun directly to auto-add items instantly.</span>
          </div>

          <div className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1">Customer Name</label>
                <input
                  className="w-full bg-slate-50 border-transparent focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 p-3 rounded-xl outline-none transition-all font-semibold text-slate-700"
                  placeholder="Enter Name"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1">WhatsApp Phone</label>
                <input
                  type="number"
                  onWheel={(e) => e.currentTarget.blur()}
                  className="w-full bg-slate-50 border-transparent focus:bg-white focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 p-3 rounded-xl outline-none transition-all font-semibold text-slate-700"
                  placeholder="10-digit number"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                />
              </div>
            </div>

            <div className="h-px w-full bg-slate-100 my-4"></div>

            <div className="relative" ref={dropdownRef}>
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1">Search Product (Manual Override)</label>
              <input
                type="text"
                className="w-full bg-slate-50 border-transparent focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 p-3 rounded-xl outline-none transition-all font-semibold text-slate-700"
                placeholder="🔍 Type item name or code to search..."
                value={searchProduct}
                onChange={(e) => {
                  setSearchProduct(e.target.value);
                  setShowDropdown(true);
                  setSelectedProduct(null);
                }}
                onClick={() => setShowDropdown(true)}
              />
              
              {showDropdown && (
                <div className="absolute z-30 w-full mt-2 bg-white border border-slate-100 rounded-xl shadow-[0_8px_30px_rgb(0,0,0,0.12)] max-h-60 overflow-y-auto custom-scrollbar">
                  {filteredProducts.length > 0 ? (
                    filteredProducts.map((item) => (
                      <div 
                        key={item.id} 
                        onClick={() => handleSelectProduct(item)}
                        className="p-3 hover:bg-indigo-50 cursor-pointer border-b border-slate-50 last:border-0 flex justify-between items-center"
                      >
                        <div>
                          <p className="font-bold text-slate-700">{item.product_name}</p>
                          <p className="text-xs text-slate-400 font-medium">Stock: <span className={item.quantity > 5 ? "text-emerald-500" : "text-rose-500"}>{item.quantity}</span></p>
                        </div>
                        <span className="font-black text-indigo-600">₹{item.selling_price}</span>
                      </div>
                    ))
                  ) : (
                    <div className="p-4 text-center text-slate-400 font-medium italic">No items found</div>
                  )}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1">Quantity</label>
                <input
                  type="number"
                  min="1"
                  onWheel={(e) => e.currentTarget.blur()}
                  className="w-full bg-slate-50 border-transparent focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 p-3 rounded-xl outline-none transition-all font-semibold text-slate-700"
                  placeholder="Qty"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1">Discount (%)</label>
                <input
                  type="number"
                  min="0"
                  onWheel={(e) => e.currentTarget.blur()} 
                  className="w-full bg-slate-50 border-transparent focus:bg-white focus:border-rose-500 focus:ring-2 focus:ring-rose-200 p-3 rounded-xl outline-none transition-all font-semibold text-slate-700"
                  placeholder="0"
                  value={discount}
                  onChange={(e) => setDiscount(Math.max(0, Number(e.target.value)))} 
                />
              </div>
            </div>

            <button onClick={addToCart} className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-bold px-5 py-4 rounded-xl shadow-lg transition-all active:scale-[0.98]">
              ➕ Add To Cart Manually
            </button>
          </div>
        </div>

        {/* Right Side: Cart Summary */}
        <div className="flex-[1.5] bg-slate-50 p-8 rounded-3xl shadow-inner border border-slate-200 flex flex-col h-fit">
          <h2 className="text-2xl font-black text-slate-800 mb-6">Cart Items</h2>

          <div className="flex-1 overflow-x-auto bg-white rounded-2xl shadow-sm border border-slate-100 mb-6">
            <table className="w-full text-left whitespace-nowrap">
              <thead className="bg-slate-100 text-slate-500 text-xs uppercase tracking-wider">
                <tr>
                  <th className="p-4 font-bold rounded-tl-2xl">Item</th>
                  <th className="p-4 font-bold text-center">Qty</th>
                  <th className="p-4 font-bold text-center">MRP</th>
                  <th className="p-4 font-bold text-right">Price</th>
                  <th className="p-4 font-bold text-right">Total</th>
                  {!isBillGenerated && <th className="p-4 font-bold text-center rounded-tr-2xl">Action</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {cart.map((item, index) => (
                  <tr key={index} className="hover:bg-slate-50 transition-colors">
                    <td className="p-4 font-bold text-slate-700">{item.product_name}</td>
                    <td className="p-4 font-semibold text-center text-indigo-600 bg-indigo-50/50">{item.buyQuantity}</td>
                    
                    <td className="p-4 font-medium text-center text-slate-400">
                      {item.mrp && item.mrp > 0 ? <span className="line-through">₹{item.mrp}</span> : "-"}
                    </td>

                    <td className="p-4 font-semibold text-right text-slate-600">₹{item.selling_price}</td>
                    <td className="p-4 font-black text-right text-emerald-600">₹{item.total}</td>
                    {!isBillGenerated && (
                      <td className="p-4 text-center">
                        <button onClick={() => removeItem(index)} className="bg-rose-100 hover:bg-rose-500 text-rose-600 hover:text-white px-3 py-1.5 rounded-lg text-xs font-bold transition-all">
                          Remove
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
                {cart.length === 0 && (
                  <tr><td colSpan="6" className="p-8 text-center text-slate-400 font-medium italic">Cart is empty (Scan or Search items)</td></tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 space-y-3">
            <div className="flex justify-between text-slate-500 font-bold">
              <span>Subtotal</span>
              <span>₹{grandTotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-rose-500 font-bold">
              <span>Discount ({discount || 0}%)</span>
              <span>- ₹{discountAmount.toFixed(2)}</span>
            </div>
            <div className="h-px w-full bg-slate-100 my-2"></div>
            <div className="flex justify-between items-center text-2xl font-black text-slate-800">
              <span>Final Total</span>
              <span className="text-emerald-600">₹{finalTotal.toFixed(2)}</span>
            </div>
          </div>

          <div className="mt-6 flex flex-col sm:flex-row gap-4">
            {!isBillGenerated ? (
              <button onClick={generateBill} className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-black px-6 py-4 rounded-xl shadow-lg transition-all active:scale-[0.98]">
                ✓ Generate Bill & Save
              </button>
            ) : (
              <>
                <button onClick={shareOnWhatsApp} className="flex-1 bg-[#25D366] hover:bg-[#128C7E] text-white font-bold px-6 py-4 rounded-xl shadow-lg transition-all active:scale-[0.98] flex justify-center items-center gap-2">
                  <span>💬</span> WhatsApp Slip
                </button>
                <button onClick={() => window.print()} className="flex-1 bg-slate-800 hover:bg-slate-900 text-white font-bold px-6 py-4 rounded-xl shadow-lg transition-all active:scale-[0.98] flex justify-center items-center gap-2">
                  🖨️ Print Receipt
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* ==================================================================== */}
      {/* 🧾 SECTION 2: PRINT-ONLY LAYOUT */}
      {/* ==================================================================== */}
      <div id="print-section" className="text-slate-800">
        <div className="max-w-4xl mx-auto">
          
          <div className="text-center border-b-2 border-dashed border-slate-300 pb-6 mb-6">
            <img 
              src="/logo.png" 
              alt="Krishna Stationery Logo" 
              className="w-20 h-20 object-cover rounded-xl mx-auto mb-2 border border-slate-300"
              onError={(e) => {
                e.target.onerror = null; 
                e.target.outerHTML = '<div class="w-20 h-20 bg-indigo-50 border border-slate-300 rounded-2xl flex items-center justify-center mx-auto mb-2"><span class="text-4xl">🏪</span></div>';
              }}
            />
            <h1 className="text-4xl font-black text-slate-800 tracking-wider uppercase mb-1">
              Krishna <span className="text-indigo-600">Stationery</span>
            </h1>
            <p className="text-slate-500 font-bold tracking-widest uppercase text-xs">
              Tax Invoice / Bill of Supply
            </p>
          </div>

          <div className="flex justify-between mb-6 bg-slate-50 p-4 border border-slate-300 rounded-lg">
            <div>
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Billed To:</p>
              <p className="text-lg font-black text-slate-800">{customerName || "Cash Customer"}</p>
              {customerPhone && <p className="text-xs text-slate-600 font-bold">Mob: +91 {customerPhone}</p>}
            </div>
            <div className="text-right">
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Date & Time:</p>
              <p className="text-sm font-bold text-slate-800 mt-0.5">{billDate}</p>
            </div>
          </div>

          <table id="print-table" className="text-left border-collapse mb-6">
            <thead className="bg-slate-100 text-slate-800 text-xs uppercase font-black border-b-2 border-slate-300">
              <tr>
                <th className="p-3" style={{ width: '40%' }}>Item Description</th>
                <th className="p-3 text-center" style={{ width: '15%' }}>Qty</th>
                <th className="p-3 text-center" style={{ width: '15%' }}>MRP</th>
                <th className="p-3 text-right" style={{ width: '15%' }}>Rate</th>
                <th className="p-3 text-right" style={{ width: '15%' }}>Amount</th>
              </tr>
            </thead>
            <tbody className="text-sm font-semibold text-slate-700 divide-y divide-slate-200">
              {cart.map((item, index) => (
                <tr key={index}>
                  <td className="p-3 font-bold">{item.product_name}</td>
                  <td className="p-3 text-center">{item.buyQuantity}</td>
                  <td className="p-3 text-center text-slate-500">
                    {item.mrp && item.mrp > 0 ? <span className="line-through">₹{item.mrp}</span> : "-"}
                  </td>
                  <td className="p-3 text-right">₹{item.selling_price}</td>
                  <td className="p-3 text-right font-black">₹{item.total}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="flex flex-col items-end space-y-2 border-t-2 border-slate-300 pt-4">
            <div className="flex justify-between w-64 text-sm font-bold text-slate-600">
              <span>Subtotal:</span>
              <span className="text-slate-800">₹{grandTotal.toFixed(2)}</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between w-64 text-sm font-bold text-rose-600">
                <span>Discount ({discount}%):</span>
                <span>- ₹{discountAmount.toFixed(2)}</span>
              </div>
            )}
            
            <div className="h-px w-64 bg-slate-400 my-2"></div>
            
            <div className="flex justify-between items-center w-64">
              <span className="text-lg font-black text-slate-800 uppercase tracking-wider">Final Total:</span>
              <span className="text-2xl font-black text-slate-900">
                ₹{finalTotal.toFixed(2)}
              </span>
            </div>
          </div>

          <div className="mt-12 text-center text-slate-500 text-sm font-bold pt-6 border-t-2 border-dashed border-slate-300">
            <p>Thank you for your business! Visit Again.</p>
          </div>

        </div>
      </div>

    </div>
  );
}

export default Billing;