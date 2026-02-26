import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Shield, Brain, Zap, Network, Lock, BarChart3, Layers, Activity, Code, Globe, Server, Bell } from "lucide-react";
import CustomCursor from "@/components/CustomCursor";
import Navbar from "@/components/Navbar";
import FooterSection from "@/components/FooterSection";

const coreFeatures = [
  {
    icon: Shield,
    title: "Binary + Multiclass Detection",
    description: "Two-stage classification pipeline: first determines if traffic is malicious, then identifies the specific attack category with high confidence.",
    highlights: ["99.2% binary accuracy", "6 attack categories", "Layered precision"],
    accent: "primary" as const,
  },
  {
    icon: Brain,
    title: "Random Forest Classifier",
    description: "Ensemble learning with 100 decision tree estimators, trained on the NSL-KDD benchmark dataset for robust detection across varied attack vectors.",
    highlights: ["100 estimators", "Feature importance ranking", "Low overfitting risk"],
    accent: "accent" as const,
  },
  {
    icon: Zap,
    title: "Real-Time Inference",
    description: "Sub-5ms prediction latency per connection record. Optimized for high-throughput environments processing thousands of flows per second.",
    highlights: ["< 5ms latency", "Batch prediction support", "GPU optional"],
    accent: "primary" as const,
  },
  {
    icon: Network,
    title: "Deep Packet Analysis",
    description: "Extracts 41 features from network connections including intrinsic, content-based, time-based, and host-based attributes for comprehensive analysis.",
    highlights: ["41 feature vectors", "Protocol-aware parsing", "Session reconstruction"],
    accent: "accent" as const,
  },
  {
    icon: Lock,
    title: "Anomaly Detection",
    description: "ML-driven anomaly detection catches previously unseen attack patterns by identifying statistical deviations from learned normal behavior baselines.",
    highlights: ["Zero-day capable", "Behavioral baselines", "Adaptive thresholds"],
    accent: "primary" as const,
  },
  {
    icon: BarChart3,
    title: "Threat Dashboard",
    description: "Real-time visualization of detection results, network health metrics, attack distribution, and historical trend analysis in an interactive interface.",
    highlights: ["Live monitoring", "Attack timeline", "Export reports"],
    accent: "accent" as const,
  },
];

const integrationFeatures = [
  { icon: Code, title: "Python SDK", description: "Native Python library for seamless integration into data science and security workflows." },
  { icon: Globe, title: "REST API", description: "Standard HTTP endpoints for cross-platform compatibility with any language or framework." },
  { icon: Server, title: "Docker Ready", description: "Pre-built container images for one-command deployment in any environment." },
  { icon: Bell, title: "Webhook Alerts", description: "Push notifications to Slack, email, or custom endpoints on threat detection." },
];

const Features = () => {
  const heroRef = useRef(null);
  const heroInView = useInView(heroRef, { once: true });
  const intRef = useRef(null);
  const intInView = useInView(intRef, { once: true, margin: "-100px" });

  return (
    <>
      <CustomCursor />
      <div className="bg-background min-h-screen overflow-x-hidden">
        <Navbar />

        {/* Hero */}
        <section className="relative pt-32 pb-20 overflow-hidden">
          <div className="absolute inset-0 bg-grid" />
          <div className="container relative px-6" ref={heroRef}>
            <motion.div initial={{ opacity: 0, y: 20 }} animate={heroInView ? { opacity: 1, y: 0 } : {}} className="mb-8">
              <Link to="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors font-mono" data-cursor-hover>
                <ArrowLeft className="w-4 h-4" /> Back to Home
              </Link>
            </motion.div>
            <motion.div initial={{ opacity: 0, y: 30 }} animate={heroInView ? { opacity: 1, y: 0 } : {}} transition={{ delay: 0.1 }} className="max-w-3xl">
              <span className="text-xs font-mono text-primary tracking-widest uppercase mb-4 block">Capabilities</span>
              <h1 className="text-4xl md:text-6xl font-bold mb-6 leading-tight">
                <span className="text-gradient-primary">Advanced</span>{" "}
                <span className="text-foreground">Detection Features</span>
              </h1>
              <p className="text-lg text-muted-foreground leading-relaxed max-w-2xl">
                Multi-layered security powered by state-of-the-art machine learning models, engineered for precision and reliability.
              </p>
            </motion.div>
          </div>
        </section>

        {/* Core Features Grid */}
        <section className="relative py-20">
          <div className="container px-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {coreFeatures.map((f, i) => (
                <FeatureCard key={f.title} feature={f} index={i} />
              ))}
            </div>
          </div>
        </section>

        {/* Integration Features */}
        <section className="relative py-24 overflow-hidden" ref={intRef}>
          <div className="absolute inset-0 bg-grid-dense" />
          <div className="container relative px-6">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={intInView ? { opacity: 1, y: 0 } : {}}
              className="text-center mb-16"
            >
              <span className="text-xs font-mono text-primary tracking-widest uppercase mb-4 block">Developer Experience</span>
              <h2 className="text-3xl md:text-4xl font-bold">
                <span className="text-foreground">Seamless</span>{" "}
                <span className="text-gradient-primary">Integration</span>
              </h2>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 max-w-4xl mx-auto">
              {integrationFeatures.map((f, i) => {
                const Icon = f.icon;
                return (
                  <motion.div
                    key={f.title}
                    initial={{ opacity: 0, y: 20 }}
                    animate={intInView ? { opacity: 1, y: 0 } : {}}
                    transition={{ delay: i * 0.1 }}
                    className="glass-surface-hover rounded-xl p-5 text-center"
                    data-cursor-hover
                  >
                    <div className="w-10 h-10 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center mx-auto mb-3">
                      <Icon className="w-5 h-5 text-primary" />
                    </div>
                    <p className="text-sm font-semibold text-foreground mb-1">{f.title}</p>
                    <p className="text-xs text-muted-foreground leading-relaxed">{f.description}</p>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </section>

        <FooterSection />
      </div>
    </>
  );
};

const FeatureCard = ({ feature, index }: { feature: typeof coreFeatures[0]; index: number }) => {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-50px" });
  const Icon = feature.icon;
  const isPrimary = feature.accent === "primary";

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 40 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ delay: index * 0.08, duration: 0.5 }}
      className="group glass-surface-hover rounded-xl p-6 relative overflow-hidden"
      data-cursor-hover
    >
      <div className={`absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 ${isPrimary ? "bg-gradient-to-br from-primary/5 to-transparent" : "bg-gradient-to-br from-accent/5 to-transparent"}`} />

      <div className="relative z-10">
        <div className={`w-12 h-12 rounded-lg flex items-center justify-center mb-4 ${isPrimary ? "bg-primary/10 border border-primary/20" : "bg-accent/10 border border-accent/20"}`}>
          <Icon className={`w-6 h-6 ${isPrimary ? "text-primary" : "text-accent"}`} />
        </div>
        <h3 className="text-lg font-semibold mb-2 text-foreground group-hover:text-primary transition-colors duration-300">{feature.title}</h3>
        <p className="text-sm text-muted-foreground leading-relaxed mb-4">{feature.description}</p>
        <div className="flex flex-wrap gap-2">
          {feature.highlights.map((h) => (
            <span key={h} className="text-xs font-mono px-2.5 py-1 rounded-full bg-secondary text-secondary-foreground">{h}</span>
          ))}
        </div>
      </div>
    </motion.div>
  );
};

export default Features;
