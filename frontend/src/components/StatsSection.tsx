import { motion, useInView } from "framer-motion";
import { useRef, useEffect, useState } from "react";

const stats = [
  { value: 99.2, suffix: "%", label: "Validation Accuracy", decimals: 1 },
  { value: 0.97, suffix: "+", label: "ROC-AUC Score", decimals: 2, prefix: "" },
  { value: 6, suffix: "", label: "Attack Categories", decimals: 0 },
  { value: 125, suffix: "k+", label: "Samples Analyzed", decimals: 0 },
];

const AnimatedCounter = ({
  value,
  decimals,
  suffix,
  inView,
}: {
  value: number;
  decimals: number;
  suffix: string;
  inView: boolean;
}) => {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!inView) return;
    let start = 0;
    const duration = 2000;
    const startTime = Date.now();

    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(eased * value);
      if (progress < 1) requestAnimationFrame(animate);
    };
    animate();
  }, [inView, value]);

  return (
    <span className="text-gradient-primary text-5xl md:text-6xl font-bold font-mono">
      {count.toFixed(decimals)}{suffix}
    </span>
  );
};

const StatsSection = () => {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <section className="relative py-32 overflow-hidden">
      {/* Background accent */}
      <div className="absolute inset-0 bg-grid-dense" />
      <div
        className="absolute top-0 left-0 right-0 h-px"
        style={{ background: "linear-gradient(90deg, transparent, hsl(170 80% 50% / 0.2), transparent)" }}
      />
      <div
        className="absolute bottom-0 left-0 right-0 h-px"
        style={{ background: "linear-gradient(90deg, transparent, hsl(170 80% 50% / 0.2), transparent)" }}
      />

      <div className="container relative px-6" ref={ref}>
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          className="text-center mb-16"
        >
          <span className="text-xs font-mono text-primary tracking-widest uppercase mb-4 block">
            Performance Metrics
          </span>
          <h2 className="text-4xl md:text-5xl font-bold">
            <span className="text-foreground">Model</span>{" "}
            <span className="text-gradient-primary">Performance</span>
          </h2>
        </motion.div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
          {stats.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 30 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ delay: i * 0.15 }}
              className="text-center glass-surface rounded-xl p-8 glow-primary"
            >
              <AnimatedCounter
                value={stat.value}
                decimals={stat.decimals}
                suffix={stat.suffix}
                inView={inView}
              />
              <p className="text-sm text-muted-foreground mt-3 font-mono tracking-wide">
                {stat.label}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default StatsSection;
