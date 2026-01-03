
import React, { useState, useEffect, useCallback } from "react";
import WriterLayout from "../../layouts/WriterLayout"; // PATH DIPERBAIKI
import api from "../../../services/apiService";
import { toast, Toaster } from "react-hot-toast";
import { Link } from "react-router-dom";

// Badge Status khusus untuk Writer
const StatusBadge = ({ status }) => {
  const statusMap = {
    published: {
      class: "bg-green-100 text-green-800",
      text: "Published",
      icon: "ri-check-line",
    },
    pending: {
      class: "bg-yellow-100 text-yellow-800",
      text: "Pending Review",
      icon: "ri-time-line",
    },
    draft: {
      class: "bg-blue-100 text-blue-800",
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

// Komponen utama untuk halaman berita writer
const WriterNewsIndex = () => {
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ search: "", status: "" });
  const [pagination, setPagination] = useState({ currentPage: 1, totalPages: 1 });

  // Mengambil berita yang hanya dimiliki oleh writer yang sedang login
  const fetchMyNews = useCallback(async () => {
    setLoading(true);
    try {
      const params = {
        page: pagination.currentPage,
        search: filters.search,
        status: filters.status,
      };
      // Endpoint ini secara otomatis mengambil berita milik writer berkat middleware di backend
      const res = await api.get("/writer/news", { params });
      
      setNews(res.data.data.list);
      setPagination({
        currentPage: res.data.data.meta.current_page,
        totalPages: res.data.data.meta.last_page,
      });

    } catch (error) {
      console.error("Gagal mengambil berita saya:", error);
      toast.error("Gagal mengambil data berita.");
    } finally {
      setLoading(false);
    }
  }, [pagination.currentPage, filters]);

  useEffect(() => {
    fetchMyNews();
  }, [fetchMyNews]);

  // Handlers untuk filter dan paginasi
  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
    setPagination((prev) => ({ ...prev, currentPage: 1 })); // Reset ke halaman 1 saat filter berubah
  };

  const handlePageChange = (newPage) => {
    setPagination((prev) => ({ ...prev, currentPage: newPage }));
  };
  
  // Handler untuk mengirim artikel ke admin untuk direview
  const handleSubmitForReview = async (item) => {
    if (!confirm(`Apakah Anda yakin ingin mengirim artikel "${item.title}" untuk direview?`)) return;

    const toastId = toast.loading("Mengirim artikel...");
    try {
      // Panggil endpoint untuk submit
      await api.post(`/writer/news/${item.id_or_slug}/submit`);
      toast.success("Artikel berhasil dikirim.", { id: toastId });
      fetchMyNews(); // Refresh data
    } catch (error) {
      console.error("Gagal mengirim artikel:", error);
      toast.error("Gagal mengirim artikel.", { id: toastId });
    }
  };

  return (
    <WriterLayout>
      <Toaster position="top-right" />
      
      <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Berita Saya</h1>
          <p className="text-gray-500 text-sm">
            Tulis, kelola, dan kirim artikel Anda untuk direview.
          </p>
        </div>
        <Link to="/writer/news/create" className="btn btn-primary text-white">
          <i className="ri-add-line mr-2"></i> Tulis Artikel Baru
        </Link>
      </div>

      {/* Filter dan Pencarian */}
      <div className="mb-4 flex justify-between items-center bg-white p-4 rounded-xl shadow-sm border border-gray-100">
          <input
            type="text"
            name="search"
            placeholder="Cari judul..."
            value={filters.search}
            onChange={handleFilterChange}
            className="input input-bordered input-sm w-full max-w-xs"
          />
      </div>
      
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        {loading ? (
           <div className="p-12 text-center">
            <span className="loading loading-spinner loading-lg text-blue-600"></span>
          </div>
        ) : news.length === 0 ? (
          <div className="p-16 text-center text-gray-400">
            <i className="ri-article-line text-6xl mb-4"></i>
            <h3 className="text-lg font-bold text-gray-700">Anda Belum Menulis Apapun</h3>
            <p className="text-sm mb-6">Mulailah dengan menulis artikel pertama Anda.</p>
             <Link to="/writer/news/create" className="btn btn-sm btn-primary text-white">
                Tulis Artikel Baru
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="table w-full align-middle">
              <thead className="bg-gray-50 text-gray-600 uppercase text-xs font-bold tracking-wider">
                <tr>
                  <th className="p-4">Judul Artikel</th>
                  <th className="p-4 text-center">Status</th>
                  <th className="p-4 text-center">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {news.map((item) => (
                  <tr key={item.id} className="hover:bg-gray-50">
                    <td className="p-3">
                       <div className="font-bold text-gray-800 text-base mb-1 line-clamp-1">
                        {item.title}
                      </div>
                      <div className="text-xs text-gray-500">
                        Diperbarui pada {new Date(item.updated_at).toLocaleDateString("id-ID")}
                      </div>
                    </td>
                    <td className="p-3 text-center">
                      <StatusBadge status={item.status} />
                    </td>
                    <td className="p-3">
                      <div className="flex justify-center gap-1">
                        {item.status === 'draft' && (
                          <button 
                            onClick={() => handleSubmitForReview(item)}
                            className="btn btn-xs btn-outline btn-success"
                            data-tip="Kirim untuk Review"
                           >
                             <i className="ri-send-plane-line"></i> Kirim
                          </button>
                        )}
                         <Link 
                            to={`/writer/news/edit/${item.id_or_slug}`}
                            className="btn btn-xs btn-ghost text-blue-600"
                            data-tip="Edit"
                          >
                            <i className="ri-pencil-line text-lg"></i>
                        </Link>
                        {/* Writer hanya bisa hapus draft */}
                        {item.status === 'draft' && (
                           <button 
                              className="btn btn-xs btn-ghost text-red-600"
                              data-tip="Hapus Draft"
                            >
                              <i className="ri-delete-bin-line text-lg"></i>
                          </button>
                        )}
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
    </WriterLayout>
  );
};

export default WriterNewsIndex;
