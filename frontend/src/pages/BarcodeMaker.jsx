import { useEffect, useState } from "react";
import axios from "axios";
import Barcode from "react-barcode";
import QRCode from "react-qr-code";

function BarcodeMaker() {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [copies, setCopies] = useState(1);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/products");
      setProducts(res.data);
    } catch (err) {
      console.log(err);
    }
  };

  const filteredProducts = products.filter((p) =>
    p.product_name.toLowerCase().includes(search.toLowerCase())
  );

  const generateQRText = (product) => {
    return `Krishna Stationery
Product: ${product.product_name}
MRP: ₹${product.mrp || "0"}.00
Selling Price: ₹${product.selling_price}.00
Code: ${product.item_code || `KS${product.id}00`}
HSN: 4820
GST: 18%
Thank You`;
  };

  return (
    <div className="max-w-7xl mx-auto flex flex-col xl:flex-row gap-8 animate-fade-in relative">
      {/* 🛠️ ROBUST LABEL PRINTER CSS (Prevents cutting from bottom/sides) */}
      <style>
        {`
          #sticker-print-area { display: none; }
          @media print {
            body * { visibility: hidden !important; }
            #sticker-print-area { 
              display: flex !important; 
              flex-wrap: wrap !important; 
              gap: 5px !important; 
              position: absolute !important; 
              left: 0 !important; 
              top: 0 !important; 
              width: 100% !important; 
              padding: 2px !important; 
              justify-content: flex-start !important; 
              align-content: flex-start !important;
              page-break-inside: auto !important;
            }
            #sticker-print-area * { visibility: visible !important; }
            #sticker-print-area > div { page-break-after: always !important; }
            @page { 
              size: 50mm 30mm; /* Standard Thermal Label Size - Change as per your thermal roll */
              margin: 0 !important; 
            }
          }
        `}
      </style>

      {/* Left: Product Selection Form */}
      <div className="flex-[1] bg-white p-8 rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100 h-fit print:hidden">
        <h2 className="text-3xl font-black text-slate-800 mb-6 flex items-center gap-3">
          <span>🏷️</span> Barcode Maker
        </h2>

        <div className="space-y-6">
          <div>
            <label className="text-xs font-bold text-slate-400 uppercase block mb-2">
              Search Product
            </label>
            <input
              type="text"
              placeholder="Search by name..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-slate-50 focus:bg-white focus:ring-2 focus:ring-indigo-200 p-3 rounded-xl outline-none font-semibold text-slate-700"
            />
          </div>

          <div className="h-48 overflow-y-auto border border-slate-100 rounded-xl p-2 bg-slate-50 custom-scrollbar">
            {filteredProducts.map((p) => (
              <div
                key={p.id}
                onClick={() => setSelectedProduct(p)}
                className={`p-3 rounded-lg cursor-pointer font-bold transition-all mb-1 ${
                  selectedProduct?.id === p.id
                    ? "bg-indigo-500 text-white shadow-md"
                    : "hover:bg-white text-slate-700"
                }`}
              >
                {p.product_name}
              </div>
            ))}
          </div>

          <div>
            <label className="text-xs font-bold text-slate-400 uppercase block mb-2">
              Number of Stickers to Print
            </label>
            <input
              type="number"
              min="1"
              value={copies}
              onChange={(e) => setCopies(e.target.value)}
              className="w-full bg-slate-50 focus:bg-white focus:ring-2 focus:ring-indigo-200 p-3 rounded-xl outline-none font-black text-indigo-600 text-lg"
            />
          </div>

          <button
            onClick={() => {
              if (!selectedProduct) alert("Select a product first!");
              else window.print();
            }}
            className="w-full bg-slate-800 hover:bg-slate-900 text-white font-bold px-6 py-4 rounded-xl shadow-lg transition-all flex justify-center gap-2"
          >
            🖨️ Print Stickers
          </button>
        </div>
      </div>

      {/* Right: Live Sticker Preview */}
      <div className="flex-[1.5] bg-slate-50 p-8 rounded-3xl shadow-inner border border-slate-200 flex flex-col items-center justify-center print:hidden">
        <h3 className="text-lg font-bold text-slate-400 mb-6 uppercase tracking-widest">
          Sticker Preview
        </h3>

        {selectedProduct ? (
          <div className="w-[300px] h-[150px] bg-white border border-slate-300 rounded-xl p-3 shadow-xl flex justify-between relative overflow-hidden">
            
            <div className="flex-1 flex flex-col justify-between h-full">
              <div>
                <h3 className="font-black text-[9px] sm:text-[10px] text-center uppercase tracking-wide mb-1 leading-tight px-1 break-words line-clamp-2">
                  {selectedProduct.product_name}
                </h3>

                <div className="flex justify-between items-center text-[10px] font-bold text-slate-500 mb-0.5 px-2">
                  <span>MRP :</span>
                  <span className="line-through text-[9px]">₹{selectedProduct.mrp || "0"}.00</span>
                </div>

                <div className="flex justify-between items-center text-xs font-black text-slate-800 mb-1 px-2">
                  <span>OUR PRICE :</span>
                  <span className="text-sm font-black text-emerald-600">
                    ₹{selectedProduct.selling_price}.00
                  </span>
                </div>
              </div>

              <div className="flex justify-between items-center px-1 pb-1 gap-2">
                <div className="shrink-0 bg-white p-0.5 rounded border border-slate-100">
                  <QRCode
                    value={generateQRText(selectedProduct)}
                    size={36}
                    level="L"
                  />
                </div>
                <div className="flex-1 flex justify-end items-center">
                  <Barcode
                    value={selectedProduct.item_code || `KS${selectedProduct.id}00`}
                    width={1.1}
                    height={22}
                    displayValue={true}
                    fontSize={9}
                    margin={0}
                    background="transparent"
                  />
                </div>
              </div>
            </div>

            <div className="w-6 relative bg-slate-50 border-l border-slate-200 ml-2">
              <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 -rotate-90 whitespace-nowrap text-[9px] font-black tracking-widest uppercase text-slate-400">
                Krishna Stationery
              </span>
            </div>
          </div>
        ) : (
          <div className="text-slate-400 font-medium">
            Select a product to see preview
          </div>
        )}
      </div>

      {/* ========================================== */}
      {/* 🖨️ HIDDEN PRINT AREA FOR MULTIPLE STICKERS */}
      {/* ========================================== */}
      <div id="sticker-print-area">
        {selectedProduct &&
          Array.from({ length: copies }).map((_, i) => (
            <div
              key={i}
              className="w-[300px] h-[150px] bg-white border border-black rounded-xl p-3 flex justify-between relative overflow-hidden shrink-0"
            >
              <div className="flex-1 flex flex-col justify-between h-full">
                <div>
                  <h3 className="font-black text-[9px] sm:text-[10px] text-center uppercase tracking-wide mb-1 leading-tight px-1 break-words line-clamp-2 text-black">
                    {selectedProduct.product_name}
                  </h3>
                  <div className="flex justify-between items-center text-[10px] font-bold mb-0.5 px-2 text-black">
                    <span>MRP :</span>
                    <span className="line-through text-[9px]">₹{selectedProduct.mrp || "0"}.00</span>
                  </div>
                  <div className="flex justify-between items-center text-xs font-black mb-1 px-2 text-black">
                    <span>OUR PRICE :</span>
                    <span className="text-sm font-black text-emerald-600">
                      ₹{selectedProduct.selling_price}.00
                    </span>
                  </div>
                </div>

                <div className="flex justify-between items-center px-1 pb-1 gap-2">
                  <div className="shrink-0 bg-white p-0.5 rounded">
                    <QRCode
                      value={generateQRText(selectedProduct)}
                      size={36}
                      level="L"
                    />
                  </div>
                  <div className="flex-1 flex justify-end items-center">
                    <Barcode
                      value={selectedProduct.item_code || `KS${selectedProduct.id}00`}
                      width={1.1}
                      height={22}
                      displayValue={true}
                      fontSize={9}
                      margin={0}
                      background="transparent"
                    />
                  </div>
                </div>
              </div>

              <div className="w-6 relative border-l border-black ml-2">
                <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 -rotate-90 whitespace-nowrap text-[9px] font-black tracking-widest uppercase text-black">
                  Krishna Stationery
                </span>
              </div>
            </div>
          ))}
      </div>
    </div>
  );
}

export default BarcodeMaker;