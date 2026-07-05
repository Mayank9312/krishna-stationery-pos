import { useState } from "react";
import axios from "axios";
import { useNavigate, Link } from "react-router-dom";

function Register() {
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

  const register = async (e) => {
    e.preventDefault();

    setLoading(true);

    try {
      const res = await axios.post(
        "http://localhost:5000/api/auth/register",
        formData
      );

      alert(res.data.message);

      navigate("/login");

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
    <div className="min-h-screen flex justify-center items-center bg-gradient-to-r from-green-500 to-blue-600">

      <form
        onSubmit={register}
        className="bg-white p-8 rounded-2xl shadow-2xl w-96"
      >

        <h1 className="text-3xl font-bold text-center mb-2">
          👤 Admin Register
        </h1>

        <p className="text-center text-gray-500 mb-6">
          Create New Admin Account
        </p>

        <input
          type="text"
          name="username"
          placeholder="Enter Username"
          className="border w-full p-3 rounded-lg mb-4"
          value={formData.username}
          onChange={handleChange}
        />

        <input
          type="password"
          name="password"
          placeholder="Enter Password"
          className="border w-full p-3 rounded-lg mb-5"
          value={formData.password}
          onChange={handleChange}
        />

        <button
          disabled={loading}
          className="w-full bg-green-600 hover:bg-green-700 text-white p-3 rounded-lg font-semibold"
        >
          {loading ? "Registering..." : "Register"}
        </button>

        <p className="text-center mt-4 text-sm">
          Already have an account?{" "}
          <Link
            to="/login"
            className="text-blue-600 font-bold"
          >
            Login
          </Link>
        </p>

      </form>
    </div>
  );
}

export default Register;