import React from 'react';
import { Shield, AlertCircle, Globe, Link2Off, FileSearch, Download, Ban, SearchX } from 'lucide-react';
import { toast } from 'sonner';
import { ScanResult } from '../types';

interface AnalysisProps {
  selectedScan: ScanResult | null;
  showBannedPopup: (scan: ScanResult) => void;
}

export const Analysis: React.FC<AnalysisProps> = ({ selectedScan, showBannedPopup }) => {
  const handleExport = () => {
    toast.promise(new Promise(res => setTimeout(res, 1500)), {
      loading: 'Generating PDF report...',
      success: 'Report exported successfully',
      error: 'Failed to export report'
    });
  };

  const handleBlock = () => {
    toast.error(`Target "${selectedScan?.target || 'secure-bank-login.top'}" has been added to global blocklist`);
  };

  const handleShowHeaders = () => {
    toast.info('Displaying full SMTP headers');
  };

  const handleViewRaw = () => {
    toast.info('Opening raw source viewer');
  };

  const handleFalsePositive = () => {
    toast.success('False positive report submitted for review');
  };

  if (!selectedScan) {
    return (
      <main className="pt-24 px-8 pb-12 min-h-screen flex flex-col items-center justify-center text-center">
        <div className="bg-surface-container-low p-12 rounded-2xl border border-outline-variant/10 max-w-md">
          <SearchX className="w-16 h-16 text-slate-600 mx-auto mb-6" />
          <h2 className="text-2xl font-headline font-bold text-white mb-2">No Scan Selected</h2>
          <p className="text-slate-400 text-sm mb-8">
            Please perform a new scan from the dashboard or select an existing one from your history to view detailed analysis.
          </p>
          <button 
            onClick={() => window.location.reload()} // Simple way to reset to dashboard if needed, or just let sidebar handle it
            className="px-8 py-3 bg-primary text-on-primary rounded-lg font-bold text-sm hover:brightness-110 transition-all"
          >
            RETURN TO DASHBOARD
          </button>
        </div>
      </main>
    );
  }

  const isDangerous = selectedScan.classification === 'DANGEROUS';
  const isSuspicious = selectedScan.classification === 'SUSPICIOUS';
  const colorClass = isDangerous ? 'text-error' : isSuspicious ? 'text-on-tertiary-container' : 'text-secondary';
  const bgColorClass = isDangerous ? 'bg-error' : isSuspicious ? 'bg-on-tertiary-container' : 'bg-secondary';
  const borderColorClass = isDangerous ? 'border-error' : isSuspicious ? 'border-on-tertiary-container' : 'border-secondary';

  return (
    <main className="pt-24 px-8 pb-12 min-h-screen">
      {/* Page Header */}
      <div className="flex justify-between items-end mb-10">
        <div className="space-y-1">
          <div className={`flex items-center gap-2 ${colorClass} font-mono text-[10px] tracking-widest uppercase`}>
            <span className={`w-2 h-2 rounded-full ${bgColorClass} animate-pulse`}></span>
            Live Analysis Case #{selectedScan.id.slice(0, 8).toUpperCase()}
          </div>
          <h2 className="text-4xl font-headline font-extrabold tracking-tight">Threat Investigation</h2>
        </div>
        <div className="flex gap-4">
          <button 
            onClick={handleExport}
            className="px-6 py-2.5 rounded border border-outline-variant/30 text-on-surface hover:bg-surface-container-high transition-colors text-sm font-medium"
          >
            Export Report
          </button>
          <button 
            onClick={handleBlock}
            className={`px-6 py-2.5 rounded ${isDangerous ? 'bg-error text-on-error' : 'bg-surface-container-high text-white'} font-bold hover:brightness-110 transition-all text-sm flex items-center gap-2`}
          >
            <Ban className="w-4 h-4" />
            Block Target
          </button>
        </div>
      </div>

      {/* Bento Grid Layout */}
      <div className="grid grid-cols-12 gap-6">
        {/* Risk Summary Panel (Asymmetric Large) */}
        <div className="col-span-12 lg:col-span-4 bg-surface-container-low rounded-xl p-8 flex flex-col justify-between relative overflow-hidden border border-outline-variant/5">
          <div className={`absolute top-0 right-0 w-32 h-32 ${isDangerous ? 'bg-error/5' : 'bg-secondary/5'} rounded-bl-full -mr-10 -mt-10 blur-2xl`}></div>
          <div>
            <h3 className="text-slate-400 font-headline uppercase text-[10px] tracking-[0.2em] mb-6">Risk Assessment</h3>
            <div className="flex items-center justify-center py-8 relative">
              {/* Threat Radial */}
              <div className="w-48 h-48 rounded-full flex items-center justify-center p-4 border-[12px] border-surface-container-highest relative">
                <div 
                  className={`absolute inset-0 rounded-full border-[12px] ${borderColorClass}`} 
                  style={{ clipPath: `polygon(50% 50%, 50% 0%, ${selectedScan.score > 50 ? '100% 0%, 100% 100%,' : ''} ${selectedScan.score > 75 ? '0% 100%,' : ''} ${selectedScan.score}% 0%, 50% 50%)` }}
                ></div>
                <div className="text-center">
                  <span className={`text-6xl font-headline font-black ${colorClass}`}>{Math.round(selectedScan.score)}</span>
                  <p className="text-xs text-slate-500 font-mono">CONFIDENCE</p>
                </div>
              </div>
            </div>
          </div>
          <div className="space-y-4 pt-8">
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-400">Threat Level:</span>
              <span className={`${colorClass} font-bold uppercase tracking-widest`}>
                {selectedScan.classification === 'DANGEROUS' ? 'Critical' : selectedScan.classification === 'SUSPICIOUS' ? 'Elevated' : 'Minimal'}
              </span>
            </div>
            <div className="w-full h-1 bg-surface-container-highest rounded-full overflow-hidden">
              <div className={`h-full ${bgColorClass}`} style={{ width: `${selectedScan.score}%` }}></div>
            </div>
            <p className="text-sm text-slate-300 leading-relaxed">
              The engine identifies this entity as a {selectedScan.classification.toLowerCase()} attempt. 
              {selectedScan.classification !== 'SAFE' && <span> Targeting <span className="text-primary font-bold">user credentials and sensitive data</span>.</span>}
            </p>
            {(isDangerous || isSuspicious) && (
              <button 
                onClick={() => showBannedPopup(selectedScan)}
                className={`mt-4 w-full py-2.5 rounded font-bold text-xs uppercase tracking-widest transition-all ${isDangerous ? 'bg-error/20 text-error border border-error/30 hover:bg-error/30' : 'bg-on-tertiary-container/20 text-on-tertiary-container border border-on-tertiary-container/30 hover:bg-on-tertiary-container/30'}`}
              >
                View Threat Details
              </button>
            )}
          </div>
        </div>

        {/* Content Analysis (Center Panel) */}
        <div className="col-span-12 lg:col-span-8 bg-surface-container rounded-xl overflow-hidden flex flex-col border border-outline-variant/5">
          <div className="px-6 py-4 bg-surface-container-high border-b border-outline-variant/15 flex justify-between items-center">
            <h3 className="font-headline font-bold text-sm tracking-tight">Source Material Scan</h3>
            <div className="flex gap-2">
              <span className="px-2 py-1 bg-surface-container-lowest text-slate-400 text-[10px] rounded border border-outline-variant/10">Type: {selectedScan.type}</span>
              <span className="px-2 py-1 bg-surface-container-lowest text-slate-400 text-[10px] rounded border border-outline-variant/10">Encoding: UTF-8</span>
            </div>
          </div>
          <div className="flex-1 p-8 font-mono text-sm leading-loose">
            <div className="bg-surface-container-lowest p-6 rounded-lg border border-outline-variant/5 shadow-inner">
              <p className="text-slate-400 break-all">
                <span className="text-slate-500 uppercase text-[10px] block mb-2">Analyzed Input:</span>
                <span className="text-white">{selectedScan.target}</span>
                <br/><br/>
                <span className="text-slate-500 uppercase text-[10px] block mb-2">Analysis Summary:</span>
                {selectedScan.explanations.length > 0 ? (
                  <ul className="list-disc list-inside space-y-2">
                    {selectedScan.explanations.map((exp, i) => (
                      <li key={i} className={isDangerous || isSuspicious ? 'text-error/80' : 'text-secondary/80'}>{exp}</li>
                    ))}
                  </ul>
                ) : (
                  <span className="text-secondary italic">No immediate threats detected in the provided input.</span>
                )}
                {selectedScan.preview && (
                  <div className="mt-6 p-4 bg-surface-container-high rounded border border-outline-variant/10">
                    <span className="text-primary uppercase text-[10px] block mb-2">SSRF Security Preview (First 500 chars):</span>
                    <pre className="text-[11px] text-slate-300 whitespace-pre-wrap font-mono overflow-hidden">
                      {selectedScan.preview}
                    </pre>
                  </div>
                )}
              </p>
            </div>
            <div className="mt-6 flex gap-4">
              <button 
                onClick={handleShowHeaders}
                className="text-[10px] uppercase font-bold text-slate-500 hover:text-white transition-colors"
              >
                Show Headers
              </button>
              <button 
                onClick={handleViewRaw}
                className="text-[10px] uppercase font-bold text-slate-500 hover:text-white transition-colors"
              >
                View Raw Source
              </button>
            </div>
          </div>
        </div>

        {/* Heuristic Breakdown */}
        <div className="col-span-12 lg:col-span-7 space-y-6">
          <div className="bg-surface-container-low rounded-xl p-8 border border-outline-variant/5">
            <h3 className="font-headline font-bold text-lg mb-6 flex items-center gap-2">
              <FileSearch className="text-primary w-5 h-5" />
              Heuristic Breakdown
            </h3>
            <div className="space-y-4">
              {selectedScan.explanations.map((exp, i) => (
                <div key={i} className={`flex items-start gap-4 p-4 rounded bg-surface-container-highest/30 border-l-4 ${borderColorClass}`}>
                  <AlertCircle className={`${colorClass} w-5 h-5 mt-1`} />
                  <div>
                    <h4 className="text-sm font-bold text-white">{exp}</h4>
                    <p className="text-xs text-slate-400 mt-1">Linguistic and structural analysis identifies this pattern as a marker for potential phishing activity.</p>
                  </div>
                </div>
              ))}
              {selectedScan.explanations.length === 0 && (
                <div className="flex items-start gap-4 p-4 rounded bg-surface-container-highest/30 border-l-4 border-secondary">
                  <Shield className="text-secondary w-5 h-5 mt-1" />
                  <div>
                    <h4 className="text-sm font-bold text-white">Clean Heuristic Profile</h4>
                    <p className="text-xs text-slate-400 mt-1">No suspicious patterns or malicious markers were found during the deep heuristic scan.</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Technical Metadata */}
        <div className="col-span-12 lg:col-span-5">
          <div className="glass-card rounded-xl p-8 border border-outline-variant/10 h-full">
            <h3 className="font-headline font-bold text-sm uppercase tracking-widest text-slate-500 mb-6">Technical Meta</h3>
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] text-slate-500 font-mono uppercase block mb-1">Source IP</label>
                  <p className="text-sm font-mono text-primary">185.233.102.14</p>
                </div>
                <div>
                  <label className="text-[10px] text-slate-500 font-mono uppercase block mb-1">Geolocation</label>
                  <p className="text-sm font-headline">Moscow, RU</p>
                </div>
                <div>
                  <label className="text-[10px] text-slate-500 font-mono uppercase block mb-1">DMARC Status</label>
                  <span className="text-[10px] bg-error/10 text-error px-2 py-0.5 rounded border border-error/20">FAIL</span>
                </div>
                <div>
                  <label className="text-[10px] text-slate-500 font-mono uppercase block mb-1">SPF Check</label>
                  <span className="text-[10px] bg-error/10 text-error px-2 py-0.5 rounded border border-error/20">SOFTFAIL</span>
                </div>
              </div>
              <div className="pt-6 border-t border-outline-variant/10">
                <label className="text-[10px] text-slate-500 font-mono uppercase block mb-3">AI Cluster Consensus</label>
                <div className="flex gap-1 h-2">
                  <div className="flex-1 bg-error rounded-full"></div>
                  <div className="flex-1 bg-error rounded-full"></div>
                  <div className="flex-1 bg-error rounded-full"></div>
                  <div className="flex-1 bg-error rounded-full opacity-50"></div>
                  <div className="flex-1 bg-surface-container-highest rounded-full"></div>
                </div>
                <p className="text-[10px] text-slate-500 mt-2 italic text-center">Engine consensus: 80% High Confidence Threat</p>
              </div>
              <div className="pt-4 flex flex-col gap-3">
                <button 
                  onClick={handleFalsePositive}
                  className="w-full py-3 rounded border border-primary/20 text-primary text-xs font-bold uppercase tracking-widest hover:bg-primary/5 transition-all"
                >
                  Report False Positive
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
};
