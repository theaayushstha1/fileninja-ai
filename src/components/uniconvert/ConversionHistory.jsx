import React from 'react';
import { motion } from 'framer-motion';
import { CheckCircle, Clock } from 'lucide-react';
import moment from 'moment';

export default function ConversionHistory({ conversions }) {
  if (!conversions || conversions.length === 0) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 }}
      className="mt-16"
    >
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-medium text-gray-400 flex items-center gap-2">
          <Clock className="w-4 h-4" />
          Recent conversions
        </h3>
      </div>

      <div className="space-y-2">
        {conversions.map((conversion, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 }}
            className="flex items-center gap-3 px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl"
          >
            <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-700 truncate">
                {conversion.originalName}
              </p>
              <p className="text-xs text-gray-400">
                {conversion.operation} → {conversion.outputName}
              </p>
            </div>
            <span className="text-xs text-gray-400 shrink-0">
              {moment(conversion.timestamp).fromNow()}
            </span>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}