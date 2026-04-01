import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import dns from "dns";
import { promisify } from "util";
import ipaddr from "ipaddr.js";
import axios from "axios";

const lookup = promisify(dns.lookup);
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '10kb' })); // Limit request size to prevent DoS

  // In-memory cache for scan results (prevents redundant processing/API calls)
  const SCAN_CACHE = new Map<string, any>();
  const CACHE_TTL = 1000 * 60 * 60; // 1 hour

  // Basic Rate Limiting (Simple in-memory implementation)
  const RATE_LIMIT = new Map<string, { count: number, reset: number }>();
  const MAX_REQUESTS = 100;
  const WINDOW_SIZE = 1000 * 60 * 15; // 15 minutes

  function checkRateLimit(ip: string): boolean {
    const now = Date.now();
    const record = RATE_LIMIT.get(ip);
    if (!record || now > record.reset) {
      RATE_LIMIT.set(ip, { count: 1, reset: now + WINDOW_SIZE });
      return true;
    }
    if (record.count >= MAX_REQUESTS) return false;
    record.count++;
    return true;
  }

  // Data Normalization (Prevents Adversarial Evasion)
  function normalizeInput(text: string): string {
    return text
      .normalize('NFKC') // Normalize Unicode characters
      .replace(/[\u200B-\u200D\uFEFF]/g, '') // Strip zero-width characters
      .trim();
  }

  // PII Redaction for Logging
  function redactPII(text: string): string {
    return text
      .replace(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g, '[EMAIL_REDACTED]')
      .replace(/\b\d{3}[-.]?\d{3}[-.]?\d{4}\b/g, '[PHONE_REDACTED]')
      .replace(/\b\d{4}[- ]?\d{4}[- ]?\d{4}[- ]?\d{4}\b/g, '[CARD_REDACTED]');
  }

  // Heuristic Analysis Logic
  const PHISHING_KEYWORDS = [
    "urgent", "password", "reset", "verify", "account", "restricted", 
    "unauthorized", "suspended", "immediately", "permanently", "closed", 
    "secure", "auth", "login", "bank", "security", "identity"
  ];

  const SUSPICIOUS_TLDS = [".top", ".xyz", ".work", ".link", ".info", ".biz", ".online", ".site"];

  // SSRF Protection: Strict Network Egress Filtering & DNS Pinning
  const BLOCKED_IP_RANGES = [
    'private',      // RFC 1918 (10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16)
    'loopback',     // 127.0.0.0/8
    'linkLocal',    // 169.254.0.0/16 (Cloud Metadata)
    'uniqueLocal',  // fc00::/7 (IPv6 Private)
    'ipv4Mapped',   // ::ffff:0:0/96
    'reserved',
    'unspecified',
    'multicast'
  ];

  async function isSafeIp(ip: string): Promise<boolean> {
    try {
      const addr = ipaddr.parse(ip);
      const range = addr.range();
      return !BLOCKED_IP_RANGES.includes(range);
    } catch (e) {
      return false;
    }
  }

  /**
   * Sandbox Fetcher: Implements DNS Pinning to prevent DNS Rebinding
   * and strict IP filtering to prevent SSRF.
   */
  async function sandboxFetch(urlStr: string): Promise<{ data: string | null; error?: string; blocked?: boolean }> {
    try {
      const parsed = new URL(urlStr.startsWith('http') ? urlStr : `https://${urlStr}`);
      if (!['http:', 'https:'].includes(parsed.protocol)) {
        return { data: null, error: "Invalid protocol", blocked: true };
      }

      // 1. Resolve DNS once (DNS Pinning)
      const { address } = await lookup(parsed.hostname);
      
      // 2. Validate IP against RFC 1918 and Metadata ranges
      if (!(await isSafeIp(address))) {
        return { data: null, error: `Access to ${address} is restricted (SSRF Protection)`, blocked: true };
      }

      // 3. Perform request using the resolved IP to prevent rebinding
      // We use the IP in the URL but set the 'Host' header for the target server
      const isIPv6 = address.includes(':');
      const formattedAddress = isIPv6 ? `[${address}]` : address;
      const targetUrl = `${parsed.protocol}//${formattedAddress}${parsed.pathname}${parsed.search}`;
      
      const response = await axios.get(targetUrl, {
        headers: { 'Host': parsed.hostname },
        timeout: 2500,
        maxRedirects: 0, // Strictly no redirects to prevent Redirect-SSRF
        validateStatus: () => true,
      });

      const content = typeof response.data === 'string' ? response.data : JSON.stringify(response.data);
      return { data: content.slice(0, 500) };
    } catch (e: any) {
      const isBlocked = e.message?.includes('restricted') || e.message?.includes('Invalid protocol');
      return { data: null, error: e.message || "Sandbox fetch failed", blocked: isBlocked };
    }
  }

  async function analyzeHeuristics(text: string, type: 'URL' | 'TEXT') {
    const lowerText = text.toLowerCase();
    const explanations: string[] = [];
    let score = 0;
    let ssrfPreview: string | null = null;

    if (type === 'URL') {
      const result = await sandboxFetch(text);
      if (result.blocked) {
        explanations.push(`SSRF Protection: ${result.error}`);
        score += 100;
      } else if (result.error) {
        // General fetch error (DNS fail, timeout, etc)
        // We don't necessarily treat this as a 100% threat, but it's suspicious
        explanations.push(`Analysis Warning: ${result.error}`);
        score += 10; 
      } else {
        ssrfPreview = result.data;
      }
    } else {
      // Text analysis for SSRF keywords
      const blockedKeywords = ["localhost", "127.", "0.0.0.0", "169.254", "internal", ".internal", "metadata.google"];
      if (blockedKeywords.some(kw => lowerText.includes(kw))) {
        explanations.push("Message contains internal infrastructure signatures (SSRF Risk).");
        score += 60;
      }
      
      const urlRegex = /(https?:\/\/[^\s]+)/g;
      const urls = text.match(urlRegex);
      if (urls) {
        for (const u of urls) {
          const result = await sandboxFetch(u);
          if (result.blocked) {
            explanations.push(`Dangerous URL detected: ${u} (${result.error})`);
            score += 90;
          }
        }
      }
    }

    if (type === 'URL' && score < 100) {
      // URL specific checks
      try {
        const url = new URL(text.startsWith('http') ? text : `https://${text}`);
        const hostname = url.hostname;

        // Check TLD
        if (SUSPICIOUS_TLDS.some(tld => hostname.endsWith(tld))) {
          explanations.push(`Suspicious top-level domain (${hostname.split('.').pop()}) detected.`);
          score += 30;
        }

        // Check for numbers in hostname
        if (/\d/.test(hostname)) {
          explanations.push("Domain name contains numbers, which can be a sign of generated phishing domains.");
          score += 15;
        }

        // Check for keywords in hostname
        const foundHostKeywords = PHISHING_KEYWORDS.filter(kw => hostname.includes(kw));
        if (foundHostKeywords.length > 0) {
          explanations.push(`Domain contains sensitive keywords: ${foundHostKeywords.slice(0, 2).join(", ")}.`);
          score += 20;
        }

        // Check for long subdomains
        if (hostname.split('.').length > 4) {
          explanations.push("Excessive subdomains detected, often used to mask the real domain.");
          score += 10;
        }

      } catch (e) {
        explanations.push("Invalid URL format or malformed address.");
        score += 10;
      }
    } else {
      // Text specific checks
      const foundKeywords = PHISHING_KEYWORDS.filter(kw => lowerText.includes(kw));
      if (foundKeywords.length > 0) {
        explanations.push(`Message contains high-risk keywords: ${foundKeywords.slice(0, 3).join(", ")}.`);
        score += foundKeywords.length * 15;
      }

      if (lowerText.includes("click here") || lowerText.includes("link below")) {
        explanations.push("Call-to-action detected directing user to external links.");
        score += 20;
      }

      if (lowerText.includes("24 hours") || lowerText.includes("immediately")) {
        explanations.push("Artificial sense of urgency detected.");
        score += 25;
      }
    }

    // Cap score at 100
    const finalScore = Math.min(score, 100);
    let classification: 'Safe' | 'Suspicious' | 'Dangerous' = 'Safe';
    
    if (finalScore > 75) classification = 'Dangerous';
    else if (finalScore > 40) classification = 'Suspicious';

    if (explanations.length === 0) {
      explanations.push("No immediate red flags detected by heuristic engine.");
    }

    return {
      classification,
      confidence: finalScore,
      explanations,
      id: `PX-${Math.floor(Math.random() * 100000)}`,
      target: text,
      preview: ssrfPreview
    };
  }

  // Mock users for demo
  const MOCK_USERS = [
    { id: '1', email: 'admin@phishguard.ai', password: 'admin', role: 'ADMIN', name: 'Neural Admin' },
    { id: '2', email: 'user@phishguard.ai', password: 'user', role: 'USER', name: 'Security Analyst' },
  ];

  // In-memory store for tickets
  const TICKETS: any[] = [];

  // API Endpoints
  app.post("/api/login", (req, res) => {
    const { email, password, role } = req.body;
    
    const user = MOCK_USERS.find(u => u.email === email && u.password === password && u.role === role);
    
    if (!user) {
      return res.status(401).json({ error: "Invalid credentials or unauthorized role access." });
    }
    
    const { password: _, ...userWithoutPassword } = user;
    res.json({
      user: userWithoutPassword,
      token: `mock-jwt-token-${user.id}-${Date.now()}`
    });
  });

  app.post("/api/analyze", async (req, res) => {
    const clientIp = req.ip || 'unknown';
    if (!checkRateLimit(clientIp)) {
      return res.status(429).json({ error: "Too many requests. Please try again later." });
    }

    let { text, type } = req.body;
    
    if (!text) {
      return res.status(400).json({ error: "Text is required" });
    }

    // Input Size Limits (Prevent Resource Exhaustion)
    const MAX_TEXT_LENGTH = 5000;
    const MAX_URL_LENGTH = 2048;
    const limit = type === 'TEXT' ? MAX_TEXT_LENGTH : MAX_URL_LENGTH;

    if (text.length > limit) {
      return res.status(400).json({ error: `Input exceeds maximum length of ${limit} characters.` });
    }

    // Normalize Input
    text = normalizeInput(text);
    const cacheKey = `${type || 'URL'}:${text}`;

    // Check Cache
    const cached = SCAN_CACHE.get(cacheKey);
    if (cached && (Date.now() - cached.timestamp < CACHE_TTL)) {
      return res.json(cached.result);
    }

    // Log redacted input
    console.log(`[ANALYSIS] Type: ${type || 'URL'}, Input: ${redactPII(text).slice(0, 100)}...`);

    const result = await analyzeHeuristics(text, type || 'URL');
    
    // Store in Cache
    SCAN_CACHE.set(cacheKey, { result, timestamp: Date.now() });
    
    res.json(result);
  });

  app.get("/api/tickets", (req, res) => {
    const { userId, role } = req.query;
    if (role === 'ADMIN') {
      return res.json(TICKETS);
    }
    const userTickets = TICKETS.filter(t => t.userId === userId);
    res.json(userTickets);
  });

  app.post("/api/tickets", (req, res) => {
    const { userId, userEmail, subject, description, priority } = req.body;
    const newTicket = {
      id: `TKT-${Math.floor(Math.random() * 100000)}`,
      userId,
      userEmail,
      subject,
      description,
      priority: priority || 'MEDIUM',
      status: 'OPEN',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    TICKETS.push(newTicket);
    res.status(201).json(newTicket);
  });

  app.patch("/api/tickets/:id", (req, res) => {
    const { id } = req.params;
    const { status, priority } = req.body;
    const ticketIndex = TICKETS.findIndex(t => t.id === id);
    if (ticketIndex === -1) {
      return res.status(404).json({ error: "Ticket not found" });
    }
    TICKETS[ticketIndex] = {
      ...TICKETS[ticketIndex],
      status: status || TICKETS[ticketIndex].status,
      priority: priority || TICKETS[ticketIndex].priority,
      updatedAt: new Date().toISOString()
    };
    res.json(TICKETS[ticketIndex]);
  });

  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
