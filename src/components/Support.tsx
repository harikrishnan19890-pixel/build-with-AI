import React, { useState, useEffect, useRef } from 'react';
import { Send, MessageSquare, Ticket, Loader2, User, Bot, AlertCircle, CheckCircle2, Clock, ShieldAlert } from 'lucide-react';
import { toast } from 'sonner';
import { GoogleGenAI } from "@google/genai";
import { User as UserType, SupportTicket, ChatMessage } from '../types';
import { motion, AnimatePresence } from 'motion/react';

interface SupportProps {
  user: UserType;
}

export const Support: React.FC<SupportProps> = ({ user }) => {
  const [activeTab, setActiveTab] = useState<'TICKETS' | 'CHAT'>('TICKETS');
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [isLoadingTickets, setIsLoadingTickets] = useState(false);
  
  // Ticket Form State
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<SupportTicket['priority']>('MEDIUM');
  const [isSubmittingTicket, setIsSubmittingTicket] = useState(false);

  // Chat State
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [isChatLoading, setIsChatLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const fetchTickets = async () => {
    setIsLoadingTickets(true);
    try {
      const response = await fetch(`/api/tickets?userId=${user.id}&role=${user.role}`);
      if (response.ok) {
        const data = await response.json();
        setTickets(data);
      }
    } catch (error) {
      toast.error('Failed to load tickets');
    } finally {
      setIsLoadingTickets(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'TICKETS') {
      fetchTickets();
    }
  }, [activeTab]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages]);

  const handleCreateTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !description.trim()) {
      toast.error('Please fill in all fields');
      return;
    }

    setIsSubmittingTicket(true);
    try {
      const response = await fetch('/api/tickets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user.id,
          userEmail: user.email,
          subject,
          description,
          priority
        })
      });

      if (response.ok) {
        toast.success('Priority ticket submitted to neural queue');
        setSubject('');
        setDescription('');
        setPriority('MEDIUM');
        fetchTickets();
      }
    } catch (error) {
      toast.error('Failed to submit ticket');
    } finally {
      setIsSubmittingTicket(false);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || isChatLoading) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: chatInput,
      timestamp: new Date().toISOString()
    };

    setChatMessages(prev => [...prev, userMessage]);
    setChatInput('');
    setIsChatLoading(true);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: [
          { role: 'user', parts: [{ text: `You are PhishGuard AI Support Chatbot. You help users with phishing detection, security questions, and using the PhishGuard platform. User: ${chatInput}` }] }
        ],
        config: {
          systemInstruction: "You are a helpful, professional, and technical security assistant for the PhishGuard AI platform. Be concise and focused on cybersecurity."
        }
      });

      const aiMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        content: response.text || "I'm sorry, I encountered a neural sync error. Please try again.",
        timestamp: new Date().toISOString()
      };

      setChatMessages(prev => [...prev, aiMessage]);
    } catch (error) {
      toast.error('Chatbot connection failed');
    } finally {
      setIsChatLoading(false);
    }
  };

  return (
    <div className="flex-1 px-12 py-10 max-w-6xl mx-auto w-full">
      <div className="mb-12">
        <h1 className="text-4xl font-headline font-black text-white mb-2">Neural Support Hub</h1>
        <p className="text-slate-400 font-mono text-xs uppercase tracking-widest">Priority Ticketing & Real-time AI Assistance</p>
      </div>

      {/* Tab Navigation */}
      <div className="flex gap-1 bg-surface-container-low p-1 rounded-xl mb-8 w-fit border border-outline-variant/10">
        <button 
          onClick={() => setActiveTab('TICKETS')}
          className={`flex items-center gap-2 px-6 py-2.5 rounded-lg text-sm font-bold transition-all ${activeTab === 'TICKETS' ? 'bg-primary text-on-primary shadow-lg' : 'text-slate-400 hover:text-white'}`}
        >
          <Ticket className="w-4 h-4" />
          Priority Tickets
        </button>
        <button 
          onClick={() => setActiveTab('CHAT')}
          className={`flex items-center gap-2 px-6 py-2.5 rounded-lg text-sm font-bold transition-all ${activeTab === 'CHAT' ? 'bg-secondary text-on-secondary shadow-lg' : 'text-slate-400 hover:text-white'}`}
        >
          <MessageSquare className="w-4 h-4" />
          Neural Chatbot
        </button>
      </div>

      <AnimatePresence mode="wait">
        {activeTab === 'TICKETS' ? (
          <motion.div 
            key="tickets"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-8"
          >
            {/* Ticket Form */}
            <div className="lg:col-span-5">
              <div className="glass-card p-8 rounded-2xl border border-outline-variant/15 bg-surface-container-low/30">
                <h3 className="text-lg font-bold text-white mb-6">Submit Priority Ticket</h3>
                <form onSubmit={handleCreateTicket} className="space-y-6">
                  <div>
                    <label className="block text-[10px] font-mono text-slate-500 uppercase tracking-widest mb-2">Subject</label>
                    <input 
                      type="text" 
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      className="w-full bg-surface-container-lowest border border-outline-variant/20 rounded-lg px-4 py-3 text-sm text-white focus:outline-none focus:ring-1 focus:ring-primary/50"
                      placeholder="Brief summary of the issue"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-mono text-slate-500 uppercase tracking-widest mb-2">Priority Level</label>
                    <select 
                      value={priority}
                      onChange={(e) => setPriority(e.target.value as any)}
                      className="w-full bg-surface-container-lowest border border-outline-variant/20 rounded-lg px-4 py-3 text-sm text-white focus:outline-none focus:ring-1 focus:ring-primary/50"
                    >
                      <option value="LOW">LOW - General Inquiry</option>
                      <option value="MEDIUM">MEDIUM - Standard Issue</option>
                      <option value="HIGH">HIGH - Critical Security Concern</option>
                      <option value="CRITICAL">CRITICAL - System Breach/Outage</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] font-mono text-slate-500 uppercase tracking-widest mb-2">Detailed Description</label>
                    <textarea 
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      rows={5}
                      className="w-full bg-surface-container-lowest border border-outline-variant/20 rounded-lg px-4 py-3 text-sm text-white focus:outline-none focus:ring-1 focus:ring-primary/50 resize-none"
                      placeholder="Provide as much detail as possible..."
                    />
                  </div>
                  <button 
                    type="submit"
                    disabled={isSubmittingTicket}
                    className="w-full bg-primary text-on-primary py-4 rounded-lg font-black uppercase tracking-widest hover:brightness-110 transition-all flex items-center justify-center gap-3 disabled:opacity-50"
                  >
                    {isSubmittingTicket ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
                    INITIALIZE TICKET
                  </button>
                </form>
              </div>
            </div>

            {/* Ticket List */}
            <div className="lg:col-span-7">
              <div className="glass-card p-8 rounded-2xl border border-outline-variant/15 bg-surface-container-low/30 h-full">
                <div className="flex justify-between items-center mb-8">
                  <h3 className="text-lg font-bold text-white">Your Active Tickets</h3>
                  <button onClick={fetchTickets} className="text-xs text-primary hover:underline">Refresh Queue</button>
                </div>

                <div className="space-y-4">
                  {isLoadingTickets ? (
                    <div className="flex flex-col items-center justify-center py-20 text-slate-500">
                      <Loader2 className="w-8 h-8 animate-spin mb-4" />
                      <p className="text-sm font-mono uppercase tracking-widest">Syncing with neural queue...</p>
                    </div>
                  ) : tickets.length === 0 ? (
                    <div className="text-center py-20 text-slate-500 border border-dashed border-outline-variant/20 rounded-xl">
                      <Ticket className="w-12 h-12 mx-auto mb-4 opacity-20" />
                      <p className="text-sm">No active support tickets found.</p>
                    </div>
                  ) : (
                    tickets.map(ticket => (
                      <div key={ticket.id} className="p-5 bg-surface-container-lowest rounded-xl border border-outline-variant/10 hover:border-primary/30 transition-all group">
                        <div className="flex justify-between items-start mb-3">
                          <div>
                            <span className="text-[10px] font-mono text-slate-500 block mb-1">ID: {ticket.id}</span>
                            <h4 className="text-sm font-bold text-white group-hover:text-primary transition-colors">{ticket.subject}</h4>
                          </div>
                          <div className={`px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-widest ${
                            ticket.status === 'OPEN' ? 'bg-primary/10 text-primary border border-primary/20' :
                            ticket.status === 'IN_PROGRESS' ? 'bg-secondary/10 text-secondary border border-secondary/20' :
                            'bg-green-500/10 text-green-500 border border-green-500/20'
                          }`}>
                            {ticket.status}
                          </div>
                        </div>
                        <p className="text-xs text-slate-400 line-clamp-2 mb-4">{ticket.description}</p>
                        <div className="flex justify-between items-center pt-4 border-t border-outline-variant/5">
                          <div className="flex items-center gap-4">
                            <div className="flex items-center gap-1.5">
                              <Clock className="w-3 h-3 text-slate-500" />
                              <span className="text-[10px] text-slate-500">{new Date(ticket.createdAt).toLocaleDateString()}</span>
                            </div>
                            <div className="flex items-center gap-1.5">
                              <ShieldAlert className={`w-3 h-3 ${
                                ticket.priority === 'CRITICAL' ? 'text-error' :
                                ticket.priority === 'HIGH' ? 'text-orange-500' :
                                'text-slate-500'
                              }`} />
                              <span className={`text-[10px] font-bold ${
                                ticket.priority === 'CRITICAL' ? 'text-error' :
                                ticket.priority === 'HIGH' ? 'text-orange-500' :
                                'text-slate-500'
                              }`}>{ticket.priority}</span>
                            </div>
                          </div>
                          <button className="text-[10px] font-bold text-primary hover:underline">VIEW DETAILS</button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div 
            key="chat"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="flex flex-col h-[600px] glass-card rounded-2xl border border-outline-variant/15 bg-surface-container-low/30 overflow-hidden"
          >
            {/* Chat Header */}
            <div className="px-8 py-4 bg-surface-container-high border-b border-outline-variant/15 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="bg-secondary/20 p-2 rounded-lg">
                  <Bot className="text-secondary w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">Neural Support Bot</h3>
                  <div className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></span>
                    <span className="text-[10px] text-slate-400 uppercase tracking-widest">Real-time Sync Active</span>
                  </div>
                </div>
              </div>
              <button 
                onClick={() => setChatMessages([])}
                className="text-[10px] font-bold text-slate-500 hover:text-white transition-colors"
              >
                CLEAR SESSION
              </button>
            </div>

            {/* Chat Messages */}
            <div className="flex-1 overflow-y-auto p-8 space-y-6 scrollbar-thin scrollbar-thumb-outline-variant/20">
              {chatMessages.length === 0 && (
                <div className="flex flex-col items-center justify-center h-full text-center max-w-sm mx-auto">
                  <div className="bg-secondary/10 p-6 rounded-full mb-6">
                    <MessageSquare className="w-12 h-12 text-secondary opacity-50" />
                  </div>
                  <h4 className="text-white font-bold mb-2">Neural Link Established</h4>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Hello, {user.name}. I am the PhishGuard AI Support Bot. How can I assist you with your security operations today?
                  </p>
                </div>
              )}
              
              {chatMessages.map((msg) => (
                <div key={msg.id} className={`flex gap-4 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${msg.role === 'user' ? 'bg-primary/20 text-primary' : 'bg-secondary/20 text-secondary'}`}>
                    {msg.role === 'user' ? <User className="w-5 h-5" /> : <Bot className="w-5 h-5" />}
                  </div>
                  <div className={`max-w-[80%] p-4 rounded-2xl text-sm leading-relaxed ${
                    msg.role === 'user' 
                      ? 'bg-primary text-on-primary rounded-tr-none' 
                      : 'bg-surface-container-lowest text-slate-200 rounded-tl-none border border-outline-variant/10'
                  }`}>
                    {msg.content}
                    <div className={`text-[9px] mt-2 opacity-50 ${msg.role === 'user' ? 'text-right' : ''}`}>
                      {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </div>
                  </div>
                </div>
              ))}
              
              {isChatLoading && (
                <div className="flex gap-4">
                  <div className="w-8 h-8 rounded-lg bg-secondary/20 text-secondary flex items-center justify-center shrink-0">
                    <Bot className="w-5 h-5" />
                  </div>
                  <div className="bg-surface-container-lowest p-4 rounded-2xl rounded-tl-none border border-outline-variant/10">
                    <div className="flex gap-1">
                      <span className="w-1.5 h-1.5 bg-secondary rounded-full animate-bounce"></span>
                      <span className="w-1.5 h-1.5 bg-secondary rounded-full animate-bounce [animation-delay:0.2s]"></span>
                      <span className="w-1.5 h-1.5 bg-secondary rounded-full animate-bounce [animation-delay:0.4s]"></span>
                    </div>
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            {/* Chat Input */}
            <div className="p-6 bg-surface-container-high/50 border-t border-outline-variant/15">
              <form onSubmit={handleSendMessage} className="relative">
                <input 
                  type="text" 
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder="Type your security inquiry..."
                  className="w-full bg-surface-container-lowest border border-outline-variant/20 rounded-xl pl-6 pr-16 py-4 text-sm text-white focus:outline-none focus:ring-1 focus:ring-secondary/50"
                />
                <button 
                  type="submit"
                  disabled={!chatInput.trim() || isChatLoading}
                  className="absolute right-2 top-2 bottom-2 px-4 bg-secondary text-on-secondary rounded-lg font-bold hover:brightness-110 transition-all disabled:opacity-50"
                >
                  <Send className="w-5 h-5" />
                </button>
              </form>
              <p className="text-[9px] text-slate-500 mt-3 text-center uppercase tracking-widest">
                AI support is monitored for quality assurance and neural training.
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
