import React, { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, FileText, Image, File, X, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import * as pdfjsLib from 'pdfjs-dist';
import { Document, Packer, Paragraph, TextRun } from 'docx';
import PDFOptions from './PDFOptions';
import ImageOptions from './ImageOptions';
import DocumentOptions from './DocumentOptions';
import ProgressBar from './ProgressBar';
import { toast } from 'sonner';
import pdfWorker from 'pdfjs-dist/build/pdf.worker.min.mjs?url';

// Local Worker Configuration
pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.min.mjs',
  import.meta.url
).toString();

// Central AI Configuration
const API_KEY = import.meta.env.VITE_OPENAI_API_KEY;

const getFileType = (file) => {
  const extension = file.name.split('.').pop().toLowerCase();
  
  if (extension === 'pdf') return 'pdf';
  if (['jpg', 'jpeg', 'png', 'webp', 'tiff', 'tif'].includes(extension)) return 'image';
  if (['docx', 'doc', 'txt'].includes(extension)) return 'document';
  return 'unknown';
};

const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

const FileIcon = ({ type }) => {
  const icons = {
    pdf: FileText,
    image: Image,
    document: File,
    unknown: File,
  };
  const Icon = icons[type];
  
  const colors = {
    pdf: 'bg-red-50 text-red-500',
    image: 'bg-purple-50 text-purple-500',
    document: 'bg-blue-50 text-blue-500',
    unknown: 'bg-gray-50 text-gray-500',
  };

  return (
    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${colors[type]}`}>
      <Icon className="w-6 h-6" />
    </div>
  );
};

export default function FileProcessor({ file, onComplete, onReset }) {
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [currentOperation, setCurrentOperation] = useState('');
  const [statusLog, setStatusLog] = useState('');
  const [processingStats, setProcessingStats] = useState(null);
  const [startTime, setStartTime] = useState(null);
  const [enableAIStructuring, setEnableAIStructuring] = useState(false);
  const [extractedData, setExtractedData] = useState(null);

  const fileType = useMemo(() => getFileType(file), [file]);
  const fileExtension = useMemo(() => file.name.split('.').pop().toUpperCase(), [file]);

  const updateStatus = (message) => {
    console.log(message);
    setStatusLog(message);
  };

  // Central AI Processing Function
  const processContentWithAI = async (rawText, mode) => {
    // Fallback if no API key
    if (!API_KEY) {
      toast.error('Developer Mode: Please add VITE_OPENAI_API_KEY to your .env file.');
      throw new Error('API_KEY_MISSING');
    }

    const systemPrompts = {
      json: 'Convert this text into nested, snake_case JSON structure. Group related information logically (e.g., contact info, features, sections). Return ONLY valid JSON.',
      docx: 'Refine this text for a professional report. Fix spacing, grammar, and reconstruct the layout structure. Return clear text with markdown-style headers (# for main, ## for sub-sections).',
      summary: 'Provide a high-level executive summary of this document. Focus on key points, main topics, and actionable insights. Keep it concise (3-5 paragraphs max).'
    };

    updateStatus(`Processing with AI (${mode} mode)...`);
    
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${API_KEY}`
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          {
            role: 'system',
            content: systemPrompts[mode]
          },
          {
            role: 'user',
            content: rawText
          }
        ],
        temperature: 0.3
      })
    });

    if (!response.ok) {
      throw new Error(`OpenAI API error: ${response.status}`);
    }

    const data = await response.json();
    const content = data.choices[0].message.content;
    
    // For JSON mode, parse to validate
    if (mode === 'json') {
      return JSON.parse(content);
    }
    
    return content;
  };

  const handleConversion = async (operation, options = {}) => {
    setIsProcessing(true);
    setCurrentOperation(operation);
    setProgress(0);
    setStatusLog('');

    try {
      let outputFilename;
      
      // === PDF TO JSON (Browser-Based with Physics Layout) ===
      if (operation === 'PDF to JSON') {
        updateStatus('Reading PDF file...');
        setProgress(10);
        
        const arrayBuffer = await file.arrayBuffer();
        const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
        const pdf = await loadingTask.promise;
        
        updateStatus(`Processing ${pdf.numPages} pages...`);
        setProgress(25);
        
        const extractedData = {
          pages: [],
          metadata: {
            total_pages: pdf.numPages,
            title: file.name,
            extraction_method: 'coordinate-based'
          }
        };
        
        for (let i = 1; i <= pdf.numPages; i++) {
          updateStatus(`Extracting page ${i} of ${pdf.numPages} (physics-based)...`);
          const page = await pdf.getPage(i);
          const textContent = await page.getTextContent();
          
          // STEP 1: Group by Y-coordinate (Line Snapping)
          const lineGroups = new Map();
          const Y_TOLERANCE = 2;
          
          textContent.items.forEach(item => {
            if (!item.str.trim()) return;
            
            const y = Math.round(item.transform[5]);
            let foundGroup = null;
            
            // Find existing group within tolerance
            for (const [groupY] of lineGroups) {
              if (Math.abs(groupY - y) <= Y_TOLERANCE) {
                foundGroup = groupY;
                break;
              }
            }
            
            const targetY = foundGroup !== null ? foundGroup : y;
            if (!lineGroups.has(targetY)) {
              lineGroups.set(targetY, []);
            }
            
            lineGroups.get(targetY).push({
              text: item.str,
              x: item.transform[4],
              y: item.transform[5],
              width: item.width,
              height: item.height,
              fontName: item.fontName
            });
          });
          
          // STEP 2: Sort lines top to bottom, items left to right
          const sortedLines = Array.from(lineGroups.entries())
            .sort((a, b) => b[0] - a[0]) // Top to bottom (higher Y first)
            .map(([y, items]) => {
              items.sort((a, b) => a.x - b.x); // Left to right
              return { y, items };
            });
          
          // STEP 3: Reconstruct text with spacing algorithm
          const rows = sortedLines.map(line => {
            let reconstructedText = '';
            let prevItem = null;
            
            // Estimate average character width from first item
            const firstItem = line.items[0];
            const avgCharWidth = firstItem ? firstItem.width / firstItem.text.length : 8;
            
            line.items.forEach(item => {
              if (prevItem) {
                const prevEndX = prevItem.x + prevItem.width;
                const gap = item.x - prevEndX;
                
                // Rule C: Overlap (bold rendering artifact)
                if (gap < 0) {
                  // Skip, likely duplicate
                  return;
                }
                // Rule B: Large gap = Tab/Column
                else if (gap > avgCharWidth * 4) {
                  reconstructedText += '\t';
                }
                // Rule A: Normal gap = Space
                else if (gap > avgCharWidth * 0.2) {
                  reconstructedText += ' ';
                }
                // Otherwise: Direct concatenation
              }
              
              reconstructedText += item.text;
              prevItem = item;
            });
            
            return {
              y: Math.round(line.y),
              text: reconstructedText,
              item_count: line.items.length
            };
          });
          
          extractedData.pages.push({
            page: i,
            rows
          });
          
          setProgress(25 + (i / pdf.numPages) * 60);
        }
        
        // Store extracted data for potential AI processing
        setExtractedData(extractedData);
        
        updateStatus('Generating JSON file...');
        setProgress(90);
        
        outputFilename = file.name.replace('.pdf', '.json');
        
        // If AI Enhancement is enabled, process with OpenAI
        let finalData = extractedData;
        if (enableAIStructuring) {
          try {
            updateStatus('Applying AI enhancement...');
            setProgress(92);
            
            // Extract all text from pages
            const rawText = extractedData.pages
              .map(page => page.rows.map(row => row.text).join('\n'))
              .join('\n\n');
            
            const structuredData = await processContentWithAI(rawText, 'json');
            finalData = {
              ai_structured_content: structuredData,
              raw_extraction: extractedData,
              metadata: {
                ...extractedData.metadata,
                ai_processing: 'enabled',
                processing_mode: 'smart_json'
              }
            };
            
            updateStatus('AI enhancement complete!');
            setProgress(98);
          } catch (error) {
            console.error('AI enhancement error:', error);
            if (error.message !== 'API_KEY_MISSING') {
              toast.error(`AI processing failed: ${error.message}`);
            }
            // Fall back to standard extraction
            finalData = extractedData;
          }
        }
        
        const jsonStr = JSON.stringify(finalData, null, 2);
        downloadFile(jsonStr, outputFilename, 'application/json');
        
      // === PDF TO DOCX (Browser-Based with Physics Layout) ===
      } else if (operation === 'PDF to DOCX') {
        updateStatus('Reading PDF file...');
        setProgress(10);
        
        const arrayBuffer = await file.arrayBuffer();
        const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
        const pdf = await loadingTask.promise;
        
        updateStatus(`Extracting text from ${pdf.numPages} pages...`);
        setProgress(25);
        
        const paragraphs = [];
        
        for (let i = 1; i <= pdf.numPages; i++) {
          updateStatus(`Processing page ${i} of ${pdf.numPages} (physics-based)...`);
          const page = await pdf.getPage(i);
          const textContent = await page.getTextContent();
          
          // STEP 1: Group by Y-coordinate (Line Snapping)
          const lineGroups = new Map();
          const Y_TOLERANCE = 2;
          
          textContent.items.forEach(item => {
            if (!item.str.trim()) return;
            
            const y = Math.round(item.transform[5]);
            let foundGroup = null;
            
            for (const [groupY] of lineGroups) {
              if (Math.abs(groupY - y) <= Y_TOLERANCE) {
                foundGroup = groupY;
                break;
              }
            }
            
            const targetY = foundGroup !== null ? foundGroup : y;
            if (!lineGroups.has(targetY)) {
              lineGroups.set(targetY, []);
            }
            
            lineGroups.get(targetY).push({
              text: item.str,
              x: item.transform[4],
              y: item.transform[5],
              width: item.width,
              height: item.height
            });
          });
          
          // STEP 2: Sort and reconstruct
          const sortedLines = Array.from(lineGroups.entries())
            .sort((a, b) => b[0] - a[0])
            .map(([y, items]) => {
              items.sort((a, b) => a.x - b.x);
              return { y, items };
            });
          
          // STEP 3: Create paragraphs with proper spacing
          sortedLines.forEach(line => {
            const textRuns = [];
            let prevItem = null;
            
            const avgCharWidth = line.items[0] ? line.items[0].width / line.items[0].text.length : 8;
            
            line.items.forEach(item => {
              if (prevItem) {
                const prevEndX = prevItem.x + prevItem.width;
                const gap = item.x - prevEndX;
                
                if (gap < 0) {
                  // Overlap - skip
                  return;
                } else if (gap > avgCharWidth * 4) {
                  // Large gap - add tab
                  textRuns.push(new TextRun({ text: '\t' }));
                } else if (gap > avgCharWidth * 0.2) {
                  // Normal space
                  textRuns.push(new TextRun({ text: ' ' }));
                }
              }
              
              textRuns.push(new TextRun({ text: item.text }));
              prevItem = item;
            });
            
            if (textRuns.length > 0) {
              paragraphs.push(new Paragraph({
                children: textRuns,
                spacing: { after: 100 }
              }));
            }
          });
          
          // Page break between pages (except last)
          if (i < pdf.numPages) {
            paragraphs.push(new Paragraph({
              children: [new TextRun({ text: '', break: 1 })],
              spacing: { after: 200 }
            }));
          }
          
          setProgress(25 + (i / pdf.numPages) * 50);
        }
        
        updateStatus('Creating DOCX document...');
        setProgress(80);
        
        let finalParagraphs = paragraphs;
        
        // If AI Enhancement is enabled, refine the text
        if (enableAIStructuring) {
          try {
            updateStatus('Applying AI enhancement to document...');
            setProgress(82);
            
            // Extract raw text
            const rawText = paragraphs
              .map(p => p.properties.children?.map(child => child.text || '').join('') || '')
              .join('\n');
            
            const refinedText = await processContentWithAI(rawText, 'docx');
            
            // Convert refined text (with markdown headers) to DOCX paragraphs
            finalParagraphs = refinedText.split('\n').map(line => {
              const trimmed = line.trim();
              if (trimmed.startsWith('# ')) {
                return new Paragraph({
                  children: [new TextRun({ text: trimmed.substring(2), bold: true, size: 32 })],
                  spacing: { before: 400, after: 200 }
                });
              } else if (trimmed.startsWith('## ')) {
                return new Paragraph({
                  children: [new TextRun({ text: trimmed.substring(3), bold: true, size: 28 })],
                  spacing: { before: 300, after: 150 }
                });
              } else if (trimmed) {
                return new Paragraph({
                  children: [new TextRun({ text: trimmed })],
                  spacing: { after: 100 }
                });
              } else {
                return new Paragraph({ children: [new TextRun({ text: '' })] });
              }
            });
            
            updateStatus('AI enhancement complete!');
            setProgress(88);
          } catch (error) {
            console.error('AI enhancement error:', error);
            if (error.message !== 'API_KEY_MISSING') {
              toast.error(`AI processing failed: ${error.message}`);
            }
            // Fall back to standard paragraphs
          }
        }
        
        const doc = new Document({
          sections: [{
            properties: {},
            children: finalParagraphs
          }]
        });
        
        const blob = await Packer.toBlob(doc);
        outputFilename = file.name.replace('.pdf', '.docx');
        downloadBlob(blob, outputFilename);
        
      // === SPLIT PDF (Not supported client-side) ===
      } else if (operation === 'Split PDF' || operation === 'Merge PDFs') {
        throw new Error('PDF split/merge requires specialized libraries not available in browser. Try using a dedicated tool like PDFtk or iLovePDF.');
        
      // === IMAGE CONVERSION (Browser-Based with Canvas) ===
      } else if (operation.includes('Convert to') || operation === 'Resize Image' || operation === 'Compress Image') {
        updateStatus('Loading image...');
        setProgress(10);
        
        const img = new window.Image();
        const imageUrl = URL.createObjectURL(file);
        
        await new Promise((resolve, reject) => {
          img.onload = resolve;
          img.onerror = () => reject(new Error('Failed to load image'));
          img.src = imageUrl;
        });
        
        updateStatus('Processing image...');
        setProgress(40);
        
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        
        // Calculate dimensions
        const targetWidth = options.width ? parseInt(options.width) : img.width;
        const targetHeight = options.height ? parseInt(options.height) : img.height;
        
        canvas.width = targetWidth;
        canvas.height = targetHeight;
        
        // Draw image
        ctx.drawImage(img, 0, 0, targetWidth, targetHeight);
        URL.revokeObjectURL(imageUrl);
        
        updateStatus('Converting format...');
        setProgress(70);
        
        // Convert to target format
        const format = options.format || 'PNG';
        const mimeType = format === 'JPG' ? 'image/jpeg' : `image/${format.toLowerCase()}`;
        const quality = (options.quality || 85) / 100;
        
        canvas.toBlob((blob) => {
          if (blob) {
            updateStatus('Downloading...');
            setProgress(90);
            
            outputFilename = file.name.replace(/\.[^.]+$/, `.${format.toLowerCase()}`);
            downloadBlob(blob, outputFilename);
            
            setProgress(100);
            setTimeout(() => {
              onComplete({
                originalName: file.name,
                operation,
                outputName: outputFilename,
                timestamp: new Date(),
              });
            }, 500);
          }
        }, mimeType, quality);
        
        return; // Exit early for image processing
        
      // === GENERATE SUMMARY ===
      } else if (operation === 'Generate Summary') {
        if (!enableAIStructuring) {
          throw new Error('Summary generation requires AI Enhancement to be enabled.');
        }
        
        updateStatus('Reading PDF file...');
        setProgress(10);
        
        const arrayBuffer = await file.arrayBuffer();
        const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
        const pdf = await loadingTask.promise;
        
        updateStatus('Extracting text...');
        setProgress(30);
        
        let fullText = '';
        for (let i = 1; i <= pdf.numPages; i++) {
          const page = await pdf.getPage(i);
          const textContent = await page.getTextContent();
          const pageText = textContent.items.map(item => item.str).join(' ');
          fullText += pageText + '\n\n';
          setProgress(30 + (i / pdf.numPages) * 40);
        }
        
        updateStatus('Generating AI summary...');
        setProgress(75);
        
        const summary = await processContentWithAI(fullText, 'summary');
        
        updateStatus('Creating summary file...');
        setProgress(95);
        
        outputFilename = file.name.replace('.pdf', '_summary.txt');
        downloadFile(summary, outputFilename, 'text/plain');
        
      // === DOCUMENT TO PDF (Not fully supported) ===
      } else if (operation === 'Convert to PDF') {
        throw new Error('Document to PDF conversion requires server-side processing. Try using Google Docs or LibreOffice instead.');
      }
      
      setProgress(100);
      updateStatus('Complete!');
      
      setTimeout(() => {
        onComplete({
          originalName: file.name,
          operation,
          outputName: outputFilename,
          timestamp: new Date(),
        });
      }, 500);
      
    } catch (error) {
      console.error('Conversion error:', error);
      updateStatus(`Error: ${error.message}`);
      alert(`Conversion failed: ${error.message}`);
      setIsProcessing(false);
      setProgress(0);
    }
  };
  
  const downloadFile = (content, filename, type) => {
    const blob = new Blob([content], { type });
    downloadBlob(blob, filename);
  };
  
  const downloadBlob = (blob, filename) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-4xl mx-auto">
      {/* Back Button */}
      <motion.button
        initial={{ opacity: 0, x: -10 }}
        animate={{ opacity: 1, x: 0 }}
        onClick={onReset}
        className="flex items-center gap-2 text-gray-600 hover:text-blue-600 transition-colors mb-6 group text-sm font-medium"
      >
        <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
        Back to Upload
      </motion.button>

      {/* File Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white border border-gray-200 rounded-2xl p-6 md:p-8 shadow-sm"
        style={{ boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)' }}
      >
        {/* File Info Header */}
        <div className="flex items-start gap-4 mb-8">
          <FileIcon type={fileType} />
          <div className="flex-1 min-w-0">
            <h3 className="text-xl font-bold text-gray-900 truncate">{file.name}</h3>
            <div className="flex items-center gap-3 mt-2 text-sm text-gray-600">
              <span>{formatFileSize(file.size)}</span>
              <span>•</span>
              <span className="uppercase font-medium">{fileExtension}</span>
            </div>
          </div>
          <button
            onClick={onReset}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-gray-400 hover:text-gray-600" />
          </button>
        </div>

        {/* Processing State with Terminal Log */}
        {isProcessing ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="py-6 space-y-4"
          >
            <ProgressBar progress={progress} operation={currentOperation} />
            
            {/* Terminal Log */}
            {statusLog && (
              <div className="mt-6 p-4 bg-black rounded border border-gray-700">
                <div className="flex items-center gap-2 mb-3">
                  <div className="flex gap-1.5">
                    <div className="w-2 h-2 bg-red-500" />
                    <div className="w-2 h-2 bg-yellow-500" />
                    <div className="w-2 h-2 bg-green-500" />
                  </div>
                  <span className="mono text-xs text-gray-600 tracking-wider">// PROCESS LOG</span>
                </div>
                <p className="mono text-xs text-green-400 tracking-wide">
                  <span className="text-gray-500">$</span> {statusLog}
                </p>
              </div>
            )}
          </motion.div>
        ) : processingStats ? (
          /* Data Preview HUD */
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="space-y-6"
          >
            {/* Stats Grid */}
            <div className="grid grid-cols-3 gap-4 p-4 bg-black/50 rounded border border-gray-700">
              <div>
                <p className="mono text-xs text-gray-600 mb-1 tracking-wider">PAGES</p>
                <p className="mono text-2xl font-bold text-white tabular-nums">{processingStats.pages || '—'}</p>
              </div>
              <div>
                <p className="mono text-xs text-gray-600 mb-1 tracking-wider">LINES</p>
                <p className="mono text-2xl font-bold text-white tabular-nums">{processingStats.lines || '—'}</p>
              </div>
              <div>
                <p className="mono text-xs text-gray-600 mb-1 tracking-wider">TIME</p>
                <p className="mono text-2xl font-bold text-white tabular-nums">{processingStats.time || '—'}s</p>
              </div>
            </div>

            {/* Download Actions - Technical Triggers */}
            <div className="grid grid-cols-2 gap-4">
              <motion.button
                whileHover={{ scale: 1.01, boxShadow: '0 0 20px rgba(255,255,255,0.3)' }}
                whileTap={{ scale: 0.99 }}
                className="p-5 bg-black text-white border border-white rounded hover:bg-gray-950 transition-all duration-200"
              >
                <div className="mono text-sm font-bold mb-1 tracking-widest">[ DOWNLOAD .JSON DATA ]</div>
                <div className="mono text-xs text-gray-500">// Raw extraction output</div>
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.01, boxShadow: '0 0 20px rgba(255,255,255,0.3)' }}
                whileTap={{ scale: 0.99 }}
                className="p-5 bg-white text-black border border-white rounded hover:bg-gray-100 transition-all duration-200"
              >
                <div className="mono text-sm font-bold mb-1 tracking-widest">[ GENERATE .DOCX REPORT ]</div>
                <div className="mono text-xs text-gray-600">// Formatted document</div>
              </motion.button>
            </div>
          </motion.div>
        ) : (
          <>
            {/* Global AI Enhancement Toggle */}
            <div className="mb-6 p-4 bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200 rounded-xl">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Sparkles className="w-5 h-5 text-blue-600" />
                  <div>
                    <h4 className="text-sm font-semibold text-gray-900 flex items-center gap-2">
                      Enable AI Enhancement
                    </h4>
                    <p className="text-xs text-gray-600 mt-1">
                      Smart structuring for JSON, refined text for DOCX, and executive summaries
                    </p>
                  </div>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={enableAIStructuring}
                    onChange={(e) => setEnableAIStructuring(e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                </label>
              </div>
              {enableAIStructuring && !API_KEY && (
                <div className="mt-3 text-xs text-orange-700 bg-orange-50 border border-orange-200 rounded px-3 py-2">
                  ⚠️ API key not configured. Add VITE_OPENAI_API_KEY to your .env file.
                </div>
              )}
            </div>
            
            {/* Conversion Options */}
            <div className="border-t border-gray-200 pt-6">
              <p className="text-sm font-semibold text-gray-900 mb-4">Available Operations</p>
              
              {fileType === 'pdf' && (
                <PDFOptions file={file} onConvert={handleConversion} />
              )}
              
              {fileType === 'image' && (
                <ImageOptions file={file} onConvert={handleConversion} />
              )}
              
              {fileType === 'document' && (
                <DocumentOptions file={file} onConvert={handleConversion} />
              )}
              
              {fileType === 'unknown' && (
                <div className="text-center py-8 mono text-sm text-gray-500 tracking-wide">
                  // UNSUPPORTED FILE PROTOCOL
                </div>
              )}
            </div>
          </>
        )}
      </motion.div>
    </div>
  );
}