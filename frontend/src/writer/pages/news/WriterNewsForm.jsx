
import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import WriterLayout from "../../layouts/WriterLayout"; // PATH DIPERBAIKI
import api from "../../../services/apiService";
import { toast, Toaster } from "react-hot-toast";
// Placeholder untuk Rich Text Editor, kita akan gunakan textarea untuk saat ini.
// import ReactQuill from 'react-quill';
// import 'react-quill/dist/quill.snow.css';

const WriterNewsForm = () => {
  const { id } = useParams(); // Mendapatkan ID dari URL untuk mode edit
  const navigate = useNavigate();
  const isEditMode = Boolean(id);

  const [formData, setFormData] = useState({
    title: "",
    category_id: "",
    content: "",
    cover_image: null,
  });
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [imagePreview, setImagePreview] = useState(null);

  useEffect(() => {
    // Ambil daftar kategori saat komponen dimuat
    const fetchCategories = async () => {
      try {
        const res = await api.get("/categories");
        setCategories(res.data.data);
      } catch (error) {
        console.error("Gagal mengambil kategori", error);
        toast.error("Gagal memuat daftar kategori.");
      }
    };

    fetchCategories();

    // Jika dalam mode edit, ambil data artikel yang ada
    if (isEditMode) {
      setLoading(true);
      const fetchArticle = async () => {
        try {
          const res = await api.get(`/writer/news/${id}`);
          const { title, category_id, content, cover_url } = res.data.data;
          setFormData({ title, category_id, content, cover_image: null });
          setImagePreview(cover_url);
          setLoading(false);
        } catch (error) {
          console.error("Gagal mengambil data artikel", error);
          toast.error("Gagal memuat artikel.");
          navigate("/writer/news");
        }
      };
      fetchArticle();
    }
  }, [isEditMode, id, navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleContentChange = (content) => {
    setFormData((prev) => ({ ...prev, content }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFormData((prev) => ({ ...prev, cover_image: file }));
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    const toastId = toast.loading(isEditMode ? "Memperbarui draft..." : "Menyimpan draft...");

    // Kita menggunakan FormData karena ada file upload
    const submissionData = new FormData();
    submissionData.append("title", formData.title);
    submissionData.append("category_id", formData.category_id);
    submissionData.append("content", formData.content);
    if (formData.cover_image) {
      submissionData.append("cover_image", formData.cover_image);
    }
    // Di backend, metode PUT tidak secara native menangani FormData, jadi kita tambahkan _method
    if(isEditMode) {
        submissionData.append('_method', 'PUT');
    }

    try {
        const url = isEditMode ? `/writer/news/${id}` : "/writer/news";
        // Axios POST digunakan untuk create dan update (dengan _method)
        await api.post(url, submissionData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            }
        });

        toast.success("Draft berhasil disimpan!", { id: toastId });
        navigate("/writer/news");

    } catch (error) {
      const errorMessage = error.response?.data?.message || "Gagal menyimpan draft.";
      console.error(errorMessage, error.response?.data?.errors);
      toast.error(errorMessage, { id: toastId });
    } finally {
      setLoading(false);
    }
  };

  return (
    <WriterLayout>
        <Toaster position="top-right" />
        <div className="mb-6">
             <h1 className="text-2xl font-bold text-gray-800">{isEditMode ? "Edit Artikel" : "Tulis Artikel Baru"}</h1>
             <p className="text-gray-500 text-sm">Simpan sebagai draft untuk dikirim nanti.</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            {loading && !isEditMode ? (
                <div className="p-12 text-center">
                    <span className="loading loading-spinner loading-lg text-blue-600"></span>
                </div>
            ) : (
            <div className="space-y-6">
                <div className="form-control">
                    <label className="label"><span className="label-text">Judul Artikel</span></label>
                    <input 
                        type="text" 
                        name="title"
                        value={formData.title}
                        onChange={handleChange}
                        placeholder="Judul yang menarik..."
                        className="input input-bordered w-full" 
                        required
                    />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                     <div className="form-control">
                        <label className="label"><span className="label-text">Kategori</span></label>
                        <select 
                            name="category_id"
                            value={formData.category_id}
                            onChange={handleChange}
                            className="select select-bordered w-full"
                            required
                        >
                            <option value="" disabled>Pilih Kategori</option>
                            {categories.map(cat => (
                                <option key={cat.id} value={cat.id}>{cat.name}</option>
                            ))}
                        </select>
                    </div>
                    <div className="form-control">
                        <label className="label"><span className="label-text">Cover Gambar</span></label>
                        <input 
                            type="file" 
                            name="cover_image"
                            onChange={handleFileChange}
                            className="file-input file-input-bordered file-input-sm w-full"
                            accept="image/png, image/jpeg, image/webp"
                        />
                        {imagePreview && (
                            <div className="mt-4">
                                <img src={imagePreview} alt="Preview" className="w-48 h-auto rounded-lg shadow-md" />
                            </div>
                        )}
                    </div>
                </div>

                <div className="form-control">
                    <label className="label"><span className="label-text">Isi Artikel</span></label>
                    {/* Placeholder untuk Rich Text Editor */}
                    <textarea 
                        name="content"
                        value={formData.content}
                        onChange={handleChange}
                        className="textarea textarea-bordered h-64 w-full"
                        placeholder="Tulis konten artikel Anda di sini..."
                    ></textarea>
                </div>
                
                <div className="flex justify-end gap-3 pt-4">
                    <button type="button" onClick={() => navigate('/writer/news')} className="btn btn-ghost">Batal</button>
                    <button type="submit" disabled={loading} className="btn btn-primary text-white">
                        {loading && <span className="loading loading-spinner"></span>}
                        Simpan Draft
                    </button>
                </div>
            </div>
            )}
        </form>
    </WriterLayout>
  );
};

export default WriterNewsForm;
