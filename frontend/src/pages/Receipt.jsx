import { useEffect, useState } from "react";
import axios from "axios";
import { useParams } from "react-router-dom";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

function Receipt() {
  const { id } = useParams();
  const [sale, setSale] = useState(null);
  const [items, setItems] = useState([]);

  useEffect(() => {
    fetchReceipt();
  }, []);

  const fetchReceipt = async () => {
    try {
      const res = await axios.get(`http://localhost:5000/api/billing/sale/${id}`);
      setSale(res.data.sale);
      setItems(res.data.items);
    } catch (err) {
      console.log(err);
    }
  };

  const formatInvoiceDate = (dateStr) => {
    if (!dateStr) return "";
    try {
      const utcDate = dateStr.includes("Z") || dateStr.includes("+") ? dateStr : `${dateStr} UTC`;
      const date = new Date(utcDate);
      return date.toLocaleString("en-IN", {
        day: "2-digit", month: "short", year: "numeric", 
        hour: "2-digit", minute: "2-digit", hour12: true,
      });
    } catch (e) { return dateStr; }
  };

  const downloadPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(22);
    doc.setTextColor(63, 81, 181); 
    doc.text("KRISHNA STATIONERY", 105, 20, null, null, "center");

    doc.setFontSize(10);
    doc.setTextColor(100, 100, 100);
    doc.text("Thank You For Shopping!", 105, 27, null, null, "center");

    doc.setTextColor(0, 0, 0);
    doc.setFontSize(11);
    doc.text(`Invoice No: #${sale.id}`, 14, 40);
    doc.text(`Customer: ${sale.customer_name}`, 14, 47);
    doc.text(`Date: ${formatInvoiceDate(sale.sale_date)}`, 14, 54);

    autoTable(doc, {
      startY: 65,
      headStyles: { fillColor: [63, 81, 181], textColor: 255, fontStyle: 'bold' },
      head: [["Product", "Qty", "MRP", "Rate", "Amount"]],
      body: items.map((item) => [
        item.product_name,
        item.quantity,
        // ✅ MRP 0 ho toh "-" dikhaye PDF mein
        item.mrp && item.mrp > 0 ? `Rs. ${item.mrp}` : "-",
        `Rs. ${item.price}`,
        `Rs. ${item.price * item.quantity}`,
      ]),
    });

    const finalY = doc.lastAutoTable.finalY + 10;
    const subtotal = Number(sale.total_amount).toFixed(2);
    const discountAmount = (sale.total_amount * (sale.discount || 0)) / 100;
    const finalTotal = Number(sale.final_amount || sale.total_amount).toFixed(2);

    doc.setFontSize(11);
    doc.text(`Subtotal : Rs. ${subtotal}`, 140, finalY);
    doc.setTextColor(220, 38, 38); 
    doc.text(`Discount (${sale.discount || 0}%) : - Rs. ${discountAmount.toFixed(2)}`, 140, finalY + 8);
    
    doc.setFontSize(14);
    doc.setTextColor(16, 185, 129); 
    doc.setFont(undefined, 'bold');
    doc.text(`Final Total : Rs. ${finalTotal}`, 140, finalY + 18);

    doc.save(`Invoice_Krishna_${sale.id}.pdf`);
  };

  if (!sale) {
    return (
      <div className="flex justify-center items-center h-[60vh] animate-pulse">
        <h2 className="text-2xl font-bold text-slate-400">Loading Invoice...</h2>
      </div>
    );
  }

  const discountAmount = (sale.total_amount * (sale.discount || 0)) / 100;

  return (
    <div className="max-w-4xl mx-auto py-8 animate-fade-in print:py-0 print:w-full print:max-w-full">
      
      {/* ✅ CSS trick updated to maintain padding on paper */}
      <style>
        {`
          @media print {
            @page {
              margin: 0; /* Hides browser URL and Date */
            }
            body {
              -webkit-print-color-adjust: exact;
              background-color: white !important;
            }
          }
        `}
      </style>

      {/* ✅ Added 'print:p-12' (safe padding) so text doesn't touch the edge of paper */}
      <div id="receipt" className="bg-white p-10 rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.06)] border border-slate-100 print:shadow-none print:border-none print:p-12 print:m-0 w-full box-border">
        
        {/* 🏪 Header Section */}
        <div className="text-center border-b-2 border-dashed border-slate-200 pb-8 mb-8">
          <img 
            src="/logo.png" 
            alt="Krishna Stationery Logo" 
            className="w-24 h-24 object-cover rounded-2xl shadow-md mx-auto mb-4 border-2 border-slate-100 print:shadow-none print:border-slate-300"
            onError={(e) => {
              e.target.onerror = null; 
              e.target.outerHTML = '<div class="w-20 h-20 bg-indigo-50 rounded-2xl flex items-center justify-center mx-auto mb-4"><span class="text-4xl drop-shadow-md">🏪</span></div>';
            }}
          />
          <h1 className="text-4xl font-black text-slate-800 tracking-wider uppercase mb-1">
            Krishna <span className="text-indigo-600">Stationery</span>
          </h1>
          <p className="text-slate-500 font-medium tracking-widest uppercase text-sm">
            Tax Invoice / Bill of Supply
          </p>
        </div>

        {/* 📝 Invoice Details Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 bg-slate-50 p-6 rounded-2xl mb-8 border border-slate-100 print:bg-transparent print:border-none print:p-0 print:mb-6">
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Invoice No.</p>
            <p className="text-lg font-black text-indigo-600">#{sale.id}</p>
          </div>
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Billed To</p>
            <p className="text-lg font-bold text-slate-700">{sale.customer_name}</p>
          </div>
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Date & Time</p>
            <p className="text-sm font-bold text-slate-700 mt-0.5">{formatInvoiceDate(sale.sale_date)}</p>
          </div>
        </div>

        {/* 🛒 Items Table */}
        <div className="overflow-hidden rounded-2xl border border-slate-200 mb-8 print:border-slate-300 print:rounded-none">
          <table className="w-full text-left whitespace-nowrap">
            <thead className="bg-indigo-50 text-indigo-800 text-xs uppercase tracking-wider print:bg-slate-100 print:text-slate-800">
              <tr>
                <th className="p-4 font-black">Item Description</th>
                <th className="p-4 font-black text-center">Qty</th>
                <th className="p-4 font-black text-center">MRP</th>
                <th className="p-4 font-black text-right">Rate</th>
                <th className="p-4 font-black text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 print:divide-slate-200">
              {items.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50 transition-colors">
                  <td className="p-4 font-bold text-slate-700">{item.product_name}</td>
                  <td className="p-4 font-semibold text-center text-slate-600">{item.quantity}</td>
                  
                  {/* ✅ MRP 0 ho toh "-" dikhaye Screen par bhi */}
                  <td className="p-4 font-medium text-center text-slate-400">
                    {item.mrp && item.mrp > 0 ? <span className="line-through">₹{item.mrp}</span> : "-"}
                  </td>
                  
                  <td className="p-4 font-semibold text-right text-slate-600">₹{item.price}</td>
                  <td className="p-4 font-black text-right text-slate-800">₹{item.price * item.quantity}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* 💰 Totals Section */}
        <div className="flex flex-col items-end space-y-3 border-t-2 border-dashed border-slate-200 pt-6">
          <div className="flex justify-between w-full sm:w-64 text-slate-500 font-bold">
            <span>Subtotal</span>
            <span className="text-slate-700">₹{Number(sale.total_amount).toFixed(2)}</span>
          </div>
          <div className="flex justify-between w-full sm:w-64 text-rose-500 font-bold">
            <span>Discount ({sale.discount || 0}%)</span>
            <span>- ₹{discountAmount.toFixed(2)}</span>
          </div>
          
          <div className="h-px w-full sm:w-64 bg-slate-200 my-2"></div>
          
          <div className="flex justify-between items-center w-full sm:w-72 bg-emerald-50 p-4 rounded-xl border border-emerald-100 print:bg-transparent print:border-none print:p-0">
            <span className="text-lg font-bold text-slate-700 uppercase tracking-wider">Final Total</span>
            <span className="text-3xl font-black text-emerald-600">
              ₹{Number(sale.final_amount || sale.total_amount).toFixed(2)}
            </span>
          </div>
        </div>

        <div className="mt-12 text-center text-slate-400 text-sm font-medium print:mt-16">
          <p>Thank you for your business!</p>
          <p>Authorized Signatory</p>
        </div>

      </div>

      {/* 🖨️ Action Buttons */}
      <div className="mt-8 flex flex-col sm:flex-row justify-center gap-4 print:hidden">
        <button
          onClick={() => window.print()}
          className="bg-slate-800 hover:bg-slate-900 text-white font-bold px-8 py-4 rounded-xl shadow-lg transition-all active:scale-[0.98] flex justify-center items-center gap-3"
        >
          <span className="text-xl">🖨️</span> Print Invoice
        </button>

        <button
          onClick={downloadPDF}
          className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-bold px-8 py-4 rounded-xl shadow-lg shadow-indigo-200 transition-all active:scale-[0.98] flex justify-center items-center gap-3"
        >
          <span className="text-xl">📄</span> Download PDF
        </button>
      </div>

    </div>
  );
}

export default Receipt;