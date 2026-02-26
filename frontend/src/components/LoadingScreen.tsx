import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

const LoadingScreen = ({ onComplete }: { onComplete: () => void }) => {
  const [progress, setProgress] = useState(0);
  const [phase, setPhase] = useState(0);

  const phases = [
    "INITIALIZING NEURAL NETWORK...",
    "LOADING THREAT MODELS...",
    "CALIBRATING DETECTION ENGINE...",
    "SYSTEM READY",
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(onComplete, 400);
          return 100;
        }
        const newPhase = Math.floor((prev + 1) / 25);
        if (newPhase !== phase && newPhase < 4) setPhase(newPhase);
        return prev + 1;
      });
    }, 25);
    return () => clearInterval(interval);
  }, [onComplete, phase]);

  return (
    <motion.div
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-background bg-grid"
      exit={{ opacity: 0 }}
      transition={{ duration: 0.6 }}
    >
      <div className="scanline fixed inset-0 pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        className="flex flex-col items-center gap-8"
      >
        {/* Logo */}
        <div className="relative">
          <motion.div
            className="w-20 h-20 border-2 border-primary/40 rounded-lg flex items-center justify-center"
            animate={{ rotate: [0, 90, 180, 270, 360] }}
            transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
          >
            <div className="w-12 h-12 border border-primary rounded-sm flex items-center justify-center">
              <motion.div
                className="w-4 h-4 bg-primary rounded-sm"
                animate={{ scale: [1, 1.3, 1] }}
                transition={{ duration: 1.5, repeat: Infinity }}
              />
            </div>
          </motion.div>
          <div className="absolute inset-0 blur-2xl bg-primary/20 rounded-full" />
        </div>

        <h1 className="text-2xl font-display font-bold tracking-wider text-gradient-primary">
          AEGIS<span className="text-foreground">IDS</span>
        </h1>

        {/* Progress Bar */}
        <div className="w-64 space-y-3">
          <div className="h-1 bg-secondary rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-primary rounded-full"
              style={{ width: `${progress}%` }}
              transition={{ duration: 0.1 }}
            />
          </div>
          <div className="flex justify-between items-center">
            <p className="text-xs font-mono text-muted-foreground">
              {phases[Math.min(phase, 3)]}
            </p>
            <span className="text-xs font-mono text-primary">{progress}%</span>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default LoadingScreen;
