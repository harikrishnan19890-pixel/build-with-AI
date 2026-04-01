import React from 'react';
import { X, AlertTriangle, ShieldAlert, Ban, Info, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { ScanResult } from '../types';

interface BannedPopupProps {
  isOpen: boolean;
  onClose: () => void;
  onViewReport: (scan: ScanResult) => void;
  scan: ScanResult | null;
}

export const BannedPopup: React.FC<BannedPopupProps> = ({ isOpen, onClose, onViewReport, scan }) => {
  if (!scan) return null;

  const isDangerous = scan.classification === 'DANGEROUS';
  const isSuspicious = scan.classification === 'SUSPICIOUS';

  if (!isDangerous && !isSuspicious) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/80 backdrop-blur-md"
          />

          {/* Modal Content */}
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            className="relative w-full max-w-lg bg-surface-container-lowest border border-error/30 rounded-2xl overflow-hidden shadow-2xl shadow-error/20"
          >
            {/* Header / Banner */}
            <div className="bg-error p-6 flex items-center gap-4">
              <div className="bg-white/20 p-3 rounded-full backdrop-blur-sm">
                <Ban className="w-8 h-8 text-white" />
              </div>
              <div>
                <h2 className="text-2xl font-headline font-black text-white uppercase tracking-tighter">Access Restricted</h2>
                <p className="text-white/80 text-xs font-mono uppercase tracking-widest">Neural Firewall Intervention</p>
              </div>
              <button 
                onClick={onClose}
                className="ml-auto p-2 hover:bg-white/10 rounded-full transition-colors text-white"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Body */}
            <div className="p-8">
              <div className="flex items-start gap-4 mb-8">
                <div className="bg-error/10 p-2 rounded border border-error/20 mt-1">
                  <AlertTriangle className="w-5 h-5 text-error" />
                </div>
                <div className="flex-1">
                  <h3 className="text-white font-bold text-lg mb-1">High-Risk Threat Detected</h3>
                  <p className="text-slate-400 text-sm leading-relaxed">
                    Our neural analysis engine has identified malicious patterns associated with this target. 
                    Access has been intercepted to prevent credential theft and data exfiltration.
                  </p>
                </div>
              </div>

              {/* Target Info */}
              <div className="bg-surface-container-low rounded-xl p-4 border border-outline-variant/10 mb-8">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-[10px] text-slate-500 font-mono uppercase tracking-widest">Target Vector</span>
                  <span className="text-[10px] bg-error/20 text-error px-2 py-0.5 rounded font-bold uppercase">Banned</span>
                </div>
                <p className="text-sm font-mono text-white break-all">{scan.target}</p>
              </div>

              {/* Why it's unsafe */}
              <div className="space-y-4 mb-8">
                <h4 className="text-xs font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
                  <Info className="w-3 h-3" />
                  Threat Indicators
                </h4>
                <div className="space-y-2">
                  {scan.explanations.map((exp, i) => (
                    <div key={i} className="flex items-center gap-3 p-3 bg-surface-container-high/50 rounded-lg border border-outline-variant/5">
                      <div className="w-1.5 h-1.5 rounded-full bg-error shadow-[0_0_8px_rgba(255,68,68,0.5)]"></div>
                      <span className="text-xs text-slate-300">{exp}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Actions */}
              <div className="flex flex-col sm:flex-row gap-3">
                <button 
                  onClick={onClose}
                  className="flex-1 bg-error text-white py-3 rounded-lg font-bold text-sm hover:brightness-110 transition-all flex items-center justify-center gap-2"
                >
                  <ShieldAlert className="w-4 h-4" />
                  CLOSE CONNECTION
                </button>
                <button 
                  onClick={() => {
                    onClose();
                    onViewReport(scan);
                  }}
                  className="flex-1 bg-surface-container-high text-white py-3 rounded-lg font-bold text-sm hover:bg-surface-bright transition-all border border-outline-variant/20 flex items-center justify-center gap-2"
                >
                  VIEW FULL REPORT
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Footer */}
            <div className="bg-surface-container-low px-8 py-4 border-t border-outline-variant/10 flex justify-between items-center">
              <span className="text-[9px] text-slate-500 font-mono uppercase">Case ID: {scan.id}</span>
              <span className="text-[9px] text-slate-500 font-mono uppercase">Engine: PG-NEURAL-V4.2</span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
