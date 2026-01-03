import React, { useState } from "react";
import axios from "axios";
import { useNavigate, Link } from "react-router-dom";
// Penjelasan: Mengimpor hook `useAdminAuth` dan `useWriterAuth` dari file `useAuth.js`.
// Hook ini menyediakan fungsi `login` yang menangani penyimpanan data pengguna dan token ke localStorage
// dengan benar di bawah kunci yang sesuai (`adminData` atau `writerData`).
import { useAdminAuth, useWriterAuth } from "../contexts/useAuth";

const UnifiedLogin = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const navigate = useNavigate();
  const { login: loginAdmin } = useAdminAuth();
  const { login: loginWriter } = useWriterAuth();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");

    try {
      // Penjelasan: Menggunakan endpoint login terpadu `/api/login`.
      // Backend akan menentukan peran pengguna dan mengembalikannya dalam respons.
      console.log("🔐 [UnifiedLogin] Attempting unified login...");
      const response = await axios.post(
        "http://127.0.0.1:8000/api/login",
        { email, password },
        { timeout: 8000 } // Menambah timeout untuk permintaan jaringan
      );

      // Penjelasan: Jika login berhasil, backend akan mengembalikan data pengguna,
      // token, dan peran (role).
      if (response.data.status) {
        const { user, token, role } = response.data;
        console.log(`✅ [UnifiedLogin] Login SUCCESS: Role detected -> ${role}`);

        // Penjelasan: Berdasarkan peran yang diterima, panggil fungsi login yang
        // sesuai (loginAdmin atau loginWriter) dan arahkan ke portal yang benar.
        // Ini menghilangkan kebutuhan untuk mencoba login secara berurutan.
        if (role === 'admin') {
          loginAdmin(token, user);
          setSuccess("Login admin berhasil! Mengarahkan...");
          setTimeout(() => navigate("/admin-portal", { replace: true }), 600);
        } else if (role === 'writer') {
          loginWriter(token, user);
          setSuccess("Login penulis berhasil! Mengarahkan...");
          setTimeout(() => navigate("/writer-portal", { replace: true }), 600);
        } else {
          // Penjelasan: Tangani kasus di mana peran tidak dikenali.
          // Ini adalah fallback untuk keamanan jika backend mengembalikan peran yang tidak valid.
          console.error(`❌ [UnifiedLogin] Unknown role received: ${role}`);
          setError("Peran pengguna tidak dikenali. Hubungi administrator.");
        }
      } else {
        // Menangani kasus di mana 'status' adalah false dari backend
        setError(response.data.message || "Kredensial tidak valid.");
      }
    } catch (err) {
      console.error("❌ [UnifiedLogin] Login request failed:", err);
      if (err.response) {
        // Penjelasan: Menampilkan pesan error yang lebih spesifik dari backend jika tersedia.
        // Ini membantu dalam debugging dan memberikan feedback yang lebih baik kepada pengguna.
        setError(err.response.data.message || "Email atau password salah.");
      } else if (err.request) {
        setError("Tidak dapat terhubung ke server. Periksa koneksi internet Anda.");
      } else {
        setError("Terjadi kesalahan yang tidak terduga. Coba lagi nanti.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex justify-center items-center min-h-screen bg-[#111827]">
      <div className="p-8 rounded-lg shadow-lg w-[350px] bg-[#1E293B] border border-gray-700">
        <h1 className="text-[28px] font-bold mb-2 text-center text-white">
          Login
        </h1>
        <p className="text-center text-gray-400 mb-6 text-sm">
          Admin atau Penulis
        </p>

        {error && (
          <p className="text-red-500 text-sm mb-3 bg-red-900/20 p-3 rounded border border-red-700">
            {error}
          </p>
        )}
        {success && (
          <p className="text-green-500 text-sm mb-3 bg-green-900/20 p-3 rounded border border-green-700">
            {success}
          </p>
        )}

        <form className="space-y-4" onSubmit={handleLogin}>
          <div>
            <label className="input validator mb-1 bg-[#0F172A] border-gray-700">
              <svg
                className="h-[1em] opacity-50 text-gray-400"
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
              >
                <g
                  strokeLinejoin="round"
                  strokeLinecap="round"
                  strokeWidth="2.5"
                  fill="none"
                  stroke="currentColor"
                >
                  <rect width="20" height="16" x="2" y="4" rx="2"></rect>
                  <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"></path>
                </g>
              </svg>
              <input
                type="email"
                placeholder="email@example.com"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="bg-[#0F172A] text-white placeholder-gray-500 outline-none w-full"
              />
            </label>
          </div>

          <div>
            <label className="input validator mb-1 bg-[#0F172A] border-gray-700">
              <svg
                className="h-[1em] opacity-50 text-gray-400"
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
              >
                <g
                  strokeLinejoin="round"
                  strokeLinecap="round"
                  strokeWidth="2.5"
                  fill="none"
                  stroke="currentColor"
                >
                  <path d="M2.586 17.414A2 2 0 0 0 2 18.828V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.172a2 2 0 0 0 1.414-.586l.814-.814a6.5 6.5 0 1 0-4-4z"></path>
                  <circle cx="16.5" cy="7.5" r=".5" fill="currentColor"></circle>
                </g>
              </svg>
              <input
                type="password"
                placeholder="Password"
                minLength={8}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="bg-[#0F172A] text-white placeholder-gray-500 outline-none w-full"
              />
            </label>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 disabled:from-gray-600 disabled:to-gray-700 text-white font-semibold py-2 rounded transition cursor-pointer"
          >
            {loading ? (
              <span className="flex items-center justify-center">
                <span className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></span>
                Memproses...
              </span>
            ) : (
              "Masuk"
            )}
          </button>
        </form>

        <p className="text-center text-gray-400 text-xs mt-6">
          Status: <span className="text-yellow-400">Deteksi peran otomatis</span>
        </p>

        <p className="text-center text-gray-400 text-sm mt-4">
          Belum punya akun?{" "}
          <Link to="/register" className="text-blue-400 hover:text-blue-300">
            Daftar di sini
          </Link>
        </p>
      </div>
    </div>
  );
};

export default UnifiedLogin;
