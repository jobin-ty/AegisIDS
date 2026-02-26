import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import { Shield, Github, Mail } from "lucide-react";

const FooterSection = () => {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-50px" });

  return (
    <footer className="relative pt-20 pb-8 overflow-hidden" ref={ref}>
      <div
        className="absolute top-0 left-0 right-0 h-px"
        style={{ background: "linear-gradient(90deg, transparent, hsl(170 80% 50% / 0.2), transparent)" }}
      />

      <div className="container px-6">
        {/* CTA */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          className="text-center mb-20"
        >
          <h2 className="text-3xl md:text-5xl font-bold mb-6">
            <span className="text-foreground">Ready to Secure</span>{" "}
            <span className="text-gradient-primary">Your Network?</span>
          </h2>
          <p className="text-muted-foreground mb-8 max-w-md mx-auto">
            Deploy AegisIDS and start detecting threats in minutes.
          </p>
          <button
            data-cursor-hover
            className="px-10 py-4 rounded-lg bg-primary text-primary-foreground font-semibold tracking-wide
                       hover:shadow-[0_0_40px_hsl(170_80%_50%/0.3)] transition-all duration-300 hover:scale-105"
          >
            Get Started Free
          </button>
        </motion.div>

        {/* Footer links */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2 mb-4">
              <Shield className="w-5 h-5 text-primary" />
              <span className="font-display font-bold text-lg">
                <span className="text-gradient-primary">Aegis</span>IDS
              </span>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed max-w-sm">
              AI-powered intrusion detection platform built for modern networks.
              Detect, classify, and respond to threats in real-time.
            </p>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-foreground mb-4 tracking-wide">Platform</h4>
            <ul className="space-y-2">
              {["Dashboard", "API Docs", "Models", "Pricing"].map((link) => (
                <li key={link}>
                  <a
                    href="#"
                    data-cursor-hover
                    className="text-sm text-muted-foreground hover:text-primary transition-colors duration-200"
                  >
                    {link}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-foreground mb-4 tracking-wide">Resources</h4>
            <ul className="space-y-2">
              {["Documentation", "Research Paper", "GitHub", "Community"].map((link) => (
                <li key={link}>
                  <a
                    href="#"
                    data-cursor-hover
                    className="text-sm text-muted-foreground hover:text-primary transition-colors duration-200"
                  >
                    {link}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div
          className="pt-6 flex flex-col md:flex-row items-center justify-between gap-4"
          style={{ borderTop: "1px solid hsl(220 15% 14%)" }}
        >
          <p className="text-xs text-muted-foreground font-mono">
            © 2026 AegisIDS • AI-Based Intrusion Detection Platform
          </p>
          <div className="flex items-center gap-4">
            <a href="#" data-cursor-hover className="text-muted-foreground hover:text-primary transition-colors">
              <Github className="w-4 h-4" />
            </a>
            <a href="#" data-cursor-hover className="text-muted-foreground hover:text-primary transition-colors">
              <Mail className="w-4 h-4" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default FooterSection;
