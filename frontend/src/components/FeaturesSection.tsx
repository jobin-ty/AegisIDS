import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import { Shield, Brain, Zap, Network, Lock, BarChart3 } from "lucide-react";

const features = [
  {
    icon: Shield,
    title: "Binary + Multiclass Detection",
    description: "First determines attack presence, then classifies the specific intrusion category with layered precision.",
    accent: "primary" as const,
  },
  {
    icon: Brain,
    title: "NSL-KDD Trained Model",
    description: "Built using the NSL-KDD dataset and Random Forest models for robust, battle-tested detection performance.",
    accent: "accent" as const,
  },
  {
    icon: Zap,
    title: "Real-Time Inference API",
    description: "RESTful API endpoints allow seamless integration into larger monitoring and SIEM systems.",
    accent: "primary" as const,
  },
  {
    icon: Network,
    title: "Deep Packet Analysis",
    description: "Inspects network packets at multiple layers to uncover hidden threat patterns and anomalies.",
    accent: "accent" as const,
  },
  {
    icon: Lock,
    title: "Zero-Day Protection",
    description: "ML-driven anomaly detection catches previously unseen attack vectors before they cause damage.",
    accent: "primary" as const,
  },
  {
    icon: BarChart3,
    title: "Threat Intelligence Dashboard",
    description: "Comprehensive visualization of network health, threat trends, and security posture in real-time.",
    accent: "accent" as const,
  },
];

const FeatureCard = ({ feature, index }: { feature: typeof features[0]; index: number }) => {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-50px" });
  const Icon = feature.icon;
  const isPrimary = feature.accent === "primary";

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 40 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ delay: index * 0.1, duration: 0.6 }}
      className="group glass-surface-hover rounded-xl p-6 relative overflow-hidden"
      data-cursor-hover
    >
      {/* Hover gradient */}
      <div
        className={`absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 ${
          isPrimary
            ? "bg-gradient-to-br from-primary/5 to-transparent"
            : "bg-gradient-to-br from-accent/5 to-transparent"
        }`}
      />

      <div className="relative z-10">
        <div
          className={`w-12 h-12 rounded-lg flex items-center justify-center mb-4 ${
            isPrimary
              ? "bg-primary/10 border border-primary/20"
              : "bg-accent/10 border border-accent/20"
          }`}
        >
          <Icon
            className={`w-6 h-6 ${isPrimary ? "text-primary" : "text-accent"}`}
          />
        </div>

        <h3 className="text-lg font-semibold mb-2 text-foreground group-hover:text-primary transition-colors duration-300">
          {feature.title}
        </h3>
        <p className="text-sm text-muted-foreground leading-relaxed">
          {feature.description}
        </p>
      </div>
    </motion.div>
  );
};

const FeaturesSection = () => {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <section className="relative py-32 overflow-hidden" id="features">
      <div className="container px-6">
        <motion.div
          ref={ref}
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          className="text-center mb-16"
        >
          <span className="text-xs font-mono text-primary tracking-widest uppercase mb-4 block">
            Core Capabilities
          </span>
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            <span className="text-gradient-primary">Advanced</span>{" "}
            <span className="text-foreground">Detection Features</span>
          </h2>
          <p className="text-muted-foreground max-w-xl mx-auto">
            Multi-layered security powered by state-of-the-art machine learning models.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((f, i) => (
            <FeatureCard key={f.title} feature={f} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default FeaturesSection;
