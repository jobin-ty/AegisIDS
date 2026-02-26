import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import { Link } from "react-router-dom";
import { Shield, ArrowLeft, Database, Brain, Cpu, BarChart3, Server, Workflow } from "lucide-react";
import CustomCursor from "@/components/CustomCursor";
import Navbar from "@/components/Navbar";
import FooterSection from "@/components/FooterSection";

const pipelineSteps = [
  {
    step: "01",
    title: "Data Ingestion",
    description: "Raw network packets are captured from live traffic or imported from pcap files. The system extracts TCP/IP headers, payload metadata, and session-level statistics.",
    details: ["Packet capture via libpcap", "Protocol parsing (TCP, UDP, ICMP)", "Session reconstruction & flow aggregation"],
    icon: Database,
    color: "primary" as const,
  },
  {
    step: "02",
    title: "Feature Extraction",
    description: "41 features are extracted from each connection record, matching the NSL-KDD feature schema. Includes intrinsic, content, time-based, and host-based features.",
    details: ["Duration, protocol, service, flag", "src/dst bytes, connection counts", "Serror/rerror rates, srv rates"],
    icon: Cpu,
    color: "accent" as const,
  },
  {
    step: "03",
    title: "Binary Classification",
    description: "A Random Forest classifier determines whether the traffic is normal or malicious with 99.2% accuracy. This stage acts as a high-speed gate for filtering benign traffic.",
    details: ["Random Forest with 100 estimators", "Binary output: Normal vs Attack", "< 5ms inference latency"],
    icon: Brain,
    color: "primary" as const,
  },
  {
    step: "04",
    title: "Attack Classification",
    description: "Malicious traffic is further classified into specific attack types: DoS, Probe, R2L, U2R, or Unknown. Multi-class model trained on balanced NSL-KDD subsets.",
    details: ["5 attack categories + Normal", "Weighted class balancing", "Confidence scoring per class"],
    icon: Workflow,
    color: "accent" as const,
  },
  {
    step: "05",
    title: "Alert & Response",
    description: "Detection results are served via RESTful API and WebSocket streams for real-time dashboards, SIEM integration, and automated response playbooks.",
    details: ["JSON API responses", "WebSocket live event stream", "Webhook & SIEM integration"],
    icon: BarChart3,
    color: "primary" as const,
  },
];

const techStack = [
  { name: "Python", role: "Core ML Engine" },
  { name: "Scikit-learn", role: "Model Training" },
  { name: "Flask / FastAPI", role: "REST API" },
  { name: "Docker", role: "Containerization" },
  { name: "NSL-KDD", role: "Training Dataset" },
  { name: "Random Forest", role: "Classifier" },
];

const Architecture = () => {
  const heroRef = useRef(null);
  const heroInView = useInView(heroRef, { once: true });
  const stackRef = useRef(null);
  const stackInView = useInView(stackRef, { once: true, margin: "-100px" });
  const diagramRef = useRef(null);
  const diagramInView = useInView(diagramRef, { once: true, margin: "-100px" });

  return (
    <>
      <CustomCursor />
      <div className="bg-background min-h-screen overflow-x-hidden">
        <Navbar />

        {/* Hero */}
        <section className="relative pt-32 pb-20 overflow-hidden">
          <div className="absolute inset-0 bg-grid" />
          <div className="container relative px-6" ref={heroRef}>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={heroInView ? { opacity: 1, y: 0 } : {}}
              className="mb-8"
            >
              <Link to="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors font-mono" data-cursor-hover>
                <ArrowLeft className="w-4 h-4" /> Back to Home
              </Link>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={heroInView ? { opacity: 1, y: 0 } : {}}
              transition={{ delay: 0.1 }}
              className="max-w-3xl"
            >
              <span className="text-xs font-mono text-primary tracking-widest uppercase mb-4 block">System Architecture</span>
              <h1 className="text-4xl md:text-6xl font-bold mb-6 leading-tight">
                <span className="text-gradient-primary">Detection</span>{" "}
                <span className="text-foreground">Pipeline</span>
              </h1>
              <p className="text-lg text-muted-foreground leading-relaxed max-w-2xl">
                From raw network packets to actionable threat intelligence — a multi-stage ML pipeline engineered for speed, accuracy, and reliability.
              </p>
            </motion.div>
          </div>
        </section>

        {/* Pipeline Steps */}
        <section className="relative py-20 overflow-hidden">
          <div className="container px-6">
            <div className="relative max-w-4xl mx-auto">
              <div className="absolute left-8 md:left-12 top-0 bottom-0 w-px bg-border" />

              {pipelineSteps.map((step, i) => {
                const StepIcon = step.icon;
                const isPrimary = step.color === "primary";
                return (
                  <PipelineStep key={step.step} step={step} index={i} />
                );
              })}
            </div>
          </div>
        </section>

        {/* System Diagram */}
        <section className="relative py-24 overflow-hidden" ref={diagramRef}>
          <div className="container px-6">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={diagramInView ? { opacity: 1, y: 0 } : {}}
              className="text-center mb-16"
            >
              <span className="text-xs font-mono text-primary tracking-widest uppercase mb-4 block">Overview</span>
              <h2 className="text-3xl md:text-4xl font-bold">
                <span className="text-foreground">System</span>{" "}
                <span className="text-gradient-primary">Flow</span>
              </h2>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={diagramInView ? { opacity: 1, y: 0 } : {}}
              transition={{ delay: 0.2 }}
              className="max-w-4xl mx-auto glass-surface rounded-xl p-8"
            >
              <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                {["Network Traffic", "Feature Extraction", "Binary Classifier", "Multi-class Classifier", "API / Dashboard"].map((label, i) => (
                  <div key={label} className="flex items-center gap-4">
                    <div className="glass-surface rounded-lg px-4 py-3 text-center border border-primary/10 hover:border-primary/30 transition-colors min-w-[140px]" data-cursor-hover>
                      <p className="text-xs font-mono text-primary mb-1">STAGE {String(i + 1).padStart(2, "0")}</p>
                      <p className="text-sm font-medium text-foreground">{label}</p>
                    </div>
                    {i < 4 && <span className="text-primary hidden md:block">→</span>}
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        </section>

        {/* Tech Stack */}
        <section className="relative py-24 overflow-hidden" ref={stackRef}>
          <div className="absolute inset-0 bg-grid-dense" />
          <div className="container relative px-6">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={stackInView ? { opacity: 1, y: 0 } : {}}
              className="text-center mb-16"
            >
              <span className="text-xs font-mono text-primary tracking-widest uppercase mb-4 block">Built With</span>
              <h2 className="text-3xl md:text-4xl font-bold">
                <span className="text-foreground">Technology</span>{" "}
                <span className="text-gradient-primary">Stack</span>
              </h2>
            </motion.div>

            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 max-w-2xl mx-auto">
              {techStack.map((tech, i) => (
                <motion.div
                  key={tech.name}
                  initial={{ opacity: 0, y: 20 }}
                  animate={stackInView ? { opacity: 1, y: 0 } : {}}
                  transition={{ delay: i * 0.08 }}
                  className="glass-surface-hover rounded-xl p-5 text-center"
                  data-cursor-hover
                >
                  <p className="text-foreground font-semibold text-sm mb-1">{tech.name}</p>
                  <p className="text-xs text-muted-foreground font-mono">{tech.role}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        <FooterSection />
      </div>
    </>
  );
};

const PipelineStep = ({ step, index }: { step: typeof pipelineSteps[0]; index: number }) => {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-50px" });
  const StepIcon = step.icon;
  const isPrimary = step.color === "primary";

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 30 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ delay: 0.1, duration: 0.5 }}
      className="relative pl-24 md:pl-32 mb-16 last:mb-0"
    >
      <div className="absolute left-8 md:left-12 -translate-x-1/2 z-10">
        <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${isPrimary ? "bg-primary/10 border border-primary/30" : "bg-accent/10 border border-accent/30"}`}>
          <StepIcon className={`w-5 h-5 ${isPrimary ? "text-primary" : "text-accent"}`} />
        </div>
      </div>

      <div className="glass-surface-hover rounded-xl p-6" data-cursor-hover>
        <span className={`text-xs font-mono tracking-widest ${isPrimary ? "text-primary" : "text-accent"}`}>
          STEP {step.step}
        </span>
        <h3 className="text-xl font-bold mt-2 mb-3 text-foreground">{step.title}</h3>
        <p className="text-sm text-muted-foreground leading-relaxed mb-4">{step.description}</p>
        <div className="flex flex-wrap gap-2">
          {step.details.map((d) => (
            <span key={d} className="text-xs font-mono px-3 py-1 rounded-full bg-secondary text-secondary-foreground">
              {d}
            </span>
          ))}
        </div>
      </div>
    </motion.div>
  );
};

export default Architecture;
