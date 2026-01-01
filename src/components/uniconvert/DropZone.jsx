import React, { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, FileText, Image, File } from 'lucide-react';

export default function DropZone({ onFileUpload }) {
  const [isDragging, setIsDragging] = useState(false);
  const [dragCounter, setDragCounter] = useState(0);
  const fileInputRef = useRef(null);

  const handleDragEnter = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragCounter(prev => prev + 1);
    if (e.dataTransfer.items && e.dataTransfer.items.length > 0) {
      setIsDragging(true);
    }
  }, []);

  const handleDragLeave = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragCounter(prev => {
      const newCount = prev - 1;
      if (newCount === 0) {
        setIsDragging(false);
      }
      return newCount;
    });
  }, []);

  const handleDragOver = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    setDragCounter(0);

    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      onFileUpload(files[0]);
    }
  }, [onFileUpload]);

  const handleFileSelect = useCallback((e) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      onFileUpload(files[0]);
    }
  }, [onFileUpload]);

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <motion.div
      onDragEnter={handleDragEnter}
      onDragLeave={handleDragLeave}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
      onClick={handleClick}
      className="relative cursor-pointer max-w-4xl mx-auto"
    >
      <input
        ref={fileInputRef}
        type="file"
        onChange={handleFileSelect}
        className="hidden"
        accept=".pdf,.docx,.doc,.txt,.jpg,.jpeg,.png,.webp,.tiff,.tif"
      />

      <motion.div
        animate={{
          borderColor: isDragging ? '#2563eb' : '#e5e7eb',
          backgroundColor: '#ffffff',
        }}
        transition={{ duration: 0.2 }}
        className="relative border-2 border-dashed rounded-2xl overflow-hidden shadow-sm"
        style={{ boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)' }}
      >
        <div className="px-8 py-24 md:py-32 flex flex-col items-center justify-center">
          {/* Icon */}
          <motion.div
            animate={{
              scale: isDragging ? 1.1 : 1,
            }}
            transition={{ type: "spring", stiffness: 300, damping: 20 }}
            className="mb-8"
          >
            <div className={`w-20 h-20 md:w-24 md:h-24 rounded-2xl flex items-center justify-center transition-all duration-200 ${
              isDragging ? 'bg-blue-600' : 'bg-gray-100'
            }`}>
              <Upload className={`w-9 h-9 md:w-11 md:h-11 transition-colors ${isDragging ? 'text-white' : 'text-gray-400'}`} />
            </div>
          </motion.div>

          {/* Instructions */}
          <div className="text-center">
            <h3 className="text-2xl font-bold text-gray-900 mb-3">
              {isDragging ? 'Drop it here!' : 'Upload Your File'}
            </h3>
            <p className="text-gray-600 text-base mb-6">
              {isDragging ? 'Release to start conversion' : 'Drag & drop or click to browse'}
            </p>

            {/* Button */}
            <motion.button
              whileHover={{ backgroundColor: '#1d4ed8' }}
              whileTap={{ scale: 0.98 }}
              className="px-8 py-3 bg-blue-600 text-white font-semibold rounded-lg transition-colors"
            >
              Choose File
            </motion.button>
          </div>

          {/* Supported formats */}
          <div className="flex items-center gap-3 mt-10 text-gray-500 text-sm">
            <span>PDF</span>
            <span>•</span>
            <span>DOCX</span>
            <span>•</span>
            <span>Images</span>
            <span>•</span>
            <span>More</span>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}