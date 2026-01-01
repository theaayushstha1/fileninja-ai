import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { FileJson, FileText, Scissors, Layers, ChevronRight, Upload, FileType } from 'lucide-react';
import { Button } from '@/components/ui/button';

const OptionCard = ({ icon: Icon, title, description, accent, onClick, disabled }) => (
  <motion.button
    whileHover={{ scale: disabled ? 1 : 1.01, x: disabled ? 0 : 4 }}
    whileTap={{ scale: disabled ? 1 : 0.99 }}
    onClick={onClick}
    disabled={disabled}
    className={`w-full flex items-center gap-4 p-4 rounded-2xl border transition-all text-left group ${
      disabled 
        ? 'border-gray-100 bg-gray-50 opacity-50 cursor-not-allowed' 
        : 'border-gray-100 hover:border-gray-200 hover:bg-gray-50'
    }`}
  >
    <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${accent}`}>
      <Icon className="w-5 h-5" />
    </div>
    <div className="flex-1 min-w-0">
      <h4 className="font-semibold text-gray-900">{title}</h4>
      <p className="text-sm text-gray-400 truncate">{description}</p>
    </div>
    <ChevronRight className={`w-5 h-5 text-gray-300 transition-transform ${!disabled && 'group-hover:translate-x-1'}`} />
  </motion.button>
);

export default function PDFOptions({ file, onConvert }) {
  const [mergeFiles, setMergeFiles] = useState([file]);
  const [showMergeUpload, setShowMergeUpload] = useState(false);

  const handleMergeFileAdd = (e) => {
    const files = Array.from(e.target.files);
    setMergeFiles(prev => [...prev, ...files]);
  };

  return (
    <div className="space-y-3">
      <OptionCard
        icon={FileJson}
        title="Extract to JSON"
        description="Extract text, tables & structure"
        accent="bg-emerald-50 text-emerald-600"
        onClick={() => onConvert('PDF to JSON')}
      />

      <OptionCard
        icon={FileText}
        title="Convert to DOCX"
        description="Editable Word document"
        accent="bg-blue-50 text-blue-600"
        onClick={() => onConvert('PDF to DOCX')}
      />

      <OptionCard
        icon={FileType}
        title="Generate Summary"
        description="AI executive summary (TXT)"
        accent="bg-indigo-50 text-indigo-600"
        onClick={() => onConvert('Generate Summary')}
      />

      <OptionCard
        icon={Scissors}
        title="Split PDF"
        description="Separate into individual pages"
        accent="bg-amber-50 text-amber-600"
        onClick={() => onConvert('Split PDF')}
      />

      {/* Merge PDF Section */}
      <div className="border border-gray-100 rounded-2xl overflow-hidden">
        <motion.button
          whileHover={{ backgroundColor: 'rgba(249, 250, 251, 1)' }}
          onClick={() => setShowMergeUpload(!showMergeUpload)}
          className="w-full flex items-center gap-4 p-4 text-left"
        >
          <div className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0 bg-purple-50 text-purple-600">
            <Layers className="w-5 h-5" />
          </div>
          <div className="flex-1 min-w-0">
            <h4 className="font-semibold text-gray-900">Merge PDFs</h4>
            <p className="text-sm text-gray-400">Combine multiple PDFs into one</p>
          </div>
          <ChevronRight className={`w-5 h-5 text-gray-300 transition-transform ${showMergeUpload ? 'rotate-90' : ''}`} />
        </motion.button>

        {showMergeUpload && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="border-t border-gray-100 p-4 bg-gray-50"
          >
            <div className="space-y-3">
              {/* File list */}
              <div className="space-y-2">
                {mergeFiles.map((f, i) => (
                  <div key={i} className="flex items-center gap-3 px-3 py-2 bg-white rounded-xl border border-gray-100">
                    <span className="w-6 h-6 bg-gray-100 rounded-lg flex items-center justify-center text-xs font-medium text-gray-500">
                      {i + 1}
                    </span>
                    <span className="text-sm text-gray-700 truncate flex-1">{f.name}</span>
                    {i > 0 && (
                      <button
                        onClick={() => setMergeFiles(prev => prev.filter((_, idx) => idx !== i))}
                        className="text-gray-400 hover:text-red-500 transition-colors"
                      >
                        ×
                      </button>
                    )}
                  </div>
                ))}
              </div>

              {/* Add more files */}
              <label className="flex items-center justify-center gap-2 px-4 py-3 border-2 border-dashed border-gray-200 rounded-xl cursor-pointer hover:border-gray-300 hover:bg-white transition-all">
                <Upload className="w-4 h-4 text-gray-400" />
                <span className="text-sm font-medium text-gray-500">Add more PDFs</span>
                <input
                  type="file"
                  accept=".pdf"
                  multiple
                  onChange={handleMergeFileAdd}
                  className="hidden"
                />
              </label>

              {/* Merge button */}
              <Button
                onClick={() => onConvert('Merge PDFs', { files: mergeFiles })}
                disabled={mergeFiles.length < 2}
                className="w-full bg-[#0066FF] hover:bg-[#0052CC] text-white rounded-xl h-12"
              >
                Merge {mergeFiles.length} PDFs
              </Button>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}