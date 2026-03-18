import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";
import { predictFlow } from "@/lib/api";
import {
  ArrowLeft, Shield, Activity, AlertTriangle, CheckCircle, Send,
  Gauge, Eye, Zap, Clock, ShieldAlert, ShieldCheck, BarChart3, Terminal
} from "lucide-react";
import CustomCursor from "@/components/CustomCursor";
import Navbar from "@/components/Navbar";

const scenarios = [
  { label: "Normal Traffic", protocol: "TCP", service: "http", flag: "SF", duration: 0, src_bytes: 215, dst_bytes: 45076, conn_count: 5, srv_count: 5, same_srv_rate: 1.0, diff_srv_rate: 0.0 },
  { label: "DoS Attack", protocol: "TCP", service: "private", flag: "S0", duration: 0, src_bytes: 0, dst_bytes: 0, conn_count: 123, srv_count: 6, same_srv_rate: 0.05, diff_srv_rate: 0.07 },
  { label: "Probe Attack", protocol: "ICMP", service: "eco_i", flag: "SF", duration: 0, src_bytes: 8, dst_bytes: 0, conn_count: 331, srv_count: 331, same_srv_rate: 1.0, diff_srv_rate: 0.0 },
  { label: "R2L Attack", protocol: "TCP", service: "ftp_data", flag: "SF", duration: 12, src_bytes: 0, dst_bytes: 5134, conn_count: 1, srv_count: 1, same_srv_rate: 1.0, diff_srv_rate: 0.0 },
];

const mockDetections = [
  { time: "2026-02-25 09:37:37.894", level: "INFO", ip: "192.168.1.45", threshold: 0.50, is_attack: true, prob: 0.8000, type: "Probe" },
  { time: "2026-02-25 09:38:20.040", level: "INFO", ip: "10.0.0.12", threshold: 0.50, is_attack: false, prob: 0.2700, type: "normal" },
  { time: "2026-02-25 09:38:28.713", level: "WARN", ip: "172.16.0.8", threshold: 0.20, is_attack: true, prob: 0.2700, type: "unknown" },
  { time: "2026-02-25 09:38:44.617", level: "INFO", ip: "10.0.0.55", threshold: 0.20, is_attack: false, prob: 0.1400, type: "normal" },
  { time: "2026-02-25 09:38:59.263", level: "INFO", ip: "192.168.1.100", threshold: 0.50, is_attack: false, prob: 0.1400, type: "normal" },
  { time: "2026-02-25 13:45:07.930", level: "INFO", ip: "10.0.0.3", threshold: 0.50, is_attack: false, prob: 0.1400, type: "normal" },
  { time: "2026-02-25 13:47:14.072", level: "CRIT", ip: "192.168.1.201", threshold: 0.50, is_attack: true, prob: 0.6600, type: "DoS" },
  { time: "2026-02-25 13:47:28.438", level: "WARN", ip: "172.16.0.44", threshold: 0.50, is_attack: true, prob: 0.8000, type: "Probe" },
];

type AnalysisResult = {
  is_attack: boolean;
  probability: number;
  attack_type: string;
  confidence: number;
} | null;

const Dashboard = () => {
  const [inputMode, setInputMode] = useState<"form" | "json">("form");
  const [scenario, setScenario] = useState(1);
  const [threshold, setThreshold] = useState(0.5);
  const [rawJson, setRawJson] = useState("");
  const [result, setResult] = useState<AnalysisResult>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [detections, setDetections] = useState(mockDetections);

  const s = scenarios[scenario];

  const [formData, setFormData] = useState({
    protocol: s.protocol, service: s.service, flag: s.flag,
    duration: s.duration, src_bytes: s.src_bytes, dst_bytes: s.dst_bytes,
    conn_count: s.conn_count, srv_count: s.srv_count,
    same_srv_rate: s.same_srv_rate, diff_srv_rate: s.diff_srv_rate,
  });

  const handleScenarioChange = (idx: number) => {
    setScenario(idx);
    const sc = scenarios[idx];
    setFormData({
      protocol: sc.protocol, service: sc.service, flag: sc.flag,
      duration: sc.duration, src_bytes: sc.src_bytes, dst_bytes: sc.dst_bytes,
      conn_count: sc.conn_count, srv_count: sc.srv_count,
      same_srv_rate: sc.same_srv_rate, diff_srv_rate: sc.diff_srv_rate,
    });
    setResult(null);
  };

  const analyzeFlow = async () => {

    setAnalyzing(true);
    setResult(null);

    try {

      let sample;

      if (inputMode === "json") {

        sample = JSON.parse(rawJson);

      } else {

        sample = {
          protocol_type: formData.protocol.toLowerCase(),
          service: formData.service,
          flag: formData.flag,
          duration: formData.duration,
          src_bytes: formData.src_bytes,
          dst_bytes: formData.dst_bytes,
          count: formData.conn_count,
          srv_count: formData.srv_count,
          same_srv_rate: formData.same_srv_rate,
          diff_srv_rate: formData.diff_srv_rate,
        };

      }

      const response = await predictFlow(sample, threshold);

      setResult({
        is_attack: response.is_attack,
        probability: response.probability,   // ✅ FIXED
        attack_type: response.attack_type,
        confidence: response.confidence ?? 0 // ✅ FIXED
      });

      setDetections(prev => [{
        time: new Date().toISOString().replace("T", " ").slice(0, 23),
        level: response.is_attack ? "WARN" : "INFO",
        ip: "127.0.0.1",
        threshold,
        is_attack: response.is_attack,
        prob: response.probability,
        type: response.attack_type,
      }, ...prev]);

    }
    catch (err) {

      console.error(err);
      alert("Inference failed. Check backend connection.");

    }
    finally {

      setAnalyzing(false);

    }

  };

  const stats = useMemo(() => {
    const total = detections.length;
    const attacks = detections.filter(d => d.is_attack).length;
    const normal = total - attacks;
    return { total, attacks, normal, rate: total > 0 ? ((attacks / total) * 100).toFixed(1) : "0" };
  }, [detections]);

  return (
    <>
      <CustomCursor />
      <div className="bg-background min-h-screen overflow-x-hidden">
        <Navbar />

        <div className="container px-6 pt-24 pb-16 max-w-7xl">
          {/* Header */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-10">
            <Link to="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors font-mono mb-6 block" data-cursor-hover>
              <ArrowLeft className="w-4 h-4" /> Back to Home
            </Link>
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center">
                <Shield className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h1 className="text-2xl md:text-3xl font-bold">
                  <span className="text-gradient-primary">Network Intrusion</span>{" "}
                  <span className="text-foreground">Detection</span>
                </h1>
                <p className="text-muted-foreground text-xs font-mono tracking-wide">ML-Powered Real-Time Flow Analysis</p>
              </div>
            </div>
          </motion.div>

          {/* Overview Stats */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8"
          >
            <StatCard icon={Eye} label="Total Analyzed" value={stats.total} color="primary" />
            <StatCard icon={ShieldCheck} label="Normal" value={stats.normal} color="primary" />
            <StatCard icon={ShieldAlert} label="Threats" value={stats.attacks} color="destructive" />
            <StatCard icon={Gauge} label="Threat Rate" value={`${stats.rate}%`} color={Number(stats.rate) > 30 ? "destructive" : "primary"} />
          </motion.div>

          {/* Main 2-column layout */}
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 mb-8">
            {/* Left: Input Panel */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
              className="lg:col-span-3 glass-surface rounded-xl overflow-hidden"
            >
              {/* Panel header */}
              <div className="px-6 py-4 border-b border-border flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Terminal className="w-4 h-4 text-primary" />
                  <h2 className="text-sm font-semibold text-foreground">Flow Analyzer</h2>
                </div>
                <div className="flex gap-1">
                  {(["form", "json"] as const).map(mode => (
                    <button
                      key={mode}
                      onClick={() => setInputMode(mode)}
                      data-cursor-hover
                      className={`px-3 py-1 rounded text-xs font-mono transition-all ${
                        inputMode === mode
                          ? "bg-primary/15 text-primary border border-primary/25"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {mode === "form" ? "Form" : "JSON"}
                    </button>
                  ))}
                </div>
              </div>

              <div className="p-6">
                {inputMode === "form" ? (
                  <>
                    {/* Scenario Selector */}
                    <div className="mb-6">
                      <label className="text-xs font-mono text-muted-foreground mb-2 block">Traffic Scenario</label>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                        {scenarios.map((sc, i) => (
                          <button
                            key={sc.label}
                            onClick={() => handleScenarioChange(i)}
                            data-cursor-hover
                            className={`px-3 py-2.5 rounded-lg text-xs font-mono transition-all border ${
                              scenario === i
                                ? i === 0
                                  ? "bg-primary/10 border-primary/30 text-primary"
                                  : "bg-destructive/10 border-destructive/30 text-destructive"
                                : "bg-secondary/50 border-border text-muted-foreground hover:border-primary/20 hover:text-foreground"
                            }`}
                          >
                            {sc.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Form Fields */}
                    <div className="grid grid-cols-3 gap-3 mb-3">
                      <FormField label="Protocol" value={formData.protocol} onChange={(v) => setFormData(p => ({ ...p, protocol: v }))} />
                      <FormField label="Service" value={formData.service} onChange={(v) => setFormData(p => ({ ...p, service: v }))} />
                      <FormField label="Flag" value={formData.flag} onChange={(v) => setFormData(p => ({ ...p, flag: v }))} />
                    </div>
                    <div className="grid grid-cols-3 gap-3 mb-3">
                      <FormField label="Duration" value={formData.duration} onChange={(v) => setFormData(p => ({ ...p, duration: Number(v) }))} type="number" />
                      <FormField label="Src Bytes" value={formData.src_bytes} onChange={(v) => setFormData(p => ({ ...p, src_bytes: Number(v) }))} type="number" />
                      <FormField label="Dst Bytes" value={formData.dst_bytes} onChange={(v) => setFormData(p => ({ ...p, dst_bytes: Number(v) }))} type="number" />
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                      <FormField label="Conn Count" value={formData.conn_count} onChange={(v) => setFormData(p => ({ ...p, conn_count: Number(v) }))} type="number" />
                      <FormField label="Srv Count" value={formData.srv_count} onChange={(v) => setFormData(p => ({ ...p, srv_count: Number(v) }))} type="number" />
                      <FormField label="Same Srv Rate" value={formData.same_srv_rate} onChange={(v) => setFormData(p => ({ ...p, same_srv_rate: Number(v) }))} type="number" />
                      <FormField label="Diff Srv Rate" value={formData.diff_srv_rate} onChange={(v) => setFormData(p => ({ ...p, diff_srv_rate: Number(v) }))} type="number" />
                    </div>
                  </>
                ) : (
                  <div>
                    <label className="text-xs font-mono text-muted-foreground mb-2 block">Raw JSON Input</label>
                    <textarea
                      value={rawJson}
                      onChange={(e) => setRawJson(e.target.value)}
                      placeholder='{"duration": 0, "protocol_type": "tcp", "service": "http", ...}'
                      className="w-full h-40 bg-secondary/50 border border-border rounded-lg px-4 py-3 text-sm text-foreground font-mono resize-y focus:outline-none focus:border-primary/40 transition-colors"
                      data-cursor-hover
                    />
                  </div>
                )}

                {/* Threshold + Analyze */}
                <div className="flex items-center justify-between mt-6 pt-5 border-t border-border">
                  <div className="flex items-center gap-3">
                    <label className="text-xs font-mono text-muted-foreground">Threshold</label>
                    <div className="flex items-center gap-2">
                      <input
                        type="range"
                        min={0}
                        max={1}
                        step={0.05}
                        value={threshold}
                        onChange={(e) => setThreshold(Number(e.target.value))}
                        className="w-24 accent-primary"
                        data-cursor-hover
                      />
                      <span className="text-sm font-mono text-primary w-10 text-center">{threshold.toFixed(2)}</span>
                    </div>
                  </div>
                  <button
                    onClick={analyzeFlow}
                    disabled={analyzing}
                    data-cursor-hover
                    className="px-6 py-2.5 rounded-lg bg-primary text-primary-foreground font-medium text-sm tracking-wide
                               hover:shadow-[0_0_30px_hsl(170_80%_50%/0.25)] transition-all duration-300 disabled:opacity-50
                               flex items-center gap-2 hover:scale-[1.02] active:scale-[0.98]"
                  >
                    {analyzing ? (
                      <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: "linear" }}>
                        <Activity className="w-4 h-4" />
                      </motion.div>
                    ) : (
                      <Send className="w-4 h-4" />
                    )}
                    {analyzing ? "Analyzing..." : "Analyze Flow"}
                  </button>
                </div>
              </div>
            </motion.div>

            {/* Right: Result Panel */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="lg:col-span-2 flex flex-col gap-6"
            >
              {/* Result Card */}
              <div className="glass-surface rounded-xl overflow-hidden flex-1">
                <div className="px-6 py-4 border-b border-border flex items-center gap-2">
                  <BarChart3 className="w-4 h-4 text-primary" />
                  <h2 className="text-sm font-semibold text-foreground">Analysis Result</h2>
                </div>

                <div className="p-6">
                  <AnimatePresence mode="wait">
                    {analyzing ? (
                      <motion.div
                        key="loading"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="flex flex-col items-center justify-center py-12 gap-4"
                      >
                        <motion.div
                          className="w-16 h-16 rounded-full border-2 border-primary/20 border-t-primary"
                          animate={{ rotate: 360 }}
                          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                        />
                        <p className="text-sm text-muted-foreground font-mono">Running inference...</p>
                      </motion.div>
                    ) : result ? (
                      <motion.div
                        key="result"
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0 }}
                      >
                        {/* Status indicator */}
                        <div className={`rounded-lg p-4 mb-5 border ${
                          result.is_attack
                            ? "bg-destructive/5 border-destructive/20"
                            : "bg-primary/5 border-primary/20"
                        }`}>
                          <div className="flex items-center gap-2 mb-1">
                            {result.is_attack ? (
                              <AlertTriangle className="w-5 h-5 text-destructive" />
                            ) : (
                              <CheckCircle className="w-5 h-5 text-primary" />
                            )}
                            <span className={`text-sm font-bold tracking-wide ${result.is_attack ? "text-destructive" : "text-primary"}`}>
                              {result.is_attack ? "ATTACK DETECTED" : "NORMAL TRAFFIC"}
                            </span>
                          </div>
                        </div>

                        {/* Metrics */}
                        <div className="grid grid-cols-2 gap-3 mb-5">
                          <MetricBox label="Probability" value={(result.probability * 100).toFixed(0) + "%"} color={result.is_attack ? "destructive" : "primary"} />
                          <MetricBox label="Confidence" value={(result.confidence * 100).toFixed(0) + "%"} color="primary" />
                        </div>

                        <div className="mb-4">
                          <p className="text-xs font-mono text-muted-foreground mb-1">Attack Type</p>
                          <div className={`inline-flex items-center px-3 py-1.5 rounded-lg text-sm font-mono font-medium ${
                            result.is_attack
                              ? "bg-destructive/10 text-destructive border border-destructive/20"
                              : "bg-primary/10 text-primary border border-primary/20"
                          }`}>
                            {result.attack_type}
                          </div>
                        </div>

                        {/* Probability bar */}
                        <div>
                          <div className="flex justify-between text-xs font-mono text-muted-foreground mb-1.5">
                            <span>Probability</span>
                            <span>{((result.probability ?? 0) * 100).toFixed(0)}%</span>
                          </div>
                          <div className="h-2.5 bg-secondary rounded-full overflow-hidden">
                            <motion.div
                              className={`h-full rounded-full ${result.is_attack ? "bg-destructive" : "bg-primary"}`}
                              initial={{ width: 0 }}
                              animate={{ width: `${(result.probability ?? 0) * 100}%` }}
                              transition={{ duration: 1, ease: "easeOut" }}
                            />
                          </div>
                        </div>
                      </motion.div>
                    ) : (
                      <motion.div
                        key="empty"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="flex flex-col items-center justify-center py-12 gap-3 text-center"
                      >
                        <div className="w-14 h-14 rounded-full bg-secondary/50 flex items-center justify-center">
                          <Zap className="w-6 h-6 text-muted-foreground/40" />
                        </div>
                        <p className="text-sm text-muted-foreground">Select a scenario and click<br /><span className="text-primary font-medium">Analyze Flow</span> to begin</p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Recent Detections - Full Width */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="glass-surface rounded-xl overflow-hidden"
          >
            <div className="px-6 py-4 border-b border-border flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-primary" />
                <h2 className="text-sm font-semibold text-foreground">Recent Detections</h2>
                <span className="text-xs font-mono text-muted-foreground ml-2">{detections.length} events</span>
              </div>
              <div className="flex gap-4 text-xs font-mono text-muted-foreground">
                <span className="hidden md:inline">TIME</span>
                <span className="hidden md:inline">IP</span>
                <span className="hidden md:inline">STATUS</span>
                <span className="hidden md:inline">TYPE</span>
              </div>
            </div>

            <div className="max-h-[340px] overflow-y-auto">
              {detections.map((d, i) => (
                <motion.div
                  key={`${d.time}-${i}`}
                  initial={i === 0 ? { opacity: 0, y: -5 } : {}}
                  animate={{ opacity: 1, y: 0 }}
                  className={`px-6 py-3 flex items-center gap-4 border-b border-border/50 text-xs font-mono transition-colors hover:bg-secondary/30 ${
                    d.is_attack ? "hover:bg-destructive/5" : ""
                  }`}
                >
                  {/* Status dot */}
                  <div className={`w-2 h-2 rounded-full shrink-0 ${
                    d.is_attack ? "bg-destructive animate-pulse" : "bg-primary/50"
                  }`} />

                  {/* Time */}
                  <span className="text-muted-foreground w-44 shrink-0 hidden sm:block">{d.time}</span>

                  {/* Level */}
                  <span className={`w-10 shrink-0 font-medium ${
                    d.level === "CRIT" ? "text-destructive" :
                    d.level === "WARN" ? "text-accent" :
                    "text-muted-foreground"
                  }`}>{d.level}</span>

                  {/* IP */}
                  <span className="text-foreground/70 w-28 shrink-0 hidden md:block">{d.ip}</span>

                  {/* Attack status */}
                  <span className={`px-2 py-0.5 rounded text-[10px] font-medium shrink-0 ${
                    d.is_attack
                      ? "bg-destructive/10 text-destructive border border-destructive/20"
                      : "bg-primary/10 text-primary border border-primary/20"
                  }`}>
                    {d.is_attack ? "THREAT" : "SAFE"}
                  </span>

                  {/* Type */}
                  <span className={`shrink-0 ${d.is_attack ? "text-destructive" : "text-muted-foreground"}`}>
                    {d.type}
                  </span>

                  {/* Probability */}
                  <div className="ml-auto flex items-center gap-2 shrink-0">
                    <div className="w-16 h-1.5 bg-secondary rounded-full overflow-hidden hidden lg:block">
                      <div
                        className={`h-full rounded-full ${d.is_attack ? "bg-destructive" : "bg-primary/50"}`}
                        style={{ width: `${(d.prob ?? 0) * 100}%` }}
                      />
                    </div>
                    <span className="text-muted-foreground w-12 text-right">
                      {(d.prob ?? 0).toFixed(2)}
                    </span>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </>
  );
};

/* Sub-components */

const StatCard = ({ icon: Icon, label, value, color }: {
  icon: React.ElementType;
  label: string;
  value: string | number;
  color: "primary" | "destructive";
}) => (
  <div className="glass-surface rounded-xl p-4 flex items-center gap-3" data-cursor-hover>
    <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
      color === "destructive" ? "bg-destructive/10 border border-destructive/20" : "bg-primary/10 border border-primary/20"
    }`}>
      <Icon className={`w-4 h-4 ${color === "destructive" ? "text-destructive" : "text-primary"}`} />
    </div>
    <div>
      <p className={`text-lg font-bold font-mono ${color === "destructive" ? "text-destructive" : "text-primary"}`}>{value}</p>
      <p className="text-[10px] font-mono text-muted-foreground uppercase tracking-wider">{label}</p>
    </div>
  </div>
);

const MetricBox = ({ label, value, color }: { label: string; value: string; color: "primary" | "destructive" }) => (
  <div className="bg-secondary/30 rounded-lg p-3 text-center">
    <p className={`text-xl font-bold font-mono ${color === "destructive" ? "text-destructive" : "text-primary"}`}>{value}</p>
    <p className="text-[10px] font-mono text-muted-foreground uppercase tracking-wider mt-0.5">{label}</p>
  </div>
);

const FormField = ({ label, value, onChange, type = "text" }: {
  label: string;
  value: string | number;
  onChange: (v: string) => void;
  type?: string;
}) => (
  <div>
    <label className="text-[10px] font-mono text-muted-foreground mb-1 block uppercase tracking-wider">{label}</label>
    <input
      type={type}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full bg-secondary/50 border border-border rounded-lg px-3 py-2 text-sm text-foreground font-mono
                 focus:outline-none focus:border-primary/40 focus:bg-secondary/80 transition-all"
      data-cursor-hover
    />
  </div>
);

export default Dashboard;
