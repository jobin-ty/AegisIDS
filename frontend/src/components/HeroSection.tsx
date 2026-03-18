import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";

const ParticleField = () => {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {Array.from({ length: 25 }).map((_, i) => (
        <motion.div
          key={i}
          className="absolute w-1 h-1 rounded-full bg-primary/30"
          initial={{
            x: Math.random() * (typeof window !== "undefined" ? window.innerWidth : 1400),
            y: Math.random() * (typeof window !== "undefined" ? window.innerHeight : 900),
          }}
          animate={{
            y: [null, Math.random() * -200 - 100],
            opacity: [0, 0.6, 0],
          }}
          transition={{
            duration: Math.random() * 6 + 4,
            repeat: Infinity,
            delay: Math.random() * 5,
            ease: "linear",
          }}
        />
      ))}
    </div>
  );
};

const HeroSection = () => {
  const navigate = useNavigate();
  const containerRef = useRef<HTMLDivElement>(null);
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const springX = useSpring(mouseX, { stiffness: 50, damping: 20 });
  const springY = useSpring(mouseY, { stiffness: 50, damping: 20 });
  const rotateX = useTransform(springY, [-300, 300], [5, -5]);
  const rotateY = useTransform(springX, [-300, 300], [-5, 5]);

  useEffect(() => {
    const handleMouse = (e: MouseEvent) => {
      const rect = containerRef.current?.getBoundingClientRect();
      if (!rect) return;
      mouseX.set(e.clientX - rect.left - rect.width / 2);
      mouseY.set(e.clientY - rect.top - rect.height / 2);
    };
    window.addEventListener("mousemove", handleMouse);
    return () => window.removeEventListener("mousemove", handleMouse);
  }, [mouseX, mouseY]);

  return (
    <section
      ref={containerRef}
      className="relative min-h-screen flex items-center justify-center overflow-hidden bg-grid"
    >
      <ParticleField />

      {/* Glow orbs */}
      <motion.div
        className="absolute w-[600px] h-[600px] rounded-full opacity-20"
        style={{
          background: "radial-gradient(circle, hsl(170 80% 50% / 0.15), transparent 70%)",
          x: springX,
          y: springY,
        }}
      />
      <motion.div
        className="absolute w-[400px] h-[400px] rounded-full opacity-15 top-1/4 right-1/4"
        style={{
          background: "radial-gradient(circle, hsl(280 60% 55% / 0.12), transparent 70%)",
        }}
        animate={{ scale: [1, 1.2, 1] }}
        transition={{ duration: 8, repeat: Infinity }}
      />

      <div className="container relative z-10 px-6">
        <motion.div
          style={{ rotateX, rotateY, perspective: 1000 }}
          className="max-w-4xl mx-auto text-center"
        >
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border-glow bg-secondary/50 backdrop-blur-sm mb-8"
          >
            <span className="w-2 h-2 rounded-full bg-primary animate-pulse-glow" />
            <span className="text-xs font-mono text-primary tracking-widest uppercase">
              AI Security Platform
            </span>
          </motion.div>

          {/* Title */}
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.8 }}
            className="text-4xl md:text-6xl lg:text-7xl font-bold tracking-tight mb-6 leading-[1]"
          >
            <span className="text-gradient-primary">Intelligent</span>
            <br />
            <span className="text-foreground">Network Threat</span>
            <br />
            <span className="text-foreground">Detection</span>
          </motion.h1>

          {/* Description */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="text-base md:text-lg text-muted-foreground max-w-xl mx-auto mb-12 leading-relaxed"
          >
            AegisIDS applies machine learning to identify, classify, and analyze
            malicious network traffic with{" "}
            <span className="text-foreground font-medium">precision</span> and{" "}
            <span className="text-foreground font-medium">reliability</span>.
          </motion.p>

          {/* CTA */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 }}
            className="flex flex-col sm:flex-row gap-4 justify-center mb-20"
          >
            <button
              onClick={() => navigate("/dashboard")}
              data-cursor-hover
              className="px-7 py-3 rounded-md bg-primary text-primary-foreground font-medium text-sm tracking-wide
                        hover:shadow-[0_0_25px_hsl(170_80%_50%/0.2)] transition-all duration-300 hover:brightness-110"
            >
              Launch Dashboard
            </button>
            <button
              onClick={() =>
                document.getElementById("architecture")?.scrollIntoView({
                  behavior: "smooth",
                })
              }
              data-cursor-hover
              className="px-7 py-3 rounded-md border-glow bg-secondary/40 text-secondary-foreground font-medium text-sm tracking-wide
                        hover:border-primary/30 hover:bg-secondary/60 transition-all duration-300"
            >
              View Architecture
            </button>
          </motion.div>
        </motion.div>

        {/* Scroll Indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.5 }}
          className="absolute bottom-6 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1.5"
        >
          <span className="text-[10px] font-mono text-muted-foreground/60 tracking-widest">SCROLL</span>
          <motion.div
            className="w-4 h-7 rounded-full border border-muted-foreground/20 flex justify-center pt-1"
            animate={{ y: [0, 4, 0] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            <div className="w-0.5 h-1.5 rounded-full bg-primary/60" />
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
};

export default HeroSection;
