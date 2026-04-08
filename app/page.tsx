'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { createClient } from '@supabase/supabase-js';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell,
} from 'recharts';
import {
  RefreshCw, Download, Settings, Mail, X, ChevronUp, ChevronDown,
  TrendingUp, Users, Send, CheckCircle, XCircle, Clock,
} from 'lucide-react';

// ─── Types ───────────────────────────────────────────────────────────────────
type LeadStatus = 'pending' | 'approved' | 'sent' | 'rejected' | 'error';
interface Lead {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  company: string;
  domain?: string;
  status: LeadStatus;
  ai_score: number | null;
  ai_reason: string | null;
  email_subject: string | null;
  email_body: string | null;
  created_at: string;
  processed_at: string | null;
  sent_at: string | null;
}

// ─── Demo Data ────────────────────────────────────────────────────────────────
const DEMO: Lead[] = [
  { id:'1', first_name:'Sarah',  last_name:'Müller', email:'s.mueller@techflow.de',       company:'TechFlow GmbH',       domain:'techflow.de',       status:'sent',     ai_score:9, ai_reason:'Digitale Agentur – perfekte Passung',                   email_subject:'Mehr Leads für TechFlow – vollautomatisch', email_body:'Hallo Sarah,\n\nwir helfen Agenturen wie TechFlow ihren Leadflow vollständig zu automatisieren.\n\nKurzes Gespräch?',                    created_at:'2026-04-07T08:15:00Z', processed_at:'2026-04-07T08:16:00Z', sent_at:'2026-04-07T08:17:00Z' },
  { id:'2', first_name:'Marcus', last_name:'Weber',  email:'m.weber@saas-pioneer.com',    company:'SaaS Pioneer',        domain:'saas-pioneer.com',  status:'sent',     ai_score:8, ai_reason:'SaaS-Unternehmen, klarer Bedarf an KI-Automation',      email_subject:'KI-Automation für SaaS-Teams',              email_body:'Hi Marcus,\n\nSaaS-Teams verlieren viel Zeit durch manuelle Prozesse. Wir automatisieren das komplett.\n\nInteressiert?',                  created_at:'2026-04-07T09:00:00Z', processed_at:'2026-04-07T09:01:00Z', sent_at:'2026-04-07T09:02:00Z' },
  { id:'3', first_name:'Lena',   last_name:'Braun',  email:'l.braun@e-shop-pro.de',       company:'E-Shop Pro',          domain:'e-shop-pro.de',     status:'approved', ai_score:7, ai_reason:'E-Commerce, interessant für Lead-Automation',           email_subject:'Mehr Umsatz mit automatisierten Leads',     email_body:'Hallo Lena,\n\nE-Commerce-Shops profitieren enorm von automatisierter Leadgenerierung. Demo?',                                              created_at:'2026-04-07T08:15:00Z', processed_at:'2026-04-07T08:16:00Z', sent_at:null },
  { id:'4', first_name:'Tom',    last_name:'Koch',   email:'t.koch@marketingpro.agency',  company:'MarketingPro Agency', domain:'marketingpro.agency',status:'sent',    ai_score:9, ai_reason:'Marketing-Agentur, sehr hoher Bedarf',                  email_subject:'Automation für MarketingPro',               email_body:'Hi Tom,\n\nMarketing-Agenturen sind unser Sweet Spot. Wir haben eine Lösung die perfekt passt.',                                           created_at:'2026-04-06T08:15:00Z', processed_at:'2026-04-06T08:16:00Z', sent_at:'2026-04-06T08:17:00Z' },
  { id:'5', first_name:'Anna',   last_name:'Wolf',   email:'a.wolf@stadtbad-berlin.de',   company:'Stadtbad Berlin',     domain:'stadtbad-berlin.de',status:'rejected', ai_score:2, ai_reason:'Öffentliche Einrichtung, kein Bedarf',                  email_subject:'',                                          email_body:'',                                                                                                                                          created_at:'2026-04-06T08:15:00Z', processed_at:'2026-04-06T08:16:00Z', sent_at:null },
  { id:'6', first_name:'Felix',  last_name:'Schulz', email:'f.schulz@cloudworks.io',      company:'CloudWorks',          domain:'cloudworks.io',     status:'sent',     ai_score:8, ai_reason:'Cloud-Provider, starker Fit für Automation',            email_subject:'CloudWorks + KI-Automation',                email_body:'Hi Felix,\n\nCloud-Anbieter automatisieren mit uns den Vertrieb komplett.',                                                                   created_at:'2026-04-05T08:15:00Z', processed_at:'2026-04-05T08:16:00Z', sent_at:'2026-04-05T08:17:00Z' },
  { id:'7', first_name:'Julia',  last_name:'Meyer',  email:'j.meyer@growth-hq.com',       company:'Growth HQ',           domain:'growth-hq.com',     status:'pending',  ai_score:null, ai_reason:null, email_subject:null, email_body:null,            created_at:'2026-04-08T07:00:00Z', processed_at:null, sent_at:null },
  { id:'8', first_name:'David',  last_name:'Lang',   email:'d.lang@nextstep-agency.de',   company:'NextStep Agency',     domain:'nextstep-agency.de',status:'pending',  ai_score:null, ai_reason:null, email_subject:null, email_body:null,            created_at:'2026-04-08T07:00:00Z', processed_at:null, sent_at:null },
  { id:'9', first_name:'Nina',   last_name:'Becker', email:'n.becker@webcraft-studio.de', company:'WebCraft Studio',     domain:'webcraft-studio.de',status:'sent',     ai_score:7, ai_reason:'Web-Agentur, gute Passung',                             email_subject:'WebCraft + Automation = mehr Umsatz',       email_body:'Hi Nina,\n\nWeb-Agenturen die Automation einsetzen wachsen 3x schneller. Lass uns reden.',                                                  created_at:'2026-04-05T10:00:00Z', processed_at:'2026-04-05T10:01:00Z', sent_at:'2026-04-05T10:02:00Z' },
  { id:'10',first_name:'Paul',   last_name:'Richter',email:'p.richter@databridge.eu',     company:'DataBridge',          domain:'databridge.eu',     status:'rejected', ai_score:3, ai_reason:'Daten-Middleware, kein klarer Fit',                     email_subject:'',                                          email_body:'',                                                                                                                                          created_at:'2026-04-04T08:15:00Z', processed_at:'2026-04-04T08:16:00Z', sent_at:null },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────
const scoreColor = (s: number) =>
  s >= 8 ? '#10b981' : s >= 6 ? '#f59e0b' : s >= 4 ? '#fb923c' : '#ef4444';

const formatDate = (iso: string | null) => {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: '2-digit' }) +
    ' ' + new Date(iso).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' });
};

const exportCSV = (leads: Lead[]) => {
  const header = ['Vorname', 'Nachname', 'Email', 'Firma', 'Score', 'Status', 'Betreff', 'Erstellt'];
  const rows = leads.map(l => [
    l.first_name, l.last_name, l.email, l.company,
    l.ai_score ?? '', l.status,
    (l.email_subject ?? '').replace(/,/g, ''), formatDate(l.created_at),
  ]);
  const csv = [header, ...rows].map(r => r.map(v => `"${v}"`).join(',')).join('\n');
  const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = `leads-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click(); URL.revokeObjectURL(url);
};

// ─── StatusBadge ─────────────────────────────────────────────────────────────
const STATUS_MAP: Record<LeadStatus, { label: string; cls: string }> = {
  pending:  { label: 'Pending',  cls: 'bg-amber-500/10 text-amber-400 border border-amber-500/20' },
  approved: { label: 'Approved', cls: 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' },
  sent:     { label: 'Sent',     cls: 'bg-blue-500/10 text-blue-400 border border-blue-500/20' },
  rejected: { label: 'Rejected', cls: 'bg-red-500/10 text-red-400 border border-red-500/20' },
  error:    { label: 'Error',    cls: 'bg-purple-500/10 text-purple-400 border border-purple-500/20' },
};

function StatusBadge({ status }: { status: LeadStatus }) {
  const { label, cls } = STATUS_MAP[status] ?? STATUS_MAP.error;
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold tracking-wide ${cls}`}>
      {label}
    </span>
  );
}

// ─── ScoreBar ─────────────────────────────────────────────────────────────────
function ScoreBar({ score }: { score: number | null }) {
  if (score === null) return <span className="text-slate-600 text-xs">—</span>;
  return (
    <div className="flex items-center gap-2">
      <span
        className="w-2 h-2 rounded-full flex-shrink-0"
        style={{ background: scoreColor(score), boxShadow: `0 0 6px ${scoreColor(score)}80` }}
      />
      <span className="font-semibold text-sm" style={{ color: scoreColor(score) }}>{score}</span>
    </div>
  );
}

// ─── LeadModal ───────────────────────────────────────────────────────────────
function LeadModal({ lead, onClose }: { lead: Lead; onClose: () => void }) {
  return (
    <div
      className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      onClick={e => e.target === e.currentTarget && onClose()}
    >
      <div className="glass rounded-2xl p-6 w-full max-w-xl max-h-[90vh] overflow-y-auto fade-in"
           style={{ background: '#0f0f1e', border: '1px solid rgba(255,255,255,0.1)' }}>
        {/* Header */}
        <div className="flex items-start justify-between mb-5">
          <div>
            <h2 className="text-lg font-semibold text-white">
              {lead.first_name} {lead.last_name}
            </h2>
            <p className="text-sm text-slate-400 mt-0.5">
              {lead.company} ·{' '}
              <a href={`mailto:${lead.email}`} className="text-violet-400 hover:underline">
                {lead.email}
              </a>
            </p>
          </div>
          <div className="flex items-center gap-3">
            <StatusBadge status={lead.status} />
            <button onClick={onClose} className="text-slate-500 hover:text-white transition-colors">
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Score */}
        {lead.ai_score !== null && (
          <div className="glass rounded-xl p-4 mb-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-slate-400 uppercase tracking-wider font-medium">AI Score</span>
              <span className="text-2xl font-bold" style={{ color: scoreColor(lead.ai_score) }}>
                {lead.ai_score}<span className="text-sm text-slate-500">/10</span>
              </span>
            </div>
            <div className="w-full bg-slate-800 rounded-full h-2 mb-3">
              <div
                className="h-2 rounded-full transition-all"
                style={{ width: `${lead.ai_score * 10}%`, background: scoreColor(lead.ai_score) }}
              />
            </div>
            {lead.ai_reason && (
              <p className="text-sm text-slate-300 italic">"{lead.ai_reason}"</p>
            )}
          </div>
        )}

        {/* Email Preview */}
        {lead.email_subject && (
          <div className="glass rounded-xl p-4 mb-4">
            <p className="text-xs text-slate-400 uppercase tracking-wider font-medium mb-2">Cold Email</p>
            <p className="text-sm font-medium text-white mb-3">📌 {lead.email_subject}</p>
            <div className="bg-slate-900 rounded-lg p-3 border border-slate-800">
              <p className="text-sm text-slate-300 whitespace-pre-wrap leading-relaxed">
                {lead.email_body}
              </p>
            </div>
          </div>
        )}

        {/* Timestamps */}
        <div className="grid grid-cols-3 gap-3 text-center mb-4">
          {[
            { label: 'Erstellt',     value: formatDate(lead.created_at) },
            { label: 'Verarbeitet',  value: formatDate(lead.processed_at) },
            { label: 'Gesendet',     value: formatDate(lead.sent_at) },
          ].map(({ label, value }) => (
            <div key={label} className="glass rounded-lg p-3">
              <p className="text-xs text-slate-500 mb-1">{label}</p>
              <p className="text-xs text-slate-300">{value}</p>
            </div>
          ))}
        </div>

        {/* Actions */}
        <div className="flex gap-2 justify-end">
          {lead.email_subject && (
            <a
              href={`mailto:${lead.email}?subject=${encodeURIComponent(lead.email_subject ?? '')}&body=${encodeURIComponent(lead.email_body ?? '')}`}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-white"
              style={{ background: 'linear-gradient(135deg, #22D3EE, #0ea5e9)' }}
            >
              <Mail size={14} /> Email öffnen
            </a>
          )}
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg text-sm font-medium text-slate-400 glass hover:text-white transition-colors"
          >
            Schließen
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Score Chart ──────────────────────────────────────────────────────────────
function ScoreChart({ leads }: { leads: Lead[] }) {
  const bins = Array.from({ length: 11 }, (_, i) => ({
    score: i.toString(),
    count: leads.filter(l => l.ai_score === i).length,
  }));
  return (
    <ResponsiveContainer width="100%" height={160}>
      <BarChart data={bins} margin={{ top: 4, right: 4, bottom: 0, left: -20 }}>
        <XAxis dataKey="score" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
        <YAxis tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
        <Tooltip
          contentStyle={{ background: '#1e1e2e', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, color: '#e2e8f0' }}
          labelStyle={{ color: '#94a3b8' }}
          cursor={{ fill: 'rgba(255,255,255,0.04)' }}
          formatter={(v: number) => [v, 'Leads']}
          labelFormatter={(l) => `Score ${l}`}
        />
        <Bar dataKey="count" radius={[4, 4, 0, 0]}>
          {bins.map(({ score }) => {
            const s = parseInt(score);
            const color = s >= 7 ? '#10b981' : s >= 5 ? '#f59e0b' : '#ef4444';
            return <Cell key={score} fill={color} fillOpacity={0.8} />;
          })}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

// ─── DigitalPeak Logo ─────────────────────────────────────────────────────────
function DPLogo({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) {
  const cls = size === 'lg' ? 'text-3xl font-black' : size === 'sm' ? 'text-sm font-bold' : 'text-base font-bold';
  return (
    <span className={cls} style={{ letterSpacing: '-0.5px' }}>
      <span style={{ color: '#ffffff' }}>Digital</span>
      <span style={{ color: '#22D3EE' }}>Peak</span>
    </span>
  );
}

// ─── Setup Screen ─────────────────────────────────────────────────────────────
function SetupScreen({ onDemo }: { onDemo: () => void }) {
  return (
    <div className="min-h-screen flex items-center justify-center p-4" style={{ background: '#06060A' }}>
      <div className="fade-in rounded-2xl p-8 max-w-md w-full text-center"
           style={{ background: '#0e0e14', border: '1px solid rgba(34,211,238,0.15)' }}>
        {/* Logo */}
        <div className="mb-6">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl mb-4"
               style={{ background: 'rgba(34,211,238,0.1)', border: '1px solid rgba(34,211,238,0.2)' }}>
            <span className="text-2xl">🕵️</span>
          </div>
          <div><DPLogo size="lg" /></div>
          <p className="text-xs text-slate-500 mt-1 tracking-widest uppercase">AI Agentur · Köln</p>
        </div>

        <h2 className="text-lg font-semibold text-white mb-1">Lead Dashboard</h2>
        <p className="text-slate-400 text-sm mb-6">
          Supabase-Zugangsdaten fehlen. Setze diese Variablen in Vercel:
        </p>
        <div className="text-left rounded-xl p-4 mb-6 space-y-2"
             style={{ background: 'rgba(34,211,238,0.03)', border: '1px solid rgba(34,211,238,0.1)' }}>
          {['NEXT_PUBLIC_SUPABASE_URL', 'NEXT_PUBLIC_SUPABASE_ANON_KEY'].map(v => (
            <div key={v} className="flex items-center gap-2">
              <span style={{ color: '#22D3EE' }} className="text-xs">✓</span>
              <code className="text-xs bg-black/30 px-2 py-0.5 rounded" style={{ color: '#22D3EE' }}>{v}</code>
            </div>
          ))}
        </div>
        <button
          onClick={onDemo}
          className="w-full py-3 rounded-xl font-semibold text-black transition-all hover:opacity-90 hover:scale-[1.01]"
          style={{ background: '#22D3EE' }}
        >
          Demo-Modus starten →
        </button>
        <p className="text-xs text-slate-600 mt-4">
          Powered by n8n · Claude AI · Supabase · DigitalPeak
        </p>
      </div>
    </div>
  );
}

// ─── Main Dashboard ───────────────────────────────────────────────────────────
export default function Dashboard() {
  const [leads,        setLeads]        = useState<Lead[]>([]);
  const [loading,      setLoading]      = useState(false);
  const [demoMode,     setDemoMode]     = useState(false);
  const [configured,   setConfigured]   = useState(false);
  const [filter,       setFilter]       = useState<string>('all');
  const [search,       setSearch]       = useState('');
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [lastRefresh,  setLastRefresh]  = useState<Date | null>(null);
  const [sortField,    setSortField]    = useState<keyof Lead>('created_at');
  const [sortAsc,      setSortAsc]      = useState(false);
  const supabase = useRef<ReturnType<typeof createClient> | null>(null);

  // Check config on mount
  useEffect(() => {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (url && key) {
      supabase.current = createClient(url, key);
      setConfigured(true);
    }
  }, []);

  const loadLeads = useCallback(async () => {
    if (demoMode) { setLeads(DEMO); setLastRefresh(new Date()); return; }
    if (!supabase.current) return;
    setLoading(true);
    try {
      const { data, error } = await supabase.current
        .from('leads')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(1000);
      if (error) throw error;
      setLeads(data ?? []);
      setLastRefresh(new Date());
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [demoMode]);

  useEffect(() => {
    if (configured || demoMode) {
      loadLeads();
      const t = setInterval(loadLeads, 30_000);
      return () => clearInterval(t);
    }
  }, [configured, demoMode, loadLeads]);

  // Stats
  const stats = {
    total:    leads.length,
    pending:  leads.filter(l => l.status === 'pending').length,
    approved: leads.filter(l => l.status === 'approved').length,
    sent:     leads.filter(l => l.status === 'sent').length,
    rejected: leads.filter(l => l.status === 'rejected').length,
    avgScore: (() => {
      const scored = leads.filter(l => l.ai_score !== null && l.ai_score > 0);
      return scored.length ? (scored.reduce((a, l) => a + (l.ai_score ?? 0), 0) / scored.length).toFixed(1) : '—';
    })(),
    sendRate: (() => {
      const processed = leads.filter(l => l.status !== 'pending').length;
      const sent = leads.filter(l => l.status === 'sent').length;
      return processed ? Math.round((sent / processed) * 100) : 0;
    })(),
  };

  // Filter + Search + Sort
  const filtered = leads
    .filter(l => filter === 'all' || l.status === filter)
    .filter(l => {
      if (!search) return true;
      const s = search.toLowerCase();
      return [l.first_name, l.last_name, l.email, l.company].join(' ').toLowerCase().includes(s);
    })
    .sort((a, b) => {
      const av = a[sortField] ?? '';
      const bv = b[sortField] ?? '';
      return sortAsc ? (av > bv ? 1 : -1) : (av < bv ? 1 : -1);
    });

  const toggleSort = (field: keyof Lead) => {
    if (sortField === field) setSortAsc(!sortAsc);
    else { setSortField(field); setSortAsc(false); }
  };

  const SortIcon = ({ field }: { field: keyof Lead }) =>
    sortField === field
      ? sortAsc ? <ChevronUp size={12} className="text-violet-400" />
                : <ChevronDown size={12} className="text-violet-400" />
      : <ChevronDown size={12} className="text-slate-600" />;

  if (!configured && !demoMode) return <SetupScreen onDemo={() => setDemoMode(true)} />;

  return (
    <div className="min-h-screen" style={{ background: '#080814' }}>
      {selectedLead && <LeadModal lead={selectedLead} onClose={() => setSelectedLead(null)} />}

      {/* ── Header ── */}
      <header className="sticky top-0 z-40 px-6 py-3"
              style={{ background: 'rgba(6,6,10,0.92)', backdropFilter: 'blur(16px)', borderBottom: '1px solid rgba(34,211,238,0.08)' }}>
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-9 h-9 rounded-xl"
                 style={{ background: 'rgba(34,211,238,0.1)', border: '1px solid rgba(34,211,238,0.2)' }}>
              <span className="text-base">🕵️</span>
            </div>
            <div>
              <DPLogo size="md" />
              <p className="text-xs leading-none mt-0.5" style={{ color: 'rgba(34,211,238,0.5)' }}>
                AI Agentur · Köln &nbsp;·&nbsp; Lead Dashboard
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {demoMode && (
              <span className="text-xs text-amber-400 bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 rounded-full font-medium">
                Demo
              </span>
            )}
            {lastRefresh && (
              <span className="text-xs text-slate-600 hidden sm:block">
                {lastRefresh.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })}
              </span>
            )}
            <button
              onClick={loadLeads}
              disabled={loading}
              className="px-3 py-1.5 rounded-lg text-xs transition-colors flex items-center gap-1.5 font-medium"
              style={{ background: 'rgba(34,211,238,0.08)', border: '1px solid rgba(34,211,238,0.15)', color: '#22D3EE' }}
            >
              <RefreshCw size={12} className={loading ? 'pulse' : ''} />
              <span className="hidden sm:inline">Refresh</span>
            </button>
            <button
              onClick={() => exportCSV(filtered)}
              className="px-3 py-1.5 rounded-lg text-xs transition-colors flex items-center gap-1.5"
              style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)', color: '#94a3b8' }}
            >
              <Download size={12} />
              <span className="hidden sm:inline">CSV</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 fade-in">

        {/* ── Stats ── */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 mb-6">
          {[
            { label: 'Gesamt',   value: stats.total,    icon: <Users size={16}/>,       color: '#a78bfa' },
            { label: 'Pending',  value: stats.pending,  icon: <Clock size={16}/>,        color: '#fbbf24' },
            { label: 'Approved', value: stats.approved, icon: <CheckCircle size={16}/>,  color: '#10b981' },
            { label: 'Sent',     value: stats.sent,     icon: <Send size={16}/>,         color: '#60a5fa' },
            { label: 'Rejected', value: stats.rejected, icon: <XCircle size={16}/>,      color: '#ef4444' },
          ].map(s => (
            <div key={s.label} className="glass rounded-xl p-4 relative overflow-hidden">
              <div className="absolute top-3 right-3 opacity-20" style={{ color: s.color }}>{s.icon}</div>
              <div className="text-2xl font-bold mb-0.5" style={{ color: s.color }}>{s.value}</div>
              <div className="text-xs text-slate-400">{s.label}</div>
            </div>
          ))}
        </div>

        {/* ── Chart + KPIs ── */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
          <div className="glass rounded-xl p-5 lg:col-span-2">
            <h3 className="text-sm font-medium text-slate-300 mb-4 flex items-center gap-2">
              <TrendingUp size={14} className="text-violet-400" />
              Score Verteilung
            </h3>
            <ScoreChart leads={leads} />
          </div>
          <div className="glass rounded-xl p-5">
            <h3 className="text-sm font-medium text-slate-300 mb-4">📌 Kennzahlen</h3>
            <div className="space-y-4">
              {[
                { label: 'Ø AI Score',  value: stats.avgScore,      color: '#10b981', pct: parseFloat(stats.avgScore as string) * 10 || 0 },
                { label: 'Send Rate',   value: `${stats.sendRate}%`, color: '#60a5fa', pct: stats.sendRate },
              ].map(k => (
                <div key={k.label}>
                  <div className="flex justify-between text-sm mb-1.5">
                    <span className="text-slate-400">{k.label}</span>
                    <span className="font-semibold" style={{ color: k.color }}>{k.value}</span>
                  </div>
                  <div className="w-full bg-slate-800 rounded-full h-1.5">
                    <div className="h-1.5 rounded-full" style={{ width: `${k.pct}%`, background: k.color }} />
                  </div>
                </div>
              ))}
              <div className="pt-2 border-t border-white/5 space-y-2">
                {[
                  { label: 'Score ≥ 7', count: leads.filter(l => (l.ai_score ?? 0) >= 7).length, color: '#10b981' },
                  { label: 'Score 5–6', count: leads.filter(l => (l.ai_score ?? 0) >= 5 && (l.ai_score ?? 0) < 7).length, color: '#f59e0b' },
                  { label: 'Score < 5', count: leads.filter(l => l.ai_score !== null && (l.ai_score ?? 0) < 5 && (l.ai_score ?? 0) > 0).length, color: '#ef4444' },
                ].map(k => (
                  <div key={k.label} className="flex justify-between text-sm">
                    <span className="text-slate-400">{k.label}</span>
                    <span className="font-semibold" style={{ color: k.color }}>{k.count}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* ── Lead Table ── */}
        <div className="glass rounded-xl overflow-hidden">
          {/* Table Toolbar */}
          <div className="p-4 border-b border-white/[0.04] flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
            <div className="flex gap-1 flex-wrap">
              {['all', 'pending', 'approved', 'sent', 'rejected'].map(f => {
                const count = f === 'all' ? stats.total
                  : f === 'pending'  ? stats.pending
                  : f === 'approved' ? stats.approved
                  : f === 'sent'     ? stats.sent
                  : stats.rejected;
                return (
                  <button
                    key={f}
                    onClick={() => setFilter(f)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all capitalize ${
                      filter === f ? '' : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
                    }`}
                    style={filter === f ? { background:'rgba(34,211,238,0.1)', color:'#22D3EE', border:'1px solid rgba(34,211,238,0.25)' } : {}}
                  >
                    {f === 'all' ? `Alle (${count})` : `${f} (${count})`}
                  </button>
                );
              })}
            </div>
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="🔍  Suche…"
              className="glass px-3 py-1.5 rounded-lg text-sm text-slate-300 outline-none focus:border-violet-500/50 w-full sm:w-48 placeholder-slate-600"
              style={{ border: '1px solid rgba(255,255,255,0.07)' }}
            />
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                  {([
                    ['first_name', 'Name'],
                    ['company',    'Firma'],
                    ['email',      'Email'],
                    ['ai_score',   'Score'],
                    ['status',     'Status'],
                    ['created_at', 'Erstellt'],
                  ] as [keyof Lead, string][]).map(([field, label]) => (
                    <th
                      key={field}
                      className="text-left px-4 py-3 text-xs font-medium text-slate-500 uppercase tracking-wider cursor-pointer select-none hover:text-slate-300 transition-colors"
                      onClick={() => toggleSort(field)}
                    >
                      <span className="flex items-center gap-1">
                        {label} <SortIcon field={field} />
                      </span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-12 text-center text-slate-500 text-sm">
                      {loading ? (
                        <span className="pulse">Lade Leads…</span>
                      ) : 'Keine Leads gefunden'}
                    </td>
                  </tr>
                ) : filtered.map(lead => (
                  <tr
                    key={lead.id}
                    onClick={() => setSelectedLead(lead)}
                    className="cursor-pointer border-b border-white/[0.025] transition-colors hover:bg-cyan-500/[0.04]"
                  >
                    <td className="px-4 py-3 font-medium text-white whitespace-nowrap">
                      {lead.first_name} {lead.last_name}
                    </td>
                    <td className="px-4 py-3 text-slate-300 whitespace-nowrap">{lead.company}</td>
                    <td className="px-4 py-3 text-violet-400 text-xs">{lead.email}</td>
                    <td className="px-4 py-3"><ScoreBar score={lead.ai_score} /></td>
                    <td className="px-4 py-3"><StatusBadge status={lead.status} /></td>
                    <td className="px-4 py-3 text-slate-500 text-xs whitespace-nowrap">
                      {formatDate(lead.created_at)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="px-4 py-3 border-t border-white/[0.04] flex justify-between items-center">
            <span className="text-xs text-slate-500">{filtered.length} von {leads.length} Leads</span>
            <span className="text-xs text-slate-700 hidden sm:block">
              Klick auf Lead für Details · Auto-Refresh 30s
            </span>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-8 pt-6 text-center" style={{ borderTop: '1px solid rgba(34,211,238,0.06)' }}>
          <div className="flex items-center justify-center gap-2 mb-1">
            <DPLogo size="sm" />
          </div>
          <p className="text-xs text-slate-600">
            AI Agentur · Köln &nbsp;·&nbsp; Lead Intelligence Dashboard
            {demoMode && <span style={{ color: '#f59e0b' }}> · Demo-Modus</span>}
          </p>
          <p className="text-xs mt-1" style={{ color: 'rgba(34,211,238,0.2)' }}>
            © {new Date().getFullYear()} DigitalPeak AI Agentur, Köln. Alle Rechte vorbehalten.
          </p>
        </div>
      </main>
    </div>
  );
}
