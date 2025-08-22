import { useEffect, useState, useRef } from "react";
import axios from "axios";
import { Users, Store, Star, LogOut, Edit, Trash2, Plus } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function DashboardAdmin() {
  const [users, setUsers] = useState([]);
  const [stores, setStores] = useState([]);
  const [ratings, setRatings] = useState([]);
  const [stats, setStats] = useState({ users: 0, stores: 0, ratings: 0 });
  const [loading, setLoading] = useState(true);
  const [errMsg, setErrMsg] = useState("");

  const usersRef = useRef(null);
  const storesRef = useRef(null);
  const ratingsRef = useRef(null);

  const navigate = useNavigate();

  const authHeader = () => ({
    headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
  });

  const handleLogout = () => {
    localStorage.clear();
    navigate("/");
  };

  const scrollToUsers = () => {
    usersRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const scrollToStores = () => {
    storesRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const scrollToRatings = () => {
    ratingsRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    let mounted = true;

    async function fetchData() {
      setLoading(true);
      setErrMsg("");

      try {
        // Users
        const usersRes = await axios.get(
          "http://localhost:5000/admin/users",
          authHeader()
        );
        const usersData = Array.isArray(usersRes.data)
          ? usersRes.data
          : usersRes.data.users || [];

        // Stores
        const storesRes = await axios.get(
          "http://localhost:5000/admin/stores",
          authHeader()
        );
        const storesData = Array.isArray(storesRes.data)
          ? storesRes.data
          : storesRes.data.stores || [];

        // Ratings (optional endpoint)
        let ratingsData = [];
        try {
          const ratingsRes = await axios.get(
            "http://localhost:5000/admin/ratings",
            authHeader()
          );
          ratingsData = Array.isArray(ratingsRes.data)
            ? ratingsRes.data
            : ratingsRes.data.ratings || [];
        } catch (e) {
          if (e?.response?.status !== 404) {
            console.warn("Ratings fetch error:", e?.response?.data || e);
          }
        }

        if (!mounted) return;
        setUsers(usersData);
        setStores(storesData);
        setRatings(ratingsData);
        setStats({
          users: usersData.length,
          stores: storesData.length,
          ratings: ratingsData.length,
        });
      } catch (err) {
        if (!mounted) return;
        console.error("Error fetching admin data", err);
        const msg =
          err?.response?.data?.message ||
          err?.message ||
          "Failed to load dashboard data";
        setErrMsg(msg);
      } finally {
        if (mounted) setLoading(false);
      }
    }

    fetchData();
    return () => {
      mounted = false;
    };
  }, []);

  const addUser = () => navigate("/adduser");
  const addStore = () => navigate("/addstore");

  return (
    <div className="flex w-screen h-screen bg-white">
      {/* Sidebar */}
      <aside className="w-72 h-full bg-white shadow-xl p-6 flex flex-col border-r">
        <h1
          className="font-bold text-indigo-600 text-start mb-10 leading-none"
          style={{ fontSize: "35px" }}
        >
          RateMyStore
        </h1>

        <nav className="space-y-4 flex-1">
          <span
            onClick={scrollToUsers}
            className="flex items-center gap-2 text-gray-700 hover:text-indigo-600 cursor-pointer font-medium"
          >
            <Users size={20} /> Users
          </span>
          <span
            onClick={scrollToStores}
            className="flex items-center gap-2 text-gray-700 hover:text-indigo-600 cursor-pointer font-medium"
          >
            <Store size={20} /> Stores
          </span>
          <span
            onClick={scrollToRatings}
            className="flex items-center gap-2 text-gray-700 hover:text-indigo-600 cursor-pointer font-medium"
          >
            <Star size={20} /> Ratings
          </span>
        </nav>

        <button
          onClick={handleLogout}
          className="flex items-center gap-2 text-red-600 cursor-pointer mt-auto font-medium"
        >
          <LogOut size={20} /> Logout
        </button>
      </aside>

      {/* Main Content */}
      <main className="flex-1 h-full overflow-y-auto">
        <h2 className="text-[30px] font-bold text-indigo-700 px-4 py-3 border-b">
          Admin Dashboard
        </h2>

        {errMsg && (
          <div className="mx-4 mt-4 mb-0 rounded-lg bg-red-50 text-red-700 p-3 text-sm">
            {errMsg}
          </div>
        )}
        {loading && (
          <div className="mx-4 mt-4 mb-0 rounded-lg bg-gray-50 text-gray-600 p-3 text-sm">
            Loading data…
          </div>
        )}

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 px-4 py-6">
          <div className="bg-white rounded-xl shadow p-6 flex items-center gap-4 border-t-4 border-indigo-500">
            <Users className="text-indigo-600" size={32} />
            <div>
              <p className="text-gray-500">Total Users</p>
              <p className="text-2xl font-bold text-indigo-700">
                {stats.users}
              </p>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow p-6 flex items-center gap-4 border-t-4 border-green-500">
            <Store className="text-green-600" size={32} />
            <div>
              <p className="text-gray-500">Total Stores</p>
              <p className="text-2xl font-bold text-green-700">
                {stats.stores}
              </p>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow p-6 flex items-center gap-4 border-t-4 border-yellow-500">
            <Star className="text-yellow-500" size={32} />
            <div>
              <p className="text-gray-500">Total Ratings</p>
              <p className="text-2xl font-bold text-yellow-600">
                {stats.ratings}
              </p>
            </div>
          </div>
        </div>

        {/* Users Table */}
        <section ref={usersRef} className="mb-10 px-4">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-xl font-semibold text-indigo-700">Users</h3>
            <button
              onClick={addUser}
              className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700"
            >
              <Plus size={16} /> Add User
            </button>
          </div>
          <div className="overflow-x-auto rounded-xl shadow">
            <table className="min-w-full border bg-white rounded-xl">
              <thead>
                <tr className="bg-indigo-100 text-indigo-700">
                  <th className="px-4 py-2 text-left">Name</th>
                  <th className="px-4 py-2 text-left">Email</th>
                  <th className="px-4 py-2 text-left">Address</th>
                  <th className="px-4 py-2 text-left">Role</th>
                  <th className="px-4 py-2 text-left">Actions</th>
                </tr>
              </thead>
              <tbody>
                {Array.isArray(users) && users.length > 0 ? (
                  users.map((u) => (
                    <tr
                      key={u.id}
                      className="border-t hover:bg-indigo-50 text-black text-start"
                    >
                      <td className="px-4 py-2">{u.name}</td>
                      <td className="px-4 py-2">{u.email}</td>
                      <td className="px-4 py-2">{u.address}</td>
                      <td className="px-4 py-2">{u.role}</td>
                      <td className="px-4 py-2 flex gap-2">
                        <button className="text-indigo-600 hover:underline flex items-center gap-1">
                          <Edit size={14} /> Edit
                        </button>
                        <button className="text-red-600 hover:underline flex items-center gap-1">
                          <Trash2 size={14} /> Delete
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan="5"
                      className="px-4 py-6 text-center text-gray-500"
                    >
                      No users found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* Stores Table */}
        <section ref={storesRef} className="mb-10 px-4">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-xl font-semibold text-green-700">Stores</h3>
            <button
              onClick={addStore}
              className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700"
            >
              <Plus size={16} /> Add Store
            </button>
          </div>
          <div className="overflow-x-auto rounded-xl shadow">
            <table className="min-w-full border bg-white rounded-xl">
              <thead>
                <tr className="bg-green-100 text-green-700">
                  <th className="px-4 py-2 text-left">Name</th>
                  <th className="px-4 py-2 text-left">Email</th>
                  <th className="px-4 py-2 text-left">Address</th>
                  <th className="px-4 py-2 text-left">Rating</th>
                </tr>
              </thead>
              <tbody>
                {Array.isArray(stores) && stores.length > 0 ? (
                  stores.map((s) => (
                    <tr
                      key={s.id}
                      className="border-t hover:bg-green-50 text-black text-start"
                    >
                      <td className="px-4 py-2">{s.name}</td>
                      <td className="px-4 py-2">{s.email}</td>
                      <td className="px-4 py-2">{s.address}</td>
                      <td className="px-4 py-2">
                        {s.avg_rating !== undefined ? s.avg_rating : "-"}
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

        {/* Ratings Table */}
        <section ref={ratingsRef} className="px-4 pb-6">
          <h3 className="text-xl font-semibold text-yellow-600 mb-4 text-start">
            Ratings
          </h3>
          <div className="overflow-x-auto rounded-xl shadow">
            <table className="min-w-full border bg-white rounded-xl">
              <thead>
                <tr className="bg-yellow-100 text-yellow-700">
                  <th className="px-4 py-2 text-left">User</th>
                  <th className="px-4 py-2 text-left">Store</th>
                  <th className="px-4 py-2 text-left">Rating</th>
                  <th className="px-4 py-2 text-left">Date</th>
                </tr>
              </thead>
              <tbody>
                {Array.isArray(ratings) && ratings.length > 0 ? (
                  ratings.map((r) => (
                    <tr
                      key={r.id}
                      className="border-t hover:bg-yellow-50 text-black text-start"
                    >
                      <td className="px-4 py-2">{r.userName}</td>
                      <td className="px-4 py-2">{r.storeName}</td>
                      <td className="px-4 py-2">{r.rating}</td>
                      <td className="px-4 py-2">{r.date}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan="4"
                      className="px-4 py-6 text-center text-gray-500"
                    >
                      No ratings found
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
