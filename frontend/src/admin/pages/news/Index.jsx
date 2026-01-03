
import React, { useState, useEffect, useCallback } from "react";
import AdminLayout from "../../layouts/AdminLayout"; // PATH DIPERBAIKI
import api from "../../../services/apiService";
import NewsFormModal from "./components/NewsFormModal";
import DeleteModal from "./components/DeleteModal";
import { toast, Toaster } from "react-hot-toast";

// Komponen untuk menampilkan status dengan badge berwarna
const StatusBadge = ({ status }) => {
  const statusMap = {
    published: {
      class: "bg-green-100 text-green-800",
      text: "Published",
      icon: "ri-check-line",
    },
    pending: {
      class: "bg-yellow-100 text-yellow-800",
      text: "Pending",
      icon: "ri-time-line",
    },
    draft: {
      class: "bg-gray-100 text-gray-800",
      text: "Draft",
      icon: "ri-draft-line",
    },
    rejected: {
      class: "bg-red-100 text-red-800",
      text: "Rejected",
      icon: "ri-close-line",
    },
  };

  const currentStatus = statusMap[status] || statusMap.draft;

  return (
    <div
      className={`badge badge-sm gap-1 pl-1 pr-2 ${currentStatus.class} border-none`}
    >
      <i className={currentStatus.icon}></i>
      {currentStatus.text}
    </div>
  );
};

const NewsIndex = () => {
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ search: "", status: "" });
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
  });

  // State untuk Modal
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);

  // Mengambil data berita dari backend dengan filter dan paginasi
  const fetchNews = useCallback(async () => {
    setLoading(true);
    try {
      const params = {
        page: pagination.currentPage,
        search: filters.search,
        status: filters.status,
      };
      // Menggunakan 'api.get' dari apiService, token ditangani otomatis
      const res = await api.get("/admin/news", { params });

      setNews(res.data.data.list);
      setPagination({
        currentPage: res.data.data.meta.current_page,
        totalPages: res.data.data.meta.last_page,
      });
    } catch (error) {
      console.error("Gagal mengambil data berita:", error);
      toast.error("Gagal mengambil data berita.");
    } finally {
      setLoading(false);
    }
  }, [pagination.currentPage, filters]);

  useEffect(() => {
    fetchNews();
  }, [fetchNews]);

  // Handlers untuk filter
  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  const handlePageChange = (newPage) => {
    setPagination((prev) => ({ ...prev, currentPage: newPage }));
  };
  
  // Handlers untuk aksi CRUD
  const handleAdd = () => {
    setSelectedItem(null);
    setIsFormOpen(true);
  };
  
  const handleEdit = (item) => {
    setSelectedItem(item);
    setIsFormOpen(true);
  };
  
  const handleDelete = (item) => {
    setSelectedItem(item);
    setIsDeleteOpen(true);
  };

  // Handlers untuk Approve & Reject
  const handleApprove = async (item) => {
    if (!confirm(`Apakah Anda yakin ingin menyetujui dan mempublikasikan "${item.title}"?`)) return;

    const toastId = toast.loading("Menyetujui artikel...");
    try {
      // Endpoint untuk approve, token otomatis ditambahkan
      await api.post(`/admin/news/${item.id_or_slug}/approve`);
      toast.success("Artikel berhasil dipublikasikan.", { id: toastId });
      fetchNews(); // Refresh data
    } catch (error) {
      console.error("Gagal menyetujui artikel:", error);
      toast.error("Gagal menyetujui artikel.", { id: toastId });
    }
  };

  const handleReject = async (item) => {
    const reason = prompt(`Masukkan alasan penolakan untuk artikel "${item.title}":`);
    if (!reason) {
      toast.error("Alasan penolakan harus diisi.");
      return;
    }

    const toastId = toast.loading("Menolak artikel...");
    try {
      // Endpoint untuk reject, token otomatis ditambahkan
      await api.post(`/admin/news/${item.id_or_slug}/reject`, { reason });
      toast.success("Artikel berhasil ditolak.", { id: toastId });
      fetchNews(); // Refresh data
    } catch (error) {
      console.error("Gagal menolak artikel:", error);
      toast.error("Gagal menolak artikel.", { id: toastId });
    }
  };

  return (
    <AdminLayout>
      <Toaster position="top-right" reverseOrder={false} />

      <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Kelola Berita</h1>
          <p className="text-gray-500 text-sm">
            Review, setujui, dan kelola semua artikel dari penulis.
          </p>
        </div>
        <button
          onClick={handleAdd}
          className="btn btn-primary text-white shadow-lg shadow-blue-500/30"
        >
          <i className="ri-add-line mr-2 text-lg"></i> Tulis Berita
        </button>
      </div>
      
      {/* Area Filter dan Pencarian */}
      <div className="mb-4 flex justify-between items-center bg-white p-4 rounded-xl shadow-sm border border-gray-100">
        <div className="flex gap-4">
          <input
            type="text"
            name="search"
            placeholder="Cari judul berita..."
            value={filters.search}
            onChange={handleFilterChange}
            className="input input-bordered input-sm w-64"
          />
          <select
            name="status"
            value={filters.status}
            onChange={handleFilterChange}
            className="select select-bordered select-sm"
          >
            <option value="">Semua Status</option>
            <option value="pending">Pending</option>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        {loading ? (
          <div className="p-12 text-center">
            <span className="loading loading-spinner loading-lg text-blue-600"></span>
          </div>
        ) : news.length === 0 ? (
          <div className="p-16 text-center text-gray-400">
            <i className="ri-article-line text-6xl mb-4"></i>
            <h3 className="text-lg font-bold text-gray-700">Data Tidak Ditemukan</h3>
            <p className="text-sm">Tidak ada berita yang cocok dengan filter Anda.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="table w-full align-middle">
              <thead className="bg-gray-50 text-gray-600 uppercase text-xs font-bold tracking-wider">
                <tr>
                  <th className="p-4 w-24">Cover</th>
                  <th className="p-4">Judul & Penulis</th>
                  <th className="p-4 text-center">Status</th>
                  <th className="p-4 text-center">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {news.map((item) => (
                  <tr key={item.id} className="hover:bg-gray-50">
                    <td className="p-3">
                      <img
                        src={item.cover_url || '/assets/img/news.png'}
                        alt="Cover"
                        className="w-20 h-14 rounded-md object-cover border border-gray-200"
                      />
                    </td>
                    <td className="p-3">
                      <div className="font-bold text-gray-800 text-base mb-1 line-clamp-1">
                        {item.title}
                      </div>
                      <div className="text-xs text-gray-500">
                        oleh <span className="font-semibold">{item.author?.name || "N/A"}</span>
                      </div>
                    </td>
                    <td className="p-3 text-center">
                      <StatusBadge status={item.status} />
                    </td>
                    <td className="p-3">
                      <div className="flex justify-center gap-1">
                        {item.status === 'pending' && (
                          <>
                            <button
                              onClick={() => handleApprove(item)}
                              className="btn btn-xs btn-ghost text-green-600"
                              data-tip="Setujui"
                            >
                              <i className="ri-check-line text-lg"></i>
                            </button>
                            <button
                               onClick={() => handleReject(item)}
                               className="btn btn-xs btn-ghost text-orange-600"
                               data-tip="Tolak"
                            >
                               <i className="ri-close-line text-lg"></i>
                            </button>
                          </>
                        )}
                        <button
                          onClick={() => handleEdit(item)}
                          className="btn btn-xs btn-ghost text-blue-600"
                          data-tip="Edit"
                        >
                          <i className="ri-pencil-line text-lg"></i>
                        </button>
                        <button
                          onClick={() => handleDelete(item)}
                          className="btn btn-xs btn-ghost text-red-600"
                          data-tip="Hapus"
                        >
                          <i className="ri-delete-bin-line text-lg"></i>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {pagination.totalPages > 1 && (
          <div className="p-4 flex justify-center border-t border-gray-100">
            <div className="join shadow-sm">
              <button
                className="join-item btn btn-sm"
                disabled={pagination.currentPage === 1}
                onClick={() => handlePageChange(pagination.currentPage - 1)}
              >
                «
              </button>
              <button className="join-item btn btn-sm pointer-events-none">
                Halaman {pagination.currentPage} dari {pagination.totalPages}
              </button>
              <button
                className="join-item btn btn-sm"
                disabled={pagination.currentPage === pagination.totalPages}
                onClick={() => handlePageChange(pagination.currentPage + 1)}
              >
                »
              </button>
            </div>
          </div>
        )}
      </div>

      {isFormOpen && (
          <NewsFormModal
            isOpen={isFormOpen}
            onClose={() => setIsFormOpen(false)}
            onSuccess={fetchNews}
            dataToEdit={selectedItem}
          />
      )}
      {isDeleteOpen && (
          <DeleteModal
            isOpen={isDeleteOpen}
            onClose={() => setIsDeleteOpen(false)}
            onSuccess={fetchNews}
            dataToDelete={selectedItem}
          />
      )}
    </AdminLayout>
  );
};

export default NewsIndex;
