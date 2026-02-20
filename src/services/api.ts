import axios, { AxiosResponse } from "axios";

const API_URL = "http://127.0.0.1:8000/api";

const api = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

// Request interceptor to add token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("auth_token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle token expiration
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const refreshToken = localStorage.getItem("auth_token");
        const response = await axios.post(
          `${API_URL}/refresh`,
          {},
          { headers: { Authorization: `Bearer ${refreshToken}` } }
        );

        const { access_token } = response.data;
        localStorage.setItem("auth_token", access_token);

        originalRequest.headers.Authorization = `Bearer ${access_token}`;
        return api(originalRequest);
      } catch (refreshError) {
        localStorage.removeItem("auth_token");
        localStorage.removeItem("user");
        window.location.href = "/auth";
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  register: <T = any>(data: any): Promise<AxiosResponse<T>> =>
    api.post("/register", data),

  login: <T = any>(data: {
    email: string;
    password: string;
  }): Promise<AxiosResponse<T>> => api.post("/login", data),

  logout: <T = any>(): Promise<AxiosResponse<T>> => api.post("/logout"),

  getUser: <T = any>(): Promise<AxiosResponse<T>> => api.get("/me"),

  refreshToken: <T = any>(): Promise<AxiosResponse<T>> => api.post("/refresh"),

  // Profile endpoints
  getProfile: <T = any>(): Promise<AxiosResponse<T>> => api.get("/profile"),

  updateProfile: <T = any>(data: { name: string }): Promise<AxiosResponse<T>> =>
    api.put("/profile", data),

  changePassword: <T = any>(data: {
    current_password: string;
    password: string;
    password_confirmation: string;
  }): Promise<AxiosResponse<T>> => api.post("/profile/change-password", data),
};

// Room API
export const roomAPI = {
  getAll: () => api.get("/rooms"),
  getById: (id: number) => api.get(`/rooms/${id}`),
  getRoomTypes: () => api.get("/room-types"),
  create: (data: any) => api.post("/admin/rooms", data),
  update: (id: number, data: any) => api.put(`/admin/rooms/${id}`, data),
  delete: (id: number) => api.delete(`/admin/rooms/${id}`),
};

// Booking API
export const bookingAPI = {
  getAll: (params?: any) => api.get("/bookings", { params }),
  create: (data: any) => api.post("/bookings", data),
  getById: (id: number) => api.get(`/bookings/${id}`),
  checkIn: (id: number) => api.post(`/bookings/${id}/check-in`),
  checkOut: (id: number) => api.post(`/bookings/${id}/check-out`),
  cancel: (id: number, reason?: string) =>
    api.post(`/bookings/${id}/cancel`, { reason }),
  stats: () => api.get("/bookings/stats"),
  availableRooms: (params: {
    room_type_id: number;
    check_in_date: string;
    check_out_date: string;
  }) => api.get("/bookings/available-rooms", { params }),
};

// Guest API
export const guestAPI = {
  getAll: (params?: any) => api.get("/guests", { params }),
  getById: (id: number) => api.get(`/guests/${id}`),
  create: (data: any) => api.post("/guests", data),
  update: (id: number, data: any) => api.put(`/guests/${id}`, data),
  delete: (id: number) => api.delete(`/guests/${id}`),
  getBookings: (id: number) => api.get(`/guests/${id}/bookings`),
  search: (query: string) => api.get("/guests/search", { params: { query } }),
  stats: () => api.get("/guests/stats"),
};

export const paymentAPI = {
  getAll: (params?: any) => api.get("/payments", { params }),
  getById: (id: number) => api.get(`/payments/${id}`),
  create: (data: any) => api.post("/payments", data),
  update: (id: number, data: any) => api.put(`/payments/${id}`, data),
  delete: (id: number) => api.delete(`/payments/${id}`),
  getByBooking: (bookingId: number) =>
    api.get(`/payments/booking/${bookingId}`),
  stats: () => api.get("/payments/stats"),
  refund: (id: number, data: any) => api.post(`/payments/${id}/refund`, data),
  downloadInvoice: (id: number) =>
    api.get(`/payments/${id}/invoice`, { responseType: "blob" }),
  getPaymentMethods: () => api.get("/payment-methods"),
  getPendingBookings: () => api.get("/payments/pending-bookings"),
};

// Admin API
export const adminAPI = {
  getDashboard: () => api.get("/admin/dashboard"),
  getAllBookings: () => api.get("/admin/bookings"),
  updateBookingStatus: (id: number, status: string) =>
    api.post(`/admin/bookings/${id}/status`, { status }),
  getAllRooms: () => api.get("/admin/rooms"),
};

export default api;
