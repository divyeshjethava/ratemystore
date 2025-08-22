import { useEffect, useState } from "react";
import axios from "axios";
import { Store, LogOut, Search, Edit3, Star } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function DashboardUser() {
  const [stores, setStores] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [errMsg, setErrMsg] = useState("");
  const [sortField, setSortField] = useState("name");
  const [sortAsc, setSortAsc] = useState(true);
  const navigate = useNavigate();

  // JWT header
  const authHeader = () => ({
    headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
  });

  // Logout
  const handleLogout = () => {
    localStorage.clear();
    navigate("/");
  };

  // Update password
  const updatePassword = () => {
    navigate("/updatepassword");
  };

  // Fetch stores
  useEffect(() => {
    async function fetchStores() {
      setLoading(true);
      setErrMsg("");
      try {
        const res = await axios.get(
            "http://localhost:5000/stores",
          authHeader()
        );
        const storesData = Array.isArray(res.data)
          ? res.data
          : res.data.stores || [];
        setStores(storesData);
      } catch (err) {
        setErrMsg(
          err?.response?.data?.message ||
            err?.message ||
            "Failed to load stores"
        );
      } finally {
        setLoading(false);
      }
    }
    fetchStores();
  }, []);

  // Submit/update rating
  const handleRating = async (storeId, rating) => {
    if (!rating || rating < 1 || rating > 5) return;
    try {
      await axios.post(`http://localhost:5000/stores/${storeId}/rate`,
        { rating: Number(rating) },
        authHeader()
      );
      setStores((prev) =>
        prev.map((s) =>
          s.id === storeId ? { ...s, userRating: Number(rating) } : s
        )
      );
    } catch (err) {
      console.error("Error submitting rating", err);
    }
  };

  // Filter + sort
  const filteredStores = stores
    .filter(
      (s) =>
        s.name.toLowerCase().includes(search.toLowerCase()) ||
        s.address.toLowerCase().includes(search.toLowerCase())
    )
    .sort((a, b) => {
      const x = a[sortField] ?? "";
      const y = b[sortField] ?? "";
      return sortAsc ? x.localeCompare(y) : y.localeCompare(x);
    });

  return (
    <div className="flex w-screen h-screen bg-white">
      {/* Sidebar */}
      <aside className="w-72 h-full bg-white shadow-xl p-6 flex flex-col border-r">
        <h1 className="font-bold text-indigo-600 text-start mb-10 text-3xl leading-none" style={{fontSize:"30px"}}>
          RateMyStore
        </h1>
        <nav className="space-y-4 flex-1">
          <span className="flex items-center gap-2 text-gray-700 font-medium">
            <Store size={20} /> Stores
          </span>
          <button
            onClick={updatePassword}
            className="flex items-center gap-2 text-gray-700 hover:text-indigo-600 font-medium"
          >
            <Edit3 size={20} /> Update Password
          </button>
        </nav>
        <button
          onClick={handleLogout}
          className="flex items-center gap-2 text-red-600 mt-auto font-medium"
        >
          <LogOut size={20} /> Logout
        </button>
      </aside>

      {/* Main */}
      <main className="flex-1 h-full overflow-y-auto">
        <h2 className="text-[30px] font-bold text-indigo-700 px-4 py-3 border-b">
          User Dashboard
        </h2>

        {/* Error/Loading */}
        {errMsg && (
          <div className="mx-4 mt-4 bg-red-50 text-red-700 p-3 rounded-lg text-sm">
            {errMsg}
          </div>
        )}
        {loading && (
          <div className="mx-4 mt-4 bg-gray-50 text-gray-600 p-3 rounded-lg text-sm">
            Loading stores…
          </div>
        )}

        {/* Search */}
        <div className="px-4 mt-6 flex items-center gap-2">
          <input
            type="text"
            placeholder="Search stores by name or address..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex-1 border rounded-lg px-4 py-2"
          />
          <Search className="text-gray-500" />
        </div>

        {/* Stores Table */}
        <section className="px-4 mt-6 pb-6">
          <div className="overflow-x-auto rounded-xl shadow">
            <table className="min-w-full border bg-white rounded-xl">
              <thead>
                <tr className="bg-indigo-100 text-indigo-700 cursor-pointer">
                  {["name", "address", "rating", "userRating"].map((f, i) => (
                    <th
                      key={i}
                      className="px-4 py-2 text-left"
                      onClick={() => {
                        setSortField(f);
                        setSortAsc(sortField === f ? !sortAsc : true);
                      }}
                    >
                      {f === "name"
                        ? "Store Name"
                        : f === "address"
                        ? "Address"
                        : f === "rating"
                        ? "Overall Rating"
                        : "Your Rating"}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filteredStores.length > 0 ? (
                  filteredStores.map((s) => (
                    <tr
                      key={s.id}
                      className="border-t hover:bg-indigo-50 text-black text-start"
                    >
                      <td className="px-4 py-2">{s.name}</td>
                      <td className="px-4 py-2">{s.address}</td>
                      <td className="px-4 py-2">{s.rating ?? "-"}</td>
                      <td className="px-4 py-2 flex gap-1">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            size={20}
                            className={`cursor-pointer ${
                              (s.userRating ?? 0) >= star
                                ? "text-yellow-400 fill-yellow-400"
                                : "text-gray-300"
                            }`}
                            onClick={() => handleRating(s.id, star)}
                          />
                        ))}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan="4"
                      className="px-4 py-6 text-center text-gray-500"
                    >
                      No stores found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
}
