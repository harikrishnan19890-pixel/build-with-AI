import React, { useState, useEffect } from 'react';
import { ShieldAlert, Bolt, ClipboardPaste, Paperclip, Terminal, AlertTriangle, CheckCircle2, ChevronRight, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { LineChart, Line, ResponsiveContainer, YAxis, Tooltip } from 'recharts';
import { ScanResult } from '../types';
import { BannedPopup } from './BannedPopup';

interface DashboardProps {
  showGraphs: boolean;
  addScanToHistory: (scan: ScanResult) => void;
  navigateToAnalysis: (scan: ScanResult) => void;
  showBannedPopup: (scan: ScanResult) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ showGraphs, addScanToHistory, navigateToAnalysis, showBannedPopup }) => {
  const [inputType, setInputType] = useState<'URL' | 'TEXT'>('URL');
  const [inputValue, setInputValue] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<ScanResult | null>(null);

  const MAX_TEXT_LENGTH = 5000;
  const MAX_URL_LENGTH = 2048;
  const currentLimit = inputType === 'TEXT' ? MAX_TEXT_LENGTH : MAX_URL_LENGTH;
  const isOverLimit = inputValue.length > currentLimit;

  const [graphData, setGraphData] = useState<{ time: string; value: number }[]>([]);

  // Generate live graph data
  useEffect(() => {
    const interval = setInterval(() => {
      setGraphData(prev => {
        const newData = [...prev, { 
          time: new Date().toLocaleTimeString(), 
          value: 95 + Math.random() * 5 
        }];
        if (newData.length > 20) return newData.slice(1);
        return newData;
      });
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  const handleAnalyze = async () => {
    if (!inputValue.trim()) {
      toast.error('Please enter a URL or text to analyze');
      return;
    }

    if (isOverLimit) {
      toast.error(`Input exceeds maximum length of ${currentLimit} characters.`);
      return;
    }

    setIsAnalyzing(true);
    setAnalysisResult(null);

    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: inputValue, type: inputType })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Analysis failed');
      }

      const data = await response.json();
      
      // Artificial delay for "neural processing" feel
      await new Promise(resolve => setTimeout(resolve, 1500));

      const now = new Date();
      const result: ScanResult = {
        classification: data.classification.toUpperCase() as 'SAFE' | 'SUSPICIOUS' | 'DANGEROUS',
        score: data.confidence,
        id: data.id,
        target: data.target,
        explanations: data.explanations,
        preview: data.preview,
        type: inputType,
        timestamp: now.toISOString(),
        date: now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
        time: now.toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' }) + ' UTC'
      };

      setAnalysisResult(result);
      addScanToHistory(result);
      
      setIsAnalyzing(false);
      
      if (data.classification === 'Dangerous') {
        toast.error('Threat Detected! High probability of phishing.');
        showBannedPopup(result);
      } else if (data.classification === 'Suspicious') {
        toast.warning('Caution: Suspicious patterns identified.');
        showBannedPopup(result);
      } else {
        toast.success('Analysis complete. No threats detected.');
      }
    } catch (error: any) {
      toast.error(error.message || 'Analysis engine offline. Please try again later.');
      setIsAnalyzing(false);
    }
  };

  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      setInputValue(text);
      toast.info('Content pasted from clipboard');
    } catch (err) {
      toast.error('Failed to read clipboard');
    }
  };

  return (
    <div className="flex-1 px-12 py-10 max-w-7xl mx-auto w-full">
      {/* Hero Header Section */}
      <div className="mb-16 flex justify-between items-end">
        <div className="max-w-2xl">
          <span className="text-secondary font-mono text-xs tracking-[0.3em] uppercase mb-4 block">System Status: Optimal</span>
          <h1 className="font-headline text-5xl font-black text-white dark:text-white tracking-tighter mb-4">
            Central Intelligence <span className="text-primary">Scanner</span>
          </h1>
          <p className="text-on-surface-variant text-lg leading-relaxed">
            Multi-vector analysis engine utilizing neural pattern recognition to identify zero-day phishing attempts across communications.
          </p>
        </div>
        <div className="hidden lg:block text-right">
          <div className="text-[0.6rem] font-mono text-slate-500 uppercase tracking-widest mb-1">Global Threat Level</div>
          <div className="text-4xl font-headline font-bold text-error">ELEVATED</div>
        </div>
      </div>

      {/* Main Scanner Bento Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Scanner Input Card (8 cols) */}
        <div className="lg:col-span-8 glass-card border border-outline-variant/15 rounded-xl p-8 inner-glow-focus transition-all duration-500 bg-surface-container-low/30 backdrop-blur-sm">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-4">
              <div className="bg-primary/10 p-3 rounded-lg">
                <ShieldAlert className="text-primary w-8 h-8" />
              </div>
              <div>
                <h2 className="font-headline text-xl font-bold text-white">Target Analysis</h2>
                <p className="text-xs text-slate-400 uppercase tracking-widest">Input Vector Selection</p>
              </div>
            </div>
            
            {/* Tactical Toggle */}
            <div className="bg-surface-container-lowest p-1.5 rounded-full flex gap-1 border border-outline-variant/10">
              <button 
                onClick={() => setInputType('URL')}
                className={`px-6 py-1.5 rounded-full text-xs font-bold font-headline transition-all ${inputType === 'URL' ? 'bg-primary text-on-primary' : 'text-slate-400 hover:text-white'}`}
              >
                URL
              </button>
              <button 
                onClick={() => setInputType('TEXT')}
                className={`px-6 py-1.5 rounded-full text-xs font-bold font-headline transition-all ${inputType === 'TEXT' ? 'bg-primary text-on-primary' : 'text-slate-400 hover:text-white'}`}
              >
                TEXT
              </button>
            </div>
          </div>

          <div className="relative mb-8">
            <textarea 
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              className={`w-full bg-surface-container-lowest border rounded-xl px-6 py-5 text-on-surface placeholder:text-slate-600 focus:outline-none focus:ring-1 transition-all font-sans resize-none min-h-[160px] ${
                isOverLimit ? 'border-error focus:ring-error' : 'border-outline-variant/20 focus:ring-primary/50'
              }`} 
              placeholder={inputType === 'URL' ? "Paste suspect URL here (e.g. bit.ly/secure-login)..." : "Paste suspect email or message content here..."} 
              rows={4}
            ></textarea>
            <div className="absolute bottom-4 left-4 flex items-center gap-4">
              <div className={`text-[10px] font-mono ${isOverLimit ? 'text-error font-bold' : 'text-slate-500'}`}>
                {inputValue.length} / {currentLimit}
              </div>
              <div className="flex gap-2">
                <button 
                  onClick={handlePaste}
                  className="p-2 rounded-md hover:bg-surface-variant text-slate-500 transition-colors"
                  title="Paste from clipboard"
                >
                  <ClipboardPaste className="w-5 h-5" />
                </button>
                <button 
                  onClick={() => toast.info('File attachment feature coming soon')}
                  className="p-2 rounded-md hover:bg-surface-variant text-slate-500 transition-colors"
                  title="Attach file"
                >
                  <Paperclip className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>

          <div className="flex justify-end items-center gap-6">
            <span className="text-[10px] font-mono text-slate-500">AI MODEL: PG-NEURAL-V4.2</span>
            <button 
              onClick={handleAnalyze}
              disabled={isAnalyzing}
              className={`bg-primary text-on-primary px-10 py-4 rounded-lg font-headline font-black text-lg tracking-tight pulse-subtle hover:scale-[1.02] active:scale-95 transition-all flex items-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed`}
            >
              {isAnalyzing ? (
                <>
                  <Loader2 className="w-6 h-6 animate-spin" />
                  ANALYZING...
                </>
              ) : (
                <>
                  <Bolt className="w-6 h-6" />
                  ANALYZE
                </>
              )}
            </button>
          </div>
        </div>

        {/* Recent Scan Results (4 cols) */}
        <div className="lg:col-span-4 space-y-8">
          <div className="glass-card border border-outline-variant/15 rounded-xl p-6 bg-surface-container-low/30 backdrop-blur-sm">
            <h3 className="font-headline text-sm font-bold text-white uppercase tracking-[0.2em] mb-6">
              {analysisResult ? 'Current Analysis' : 'Recent Quick Scan'}
            </h3>
            
            <div className="space-y-6">
              <div className="flex justify-between items-start">
                <div className="max-w-[180px]">
                  <p className="text-[10px] font-mono text-slate-500 truncate mb-1">ID: {analysisResult?.id || '#SCAN-99201-AX'}</p>
                  <h4 className="text-sm font-bold text-white truncate">{analysisResult?.target || 'bit.ly/secure-login-v3'}</h4>
                </div>
                <div className={`px-3 py-1 rounded-full border ${
                  (analysisResult?.classification || 'SUSPICIOUS') === 'DANGEROUS' ? 'bg-error/20 border-error/30 text-error' :
                  (analysisResult?.classification || 'SUSPICIOUS') === 'SUSPICIOUS' ? 'bg-on-tertiary-container/20 border-on-tertiary-container/30 text-on-tertiary-container' :
                  'bg-secondary/20 border-secondary/30 text-secondary'
                }`}>
                  <span className="text-[10px] font-black tracking-tighter uppercase">{analysisResult?.classification || 'SUSPICIOUS'}</span>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between items-end">
                  <span className="text-[10px] text-slate-400 font-mono">CONFIDENCE SCORE</span>
                  <span className={`text-xl font-headline font-bold ${
                    (analysisResult?.classification || 'SUSPICIOUS') === 'DANGEROUS' ? 'text-error' :
                    (analysisResult?.classification || 'SUSPICIOUS') === 'SUSPICIOUS' ? 'text-on-tertiary-container' :
                    'text-secondary'
                  }`}>
                    {analysisResult?.score || 84.2}%
                  </span>
                </div>
                <div className="h-1.5 w-full bg-surface-container-lowest rounded-full overflow-hidden">
                  <div 
                    className={`h-full transition-all duration-1000 ${
                      (analysisResult?.classification || 'SUSPICIOUS') === 'DANGEROUS' ? 'bg-error' :
                      (analysisResult?.classification || 'SUSPICIOUS') === 'SUSPICIOUS' ? 'bg-on-tertiary-container' :
                      'bg-secondary'
                    }`} 
                    style={{ width: `${analysisResult?.score || 84.2}%` }}
                  ></div>
                </div>
              </div>

              {analysisResult?.explanations && (
                <div className="space-y-2">
                  <p className="text-[9px] text-slate-500 uppercase tracking-widest">Heuristic Findings</p>
                  <ul className="space-y-1.5">
                    {analysisResult.explanations.map((exp, idx) => (
                      <li key={idx} className="flex gap-2 text-[10px] text-slate-300 leading-tight">
                        <span className="text-primary">•</span>
                        {exp}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="pt-4 border-t border-outline-variant/10 grid grid-cols-2 gap-4">
                <div>
                  <p className="text-[9px] text-slate-500 uppercase tracking-widest mb-1">Source IP</p>
                  <p className="text-[11px] font-mono text-slate-300">192.168.1.104</p>
                </div>
                <div>
                  <p className="text-[9px] text-slate-500 uppercase tracking-widest mb-1">Geo Origin</p>
                  <p className="text-[11px] font-mono text-slate-300">Moscow, RU</p>
                </div>
              </div>
              <button 
                onClick={() => analysisResult && navigateToAnalysis(analysisResult)}
                disabled={!analysisResult}
                className="w-full bg-surface-container-high hover:bg-surface-bright border border-outline-variant/20 py-2.5 rounded-lg text-xs font-bold text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                VIEW DETAILED REPORT
              </button>
            </div>
          </div>

          {/* Secondary Metric Card */}
          <div className="bg-surface-container-lowest border border-outline-variant/15 rounded-xl p-6 relative overflow-hidden group min-h-[160px]">
            <div className="absolute -right-4 -bottom-4 opacity-5 group-hover:opacity-10 transition-opacity">
              <Terminal className="w-24 h-24" />
            </div>
            <h3 className="font-headline text-[10px] font-bold text-secondary uppercase tracking-[0.2em] mb-4">Neural Health</h3>
            
            {showGraphs ? (
              <div className="h-24 w-full mt-2">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={graphData}>
                    <Line 
                      type="monotone" 
                      dataKey="value" 
                      stroke="#00f2ff" 
                      strokeWidth={2} 
                      dot={false} 
                      isAnimationActive={false}
                    />
                    <YAxis hide domain={[90, 100]} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#0f172a', border: 'none', borderRadius: '8px', fontSize: '10px' }}
                      itemStyle={{ color: '#00f2ff' }}
                    />
                  </LineChart>
                </ResponsiveContainer>
                <div className="flex items-end justify-between mt-2">
                  <span className="font-headline text-2xl font-black text-white">
                    {graphData.length > 0 ? graphData[graphData.length - 1].value.toFixed(1) : '99.9'}%
                  </span>
                  <span className="text-[10px] text-slate-500 mb-1">LATENCY: 14ms</span>
                </div>
              </div>
            ) : (
              <div className="flex items-end justify-between mt-8">
                <span className="font-headline text-4xl font-black text-white">99.9%</span>
                <span className="text-[10px] text-slate-500 mb-1">LATENCY: 14ms</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Threat Feed Section (Bottom Wide) */}
      <div className="mt-12">
        <div className="flex items-center justify-between mb-6">
          <h3 className="font-headline text-lg font-bold text-white">Global Live Threat Stream</h3>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-secondary animate-pulse"></span>
            <span className="text-[10px] font-mono text-secondary">LIVE UPDATES</span>
          </div>
        </div>

        <div className="space-y-3">
          <div 
            onClick={() => toast.info('Investigating threat #SHA256-4f12...')}
            className="flex items-center justify-between p-4 bg-surface-container-low hover:bg-surface-bright transition-colors rounded-lg group cursor-pointer"
          >
            <div className="flex items-center gap-6">
              <span className="font-mono text-[10px] text-slate-500">14:22:01</span>
              <AlertTriangle className="text-error w-5 h-5" />
              <span className="text-sm font-mono text-slate-200">SHA256: 4f12...3e91</span>
              <span className="text-xs text-slate-400">Targeted Spear-Phishing Campaign Detected</span>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-[10px] px-2 py-0.5 rounded border border-error/30 text-error font-bold">DANGEROUS</span>
              <ChevronRight className="w-5 h-5 text-slate-600 group-hover:text-primary transition-colors" />
            </div>
          </div>

          <div 
            onClick={() => toast.info('Verifying domain security certificate...')}
            className="flex items-center justify-between p-4 bg-surface-container-low hover:bg-surface-bright transition-colors rounded-lg group cursor-pointer"
          >
            <div className="flex items-center gap-6">
              <span className="font-mono text-[10px] text-slate-500">14:21:44</span>
              <CheckCircle2 className="text-secondary w-5 h-5" />
              <span className="text-sm font-mono text-slate-200">HTTPS://MICROSOFT.COM/AUTH</span>
              <span className="text-xs text-slate-400">Domain Verification Successful</span>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-[10px] px-2 py-0.5 rounded border border-secondary/30 text-secondary font-bold">SAFE</span>
              <ChevronRight className="w-5 h-5 text-slate-600 group-hover:text-primary transition-colors" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
