import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

export default function AddStore() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");

  const [error, setError] = useState("");
  const navigate = useNavigate();

  const validateForm = () => {
    if (name.length < 5 || name.length > 100) {
      return "Store name must be between 5 and 100 characters.";
    }
    if (email && !/\S+@\S+\.\S+/.test(email)) {
      return "Invalid email format.";
    }
    if (address.length < 10 || address.length > 300) {
      return "Address must be between 10 and 300 characters.";
    }
  
    return "";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }

    try {
      const token = localStorage.getItem("token");

      await axios.post(
        "http://localhost:5000/admin/stores",
        { name, email, address },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      navigate("/admin"); // redirect after success
    } catch (err) {
      setError(err.response?.data?.message || "Failed to add store");
    }
  };

  return (
    <div className="flex h-fit items-center justify-center bg-gradient-to-br from-green-50 to-green-100">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-8">
        <h1 className="text-3xl font-bold text-center text-green-600">
          RateMyStore
        </h1>
        <p className="text-gray-500 text-center mb-6">Add New Store</p>

        {error && (
          <div className="mb-4 text-sm text-red-600 text-center">{error}</div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="text"
            placeholder="Store Name"
            className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 text-black"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />

          <input
            type="email"
            placeholder="Store Email (optional)"
            className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 text-black"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <input
            type="text"
            placeholder="Store Address"
            className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 text-black"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            required
          />

 

          <button
            type="submit"
            className="w-full bg-green-600 text-white py-3 rounded-lg font-semibold hover:bg-green-700 transition"
          >
            Add Store
          </button>
        </form>
      </div>
    </div>
  );
}
