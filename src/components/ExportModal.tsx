import React, { useState } from 'react';
import { AnalysisResult, LanguageCode } from '../types';
import { translations } from '../translations';
import { jsPDF } from 'jspdf';
import { Document, Packer, Paragraph, TextRun, HeadingLevel } from 'docx';
import { FileText, Download, X, CheckCircle2 } from 'lucide-react';

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  data: AnalysisResult;
  videoName: string;
  language: LanguageCode;
  darkMode: boolean;
}

export const ExportModal: React.FC<ExportModalProps> = ({
  isOpen,
  onClose,
  data,
  videoName,
  language,
  darkMode,
}) => {
  const t = translations[language];
  const [selectedFormat, setSelectedFormat] = useState<'TXT' | 'DOCX' | 'CSV' | 'PDF'>('TXT');
  const [exporting, setExporting] = useState(false);
  const [exportSuccess, setExportSuccess] = useState(false);

  if (!isOpen) return null;

  const baseFileName = (videoName || 'YouTube_AI_Titles').replace(/\.[^/.]+$/, "");

  const handleExport = async () => {
    setExporting(true);
    setExportSuccess(false);

    try {
      if (selectedFormat === 'TXT') {
        exportTXT();
      } else if (selectedFormat === 'CSV') {
        exportCSV();
      } else if (selectedFormat === 'PDF') {
        exportPDF();
      } else if (selectedFormat === 'DOCX') {
        await exportDOCX();
      }

      setExporting(false);
      setExportSuccess(true);
      setTimeout(() => {
        setExportSuccess(false);
        onClose();
      }, 1500);
    } catch (err) {
      console.error("Export error:", err);
      setExporting(false);
    }
  };

  const exportTXT = () => {
    let content = `=================================================\n`;
    content += `YOUTUBE AI TITLE GENERATOR - EXPORT REPORT\n`;
    content += `Video File: ${videoName}\n`;
    content += `Date: ${new Date().toLocaleDateString()}\n`;
    content += `=================================================\n\n`;

    content += `--- GENERATED TITLES (TOTAL ${data.titles.length}) ---\n\n`;
    data.titles.forEach((item, i) => {
      content += `${i + 1}. ${item.title}\n`;
      content += `   Category: ${item.category.toUpperCase()} | SEO Score: ${item.seoScore}/100 | Clickability: ${item.clickabilityScore}% | Volume: ${item.searchVolume}\n\n`;
    });

    content += `\n--- SEO DESCRIPTION ---\n`;
    content += data.description + `\n\n`;

    content += `--- YOUTUBE TAGS ---\n`;
    content += data.tags.join(', ') + `\n\n`;

    content += `--- HASHTAGS ---\n`;
    content += data.hashtags.join(' ') + `\n\n`;

    downloadFile(content, `${baseFileName}_YouTube_Titles.txt`, 'text/plain');
  };

  const exportCSV = () => {
    let csvContent = `Index,Title,Category,SEO Score,Clickability Score,Search Volume,Competition,Suggested Category\n`;
    data.titles.forEach((item, i) => {
      const cleanTitle = `"${item.title.replace(/"/g, '""')}"`;
      csvContent += `${i + 1},${cleanTitle},${item.category},${item.seoScore},${item.clickabilityScore},${item.searchVolume},${item.competition},"${item.suggestedCategory}"\n`;
    });

    downloadFile(csvContent, `${baseFileName}_YouTube_Titles.csv`, 'text/csv');
  };

  const exportPDF = () => {
    const doc = new jsPDF();
    let y = 15;

    doc.setFontSize(16);
    doc.text("YouTube AI Title Generator Report", 14, y);
    y += 10;

    doc.setFontSize(10);
    doc.text(`Video File: ${videoName}`, 14, y);
    y += 6;
    doc.text(`Total Generated Titles: ${data.titles.length}`, 14, y);
    y += 10;

    doc.setFontSize(12);
    doc.text("Generated YouTube Titles:", 14, y);
    y += 8;

    doc.setFontSize(9);
    data.titles.slice(0, 35).forEach((item, idx) => {
      if (y > 270) {
        doc.addPage();
        y = 15;
      }
      const titleLine = `${idx + 1}. ${item.title.substring(0, 80)}`;
      doc.text(titleLine, 14, y);
      y += 6;
    });

    doc.save(`${baseFileName}_YouTube_Titles.pdf`);
  };

  const exportDOCX = async () => {
    const doc = new Document({
      sections: [
        {
          properties: {},
          children: [
            new Paragraph({
              text: "YouTube AI Title Generator Report",
              heading: HeadingLevel.HEADING_1,
            }),
            new Paragraph({
              text: `Video File: ${videoName}`,
              heading: HeadingLevel.HEADING_3,
            }),
            new Paragraph({ text: "" }),
            new Paragraph({
              text: "Generated Titles:",
              heading: HeadingLevel.HEADING_2,
            }),
            ...data.titles.map(
              (item, i) =>
                new Paragraph({
                  children: [
                    new TextRun({ text: `${i + 1}. `, bold: true }),
                    new TextRun({ text: item.title }),
                    new TextRun({
                      text: `  [SEO: ${item.seoScore}/100 | CTR: ${item.clickabilityScore}% | Vol: ${item.searchVolume}]`,
                      italics: true,
                    }),
                  ],
                })
            ),
            new Paragraph({ text: "" }),
            new Paragraph({
              text: "SEO Description:",
              heading: HeadingLevel.HEADING_2,
            }),
            new Paragraph({ text: data.description }),
            new Paragraph({ text: "" }),
            new Paragraph({
              text: "YouTube Tags:",
              heading: HeadingLevel.HEADING_2,
            }),
            new Paragraph({ text: data.tags.join(", ") }),
          ],
        },
      ],
    });

    const blob = await Packer.toBlob(doc);
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `${baseFileName}_YouTube_Titles.docx`;
    link.click();
  };

  const downloadFile = (content: string, fileName: string, mimeType: string) => {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = fileName;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in">
      <div className={`w-full max-w-md p-6 rounded-2xl border shadow-2xl transition-all ${
        darkMode ? 'bg-slate-900 border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-800'
      }`}>
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div className="flex items-center space-x-2">
            <Download className="w-5 h-5 text-red-500" />
            <h3 className="font-bold text-base">{t.exportResults}</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Format Selector Grid */}
        <div className="grid grid-cols-2 gap-3 my-6">
          {[
            { id: 'TXT', name: t.exportTxt, icon: FileText, desc: 'Plain text format' },
            { id: 'DOCX', name: t.exportDocx, icon: FileText, desc: 'Microsoft Word format' },
            { id: 'CSV', name: t.exportCsv, icon: FileText, desc: 'Spreadsheet / Excel format' },
            { id: 'PDF', name: t.exportPdf, icon: FileText, desc: 'PDF Document format' },
          ].map((fmt) => (
            <button
              key={fmt.id}
              onClick={() => setSelectedFormat(fmt.id as any)}
              className={`p-3 text-left rounded-xl border transition-all ${
                selectedFormat === fmt.id
                  ? 'border-red-500 bg-red-500/10 text-red-500 font-bold'
                  : darkMode
                  ? 'border-slate-800 bg-slate-800/50 hover:bg-slate-800 text-slate-300'
                  : 'border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700'
              }`}
            >
              <div className="font-bold text-sm">{fmt.id}</div>
              <div className="text-[11px] opacity-75">{fmt.desc}</div>
            </button>
          ))}
        </div>

        {/* Export Action Button */}
        <button
          onClick={handleExport}
          disabled={exporting}
          className="w-full py-3 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-sm shadow-lg shadow-red-600/30 flex items-center justify-center space-x-2 transition-all"
        >
          {exportSuccess ? (
            <>
              <CheckCircle2 className="w-5 h-5 text-white" />
              <span>Export Complete!</span>
            </>
          ) : (
            <>
              <Download className="w-5 h-5" />
              <span>{exporting ? 'Generating file...' : `Download ${selectedFormat} File`}</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};
