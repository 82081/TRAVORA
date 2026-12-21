import { useEffect, useState, useCallback } from "react";
import {
  LayoutDashboard, CalendarCheck, Users, MapPin, Package,
  IndianRupee, LogOut, RefreshCw, Plane, ShieldCheck,
  Plus, Pencil, Trash2, X, Search, ArrowUpRight
} from "lucide-react";
import {
  getAdminDashboard, getAdminBookings, updateAdminBookingStatus,
  getAdminCustomers, getPackages, getDestinations,
  createAdminPackage, updateAdminPackage, deleteAdminPackage,
  createAdminDestination, updateAdminDestination, deleteAdminDestination
} from "../services/api";
import { useAuth } from "../context/AuthContext";

const money = value => new Intl.NumberFormat("en-IN", {
  style: "currency", currency: "INR", maximumFractionDigits: 0
}).format(Number(value || 0));

const emptyPackage = {
  title: "", destination: "", description: "", price: "",
  durationDays: 1, category: "Nature", image: "",
  availableSeats: 20, featured: false
};

const emptyDestination = {
  name: "", country: "", description: "", image: "",
  region: "", bestTimeToVisit: "", featured: false
};

export default function AdminDashboard() {
  const { user, logout } = useAuth();
  const [section, setSection] = useState("overview");
  const [dashboard, setDashboard] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [packages, setPackages] = useState([]);
  const [destinations, setDestinations] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [packageForm, setPackageForm] = useState(emptyPackage);
  const [destinationForm, setDestinationForm] = useState(emptyDestination);

  const loadSection = useCallback(async (target = section) => {
    setLoading(true);
    setError("");
    setNotice("");
    try {
      if (target === "overview") {
        const response = await getAdminDashboard();
        setDashboard(response.data?.data || response.data);
      } else if (target === "bookings") {
        const response = await getAdminBookings();
        setBookings(response.data?.bookings || []);
      } else if (target === "packages") {
        const response = await getPackages({ limit: 50 });
        setPackages(response.data?.packages || []);
      } else if (target === "destinations") {
        const response = await getDestinations({ limit: 50 });
        setDestinations(response.data?.destinations || []);
      } else if (target === "customers") {
        const response = await getAdminCustomers();
        setCustomers(response.data?.customers || []);
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Unable to load data.");
    } finally {
      setLoading(false);
    }
  }, [section]);

  useEffect(() => {
    loadSection(section);
  }, [section, loadSection]);

  const go = target => {
    setSection(target);
    setSearch("");
    setError("");
    setNotice("");
  };

  const updateBooking = async (id, status) => {
    try {
      await updateAdminBookingStatus(id, status);
      setNotice("Booking status updated successfully.");
      await loadSection("bookings");
    } catch (err) {
      setError(err.response?.data?.message || "Could not update booking.");
    }
  };

  const openPackage = item => {
    setEditingId(item?._id || null);
    setPackageForm(item ? {
      title: item.title || "",
      destination: item.destination?._id || item.destination || "",
      description: item.description || "",
      price: item.price ?? "",
      durationDays: item.durationDays || 1,
      category: item.category || "Nature",
      image: item.image || "",
      availableSeats: item.availableSeats ?? 20,
      featured: Boolean(item.featured)
    } : emptyPackage);
    setModal("package");
  };

  const savePackage = async event => {
    event.preventDefault();
    try {
      const payload = {
        ...packageForm,
        price: Number(packageForm.price),
        durationDays: Number(packageForm.durationDays),
        availableSeats: Number(packageForm.availableSeats)
      };
      if (editingId) await updateAdminPackage(editingId, payload);
      else await createAdminPackage(payload);
      setModal("");
      setNotice(editingId ? "Package updated." : "Package created.");
      await loadSection("packages");
    } catch (err) {
      setError(err.response?.data?.message || "Could not save package.");
    }
  };

  const openDestination = item => {
    setEditingId(item?._id || null);
    setDestinationForm(item ? {
      name: item.name || "",
      country: item.country || "",
      description: item.description || "",
      image: item.image || "",
      region: item.region || "",
      bestTimeToVisit: item.bestTimeToVisit || "",
      featured: Boolean(item.featured)
    } : emptyDestination);
    setModal("destination");
  };

  const saveDestination = async event => {
    event.preventDefault();
    try {
      if (editingId) await updateAdminDestination(editingId, destinationForm);
      else await createAdminDestination(destinationForm);
      setModal("");
      setNotice(editingId ? "Destination updated." : "Destination created.");
      await loadSection("destinations");
    } catch (err) {
      setError(err.response?.data?.message || "Could not save destination.");
    }
  };

  const deactivate = async (kind, item) => {
    if (!window.confirm(`Deactivate "${item.title || item.name}"?`)) return;
    try {
      if (kind === "package") await deleteAdminPackage(item._id);
      else await deleteAdminDestination(item._id);
      setNotice(`${kind === "package" ? "Package" : "Destination"} deactivated.`);
      await loadSection(kind === "package" ? "packages" : "destinations");
    } catch (err) {
      setError(err.response?.data?.message || "Could not deactivate item.");
    }
  };

  const stats = dashboard?.stats || {};
  const nav = [
    ["overview", "Overview", LayoutDashboard],
    ["bookings", "Bookings", CalendarCheck],
    ["packages", "Packages", Package],
    ["destinations", "Destinations", MapPin],
    ["customers", "Customers", Users]
  ];

  const filtered = (items, field = "name") =>
    items.filter(item => String(item[field] || "").toLowerCase().includes(search.toLowerCase()));

  const title = nav.find(item => item[0] === section)?.[1] || "Overview";

  return (
    <div className="travora-admin">
      <aside className="admin-sidebar">
        <a href="/" className="admin-sidebar-brand">TRAVORA<span>.</span></a>
        <p className="admin-sidebar-label">WORKSPACE</p>

        {nav.map(([key, label, Icon]) => (
          <button
            type="button"
            key={key}
            className={`admin-nav-item ${section === key ? "active" : ""}`}
            onClick={() => go(key)}
          >
            <Icon size={18} /> {label}
          </button>
        ))}

        <div className="admin-sidebar-bottom">
          <div className="admin-user-info">
            <div className="admin-avatar">{user?.name?.charAt(0)?.toUpperCase() || "A"}</div>
            <div>
              <strong>{user?.name || "Agency Admin"}</strong>
              <span>Agency Administrator</span>
            </div>
          </div>
          <button className="admin-logout" onClick={() => {
            logout();
            window.location.href = "/admin";
          }}>
            <LogOut size={17} /> Sign out
          </button>
        </div>
      </aside>

      <main className="admin-main">
        <header className="admin-topbar">
          <div>
            <p className="admin-eyebrow">SHREE AGENCY · MANAGEMENT</p>
            <h1>{section === "overview" ? "Agency overview" : title}</h1>
          </div>
          <div className="admin-topbar-right">
            <span className="admin-secure-label"><ShieldCheck size={16} /> Secure workspace</span>
            <button className="admin-refresh" onClick={() => loadSection()} disabled={loading}>
              <RefreshCw size={16} /> Refresh
            </button>
          </div>
        </header>

        {error && <div className="admin-dashboard-error">{error}</div>}
        {notice && <div className="admin-notice">{notice}</div>}

        {section === "overview" && (
          <>
            <section className="admin-welcome">
              <div>
                <p className="admin-eyebrow">YOUR BUSINESS AT A GLANCE</p>
                <h2>Good to see you, {user?.name?.split(" ")[0] || "Admin"}.</h2>
                <p>Here is what's happening with your travel business.</p>
              </div>
              <Plane size={46} strokeWidth={1.2} />
            </section>

            <section className="admin-stats-grid">
              {[
                ["Total bookings", stats.totalBookings ?? 0, CalendarCheck],
                ["Customers", stats.totalCustomers ?? 0, Users],
                ["Travel packages", stats.activePackages ?? 0, Package],
                ["Destinations", stats.activeDestinations ?? 0, MapPin],
                ["Booking value", money(stats.bookingValue), IndianRupee],
                ["Collected revenue", money(stats.collectedRevenue), IndianRupee]
              ].map(([label, value, Icon]) => (
                <article className="admin-stat-card" key={label}>
                  <div className="admin-stat-icon"><Icon size={19} /></div>
                  <p>{label}</p>
                  <strong>{loading ? "..." : value}</strong>
                </article>
              ))}
            </section>

            <section className="admin-table-section">
              <div className="admin-section-heading">
                <div><p className="admin-eyebrow">LATEST ACTIVITY</p><h2>Recent bookings</h2></div>
                <button className="admin-text-link" onClick={() => go("bookings")}>View all <ArrowUpRight size={15} /></button>
              </div>
              <BookingTable bookings={dashboard?.recentBookings || []} compact />
            </section>
          </>
        )}

        {section !== "overview" && (
          <div className="admin-table-section admin-workspace-panel">
            <div className="admin-section-heading">
              <div>
                <p className="admin-eyebrow">AGENCY WORKSPACE</p>
                <h2>{title}</h2>
              </div>
              {["packages", "destinations"].includes(section) && (
                <button className="admin-primary-action" onClick={() =>
                  section === "packages" ? openPackage(null) : openDestination(null)
                }>
                  <Plus size={16} /> Add {section === "packages" ? "package" : "destination"}
                </button>
              )}
            </div>

            {section !== "bookings" && (
              <div className="admin-search">
                <Search size={17} />
                <input value={search} onChange={e => setSearch(e.target.value)}
                  placeholder={`Search ${title.toLowerCase()}...`} />
              </div>
            )}

            {loading ? <p className="admin-empty">Loading {title.toLowerCase()}...</p> : null}

            {!loading && section === "bookings" && (
              <BookingTable bookings={bookings} onStatus={updateBooking} />
            )}

            {!loading && section === "packages" && (
              <div className="admin-managed-list">
                {filtered(packages, "title").map(item => (
                  <article className="admin-managed-card" key={item._id}>
                    <div>
                      <strong>{item.title}</strong>
                      <p>{item.destination?.name || "Destination"} · {item.durationDays} days · {money(item.price)}</p>
                      <small>{item.category} · {item.availableSeats} seats</small>
                    </div>
                    <div className="admin-row-actions">
                      <button onClick={() => openPackage(item)} aria-label="Edit package"><Pencil size={16} /></button>
                      <button onClick={() => deactivate("package", item)} aria-label="Deactivate package"><Trash2 size={16} /></button>
                    </div>
                  </article>
                ))}
                {!packages.length && <p className="admin-empty">No active packages found.</p>}
              </div>
            )}

            {!loading && section === "destinations" && (
              <div className="admin-managed-list">
                {filtered(destinations).map(item => (
                  <article className="admin-managed-card" key={item._id}>
                    <div>
                      <strong>{item.name}</strong>
                      <p>{item.country} {item.region ? `· ${item.region}` : ""}</p>
                      <small>{item.bestTimeToVisit || "Best time not specified"}</small>
                    </div>
                    <div className="admin-row-actions">
                      <button onClick={() => openDestination(item)} aria-label="Edit destination"><Pencil size={16} /></button>
                      <button onClick={() => deactivate("destination", item)} aria-label="Deactivate destination"><Trash2 size={16} /></button>
                    </div>
                  </article>
                ))}
                {!destinations.length && <p className="admin-empty">No active destinations found.</p>}
              </div>
            )}

            {!loading && section === "customers" && (
              <div className="admin-table-wrap">
                <table className="admin-booking-table">
                  <thead><tr><th>Name</th><th>Email</th><th>Joined</th><th>Status</th></tr></thead>
                  <tbody>
                    {filtered(customers).map(item => (
                      <tr key={item._id}>
                        <td>{item.name}</td>
                        <td>{item.email}</td>
                        <td>{item.createdAt ? new Date(item.createdAt).toLocaleDateString("en-IN") : "—"}</td>
                        <td><span className={`admin-status ${item.isActive ? "confirmed" : "cancelled"}`}>{item.isActive ? "Active" : "Inactive"}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {!customers.length && <p className="admin-empty">No registered customers found.</p>}
              </div>
            )}
          </div>
        )}

        <p className="admin-dashboard-note">TRAVORA · Agency management workspace</p>
      </main>

      {modal === "package" && (
        <div className="admin-modal-backdrop">
          <form className="admin-edit-modal" onSubmit={savePackage}>
            <button type="button" className="admin-modal-close" onClick={() => setModal("")}><X /></button>
            <p className="admin-eyebrow">PACKAGE MANAGEMENT</p>
            <h2>{editingId ? "Edit package" : "Add travel package"}</h2>
            <label>Package title<input required value={packageForm.title} onChange={e => setPackageForm({...packageForm,title:e.target.value})} /></label>
            <label>Destination
              <select required value={packageForm.destination} onChange={e => setPackageForm({...packageForm,destination:e.target.value})}>
                <option value="">Select destination</option>
                {destinations.map(d => <option key={d._id} value={d._id}>{d.name}, {d.country}</option>)}
              </select>
            </label>
            <label>Description<textarea required value={packageForm.description} onChange={e => setPackageForm({...packageForm,description:e.target.value})} /></label>
            <div className="admin-form-grid">
              <label>Price (INR)<input required type="number" min="0" value={packageForm.price} onChange={e => setPackageForm({...packageForm,price:e.target.value})} /></label>
              <label>Duration (days)<input required type="number" min="1" value={packageForm.durationDays} onChange={e => setPackageForm({...packageForm,durationDays:e.target.value})} /></label>
            </div>
            <label>Category
              <select value={packageForm.category} onChange={e => setPackageForm({...packageForm,category:e.target.value})}>
                {["Adventure","Beach","Cultural","Luxury","Family","Honeymoon","Nature"].map(x => <option key={x}>{x}</option>)}
              </select>
            </label>
            <label>Image URL<input value={packageForm.image} onChange={e => setPackageForm({...packageForm,image:e.target.value})} /></label>
            <label>Available seats<input type="number" min="0" value={packageForm.availableSeats} onChange={e => setPackageForm({...packageForm,availableSeats:e.target.value})} /></label>
            <label className="admin-checkbox"><input type="checkbox" checked={packageForm.featured} onChange={e => setPackageForm({...packageForm,featured:e.target.checked})} /> Featured package</label>
            <button className="admin-submit" disabled={loading}>{editingId ? "Save changes" : "Create package"}</button>
          </form>
        </div>
      )}

      {modal === "destination" && (
        <div className="admin-modal-backdrop">
          <form className="admin-edit-modal" onSubmit={saveDestination}>
            <button type="button" className="admin-modal-close" onClick={() => setModal("")}><X /></button>
            <p className="admin-eyebrow">DESTINATION MANAGEMENT</p>
            <h2>{editingId ? "Edit destination" : "Add destination"}</h2>
            <label>Destination name<input required value={destinationForm.name} onChange={e => setDestinationForm({...destinationForm,name:e.target.value})} /></label>
            <label>Country<input required value={destinationForm.country} onChange={e => setDestinationForm({...destinationForm,country:e.target.value})} /></label>
            <label>Description<textarea required value={destinationForm.description} onChange={e => setDestinationForm({...destinationForm,description:e.target.value})} /></label>
            <label>Region<input value={destinationForm.region} onChange={e => setDestinationForm({...destinationForm,region:e.target.value})} /></label>
            <label>Best time to visit<input value={destinationForm.bestTimeToVisit} onChange={e => setDestinationForm({...destinationForm,bestTimeToVisit:e.target.value})} /></label>
            <label>Image URL<input value={destinationForm.image} onChange={e => setDestinationForm({...destinationForm,image:e.target.value})} /></label>
            <label className="admin-checkbox"><input type="checkbox" checked={destinationForm.featured} onChange={e => setDestinationForm({...destinationForm,featured:e.target.checked})} /> Featured destination</label>
            <button className="admin-submit" disabled={loading}>{editingId ? "Save changes" : "Create destination"}</button>
          </form>
        </div>
      )}
    </div>
  );
}

function BookingTable({ bookings, onStatus, compact = false }) {
  return (
    <div className="admin-table-wrap">
      <table className="admin-booking-table">
        <thead><tr>
          <th>Reference</th><th>Customer</th><th>Package</th><th>Amount</th><th>Status</th>
          {!compact && <th>Update</th>}
        </tr></thead>
        <tbody>
          {bookings.map((booking, index) => (
            <tr key={booking._id || index}>
              <td>{booking.bookingReference || "—"}</td>
              <td>{booking.user?.name || "—"}</td>
              <td>{booking.travelPackage?.title || "—"}</td>
              <td>{money(booking.totalPrice)}</td>
              <td><span className={`admin-status ${booking.status || "pending"}`}>{booking.status || "pending"}</span></td>
              {!compact && <td>
                <select value={booking.status || "pending"} onChange={e => onStatus?.(booking._id,e.target.value)}>
                  <option value="pending">Pending</option>
                  <option value="confirmed">Confirmed</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </td>}
            </tr>
          ))}
        </tbody>
      </table>
      {!bookings.length && <p className="admin-empty">No bookings found yet.</p>}
    </div>
  );
}