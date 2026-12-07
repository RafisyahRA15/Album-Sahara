import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  ImagePlus,
  Lightbulb,
  Maximize2,
  Trash2,
  UploadCloud,
  X,
  Loader2,
  CheckCircle2,
} from 'lucide-react';
import {
  deletePosePhoto,
  fetchPhotosByCategory,
  uploadPhotosToCategory,
} from '../lib/storageService';
import { PoseCategory, PosePhoto } from '../types/pose';

interface AlbumViewProps {
  category: PoseCategory;
  onBack: () => void;
  onPhotosChanged: () => void;
}

export const AlbumView: React.FC<AlbumViewProps> = ({
  category,
  onBack,
  onPhotosChanged,
}) => {
  const [photos, setPhotos] = useState<PosePhoto[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState({ done: 0, total: 0 });
  const [uploadMessage, setUploadMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [showTips, setShowTips] = useState(true);

  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<PosePhoto | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const loadPhotos = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchPhotosByCategory(category.id);
      setPhotos(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat album foto.');
    } finally {
      setLoading(false);
    }
  }, [category.id]);

  useEffect(() => {
    loadPhotos();
  }, [loadPhotos]);

  // Keyboard navigation in Lightbox
  useEffect(() => {
    if (lightboxIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxIndex(null);
      } else if (e.key === 'ArrowRight') {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev + 1) % photos.length
        );
      } else if (e.key === 'ArrowLeft') {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev - 1 + photos.length) % photos.length
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxIndex, photos.length]);

  const handleUploadFiles = async (fileList: FileList | File[]) => {
    const validFiles = Array.from(fileList).filter((f) =>
      f.type.startsWith('image/')
    );
    if (validFiles.length === 0) {
      setError('Pilih file gambar (JPG, PNG, WEBP) untuk diupload.');
      return;
    }

    setError(null);
    setUploadMessage(null);
    setUploading(true);
    setUploadProgress({ done: 0, total: validFiles.length });

    try {
      const newlyUploaded = await uploadPhotosToCategory(
        category.id,
        validFiles,
        (done, total) => setUploadProgress({ done, total })
      );
      setPhotos((prev) => [...newlyUploaded.reverse(), ...prev]);
      onPhotosChanged();
      setUploadMessage(
        `${newlyUploaded.length} foto berhasil ditambahkan ke album ${category.title}.`
      );
      setTimeout(() => setUploadMessage(null), 4500);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal mengupload foto.');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleDeletePhoto = async (photo: PosePhoto) => {
    setDeletingId(photo.id);
    setError(null);
    try {
      await deletePosePhoto(photo);
      setPhotos((prev) => {
        const updated = prev.filter((p) => p.id !== photo.id);
        if (lightboxIndex !== null) {
          if (updated.length === 0) {
            setLightboxIndex(null);
          } else if (lightboxIndex >= updated.length) {
            setLightboxIndex(updated.length - 1);
          }
        }
        return updated;
      });
      onPhotosChanged();
      setConfirmDelete(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menghapus foto.');
    } finally {
      setDeletingId(null);
    }
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files?.length) {
      handleUploadFiles(e.dataTransfer.files);
    }
  };

  const activePhoto =
    lightboxIndex !== null && photos[lightboxIndex] ? photos[lightboxIndex] : null;

  return (
    <div
      className="min-h-screen bg-[#09090c] text-[#f4f1ea] film-grain pb-16 animate-page-enter"
      onDragOver={(e) => {
        e.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={(e) => {
        if (e.currentTarget === e.target) setIsDragging(false);
      }}
      onDrop={onDrop}
    >
      {/* Hidden multi-file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(e) => {
          if (e.target.files?.length) {
            handleUploadFiles(e.target.files);
          }
        }}
      />

      {/* Sticky Album Header */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#09090c]/85 backdrop-blur-xl">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={onBack}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-white/85 hover:bg-white/10 hover:border-white/30 transition cursor-pointer shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Dashboard</span>
            </button>

            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="font-serif text-xl sm:text-2xl font-semibold text-white truncate">
                  {category.title}
                </h1>
                <span className="hidden sm:inline-block rounded-full bg-[#e0a458]/15 border border-[#e0a458]/35 px-2.5 py-0.5 font-mono text-[10px] text-[#e0a458]">
                  {photos.length} foto
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => setShowTips((prev) => !prev)}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-medium text-white/80 hover:bg-white/10 transition cursor-pointer"
            >
              <Lightbulb className="w-3.5 h-3.5 text-[#e0a458]" />
              <span>{showTips ? 'Tutup Tips' : 'Tips Pose'}</span>
            </button>

            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              className="inline-flex items-center gap-2 rounded-full bg-[#e0a458] text-[#09090c] font-semibold text-xs sm:text-sm px-4 sm:px-5 py-2 shadow-lg hover:bg-[#eab46c] active:scale-[0.98] transition disabled:opacity-60 cursor-pointer"
            >
              {uploading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <ImagePlus className="w-4 h-4" />
              )}
              <span>{uploading ? 'Mengupload...' : 'Upload Foto'}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-6">
        {/* Pose Directing Tips Card */}
        {showTips && (
          <div className="mb-6 rounded-2xl border border-[#e0a458]/25 bg-[#e0a458]/[0.06] p-4 sm:p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-[#e0a458]">
                <Lightbulb className="w-4 h-4" />
                <span>Tips Mengarahkan Pose — {category.title}</span>
              </div>
              <button
                onClick={() => setShowTips(false)}
                className="text-white/45 hover:text-white p-0.5 cursor-pointer"
                aria-label="Tutup tips"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <ul className="mt-3 grid grid-cols-1 md:grid-cols-3 gap-3">
              {category.tips.map((tip, idx) => (
                <li
                  key={idx}
                  className="rounded-xl bg-black/30 border border-white/8 px-3.5 py-2.5 text-xs text-white/80 leading-relaxed"
                >
                  <span className="font-mono text-[#e0a458] mr-1.5">
                    0{idx + 1}.
                  </span>
                  {tip}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Upload Progress Bar */}
        {uploading && (
          <div className="mb-6 rounded-2xl border border-[#e0a458]/40 bg-[#14141b] p-4">
            <div className="flex items-center justify-between text-xs mb-2">
              <span className="font-medium text-white">
                Mengupload foto ke album {category.title}...
              </span>
              <span className="font-mono text-[#e0a458]">
                {uploadProgress.done} / {uploadProgress.total}
              </span>
            </div>
            <div className="h-2 w-full rounded-full bg-white/10 overflow-hidden">
              <div
                className="h-full bg-[#e0a458] transition-all duration-300"
                style={{
                  width: `${
                    uploadProgress.total > 0
                      ? Math.round(
                          (uploadProgress.done / uploadProgress.total) * 100
                        )
                      : 0
                  }%`,
                }}
              />
            </div>
          </div>
        )}

        {/* Success / Error Toast */}
        {uploadMessage && (
          <div className="mb-6 flex items-center gap-2 rounded-2xl border border-emerald-500/35 bg-emerald-500/10 px-4 py-3 text-xs sm:text-sm text-emerald-200">
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
            <span>{uploadMessage}</span>
          </div>
        )}

        {error && (
          <div className="mb-6 rounded-2xl border border-red-500/35 bg-red-500/10 px-4 py-3 text-xs sm:text-sm text-red-200">
            {error}
          </div>
        )}

        {/* Loading State */}
        {loading ? (
          <div className="py-24 flex flex-col items-center justify-center gap-3 text-white/55">
            <Loader2 className="w-7 h-7 animate-spin text-[#e0a458]" />
            <p className="text-sm font-mono">Memuat album {category.title}...</p>
          </div>
        ) : photos.length === 0 ? (
          /* Empty Album Dropzone */
          <div
            onClick={() => fileInputRef.current?.click()}
            className="rounded-3xl border-2 border-dashed border-white/15 bg-[#111117] hover:border-[#e0a458]/60 hover:bg-[#14141c] transition p-12 sm:p-16 text-center cursor-pointer"
          >
            <div className="mx-auto h-14 w-14 rounded-2xl bg-[#e0a458]/15 border border-[#e0a458]/35 flex items-center justify-center text-[#e0a458] mb-4">
              <UploadCloud className="w-7 h-7" />
            </div>
            <h2 className="font-serif text-2xl font-semibold text-white">
              Album {category.title} Masih Kosong
            </h2>
            <p className="mt-2 text-sm text-white/60 max-w-md mx-auto">
              Klik di sini atau tarik &amp; lepas (drag &amp; drop) banyak foto sekaligus
              (misal 30+ foto) untuk otomatis membuat album referensi pose permanen.
            </p>
            <span className="inline-flex items-center gap-2 mt-6 rounded-full bg-[#e0a458] text-[#09090c] font-semibold text-xs px-5 py-2.5">
              <ImagePlus className="w-4 h-4" />
              Pilih Foto dari Perangkat
            </span>
          </div>
        ) : (
          /* Auto-Album Masonry Grid */
          <>
            <div className="columns-2 sm:columns-3 lg:columns-4 xl:columns-5 gap-4 space-y-4">
              {photos.map((photo, index) => (
                <div
                  key={photo.id}
                  className="group relative break-inside-avoid rounded-2xl overflow-hidden border border-white/10 bg-[#14141b] shadow-md hover:border-[#e0a458]/50 transition-all"
                >
                  <img
                    src={photo.public_url}
                    alt={photo.file_name}
                    onClick={() => setLightboxIndex(index)}
                    className="w-full h-auto object-cover cursor-zoom-in group-hover:scale-[1.02] transition-transform duration-300"
                    loading="lazy"
                  />

                  {/* Hover Action Overlay */}
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/30 opacity-0 group-hover:opacity-100 transition-opacity duration-200" />

                  <div className="absolute top-2.5 right-2.5 flex items-center gap-1.5 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                    <button
                      type="button"
                      onClick={() => setLightboxIndex(index)}
                      className="rounded-full bg-black/70 backdrop-blur-md border border-white/20 p-2 text-white hover:bg-white hover:text-black transition cursor-pointer"
                      title="Perbesar foto"
                    >
                      <Maximize2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(photo)}
                      className="rounded-full bg-black/70 backdrop-blur-md border border-red-400/35 p-2 text-red-300 hover:bg-red-500 hover:text-white transition cursor-pointer"
                      title="Hapus foto"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="pointer-events-none absolute bottom-2.5 left-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
                    <p className="font-mono text-[10px] text-white/80 truncate">
                      #{index + 1} • {photo.file_name}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </main>

      {/* Drag & Drop Fullscreen Overlay */}
      {isDragging && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-6 pointer-events-none">
          <div className="rounded-3xl border-2 border-dashed border-[#e0a458] bg-[#121218]/90 px-10 py-12 text-center">
            <UploadCloud className="w-12 h-12 text-[#e0a458] mx-auto mb-3" />
            <p className="font-serif text-2xl font-semibold text-white">
              Lepaskan Foto untuk Upload
            </p>
            <p className="text-xs text-white/65 mt-1">
              Otomatis masuk ke album {category.title}
            </p>
          </div>
        </div>
      )}

      {/* Fullscreen Pose Lightbox */}
      {activePhoto && lightboxIndex !== null && (
        <div className="fixed inset-0 z-50 bg-black/95 backdrop-blur-xl flex flex-col animate-fade-in">
          {/* Lightbox Top Bar */}
          <div className="flex items-center justify-between px-4 sm:px-6 h-16 border-b border-white/10">
            <div className="min-w-0">
              <p className="font-mono text-xs text-[#e0a458]">
                {category.title} • {lightboxIndex + 1} / {photos.length}
              </p>
              <p className="text-xs text-white/60 truncate">
                {activePhoto.file_name}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setConfirmDelete(activePhoto)}
                className="inline-flex items-center gap-1.5 rounded-full border border-red-400/35 bg-red-500/15 px-3.5 py-1.5 text-xs text-red-200 hover:bg-red-500 hover:text-white transition cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Hapus</span>
              </button>
              <button
                onClick={() => setLightboxIndex(null)}
                className="rounded-full border border-white/20 bg-white/10 p-2 text-white hover:bg-white/20 transition cursor-pointer"
                aria-label="Tutup preview"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Image Stage */}
          <div className="relative flex-1 flex items-center justify-center p-4 sm:p-8 overflow-hidden">
            {photos.length > 1 && (
              <button
                onClick={() =>
                  setLightboxIndex(
                    (lightboxIndex - 1 + photos.length) % photos.length
                  )
                }
                className="absolute left-3 sm:left-6 z-10 rounded-full bg-black/60 border border-white/20 p-3 text-white hover:bg-white hover:text-black transition cursor-pointer"
                aria-label="Foto sebelumnya"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
            )}

            <img
              src={activePhoto.public_url}
              alt={activePhoto.file_name}
              className="max-h-full max-w-full object-contain rounded-xl shadow-2xl select-none"
            />

            {photos.length > 1 && (
              <button
                onClick={() =>
                  setLightboxIndex((lightboxIndex + 1) % photos.length)
                }
                className="absolute right-3 sm:right-6 z-10 rounded-full bg-black/60 border border-white/20 p-3 text-white hover:bg-white hover:text-black transition cursor-pointer"
                aria-label="Foto berikutnya"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {confirmDelete && (
        <div className="fixed inset-0 z-[60] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-sm rounded-2xl border border-white/15 bg-[#14141b] p-6 shadow-2xl">
            <h3 className="font-serif text-2xl font-semibold text-white">
              Hapus Foto Pose?
            </h3>
            <p className="mt-2 text-xs sm:text-sm text-white/65 leading-relaxed">
              Foto <span className="text-white font-medium">{confirmDelete.file_name}</span>{' '}
              akan dihapus permanen dari album {category.title}.
            </p>
            <div className="mt-6 flex items-center justify-end gap-2.5">
              <button
                onClick={() => setConfirmDelete(null)}
                disabled={deletingId === confirmDelete.id}
                className="rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs font-medium text-white/80 hover:bg-white/10 transition cursor-pointer"
              >
                Batal
              </button>
              <button
                onClick={() => handleDeletePhoto(confirmDelete)}
                disabled={deletingId === confirmDelete.id}
                className="inline-flex items-center gap-1.5 rounded-full bg-red-500 px-4 py-2 text-xs font-semibold text-white hover:bg-red-600 transition disabled:opacity-60 cursor-pointer"
              >
                {deletingId === confirmDelete.id && (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                )}
                <span>Ya, Hapus</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
