import { useState } from "react";
import axios from "axios";
import * as XLSX from "xlsx";

function StockIn() {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleUpload = async () => {
    if (!file) return alert("Please select an Excel file first!");
    setLoading(true);
    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await axios.post("http://localhost:5000/api/stock/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      alert(res.data.message);
      setFile(null);
      document.getElementById("fileInput").value = "";
    } catch (err) {
      console.log(err);
      alert(err.response?.data?.message || "File upload failed");
    } finally {
      setLoading(false);
    }
  };

  const downloadSample = () => {
    const sampleData = [{ "Item Code": "A001", "Product Name": "Natraj Pencil", "Category": "Stationery", "HSN": "9609", "GST %": 12, "Unit": "Box", "Rate": 40, "MRP": 50, "Qty": 100 }];
    const worksheet = XLSX.utils.json_to_sheet(sampleData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Sample");
    XLSX.writeFile(workbook, "Sample_Stock_Format.xlsx");
  };

  return (
    <div className="max-w-3xl mx-auto animate-fade-in">
      <div className="bg-white/80 backdrop-blur-xl rounded-3xl p-10 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100 text-center">
        <div className="w-20 h-20 bg-indigo-50 rounded-full flex items-center justify-center mx-auto mb-6">
          <span className="text-4xl">📥</span>
        </div>
        
        <h1 className="text-3xl font-black text-slate-800 mb-2">Bulk Stock Upload</h1>
        <p className="text-slate-500 mb-8 font-medium">Upload your supplier's Excel sheet to automatically update your inventory.</p>

        <div className="border-2 border-dashed border-indigo-200 hover:border-indigo-500 bg-indigo-50/50 rounded-3xl p-10 transition-colors mb-8 relative group">
          <input 
            type="file" 
            id="fileInput" 
            accept=".xlsx, .xls" 
            onChange={(e) => setFile(e.target.files[0])} 
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          />
          <div className="flex flex-col items-center gap-3">
            <span className="text-5xl group-hover:scale-110 transition-transform duration-300">📁</span>
            <p className="text-indigo-600 font-bold text-lg">{file ? file.name : "Click or Drag & Drop Excel File Here"}</p>
            <p className="text-slate-400 text-sm font-medium">Supports .xlsx and .xls formats</p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <button onClick={downloadSample} className="bg-white border-2 border-slate-200 hover:border-slate-300 text-slate-700 font-bold px-6 py-4 rounded-xl transition-all shadow-sm active:scale-95">
            📄 Download Sample Format
          </button>
          
          <button onClick={handleUpload} disabled={loading} className={`bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white font-bold px-8 py-4 rounded-xl shadow-lg shadow-emerald-200 transition-all active:scale-95 ${loading ? 'opacity-70 cursor-not-allowed' : ''}`}>
            {loading ? "⏳ Uploading..." : "🚀 Upload & Sync Stock"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default StockIn;