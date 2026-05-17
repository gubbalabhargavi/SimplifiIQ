import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  BarChart3, 
  Send, 
  CheckCircle2, 
  ArrowRight, 
  Layout, 
  Search, 
  Cpu, 
  Zap, 
  Globe,
  Mail,
  Building2,
  User,
  ExternalLink,
  ChevronRight,
  ShieldCheck,
  Rocket,
  Database
} from 'lucide-react';

// --- Types ---
interface AuditReport {
  executiveSummary: string;
  companyAnalysis: string;
  seoInsights: string;
  uxReview: string;
  aiOpportunities: string;
  automationRecommendations: string;
  growthSuggestions: string;
  technicalImprovements: string[];
  strategicNextSteps: string[];
}

interface LeadForm {
  firstName: string;
  lastName: string;
  email: string;
  companyName: string;
  companyUrl: string;
}

export default function App() {
  const [formData, setFormData] = useState<LeadForm>({
    firstName: '',
    lastName: '',
    email: '',
    companyName: '',
    companyUrl: '',
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [step, setStep] = useState(0); // 0: Form, 1: Loading, 2: Result
  const [report, setReport] = useState<AuditReport | null>(null);
  const [loadingText, setLoadingText] = useState('Initiating Audit...');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setStep(1);

    const stages = [
      'Connecting to SimplifIQ AI Engine...',
      'Crawling website architecture...',
      'Analyzing SEO & Technical Stack...',
      'Reviewing User Experience...',
      'Identifying AI Opportunities...',
      'Synthesizing Strategic Audit...',
      'Finalizing Reports...'
    ];

    let currentStage = 0;
    const interval = setInterval(() => {
      if (currentStage < stages.length - 1) {
        currentStage++;
        setLoadingText(stages[currentStage]);
      }
    }, 2500);

    try {
      const response = await fetch('/api/audit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await response.json();
      if (data.success) {
        setReport(data.report);
        setStep(2);
      } else {
        alert('Audit failed: ' + data.error);
        setStep(0);
      }
    } catch (error) {
      console.error(error);
      alert('An expected error occurred.');
      setStep(0);
    } finally {
      setIsSubmitting(false);
      clearInterval(interval);
    }
  };

  return (
    <div className="flex h-screen bg-zinc-950 text-zinc-100 font-sans overflow-hidden">
      {/* Sidebar */}
      <aside className="w-64 border-r border-zinc-800 flex flex-col bg-zinc-950 hidden lg:flex">
        <div className="p-6 border-b border-zinc-800 flex items-center gap-3">
          <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center font-bold text-white shadow-lg shadow-indigo-500/20">S</div>
          <span className="text-lg font-semibold tracking-tight text-white">SimplifIQ AI</span>
        </div>
        <nav className="flex-1 p-4 space-y-1">
          <button onClick={() => setStep(0)} className={`w-full px-3 py-2 rounded-md text-sm flex items-center gap-3 transition-colors ${step === 0 ? 'bg-zinc-900 text-white' : 'text-zinc-400 hover:bg-zinc-900'}`}>
            <Layout className={`w-4 h-4 ${step === 0 ? 'text-indigo-400' : ''}`} />
            Dashboard
          </button>
          <button className="w-full px-3 py-2 text-zinc-400 text-sm flex items-center gap-3 hover:bg-zinc-900 rounded-md transition-colors">
            <Search className="w-4 h-4" />
            Lead Intake
          </button>
          <button className="w-full px-3 py-2 text-zinc-400 text-sm flex items-center gap-3 hover:bg-zinc-900 rounded-md transition-colors">
            <BarChart3 className="w-4 h-4" />
            Audit Archive
          </button>
          <button className="w-full px-3 py-2 text-zinc-400 text-sm flex items-center gap-3 hover:bg-zinc-900 rounded-md transition-colors">
            <Cpu className="w-4 h-4" />
            Configurations
          </button>
        </nav>
        <div className="p-4 border-t border-zinc-800">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
            <span className="text-[11px] text-zinc-400 font-medium uppercase tracking-wider">Systems Operational</span>
          </div>
          <div className="bg-zinc-900 p-3 rounded-lg border border-zinc-800">
            <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold mb-1 font-display">Engine Usage</p>
            <div className="w-full bg-zinc-800 h-1 rounded-full mb-2">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: '65%' }}
                className="bg-indigo-500 h-1 rounded-full"
              />
            </div>
            <p className="text-[10px] text-zinc-400 font-mono">STABLE - 3.2ms latency</p>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-full bg-zinc-950 overflow-y-auto">
        {/* Header */}
        <header className="h-16 border-b border-zinc-800 flex items-center justify-between px-8 bg-zinc-950 sticky top-0 z-40 backdrop-blur-sm bg-zinc-950/80">
          <div className="flex items-center gap-4">
            <h2 className="text-xl font-medium text-zinc-100 font-display transition-all">
              {step === 2 ? 'Audit Intelligence' : 'Business Audit Pipeline'}
            </h2>
            <span className="px-2 py-0.5 bg-indigo-500/10 text-indigo-400 rounded text-[10px] font-bold border border-indigo-500/20 uppercase tracking-wider">
              AI Automated
            </span>
          </div>
          <div className="flex items-center gap-6">
            <div className="hidden sm:flex -space-x-2">
              <div className="w-8 h-8 rounded-full border-2 border-zinc-950 bg-indigo-600 flex items-center justify-center text-[10px] font-bold">GPT</div>
              <div className="w-8 h-8 rounded-full border-2 border-zinc-950 bg-emerald-600 flex items-center justify-center text-[10px] font-bold">X</div>
              <div className="w-8 h-8 rounded-full border-2 border-zinc-950 bg-zinc-800 flex items-center justify-center text-[10px] font-bold">AI</div>
            </div>
            <button 
              onClick={() => setStep(0)}
              className="px-4 py-1.5 bg-white text-black text-xs font-bold rounded-md hover:bg-zinc-200 transition-colors"
            >
              New Audit
            </button>
          </div>
        </header>

        <div className="flex-1 p-6 md:p-8">
          <AnimatePresence mode="wait">
            {step === 0 && (
              <motion.div
                key="form"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="max-w-4xl mx-auto grid md:grid-cols-5 gap-12 pt-10"
              >
                <div className="md:col-span-3">
                  <h1 className="text-5xl font-light text-white tracking-tight leading-[1.1] mb-6 font-display">
                    Personalized <span className="text-indigo-400 font-medium">Business Audits</span> powered by Visionary AI.
                  </h1>
                  <p className="text-zinc-400 text-lg mb-10 leading-relaxed font-light">
                    Transform your digital presence with instant, high-fidelity audits. 
                    Uncover UX friction, SEO leverage targets, and strategic growth ops.
                  </p>

                  <div className="grid grid-cols-2 gap-4">
                    {[
                      { icon: Zap, label: 'Instant Flow' },
                      { icon: ShieldCheck, label: 'Secure Engine' },
                      { icon: Mail, label: 'Auto Outreach' },
                      { icon: Database, label: 'Data Enrichment' },
                    ].map((f) => (
                      <div key={f.label} className="flex items-center gap-3 text-zinc-500">
                        <f.icon className="w-5 h-5 text-indigo-500/50" />
                        <span className="text-xs font-bold uppercase tracking-widest">{f.label}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="md:col-span-2">
                  <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-8 shadow-2xl relative overflow-hidden group">
                    <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-indigo-500 to-violet-500"></div>
                    <h2 className="text-xl font-bold mb-6 text-white">Intake Portal</h2>
                    
                    <form onSubmit={handleSubmit} className="space-y-4">
                      <div className="grid grid-cols-2 gap-3">
                        <input 
                          required
                          name="firstName"
                          value={formData.firstName}
                          onChange={handleChange}
                          placeholder="First Name"
                          className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-3 text-sm focus:ring-1 focus:ring-indigo-500 transition-all placeholder:text-zinc-600"
                        />
                        <input 
                          required
                          name="lastName"
                          value={formData.lastName}
                          onChange={handleChange}
                          placeholder="Last Name"
                          className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-3 text-sm focus:ring-1 focus:ring-indigo-500 transition-all placeholder:text-zinc-600"
                        />
                      </div>
                      <input 
                        required
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        placeholder="Business Email"
                        className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-3 text-sm focus:ring-1 focus:ring-indigo-500 transition-all placeholder:text-zinc-600"
                      />
                      <input 
                        required
                        name="companyName"
                        value={formData.companyName}
                        onChange={handleChange}
                        placeholder="Company Name"
                        className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-3 text-sm focus:ring-1 focus:ring-indigo-500 transition-all placeholder:text-zinc-600"
                      />
                      <input 
                        required
                        type="url"
                        name="companyUrl"
                        value={formData.companyUrl}
                        onChange={handleChange}
                        placeholder="Website (https://...)"
                        className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-3 text-sm focus:ring-1 focus:ring-indigo-500 transition-all placeholder:text-zinc-600"
                      />
                      <button 
                        disabled={isSubmitting}
                        className="w-full bg-indigo-600 text-white font-bold py-3.5 rounded-lg hover:bg-indigo-700 transition-all flex items-center justify-center gap-2 shadow-lg shadow-indigo-500/20 disabled:opacity-50 mt-4 group"
                      >
                        Initiate AI Audit
                        <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                      </button>
                    </form>
                    <p className="text-[10px] text-zinc-500 mt-6 text-center font-bold tracking-widest uppercase opacity-50">
                      Processing v1.4.2-stable
                    </p>
                  </div>
                </div>
              </motion.div>
            )}

            {step === 1 && (
              <motion.div
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="max-w-xl mx-auto flex flex-col items-center justify-center min-h-[60vh] text-center"
              >
                <div className="w-16 h-16 border-2 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin mb-8"></div>
                <h2 className="text-2xl font-light text-white mb-3 font-display tracking-tight">{loadingText}</h2>
                <p className="text-zinc-500 text-sm max-w-xs leading-relaxed">SimplifIQ Engine is analyzing your digital infrastructure and synthesized proprietary growth models.</p>
                <div className="mt-10 w-full bg-zinc-900 h-1.5 rounded-full overflow-hidden border border-zinc-800">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: '100%' }}
                    transition={{ duration: 20 }}
                    className="h-full bg-indigo-500 shadow-[0_0_10px_rgba(99,102,241,0.5)]"
                  />
                </div>
              </motion.div>
            )}

            {step === 2 && report && (
              <motion.div
                key="result"
                initial={{ opacity: 0, scale: 0.99 }}
                animate={{ opacity: 1, scale: 1 }}
                className="max-w-6xl mx-auto space-y-6"
              >
                {/* Active Audit Banner */}
                <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-8 relative overflow-hidden group">
                  <div className="absolute top-6 right-6 flex items-center gap-3">
                    <span className="text-[10px] text-zinc-500 uppercase tracking-widest font-black">Process ID: #S-9102</span>
                    <div className="px-2 py-0.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded text-[10px] font-bold uppercase tracking-widest">Completed</div>
                  </div>
                  
                  <div className="flex flex-col md:flex-row md:items-start justify-between gap-8 pt-4">
                    <div className="space-y-1">
                      <p className="text-zinc-500 text-xs font-bold uppercase tracking-widest mb-1">Company Profile</p>
                      <h1 className="text-4xl font-light text-white tracking-tight leading-none font-display mb-1">{formData.companyName}</h1>
                      <div className="flex items-center gap-2 text-zinc-400 text-sm">
                        <Globe className="w-4 h-4 text-indigo-400/50" /> {formData.companyUrl}
                      </div>
                    </div>
                    <div className="flex gap-10">
                      <StatItem label="UX Score" value="A+" sub="Optimized" color="text-indigo-400" />
                      <StatItem label="SEO Health" value="84%" sub="Stable" color="text-emerald-400" />
                      <StatItem label="AI Potential" value="92%" sub="High" color="text-violet-400" />
                    </div>
                  </div>

                  <div className="mt-10 pt-8 border-t border-zinc-800/50">
                    <h3 className="text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-4">Executive Briefing</h3>
                    <p className="text-lg text-zinc-300 leading-relaxed font-light font-display">
                      {report.executiveSummary}
                    </p>
                  </div>
                </div>

                {/* Insight Matrix */}
                <div className="grid md:grid-cols-3 gap-6">
                  <InsightCard title="UX Architecture" icon={Layout} content={report.uxReview} />
                  <InsightCard title="Visibility Engine" icon={Search} content={report.seoInsights} />
                  <InsightCard title="AI Strategic Ops" icon={Cpu} content={report.aiOpportunities} />
                </div>

                <div className="grid lg:grid-cols-12 gap-6">
                  <div className="lg:col-span-8 space-y-6">
                    {/* Growth Grid */}
                    <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6">
                      <h3 className="text-xs font-black text-zinc-500 uppercase tracking-widest mb-6">Automation & Growth Roadmap</h3>
                      <div className="space-y-6">
                         <div>
                            <h4 className="text-sm font-bold text-white mb-2">Automation Recommendations</h4>
                            <p className="text-sm text-zinc-400 leading-relaxed">{report.automationRecommendations}</p>
                         </div>
                         <div>
                            <h4 className="text-sm font-bold text-white mb-2">Growth Suggestions</h4>
                            <p className="text-sm text-zinc-400 leading-relaxed">{report.growthSuggestions}</p>
                         </div>
                      </div>
                    </div>

                    {/* Table View */}
                    <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden shadow-2xl">
                      <div className="px-6 py-4 border-b border-zinc-800 flex items-center justify-between">
                         <h3 className="text-xs font-black text-zinc-500 uppercase tracking-widest">Technical Implementation Stack</h3>
                         <button className="text-[10px] text-indigo-400 font-bold uppercase tracking-tight hover:text-indigo-300">View Deployment Guide</button>
                      </div>
                      <div className="p-0">
                        {report.technicalImprovements.map((item, i) => (
                          <div key={i} className="px-6 py-4 border-b border-zinc-800/50 flex items-center gap-4 hover:bg-zinc-800/20 transition-colors">
                            <span className="w-5 h-5 bg-zinc-800 rounded text-[10px] flex items-center justify-center text-zinc-500 font-mono italic">0{i+1}</span>
                            <span className="text-sm text-zinc-300 font-medium">{item}</span>
                            <ChevronRight className="w-4 h-4 text-zinc-700 ml-auto" />
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="lg:col-span-4 space-y-6">
                    {/* Action Items */}
                    <div className="bg-indigo-600 rounded-xl p-8 text-white relative overflow-hidden">
                       <Rocket className="absolute -right-8 -bottom-8 w-40 h-40 text-black/10" />
                       <div className="relative z-10">
                          <h3 className="text-xs font-black uppercase tracking-widest opacity-60 mb-6 font-display">Immediate Action items</h3>
                          <ul className="space-y-4 mb-8">
                            {report.strategicNextSteps.slice(0, 4).map((step, idx) => (
                              <li key={idx} className="flex gap-3 text-sm leading-tight font-medium">
                                <div className="w-1.5 h-1.5 rounded-full bg-white mt-1.5 shrink-0" />
                                {step}
                              </li>
                            ))}
                          </ul>
                          <button className="w-full bg-black text-white text-xs font-bold py-3 rounded-lg hover:bg-zinc-900 transition-all flex items-center justify-center gap-2">
                             Download Technical Archive <ExternalLink className="w-3.5 h-3.5" />
                          </button>
                       </div>
                    </div>

                    {/* Artifacts */}
                    <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6">
                       <h3 className="text-xs font-black text-zinc-500 uppercase tracking-widest mb-4">Generated Artifacts</h3>
                       <div className="space-y-3">
                          <ArtifactItem name="Full_Audit_Report.pdf" time="1m ago" type="PDF" />
                          <ArtifactItem name="Lead_Log_v1.sheet" time="Real-time" type="SHEET" />
                          <ArtifactItem name="UI_Moodboard.archive" time="30s ago" type="ZIP" />
                       </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Global Footer */}
        <footer className="h-10 border-t border-zinc-800 bg-zinc-950 px-8 flex items-center justify-between text-[10px] text-zinc-500 font-medium pb-20 sm:pb-0">
          <div className="flex gap-6">
            <span className="flex items-center gap-1.5"><span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span> ENGINE ONLINE</span>
            <span className="flex items-center gap-1.5"><span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span> CLOUD STORAGE READY</span>
          </div>
          <div className="hidden sm:flex gap-4 uppercase tracking-widest text-zinc-700">
            <span>Powered by SimplifIQ v2.0.1</span>
          </div>
        </footer>
      </main>
    </div>
  );
}

function StatItem({ label, value, sub, color }: { label: string, value: string, sub: string, color: string }) {
  return (
    <div className="text-center group cursor-default">
      <div className={`text-2xl font-mono ${color}`}>{value}</div>
      <div className="text-[10px] text-zinc-500 uppercase tracking-widest font-black leading-tight mt-1">{label}</div>
      <div className="text-[9px] text-zinc-600 uppercase font-medium">{sub}</div>
    </div>
  );
}

function InsightCard({ title, icon: Icon, content }: { title: string, icon: any, content: string }) {
  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 hover:shadow-2xl hover:shadow-indigo-500/5 transition-all">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-8 h-8 bg-zinc-950 rounded-lg flex items-center justify-center border border-zinc-800">
          <Icon className="w-4 h-4 text-indigo-400/70" />
        </div>
        <h4 className="text-xs font-black text-zinc-400 uppercase tracking-widest">{title}</h4>
      </div>
      <p className="text-sm text-zinc-300 leading-relaxed font-light">{content}</p>
    </div>
  );
}

function ArtifactItem({ name, time, type }: { name: string, time: string, type: string }) {
  return (
    <div className="flex items-center gap-3 bg-zinc-950 p-2.5 rounded border border-zinc-800 hover:border-zinc-700 transition-colors group cursor-pointer">
      <div className={`w-8 h-10 rounded flex items-center justify-center font-bold text-[9px] ${type === 'PDF' ? 'bg-red-500/10 text-red-500 border border-red-500/20' : type === 'SHEET' ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20' : 'bg-indigo-500/10 text-indigo-500 border border-indigo-500/20'}`}>
        {type}
      </div>
      <div className="flex-1">
        <p className="text-[11px] font-medium text-zinc-300">{name}</p>
        <p className="text-[9px] text-zinc-600 uppercase font-bold">{time}</p>
      </div>
      <ExternalLink className="w-3 h-3 text-zinc-700 group-hover:text-zinc-400" />
    </div>
  );
}

