import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import { Terminal, ChevronRight } from "lucide-react";

const codeLines = [
  { type: "comment", text: "# Initialize AegisIDS detection engine" },
  { type: "code", text: 'from aegis import DetectionEngine' },
  { type: "blank", text: "" },
  { type: "code", text: 'engine = DetectionEngine(model="rf_v3")' },
  { type: "code", text: 'engine.load_weights("nsl_kdd_trained.pkl")' },
  { type: "blank", text: "" },
  { type: "comment", text: "# Analyze incoming packet" },
  { type: "code", text: "result = engine.predict(packet_features)" },
  { type: "blank", text: "" },
  { type: "output", text: '>>> {"label": "DoS", "confidence": 0.987}' },
  { type: "output", text: '>>> {"severity": "HIGH", "action": "BLOCK"}' },
];

const CodeSection = () => {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <section className="relative py-32 overflow-hidden">
      <div className="container px-6" ref={ref}>
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          {/* Text */}
          <motion.div
            initial={{ opacity: 0, x: -40 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.6 }}
          >
            <span className="text-xs font-mono text-primary tracking-widest uppercase mb-4 block">
              Developer Experience
            </span>
            <h2 className="text-4xl md:text-5xl font-bold mb-6">
              <span className="text-foreground">Simple</span>{" "}
              <span className="text-gradient-primary">Integration</span>
            </h2>
            <p className="text-muted-foreground mb-8 leading-relaxed">
              Integrate AegisIDS into your security stack with just a few lines of code.
              Our RESTful API and Python SDK make deployment effortless.
            </p>
            <div className="space-y-4">
              {["Python SDK & REST API", "WebSocket real-time stream", "Docker-ready deployment"].map(
                (item, i) => (
                  <motion.div
                    key={item}
                    initial={{ opacity: 0, x: -20 }}
                    animate={inView ? { opacity: 1, x: 0 } : {}}
                    transition={{ delay: 0.4 + i * 0.1 }}
                    className="flex items-center gap-3"
                  >
                    <ChevronRight className="w-4 h-4 text-primary" />
                    <span className="text-foreground text-sm">{item}</span>
                  </motion.div>
                )
              )}
            </div>
          </motion.div>

          {/* Code block */}
          <motion.div
            initial={{ opacity: 0, x: 40 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="glass-surface rounded-xl overflow-hidden glow-primary"
          >
            {/* Title bar */}
            <div className="flex items-center gap-3 px-4 py-3 border-b border-border">
              <div className="flex gap-1.5">
                <div className="w-3 h-3 rounded-full bg-destructive/60" />
                <div className="w-3 h-3 rounded-full bg-primary/30" />
                <div className="w-3 h-3 rounded-full bg-primary/60" />
              </div>
              <div className="flex items-center gap-2 text-xs text-muted-foreground font-mono">
                <Terminal className="w-3.5 h-3.5" />
                aegis_demo.py
              </div>
            </div>

            {/* Code content */}
            <div className="p-5 font-mono text-sm leading-7">
              {codeLines.map((line, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0 }}
                  animate={inView ? { opacity: 1 } : {}}
                  transition={{ delay: 0.5 + i * 0.08 }}
                >
                  {line.type === "blank" ? (
                    <div className="h-5" />
                  ) : line.type === "comment" ? (
                    <span className="text-muted-foreground/60">{line.text}</span>
                  ) : line.type === "output" ? (
                    <span className="text-primary">{line.text}</span>
                  ) : (
                    <span className="text-foreground/80">{line.text}</span>
                  )}
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default CodeSection;
