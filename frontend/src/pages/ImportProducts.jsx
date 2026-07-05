import { useState } from "react";
import axios from "axios";

function ImportProducts() {
  const [file, setFile] = useState(null);

  const handleUpload = async () => {
    if (!file) {
      alert("Please select an Excel file.");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);

    const token = localStorage.getItem("token");

    try {
      const res = await axios.post(
        "http://localhost:5000/api/import-products",
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        }
      );

      alert(res.data.message);
    } catch (err) {
      console.error(err);

      if (err.response) {
        alert(err.response.data.message || "Import Failed");
      } else {
        alert("Server Error");
      }
    }
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-md max-w-2xl">

      <h1 className="text-3xl font-bold mb-6">
        📥 Import Products From Excel
      </h1>

      <input
        type="file"
        accept=".xlsx,.xls"
        onChange={(e) => setFile(e.target.files[0])}
        className="mb-5"
      />

      <br />

      <button
        onClick={handleUpload}
        className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700"
      >
        Upload Excel
      </button>

    </div>
  );
}

export default ImportProducts;