import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { RefreshCw, Maximize2, Minimize2, ChevronRight, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

const formats = ['JPG', 'PNG', 'WEBP', 'TIFF'];

const FormatButton = ({ format, selected, onClick }) => (
  <motion.button
    whileHover={{ scale: 1.02 }}
    whileTap={{ scale: 0.98 }}
    onClick={onClick}
    className={`px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${
      selected 
        ? 'bg-[#0066FF] text-white shadow-lg shadow-blue-500/25' 
        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
    }`}
  >
    {format}
  </motion.button>
);

const OptionSection = ({ icon: Icon, title, accent, children, defaultOpen = false }) => {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  
  return (
    <div className="border border-gray-100 rounded-2xl overflow-hidden">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center gap-4 p-4 text-left hover:bg-gray-50 transition-colors"
      >
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${accent}`}>
          <Icon className="w-4 h-4" />
        </div>
        <span className="flex-1 font-semibold text-gray-900">{title}</span>
        <ChevronRight className={`w-5 h-5 text-gray-300 transition-transform ${isOpen ? 'rotate-90' : ''}`} />
      </button>
      
      {isOpen && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          className="border-t border-gray-100 p-4 bg-gray-50"
        >
          {children}
        </motion.div>
      )}
    </div>
  );
};

export default function ImageOptions({ file, onConvert }) {
  const [selectedFormat, setSelectedFormat] = useState('PNG');
  const [width, setWidth] = useState('');
  const [height, setHeight] = useState('');
  const [dpi, setDpi] = useState(300);
  const [compressionMode, setCompressionMode] = useState('quality'); // 'quality' or 'size'
  const [quality, setQuality] = useState([85]);

  const handleConvert = (operation, additionalOptions = {}) => {
    onConvert(operation, {
      format: selectedFormat,
      width: width || null,
      height: height || null,
      dpi,
      compressionMode,
      quality: quality[0],
      ...additionalOptions
    });
  };

  return (
    <div className="space-y-3">
      {/* Format Conversion */}
      <OptionSection 
        icon={RefreshCw} 
        title="Convert Format" 
        accent="bg-violet-50 text-violet-600"
        defaultOpen={true}
      >
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {formats.map(format => (
              <FormatButton
                key={format}
                format={format}
                selected={selectedFormat === format}
                onClick={() => setSelectedFormat(format)}
              />
            ))}
          </div>
          <Button
            onClick={() => handleConvert(`Convert to ${selectedFormat}`)}
            className="w-full bg-[#0066FF] hover:bg-[#0052CC] text-white rounded-xl h-11"
          >
            Convert to {selectedFormat}
          </Button>
        </div>
      </OptionSection>

      {/* Resolution Control */}
      <OptionSection 
        icon={Maximize2} 
        title="Resize & DPI" 
        accent="bg-cyan-50 text-cyan-600"
      >
        <div className="space-y-4">
          {/* Dimensions */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label className="text-xs text-gray-500">Width (px)</Label>
              <Input
                type="number"
                placeholder="Auto"
                value={width}
                onChange={(e) => setWidth(e.target.value)}
                className="h-10 rounded-xl border-gray-200"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-xs text-gray-500">Height (px)</Label>
              <Input
                type="number"
                placeholder="Auto"
                value={height}
                onChange={(e) => setHeight(e.target.value)}
                className="h-10 rounded-xl border-gray-200"
              />
            </div>
          </div>

          {/* DPI Slider */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label className="text-xs text-gray-500">DPI (Dots Per Inch)</Label>
              <span className="text-sm font-semibold text-gray-900">{dpi}</span>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-xs text-gray-400">72</span>
              <Slider
                value={[dpi]}
                onValueChange={(val) => setDpi(val[0])}
                min={72}
                max={600}
                step={1}
                className="flex-1"
              />
              <span className="text-xs text-gray-400">600</span>
            </div>
            <div className="flex gap-2">
              {[72, 150, 300, 600].map(preset => (
                <button
                  key={preset}
                  onClick={() => setDpi(preset)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                    dpi === preset 
                      ? 'bg-gray-900 text-white' 
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>

          <Button
            onClick={() => handleConvert('Resize Image')}
            className="w-full bg-[#0066FF] hover:bg-[#0052CC] text-white rounded-xl h-11"
          >
            Apply Resize
          </Button>
        </div>
      </OptionSection>

      {/* Compression */}
      <OptionSection 
        icon={Minimize2} 
        title="Compress" 
        accent="bg-amber-50 text-amber-600"
      >
        <div className="space-y-4">
          {/* Mode Toggle */}
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => setCompressionMode('quality')}
              className={`flex items-center justify-center gap-2 px-4 py-3 rounded-xl font-medium transition-all ${
                compressionMode === 'quality'
                  ? 'bg-gray-900 text-white'
                  : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
              }`}
            >
              {compressionMode === 'quality' && <Check className="w-4 h-4" />}
              High Quality
            </button>
            <button
              onClick={() => setCompressionMode('size')}
              className={`flex items-center justify-center gap-2 px-4 py-3 rounded-xl font-medium transition-all ${
                compressionMode === 'size'
                  ? 'bg-gray-900 text-white'
                  : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
              }`}
            >
              {compressionMode === 'size' && <Check className="w-4 h-4" />}
              Small Size
            </button>
          </div>

          {/* Quality Slider */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label className="text-xs text-gray-500">Quality Level</Label>
              <span className="text-sm font-semibold text-gray-900">{quality[0]}%</span>
            </div>
            <Slider
              value={quality}
              onValueChange={setQuality}
              min={10}
              max={100}
              step={5}
              className="flex-1"
            />
          </div>

          <Button
            onClick={() => handleConvert('Compress Image')}
            className="w-full bg-[#0066FF] hover:bg-[#0052CC] text-white rounded-xl h-11"
          >
            Compress Image
          </Button>
        </div>
      </OptionSection>
    </div>
  );
}