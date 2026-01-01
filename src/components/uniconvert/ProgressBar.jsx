import React from 'react';
import { motion } from 'framer-motion';
import { Loader2 } from 'lucide-react';

export default function ProgressBar({ progress, operation }) {
  return (
    <div className="space-y-6">
      {/* Operation Label */}
      <div className="flex items-center justify-center gap-3">
        <Loader2 className="w-5 h-5 text-[#0066FF] animate-spin" />
        <span className="text-sm font-medium text-gray-600">{operation}</span>
      </div>

      {/* Progress Container */}
      <div className="space-y-3">
        {/* Progress Bar */}
        <div className="relative h-2 bg-gray-100 rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            className="absolute inset-y-0 left-0 bg-[#0066FF] rounded-full"
          />
          {/* Shimmer effect */}
          <motion.div
            animate={{
              x: ['-100%', '200%'],
            }}
            transition={{
              duration: 1.5,
              repeat: Infinity,
              ease: "linear",
            }}
            className="absolute inset-0 w-1/2 bg-gradient-to-r from-transparent via-white/30 to-transparent"
          />
        </div>

        {/* Percentage */}
        <div className="flex items-center justify-center">
          <motion.span
            key={progress}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl font-bold text-gray-900 tabular-nums"
          >
            {progress}%
          </motion.span>
        </div>

        {/* Status Messages */}
        <div className="text-center">
          <motion.p
            key={progress}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-sm text-gray-400"
          >
            {progress < 30 && "Analyzing file structure..."}
            {progress >= 30 && progress < 60 && "Processing content..."}
            {progress >= 60 && progress < 90 && "Generating output..."}
            {progress >= 90 && progress < 100 && "Finalizing..."}
            {progress === 100 && "Complete! Downloading..."}
          </motion.p>
        </div>
      </div>
    </div>
  );
}