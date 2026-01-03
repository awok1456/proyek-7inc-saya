
import axios from "axios";

// Konfigurasi dasar untuk instance Axios.
const api = axios.create({
  baseURL: "http://127.0.0.1:8000/api",
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

// Interceptor permintaan untuk secara otomatis melampirkan token yang benar.
// Ini adalah inti dari perbaikan: komponen tidak perlu lagi mengelola token secara manual.
api.interceptors.request.use(
  (config) => {
    const { url } = config;
    let token = null;

    // Tentukan token mana yang akan digunakan berdasarkan URL permintaan.
    if (url.includes("/admin")) {
      token = localStorage.getItem("adminToken");
    } else if (url.includes("/writer")) {
      token = localStorage.getItem("writerToken");
    }

    // Jika token ditemukan, tambahkan ke header Authorization.
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => {
    // Menangani kesalahan pada sisi request.
    console.error("❌ [API Interceptor] Kesalahan Permintaan:", error);
    return Promise.reject(error);
  }
);

// Interceptor respons untuk menangani kesalahan secara global.
// Berguna untuk menangani kasus seperti token tidak valid (401).
api.interceptors.response.use(
  (response) => {
    // Jika respons berhasil, langsung kembalikan.
    return response;
  },
  (error) => {
    if (error.response) {
      console.error(
        `❌ [API Interceptor] Kesalahan Respons ${error.response.status}:`,
        error.response.data
      );

      // Contoh: Logout pengguna secara otomatis jika token tidak sah (401).
      // Ini meningkatkan keamanan dan pengalaman pengguna.
      if (error.response.status === 401) {
        if (localStorage.getItem("adminToken")) {
            localStorage.removeItem("adminToken");
            localStorage.removeItem("adminData");
        }
        if (localStorage.getItem("writerToken")) {
            localStorage.removeItem("writerToken");
            localStorage.removeItem("writerData");
        }
        console.warn("Pengguna dikeluarkan karena token tidak valid.");
        // Untuk memaksa redirect, baris di bawah ini bisa diaktifkan:
        // window.location.href = '/login';
      }
    } else if (error.request) {
      console.error("❌ [API Interceptor] Kesalahan Jaringan:", error.request);
    } else {
      console.error("❌ [API Interceptor] Kesalahan:", error.message);
    }
    return Promise.reject(error);
  }
);

export default api;
