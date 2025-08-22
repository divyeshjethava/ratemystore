import { useEffect, useState } from "react";
import axios from "axios";
import { Store, Star, Users, LogOut, PlusCircle } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function DashboardOwner() {
  const [store, setStore] = useState(null);
  const [raters, setRaters] = useState([]);
  const [stats, setStats] = useState({ averageRating: 0, raters: 0 });
  const [loading, setLoading] = useState(true);
  const [errMsg, setErrMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const navigate = useNavigate();

  // store creation form state (matches backend schema)
  const [form, setForm] = useState({
    name: "",
    email: "",
    address: "",
  });

  const authHeader = () => ({
    headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
  });

  const handleLogout = () => {
    localStorage.clear();
    navigate("/");
  };

  useEffect(() => {
    let mounted = true;

    async function fetchOwnerData() {
      setLoading(true);
      setErrMsg("");
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          setErrMsg("Not authenticated. Please login.");
          navigate("/");
          return;
        }
        const res = await axios.get(
          "http://localhost:5000/stores/dashboard/me",
          authHeader()
        );
        if (!mounted) return;

        const storeData = res.data.store || res.data || null;
        const ratersData = res.data.raters || storeData?.raters || [];

        let avgRating = res.data.averageRating;
        if (!avgRating && Array.isArray(ratersData) && ratersData.length > 0) {
          avgRating =
            ratersData.reduce((sum, r) => sum + (r.rating || 0), 0) /
            ratersData.length;
          avgRating = avgRating.toFixed(2);
        }

        setStore(storeData);
        setRaters(ratersData);
        setStats({
          averageRating: avgRating || 0,
          raters: ratersData.length,
        });
      } catch (err) {
        if (!mounted) return;
        if (err?.response?.status === 404) {
          setStore(null);
        } else {
          const msg =
            err?.response?.data?.message ||
            err?.message ||
            "Failed to load owner dashboard data";
          setErrMsg(msg);
        }
      } finally {
        if (mounted) setLoading(false);
      }
    }

    fetchOwnerData();
    return () => {
      mounted = false;
    };
    // eslint-disable-next-line
  }, []);

  // Handle create store submit
  async function handleCreateStore(e) {
  e.preventDefault();
  setErrMsg("");
  setSuccessMsg("");

  try {
    console.log("Submitting form:", form); 

    const res = await axios.post(
      "http://localhost:5000/stores/create",
      {
        name: form.name,
        email: form.email,
        address: form.address,
      },
      authHeader()
    );

    setSuccessMsg("Store created successfully!");
    setStore(res.data.store);
  } catch (err) {
    console.error("Create store error:", err.response?.data || err.message);
    setErrMsg(err.response?.data?.message || "Failed to add store");
  }
}


  // Helper to format date
  function formatDate(dateStr) {
    if (!dateStr) return "-";
    const d = new Date(dateStr);
    return d.toLocaleDateString() + " " + d.toLocaleTimeString();
  }

  return (
    <div className="flex w-screen h-screen bg-white">
      {/* Sidebar */}
      <aside className="w-72 h-full bg-white shadow-xl p-6 flex flex-col border-r">
        <h1
          className="font-bold text-green-600 text-start mb-10 leading-none"
          style={{ fontSize: "35px" }}
        >
          RateMyStore
        </h1>

        <nav className="space-y-4 flex-1">
          <span className="flex items-center gap-2 text-gray-700 font-medium">
            <Store size={20} /> My Store
          </span>
          <span className="flex items-center gap-2 text-gray-700 font-medium">
            <Users size={20} /> Raters
          </span>
          <span className="flex items-center gap-2 text-gray-700 font-medium">
            <Star size={20} /> Average Rating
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
        <h2 className="text-[30px] font-bold text-green-700 px-4 py-3 border-b">
          Owner Dashboard
        </h2>

        {/* Messages */}
        {errMsg && (
          <div className="mx-4 mt-4 rounded-lg bg-red-50 text-red-700 p-3 text-sm">
            {errMsg}
          </div>
        )}
        {successMsg && (
          <div className="mx-4 mt-4 rounded-lg bg-green-50 text-green-700 p-3 text-sm">
            {successMsg}
          </div>
        )}
        {loading && (
          <div className="mx-4 mt-4 rounded-lg bg-gray-50 text-gray-600 p-3 text-sm">
            Loading data…
          </div>
        )}

        {/* If no store → show create store form */}
        {!loading && !store && (
          <section className="px-4 py-6 ">
            <h3 className="text-xl font-semibold text-green-700 mb-4 flex items-center gap-2">
              <PlusCircle /> Create Your Store
            </h3>
            <form
              onSubmit={handleCreateStore}
              className="bg-white shadow rounded-xl p-6 border space-y-4 w-[30%] text-black"
            >
              <div>
                <label className="block text-gray-600 mb-1">Store Name</label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                  className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-green-500"
                />
              </div>
              <div>
                <label className="block text-gray-600 mb-1">Email</label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-green-500"
                />
              </div>
              <div>
                <label className="block text-gray-600 mb-1">Address</label>
                <input
                  type="text"
                  value={form.address}
                  onChange={(e) =>
                    setForm({ ...form, address: e.target.value })
                  }
                  required
                  className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-green-500"
                />
              </div>
              <button
                type="submit"
                className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700"
              >
                Create Store
              </button>
            </form>
          </section>
        )}

        {/* If store exists → show stats */}
        {store && (
          <>
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 px-4 py-6">
              <div className="bg-white rounded-xl shadow p-6 flex items-center gap-4 border-t-4 border-green-500">
                <Store className="text-green-600" size={32} />
                <div>
                  <p className="text-gray-500">My Store</p>
                  <p className="text-2xl font-bold text-green-700">
                    {store?.name || "-"}
                  </p>
                </div>
              </div>
              <div className="bg-white rounded-xl shadow p-6 flex items-center gap-4 border-t-4 border-yellow-500">
                <Star className="text-yellow-500" size={32} />
                <div>
                  <p className="text-gray-500">Average Rating</p>
                  <p className="text-2xl font-bold text-yellow-600">
                    {stats.averageRating}
                  </p>
                </div>
              </div>
              <div className="bg-white rounded-xl shadow p-6 flex items-center gap-4 border-t-4 border-indigo-500">
                <Users className="text-indigo-600" size={32} />
                <div>
                  <p className="text-gray-500">Total Raters</p>
                  <p className="text-2xl font-bold text-indigo-700">
                    {stats.raters}
                  </p>
                </div>
              </div>
            </div>

            {/* Store Details */}
           
<section className="mb-10 px-4 ">
  <h3 className="text-xl font-semibold text-green-700 mb-4">
    Store Details
  </h3>
  <div className="overflow-x-auto rounded-xl shadow ">
    <table className="min-w-full border bg-white rounded-xl">
  
      <tbody className="">
        <tr className="border-t hover:bg-green-50">
          <td className="px-4 py-2 font-medium text-black">Name</td>
          <td className="px-4 py-2 text-black" >{store.name}</td>
        </tr>
        <tr className="border-t hover:bg-green-50">
          <td className="px-4 py-2 font-medium text-black">Email</td>
          <td className="px-4 py-2 text-black">{store.email || "-"}</td>
        </tr>
        <tr className="border-t hover:bg-green-50">
          <td className="px-4 py-2 font-medium text-black">Address</td>
          <td className="px-4 py-2 text-black">{store.address}</td>
        </tr>
        <tr className="border-t hover:bg-green-50">
          <td className="px-4 py-2 font-medium text-black">Created At</td>
          <td className="px-4 py-2 text-black">{formatDate(store.createdAt)}</td>
        </tr>
        <tr className="border-t hover:bg-green-50">
          <td className="px-4 py-2 font-medium text-black">Updated At</td>
          <td className="px-4 py-2 text-black">{formatDate(store.updatedAt)}</td>
        </tr>
      </tbody>
    </table>
  </div>
</section>


            {/* Raters Table */}
            <section className="px-4 pb-6">
              <h3 className="text-xl font-semibold text-yellow-600 mb-4">
                Raters
              </h3>
              <div className="overflow-x-auto rounded-xl shadow">
                <table className="min-w-full border bg-white rounded-xl">
                  <thead>
                    <tr className="bg-yellow-100 text-yellow-700">
                      <th className="px-4 py-2 text-left">User</th>
                      <th className="px-4 py-2 text-left">Rating</th>
                      <th className="px-4 py-2 text-left">Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {Array.isArray(raters) && raters.length > 0 ? (
                      raters.map((r, idx) => (
                        <tr
                          key={r.id || idx}
                          className="border-t hover:bg-yellow-50 text-black"
                        >
                          <td className="px-4 py-2">
                            {r.user?.name || "-"}
                          </td>
                          <td className="px-4 py-2">{r.rating}</td>
                          <td className="px-4 py-2">{formatDate(r.date)}</td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td
                          colSpan="3"
                          className="px-4 py-6 text-center text-gray-500"
                        >
                          No raters found
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        )}
      </main>
    </div>
  );
}
