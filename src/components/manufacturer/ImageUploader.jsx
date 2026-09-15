import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { UploadCloud, Image as ImageIcon, X, FileText, CheckCircle2 } from 'lucide-react';

export const ImageUploader = ({ images, setImages }) => {
  const [dragActive, setDragActive] = useState(false);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      addFiles(Array.from(e.dataTransfer.files));
    }
  };

  const handleChange = (e) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      addFiles(Array.from(e.target.files));
    }
  };

  const addFiles = (newFiles) => {
    const validFiles = newFiles.filter((file) => {
      const ext = file.name.split('.').pop().toLowerCase();
      return ['png', 'jpg', 'jpeg', 'webp', 'pdf'].includes(ext);
    });

    validFiles.forEach((file) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const fileObj = {
          id: Math.random().toString(36).substr(2, 9),
          name: file.name,
          size: (file.size / (1024 * 1024)).toFixed(2) + ' MB',
          type: file.type,
          url: file.type.startsWith('image/') ? e.target.result : null,
          base64: file.type.startsWith('image/') ? e.target.result : null,
        };
        setImages((prev) => [...prev, fileObj].slice(0, 5));
      };
      reader.readAsDataURL(file);
    });
  };

  const removeImage = (id) => {
    setImages((prev) => prev.filter((img) => img.id !== id));
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
          Upload Waste Images / Specs (Max 5)
        </label>
        <span className="text-xs font-semibold text-slate-400">
          {images.length} / 5 uploaded
        </span>
      </div>

      {/* Drag & Drop Box */}
      <div
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        className={`relative border-2 border-dashed rounded-2xl p-6 text-center transition-all ${
          dragActive
            ? 'border-emerald-500 bg-emerald-50/50'
            : 'border-slate-200 hover:border-emerald-400 bg-slate-50/50'
        }`}
      >
        <input
          type="file"
          multiple
          accept=".png, .jpg, .jpeg, .pdf"
          onChange={handleChange}
          disabled={images.length >= 5}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed z-10"
        />

        <div className="flex flex-col items-center justify-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-emerald-100/60 text-emerald-600 flex items-center justify-center mb-1">
            <UploadCloud className="w-6 h-6" />
          </div>
          <p className="text-sm font-bold text-slate-800">
            Click to upload or drag & drop files
          </p>
          <p className="text-xs text-slate-400">
            Supports PNG, JPG, JPEG, PDF (up to 10MB each)
          </p>
        </div>
      </div>

      {/* Image Thumbnails Preview */}
      {images.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 pt-2">
          {images.map((img) => (
            <motion.div
              key={img.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="relative group rounded-2xl border border-slate-200 bg-white p-2 flex flex-col items-center shadow-2xs overflow-hidden"
            >
              <button
                type="button"
                onClick={() => removeImage(img.id)}
                className="absolute top-1 right-1 bg-slate-900/70 hover:bg-rose-600 text-white rounded-full p-1 transition-colors z-20"
              >
                <X className="w-3.5 h-3.5" />
              </button>

              {img.url ? (
                <img
                  src={img.url}
                  alt={img.name}
                  className="w-full h-20 object-cover rounded-xl mb-1.5"
                />
              ) : (
                <div className="w-full h-20 bg-slate-100 rounded-xl flex flex-col items-center justify-center text-slate-400 mb-1.5">
                  <FileText className="w-8 h-8 text-slate-400" />
                  <span className="text-[10px] uppercase font-bold mt-1">PDF</span>
                </div>
              )}

              <span className="text-[11px] font-semibold text-slate-700 truncate w-full text-center">
                {img.name}
              </span>
              <span className="text-[10px] text-slate-400">{img.size}</span>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ImageUploader;
