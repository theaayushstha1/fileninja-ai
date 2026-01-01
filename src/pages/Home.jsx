import React, { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import DropZone from '@/components/uniconvert/DropZone';
import FileProcessor from '@/components/uniconvert/FileProcessor';
import ConversionHistory from '@/components/uniconvert/ConversionHistory';

export default function Home() {
  const [uploadedFile, setUploadedFile] = useState(null);
  const [conversions, setConversions] = useState([]);

  const handleFileUpload = useCallback((file) => {
    setUploadedFile(file);
  }, []);

  const handleConversionComplete = useCallback((conversion) => {
    setConversions(prev => [conversion, ...prev].slice(0, 5));
    setUploadedFile(null);
  }, []);

  const handleReset = useCallback(() => {
    setUploadedFile(null);
  }, []);

  return (
    <div className="min-h-screen bg-white">
      <div className="relative z-10">
        {/* Header */}
        <header className="border-b border-gray-200">
          <div className="max-w-6xl mx-auto px-6 py-5 flex items-center justify-between">
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex items-center gap-3"
            >
              {/* SVG Logo */}
              <div className="relative w-10 h-10">
                <svg viewBox="0 0 100 100" className="w-full h-full">
                  <defs>
                    <linearGradient id="logoGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#2563eb" />
                      <stop offset="100%" stopColor="#1d4ed8" />
                    </linearGradient>
                  </defs>
                  {/* Ninja star with file */}
                  <path d="M50 10 L60 40 L90 50 L60 60 L50 90 L40 60 L10 50 L40 40 Z" 
                        fill="url(#logoGradient)" 
                        stroke="#111827" 
                        strokeWidth="2"/>
                  {/* File icon overlay */}
                  <rect x="35" y="30" width="30" height="40" fill="white" opacity="0.95" rx="2"/>
                  <line x1="40" y1="40" x2="60" y2="40" stroke="#2563eb" strokeWidth="2"/>
                  <line x1="40" y1="50" x2="60" y2="50" stroke="#2563eb" strokeWidth="2"/>
                  <line x1="40" y1="60" x2="55" y2="60" stroke="#2563eb" strokeWidth="2"/>
                </svg>
              </div>
              <h1 className="text-2xl font-bold text-gray-900 tracking-tight">FileNinja</h1>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="hidden sm:flex items-center gap-2 text-sm text-gray-600"
            >
              <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
              <span>Client-side • Secure</span>
            </motion.div>
          </div>
        </header>

        {/* Main Content */}
        <main className="max-w-6xl mx-auto px-6 py-12 md:py-20">
          <AnimatePresence mode="wait">
            {!uploadedFile ? (
              <motion.div
                key="dropzone"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.4, ease: [0.23, 1, 0.32, 1] }}
              >
                {/* Hero Text */}
                <div className="text-center mb-12 md:mb-16">
                  <motion.h2 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="text-5xl md:text-7xl font-bold tracking-tight text-gray-900 mb-6"
                  >
                    Transform Files
                    <br />
                    <span className="text-blue-600">
                      Like a Ninja
                    </span>
                  </motion.h2>
                  <motion.p 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="text-lg text-gray-600 max-w-2xl mx-auto"
                  >
                    Convert PDFs, images, and documents instantly. 
                    <span className="text-gray-900 font-medium"> Fast, secure, and 100% private.</span>
                  </motion.p>
                </div>

                <DropZone onFileUpload={handleFileUpload} />

                {/* Supported formats */}
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.4 }}
                  className="mt-12 text-center"
                >
                  <p className="text-sm text-gray-500 mb-4 font-medium">Supported Formats</p>
                  <div className="flex flex-wrap justify-center gap-2">
                    {['PDF', 'DOCX', 'TXT', 'JPG', 'PNG', 'WEBP', 'TIFF'].map((format, i) => (
                      <motion.span
                        key={format}
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.5 + i * 0.05 }}
                        className="px-3 py-1.5 bg-gray-100 border border-gray-200 rounded-lg text-sm font-medium text-gray-700"
                      >
                        {format}
                      </motion.span>
                    ))}
                  </div>
                </motion.div>

                {/* Conversion History */}
                {conversions.length > 0 && (
                  <ConversionHistory conversions={conversions} />
                )}
              </motion.div>
            ) : (
              <motion.div
                key="processor"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.4, ease: [0.23, 1, 0.32, 1] }}
              >
                <FileProcessor 
                  file={uploadedFile} 
                  onComplete={handleConversionComplete}
                  onReset={handleReset}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </main>

        {/* Footer */}
        <footer className="border-t border-gray-200 mt-20">
          <div className="max-w-6xl mx-auto px-6 py-6 text-center">
            <p className="text-sm text-gray-500">
              Made by <span className="font-medium text-gray-900">Aayush Shrestha</span>
            </p>
          </div>
        </footer>
      </div>
    </div>
  );
}