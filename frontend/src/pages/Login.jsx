import { useState, useContext } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";
import { AuthContext } from "../context/AuthContext"; // ✅ import AuthContext

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const { login } = useContext(AuthContext); // ✅ use AuthContext

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      const res = await axios.post("http://localhost:5000/auth/login", {
        email: email.trim().toLowerCase(),
        password: password.trim(),
      });

      // ✅ Save user in AuthContext (this also updates localStorage in AuthProvider)
      login(res.data.user);

      // ✅ Store token separately if needed for API calls
      localStorage.setItem("token", res.data.token);

      const role = res.data.user.role?.toUpperCase();

      if (role === "ADMIN") navigate("/admin");
      else if (role === "OWNER") navigate("/owner");
      else navigate("/user");

    } catch (err) {
      console.error(err.response?.data || err);
      setError(err.response?.data?.message || "Invalid login credentials");
    }
  };

  return (
    <div className="flex h-fit items-center justify-center bg-gradient-to-br">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-8">
        <h1 className="text-3xl font-bold text-center text-indigo-600">
          RateMyStore
        </h1>
        <p className="text-gray-500 text-center mb-6">Login to continue</p>

        {error && (
          <div className="mb-4 text-sm text-red-600 text-center">{error}</div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="email"
            placeholder="Email"
            className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-black"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <input
            type="password"
            placeholder="Password"
            className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-black"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <button
            type="submit"
            className="w-full bg-indigo-600 text-white py-3 rounded-lg font-semibold hover:bg-indigo-700 transition"
          >
            Login
          </button>
        </form>

        <p className="mt-6 text-center text-gray-600">
          Don’t have an account?{" "}
          <Link
            to="/signup"
            className="text-indigo-600 font-semibold hover:underline"
          >
            Sign Up
          </Link>
        </p>
      </div>
    </div>
  );
}
