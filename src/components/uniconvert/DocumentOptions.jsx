import React from 'react';
import { motion } from 'framer-motion';
import { FileText, ChevronRight } from 'lucide-react';

const OptionCard = ({ icon: Icon, title, description, accent, onClick }) => (
  <motion.button
    whileHover={{ scale: 1.01, x: 4 }}
    whileTap={{ scale: 0.99 }}
    onClick={onClick}
    className="w-full flex items-center gap-4 p-4 rounded-2xl border border-gray-100 hover:border-gray-200 hover:bg-gray-50 transition-all text-left group"
  >
    <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${accent}`}>
      <Icon className="w-5 h-5" />
    </div>
    <div className="flex-1 min-w-0">
      <h4 className="font-semibold text-gray-900">{title}</h4>
      <p className="text-sm text-gray-400 truncate">{description}</p>
    </div>
    <ChevronRight className="w-5 h-5 text-gray-300 group-hover:translate-x-1 transition-transform" />
  </motion.button>
);

export default function DocumentOptions({ file, onConvert }) {
  const extension = file.name.split('.').pop().toLowerCase();

  return (
    <div className="space-y-3">
      <OptionCard
        icon={FileText}
        title="Convert to PDF"
        description="Standard PDF format"
        accent="bg-red-50 text-red-600"
        onClick={() => onConvert('Convert to PDF')}
      />

      {extension === 'docx' && (
        <OptionCard
          icon={FileText}
          title="Extract Text"
          description="Plain text extraction"
          accent="bg-gray-100 text-gray-600"
          onClick={() => onConvert('Extract Text')}
        />
      )}
    </div>
  );
}