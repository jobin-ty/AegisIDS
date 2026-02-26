import { motion, useInView } from "framer-motion";
import { useRef } from "react";

const steps = [
  {
    step: "01",
    title: "Data Ingestion",
    description: "Raw network packets are captured and preprocessed into structured feature vectors.",
    color: "primary" as const,
  },
  {
    step: "02",
    title: "Binary Classification",
    description: "A Random Forest classifier determines whether traffic is normal or malicious.",
    color: "accent" as const,
  },
  {
    step: "03",
    title: "Attack Classification",
    description: "Malicious traffic is classified into DoS, Probe, R2L, U2R, or other attack types.",
    color: "primary" as const,
  },
  {
    step: "04",
    title: "Alert & Response",
    description: "Results are served via API for real-time dashboards, SIEM integration, and automated response.",
    color: "accent" as const,
  },
];

const ArchitectureSection = () => {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <section className="relative py-32 overflow-hidden" id="architecture">
      <div className="container px-6" ref={ref}>
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          className="text-center mb-20"
        >
          <span className="text-xs font-mono text-primary tracking-widest uppercase mb-4 block">
            System Design
          </span>
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            <span className="text-foreground">Detection</span>{" "}
            <span className="text-gradient-primary">Pipeline</span>
          </h2>
          <p className="text-muted-foreground max-w-xl mx-auto">
            From raw network data to actionable threat intelligence in milliseconds.
          </p>
        </motion.div>

        <div className="relative max-w-3xl mx-auto">
          {/* Vertical line */}
          <div className="absolute left-8 md:left-1/2 top-0 bottom-0 w-px bg-border" />

          {steps.map((step, i) => {
            const isLeft = i % 2 === 0;
            return (
              <motion.div
                key={step.step}
                initial={{ opacity: 0, x: isLeft ? -40 : 40 }}
                animate={inView ? { opacity: 1, x: 0 } : {}}
                transition={{ delay: i * 0.2, duration: 0.6 }}
                className={`relative flex items-start mb-16 last:mb-0 ${
                  isLeft ? "md:flex-row" : "md:flex-row-reverse"
                } flex-row`}
              >
                {/* Node */}
                <div className="absolute left-8 md:left-1/2 -translate-x-1/2 z-10">
                  <div
                    className={`w-4 h-4 rounded-full ${
                      step.color === "primary" ? "bg-primary glow-primary" : "bg-accent glow-accent"
                    }`}
                  />
                </div>

                {/* Card */}
                <div
                  className={`ml-16 md:ml-0 ${
                    isLeft ? "md:mr-auto md:pr-16 md:w-1/2 md:text-right" : "md:ml-auto md:pl-16 md:w-1/2"
                  }`}
                >
                  <div className="glass-surface-hover rounded-xl p-6" data-cursor-hover>
                    <span
                      className={`text-xs font-mono tracking-widest ${
                        step.color === "primary" ? "text-primary" : "text-accent"
                      }`}
                    >
                      STEP {step.step}
                    </span>
                    <h3 className="text-xl font-bold mt-2 mb-2 text-foreground">{step.title}</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">{step.description}</p>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default ArchitectureSection;
