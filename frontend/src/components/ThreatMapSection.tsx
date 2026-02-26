import { motion, useInView } from "framer-motion";
import { useRef } from "react";

const categories = [
  { name: "Normal", percentage: 67, color: "bg-primary" },
  { name: "DoS", percentage: 18, color: "bg-destructive" },
  { name: "Probe", percentage: 8, color: "bg-accent" },
  { name: "R2L", percentage: 4, color: "bg-primary/60" },
  { name: "U2R", percentage: 2, color: "bg-accent/60" },
  { name: "Unknown", percentage: 1, color: "bg-muted-foreground/40" },
];

const ThreatMapSection = () => {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <section className="relative py-32 overflow-hidden" id="threats">
      <div className="absolute inset-0 bg-grid" />

      <div className="container relative px-6" ref={ref}>
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          className="text-center mb-16"
        >
          <span className="text-xs font-mono text-primary tracking-widest uppercase mb-4 block">
            Threat Landscape
          </span>
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            <span className="text-foreground">Attack</span>{" "}
            <span className="text-gradient-primary">Categories</span>
          </h2>
          <p className="text-muted-foreground max-w-xl mx-auto">
            Distribution of traffic classifications in the NSL-KDD dataset.
          </p>
        </motion.div>

        <div className="max-w-2xl mx-auto glass-surface rounded-xl p-8">
          <div className="space-y-5">
            {categories.map((cat, i) => (
              <motion.div
                key={cat.name}
                initial={{ opacity: 0, x: -30 }}
                animate={inView ? { opacity: 1, x: 0 } : {}}
                transition={{ delay: i * 0.1 }}
              >
                <div className="flex justify-between items-center mb-1.5">
                  <span className="text-sm font-mono text-foreground">{cat.name}</span>
                  <span className="text-xs font-mono text-muted-foreground">{cat.percentage}%</span>
                </div>
                <div className="h-2 bg-secondary rounded-full overflow-hidden">
                  <motion.div
                    className={`h-full rounded-full ${cat.color}`}
                    initial={{ width: 0 }}
                    animate={inView ? { width: `${cat.percentage}%` } : {}}
                    transition={{ delay: i * 0.1 + 0.3, duration: 1, ease: "easeOut" }}
                  />
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default ThreatMapSection;
