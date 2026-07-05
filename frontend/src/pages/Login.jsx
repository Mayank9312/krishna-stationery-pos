import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

function Login() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    username: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const login = async (e) => {
    e.preventDefault();

    setLoading(true);

    try {
      const res = await axios.post(
        "http://localhost:5000/api/auth/login",
        formData
      );

      // JWT Token Save
      localStorage.setItem(
        "token",
        res.data.token
      );

      // Optional Login Flag
      localStorage.setItem(
        "isLoggedIn",
        "true"
      );

      localStorage.setItem(
  "username",
  formData.username
);

      alert("✅ Login Successful");

      navigate("/dashboard");

    } catch (err) {

      if (err.response) {
        alert(err.response.data.message);
      } else {
        alert("Server Error");
      }

    } finally {

      setLoading(false);

    }
  };

  return (
    <div className="min-h-screen flex justify-center items-center bg-gradient-to-r from-blue-500 to-indigo-600">

      <form
        onSubmit={login}
        className="bg-white p-8 rounded-2xl shadow-2xl w-96"
      >

        <h1 className="text-3xl font-bold text-center mb-2">
          🔐 Admin Login
        </h1>

        <p className="text-center text-gray-500 mb-6">
          Krishna Stationery Management
        </p>

        <input
          type="text"
          name="username"
          placeholder="Enter Username"
          className="border w-full p-3 rounded-lg mb-4 focus:outline-none focus:ring-2 focus:ring-blue-500"
          value={formData.username}
          onChange={handleChange}
        />

        <input
          type="password"
          name="password"
          placeholder="Enter Password"
          className="border w-full p-3 rounded-lg mb-5 focus:outline-none focus:ring-2 focus:ring-blue-500"
          value={formData.password}
          onChange={handleChange}
        />

        <button
          disabled={loading}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white p-3 rounded-lg font-semibold transition"
        >
          {loading ? "Logging In..." : "Login"}
        </button>

      </form>
    </div>
  );
}

export default Login;