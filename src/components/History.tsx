import React from 'react';
import { Activity, Shield, Bolt, ListFilter, ExternalLink, ChevronLeft, ChevronRight, Link as LinkIcon, Mail, Globe, AlertTriangle } from 'lucide-react';
import { BarChart, Bar, ResponsiveContainer, XAxis, YAxis, Tooltip, Cell } from 'recharts';
import { toast } from 'sonner';
import { ScanResult } from '../types';

interface HistoryProps {
  history: ScanResult[];
  navigateToAnalysis: (scan: ScanResult) => void;
  showBannedPopup: (scan: ScanResult) => void;
}

export const History: React.FC<HistoryProps> = ({ history, navigateToAnalysis, showBannedPopup }) => {
  const [filter, setFilter] = React.useState<'ALL' | 'FLAGGED'>('ALL');
  
  const scans = history.length > 0 ? history : [
    {
      id: '1',
      date: 'Oct 24, 2024',
      time: '14:22:08 UTC',
      target: 'https://verify-account-security-update.xyz/login',
      type: 'URL',
      classification: 'DANGEROUS',
      score: 98.2,
      explanations: ['Suspicious TLD', 'Urgency detected'],
      timestamp: new Date().toISOString()
    },
    {
      id: '2',
      date: 'Oct 24, 2024',
      time: '14:18:45 UTC',
      target: 'support@microsoft-official.com',
      type: 'TEXT',
      classification: 'SUSPICIOUS',
      score: 74.5,
      explanations: ['Suspicious sender'],
      timestamp: new Date().toISOString()
    }
  ] as ScanResult[];

  const filteredScans = filter === 'ALL' 
    ? scans 
    : scans.filter(s => s.classification === 'DANGEROUS' || s.classification === 'SUSPICIOUS');

  const volumeData = [
    { name: 'Mon', value: 40 },
    { name: 'Tue', value: 60 },
    { name: 'Wed', value: 45 },
    { name: 'Thu', value: 80 },
    { name: 'Fri', value: 70 },
    { name: 'Sat', value: 95 },
    { name: 'Sun', value: 85 },
  ];

  const threatData = [
    { name: 'Mon', value: 20 },
    { name: 'Tue', value: 15 },
    { name: 'Wed', value: 40 },
    { name: 'Thu', value: 25 },
    { name: 'Fri', value: 30 },
    { name: 'Sat', value: 20 },
    { name: 'Sun', value: 35 },
  ];

  const speedData = [
    { name: 'Mon', value: 80 },
    { name: 'Tue', value: 85 },
    { name: 'Wed', value: 75 },
    { name: 'Thu', value: 90 },
    { name: 'Fri', value: 82 },
    { name: 'Sat', value: 88 },
    { name: 'Sun', value: 92 },
  ];

  return (
    <div className="p-10 min-h-screen">
      {/* Header Section */}
      <section className="flex flex-col md:flex-row justify-between items-end gap-8 mb-16">
        <div className="max-w-2xl">
          <span className="text-secondary font-mono text-[0.65rem] uppercase tracking-[0.3em] block mb-2">Data Integrity Hub</span>
          <h2 className="text-5xl font-bold font-headline tracking-tighter text-white leading-none">
            Scan History & <br/><span className="text-primary/80 italic font-light">Pattern Recognition</span>
          </h2>
        </div>
        <div className="flex gap-4">
          <div className="text-right">
            <p className="text-slate-500 text-xs font-mono uppercase tracking-widest">Total Scans (7d)</p>
            <p className="text-3xl font-headline font-bold text-white">42,819</p>
          </div>
          <div className="h-12 w-px bg-outline-variant/20 mx-4 self-center"></div>
          <div className="text-right">
            <p className="text-error text-xs font-mono uppercase tracking-widest">Threats Blocked</p>
            <p className="text-3xl font-headline font-bold text-white">1,024</p>
          </div>
        </div>
      </section>

      {/* Trends Bento Grid */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        {/* Trend Card 1: Volume */}
        <div className="bg-surface-container-low p-6 rounded-lg border-l-2 border-primary/40 relative overflow-hidden group min-h-[200px]">
          <div className="flex justify-between items-start mb-6">
            <div>
              <h4 className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-1">Scan Volume</h4>
              <p className="text-2xl font-headline font-bold">+12.4% <span className="text-xs font-normal text-slate-500">vs LW</span></p>
            </div>
            <Activity className="text-primary/30 w-5 h-5" />
          </div>
          <div className="h-24 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={volumeData}>
                <Bar dataKey="value" radius={[2, 2, 0, 0]}>
                  {volumeData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={index === 6 ? '#00f2ff' : 'rgba(0, 242, 255, 0.2)'} />
                  ))}
                </Bar>
                <Tooltip 
                  cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                  contentStyle={{ backgroundColor: '#0f172a', border: 'none', borderRadius: '8px', fontSize: '10px' }}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Trend Card 2: Threat Dist */}
        <div className="bg-surface-container-low p-6 rounded-lg border-l-2 border-error/40 relative overflow-hidden group min-h-[200px]">
          <div className="flex justify-between items-start mb-6">
            <div>
              <h4 className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-1">Threat Density</h4>
              <p className="text-2xl font-headline font-bold">2.4% <span className="text-xs font-normal text-slate-500">Avg Risk</span></p>
            </div>
            <Shield className="text-error/30 w-5 h-5" />
          </div>
          <div className="h-24 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={threatData}>
                <Bar dataKey="value" radius={[2, 2, 0, 0]}>
                  {threatData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={index === 6 ? '#ff4d4d' : 'rgba(255, 77, 77, 0.2)'} />
                  ))}
                </Bar>
                <Tooltip 
                  cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                  contentStyle={{ backgroundColor: '#0f172a', border: 'none', borderRadius: '8px', fontSize: '10px' }}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Trend Card 3: System Health */}
        <div className="bg-surface-container-low p-6 rounded-lg border-l-2 border-secondary/40 relative overflow-hidden group min-h-[200px]">
          <div className="flex justify-between items-start mb-6">
            <div>
              <h4 className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-1">Processing Speed</h4>
              <p className="text-2xl font-headline font-bold">42ms <span className="text-xs font-normal text-slate-500">Latency</span></p>
            </div>
            <Bolt className="text-secondary/30 w-5 h-5" />
          </div>
          <div className="h-24 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={speedData}>
                <Bar dataKey="value" radius={[2, 2, 0, 0]}>
                  {speedData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={index === 6 ? '#00ff9d' : 'rgba(0, 255, 157, 0.2)'} />
                  ))}
                </Bar>
                <Tooltip 
                  cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                  contentStyle={{ backgroundColor: '#0f172a', border: 'none', borderRadius: '8px', fontSize: '10px' }}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* Scan History Table */}
      <section className="bg-surface-container-lowest rounded-xl overflow-hidden shadow-2xl">
        <div className="p-6 border-b border-outline-variant/10 flex flex-wrap gap-4 items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="flex bg-surface-container-low rounded-md p-1">
              <button 
                onClick={() => setFilter('ALL')}
                className={`px-4 py-1.5 text-xs font-bold rounded transition-all ${filter === 'ALL' ? 'bg-primary text-on-primary' : 'text-slate-400 hover:text-white'}`}
              >
                All Scans
              </button>
              <button 
                onClick={() => setFilter('FLAGGED')}
                className={`px-4 py-1.5 text-xs font-bold rounded transition-all ${filter === 'FLAGGED' ? 'bg-primary text-on-primary' : 'text-slate-400 hover:text-white'}`}
              >
                Flagged
              </button>
            </div>
            <div className="h-6 w-px bg-outline-variant/20"></div>
            <button 
              onClick={() => toast.info('Advanced filters menu coming soon')}
              className="flex items-center gap-2 text-xs font-headline text-slate-400 hover:text-white transition-colors"
            >
              <ListFilter className="w-4 h-4" />
              Advanced Filters
            </button>
          </div>
          <div className="text-[0.65rem] font-mono text-slate-500 uppercase tracking-widest">
            Showing {filteredScans.length} results • Page 1 of 1
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-surface-container-low/50">
                <th className="px-8 py-4 text-[0.65rem] font-mono uppercase tracking-[0.2em] text-slate-500">Timestamp</th>
                <th className="px-8 py-4 text-[0.65rem] font-mono uppercase tracking-[0.2em] text-slate-500">Scan Target (Input)</th>
                <th className="px-8 py-4 text-[0.65rem] font-mono uppercase tracking-[0.2em] text-slate-500">Classification</th>
                <th className="px-8 py-4 text-[0.65rem] font-mono uppercase tracking-[0.2em] text-slate-500">Confidence</th>
                <th className="px-8 py-4 text-[0.65rem] font-mono uppercase tracking-[0.2em] text-slate-500 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/5">
              {filteredScans.map((scan) => (
                <tr key={scan.id} className="group hover:bg-surface-bright transition-colors">
                  <td className="px-8 py-5 whitespace-nowrap">
                    <div className="text-xs text-white">{scan.date}</div>
                    <div className="text-[0.65rem] font-mono text-slate-500">{scan.time}</div>
                  </td>
                  <td className="px-8 py-5">
                    <div className="flex items-center gap-2">
                      {scan.type === 'URL' ? <LinkIcon className="w-4 h-4 text-primary" /> : <Mail className="w-4 h-4 text-slate-500" />}
                      <span className="font-mono text-xs text-on-surface-variant truncate max-w-xs">{scan.target}</span>
                    </div>
                  </td>
                  <td className="px-8 py-5">
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-1 rounded-sm text-[10px] font-bold uppercase tracking-wider border ${
                        scan.classification === 'DANGEROUS' ? 'bg-error/10 text-error border-error/20' :
                        scan.classification === 'SUSPICIOUS' ? 'bg-on-tertiary-container/10 text-on-tertiary-container border-on-tertiary-container/20' :
                        'bg-secondary/10 text-secondary border-secondary/20'
                      }`}>
                        {scan.classification}
                      </span>
                      {(scan.classification === 'DANGEROUS' || scan.classification === 'SUSPICIOUS') && (
                        <button 
                          onClick={() => showBannedPopup(scan)}
                          className="p-1 text-error hover:bg-error/10 rounded transition-colors"
                          title="View Threat Details"
                        >
                          <AlertTriangle className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  </td>
                  <td className="px-8 py-5">
                    <div className="flex items-center gap-3">
                      <div className="w-24 h-1.5 bg-surface-container-high rounded-full overflow-hidden">
                        <div className={`h-full ${
                          scan.classification === 'DANGEROUS' ? 'bg-error' :
                          scan.classification === 'SUSPICIOUS' ? 'bg-on-tertiary-container' :
                          'bg-secondary'
                        }`} style={{ width: `${scan.score}%` }}></div>
                      </div>
                      <span className="text-xs font-mono font-bold text-white">{scan.score}%</span>
                    </div>
                  </td>
                  <td className="px-8 py-5 text-right">
                    <button 
                      onClick={() => navigateToAnalysis(scan)}
                      className="p-2 text-slate-500 hover:text-primary transition-colors"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="p-6 border-t border-outline-variant/10 flex justify-center">
          <nav className="flex items-center gap-1">
            <button 
              onClick={() => toast.info('Previous page')}
              className="p-2 text-slate-500 hover:text-white"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button className="w-8 h-8 rounded text-xs font-bold bg-primary/20 text-primary">1</button>
            <button 
              onClick={() => toast.info('Page 2')}
              className="w-8 h-8 rounded text-xs font-medium text-slate-400 hover:bg-surface-container-high transition-colors"
            >
              2
            </button>
            <button 
              onClick={() => toast.info('Page 3')}
              className="w-8 h-8 rounded text-xs font-medium text-slate-400 hover:bg-surface-container-high transition-colors"
            >
              3
            </button>
            <span className="px-2 text-slate-600">...</span>
            <button 
              onClick={() => toast.info('Page 62')}
              className="w-8 h-8 rounded text-xs font-medium text-slate-400 hover:bg-surface-container-high transition-colors"
            >
              62
            </button>
            <button 
              onClick={() => toast.info('Next page')}
              className="p-2 text-slate-500 hover:text-white"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </nav>
        </div>
      </section>
    </div>
  );
};
