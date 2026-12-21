import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || (import.meta.env.PROD ? "https://travora-gmsc.onrender.com/api" : `http://${window.location.hostname}:5000/api`),
  headers: { "Content-Type": "application/json" },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("travora_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export const loginUser = (data) => api.post("/auth/login", data);
export const registerUser = (data) => api.post("/auth/register", data);
export const getDestinations = (params = {}) => api.get("/destinations", { params });
export const getDestination = (id) => api.get(`/destinations/${id}`);
export const getPackages = (params = {}) => api.get("/packages", { params });
export const getPackage = (id) => api.get(`/packages/${id}`);
export const createBooking = (data) => api.post("/bookings", data);
export const getMyBookings = () => api.get("/bookings/my");
export const getBooking = (id) => api.get(`/bookings/${id}`);

export default api;


// TRAVORA ADMIN API
export const getAdminDashboard = () => api.get("/admin/dashboard");
export const getAdminBookings = () => api.get("/admin/bookings");
export const updateAdminBookingStatus = (id, status) =>
  api.patch(`/admin/bookings/${id}/status`, { status });
export const getAdminCustomers = () => api.get("/admin/customers");

export const createAdminPackage = (data) => api.post("/packages", data);
export const updateAdminPackage = (id, data) => api.put(`/packages/${id}`, data);
export const deleteAdminPackage = (id) => api.delete(`/packages/${id}`);

export const createAdminDestination = (data) => api.post("/destinations", data);
export const updateAdminDestination = (id, data) => api.put(`/destinations/${id}`, data);
export const deleteAdminDestination = (id) => api.delete(`/destinations/${id}`);