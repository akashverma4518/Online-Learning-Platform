import React, { useRef } from 'react';
import { Certificate } from '../types';
import { Award, Download, ShieldCheck, Printer, Sparkles, GraduationCap } from 'lucide-react';
import jsPDF from 'jspdf';

interface CertificateViewProps {
  certificate: Certificate;
  onClose?: () => void;
}

export const CertificateView: React.FC<CertificateViewProps> = ({ certificate, onClose }) => {
  const certRef = useRef<HTMLDivElement>(null);

  const handleDownloadPDF = () => {
    const doc = new jsPDF({
      orientation: 'landscape',
      unit: 'pt',
      format: 'a4',
    });

    const element = certRef.current;
    if (!element) return;

    doc.html(element, {
      callback: function (pdf) {
        pdf.save(`${certificate.certificateNumber}.pdf`);
      },
      x: 20,
      y: 20,
      width: 800,
      windowWidth: 1000,
    });
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
      <div className="glass-panel rounded-3xl max-w-4xl w-full p-6 sm:p-8 shadow-2xl">
        {/* Action Bar */}
        <div className="flex items-center justify-between pb-4 mb-6 border-b border-white/10 dark:border-white/5 print:hidden">
          <div className="flex items-center gap-2">
            <Award className="w-6 h-6 text-amber-500" />
            <h3 className="font-bold text-slate-900 dark:text-white text-lg">Verified Course Certificate</h3>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handlePrint}
              className="px-4 py-2 text-xs font-semibold rounded-xl glass-button text-slate-700 dark:text-slate-300 hover:bg-white/80 dark:hover:bg-slate-800/80 flex items-center gap-2"
            >
              <Printer className="w-4 h-4" />
              <span>Print</span>
            </button>

            <button
              onClick={handleDownloadPDF}
              className="px-5 py-2 text-xs font-semibold rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white shadow-md shadow-indigo-600/20 flex items-center gap-2"
            >
              <Download className="w-4 h-4" />
              <span>Download PDF</span>
            </button>

            {onClose && (
              <button onClick={onClose} className="p-2 text-slate-400 hover:text-white text-sm">
                ✕
              </button>
            )}
          </div>
        </div>

        {/* Certificate Card Content */}
        <div
          ref={certRef}
          className="relative glass-card p-8 sm:p-12 rounded-3xl border-4 border-amber-400/50 text-center shadow-2xl overflow-hidden"
        >
          {/* Decorative Corner Ornaments */}
          <div className="absolute top-4 left-4 w-12 h-12 border-t-2 border-l-2 border-amber-500/60"></div>
          <div className="absolute top-4 right-4 w-12 h-12 border-t-2 border-r-2 border-amber-500/60"></div>
          <div className="absolute bottom-4 left-4 w-12 h-12 border-b-2 border-l-2 border-amber-500/60"></div>
          <div className="absolute bottom-4 right-4 w-12 h-12 border-b-2 border-r-2 border-amber-500/60"></div>

          {/* Logo & Seal Header */}
          <div className="flex flex-col items-center justify-center mb-6">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-amber-500 to-indigo-600 p-0.5 shadow-xl mb-3">
              <div className="w-full h-full bg-slate-900 rounded-[14px] flex items-center justify-center text-amber-500">
                <GraduationCap className="w-9 h-9" />
              </div>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-wider bg-gradient-to-r from-amber-500 via-indigo-400 to-purple-400 bg-clip-text text-transparent uppercase">
              EduFlex Academy
            </h1>
            <p className="text-xs font-semibold uppercase tracking-widest text-slate-400 mt-1">
              Certificate of Completion
            </p>
          </div>

          {/* Recipient text */}
          <p className="text-xs text-slate-400 uppercase tracking-widest my-2">
            This is proudly presented to
          </p>

          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-wide my-4 font-serif">
            {certificate.studentName}
          </h2>

          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 max-w-xl mx-auto leading-relaxed">
            for successfully mastering all course curriculum, practical assignments, and examinations in
          </p>

          <h3 className="text-xl sm:text-2xl font-bold text-indigo-600 dark:text-indigo-400 my-4 max-w-2xl mx-auto">
            "{certificate.courseTitle}"
          </h3>

          <div className="flex flex-wrap items-center justify-around gap-6 pt-8 mt-6 border-t border-white/10 dark:border-white/5 max-w-2xl mx-auto text-left">
            <div>
              <p className="text-[10px] text-slate-400 uppercase font-semibold">Instructor Signature</p>
              <p className="text-sm font-bold text-slate-800 dark:text-slate-200 font-serif italic mt-1">
                {certificate.teacherName}
              </p>
            </div>

            <div className="text-center">
              <div className="w-12 h-12 rounded-full glass-card text-amber-500 flex items-center justify-center mx-auto mb-1">
                <ShieldCheck className="w-7 h-7" />
              </div>
              <p className="text-[10px] text-slate-400 font-bold uppercase">Verified Credential</p>
            </div>

            <div className="text-right">
              <p className="text-[10px] text-slate-400 uppercase font-semibold">Issued Date & ID</p>
              <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 mt-1">
                {new Date(certificate.issuedAt).toLocaleDateString()}
              </p>
              <p className="text-[10px] font-mono text-slate-400">{certificate.certificateNumber}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
