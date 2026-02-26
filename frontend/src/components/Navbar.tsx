import { motion, useScroll, useTransform } from "framer-motion";
import { Shield } from "lucide-react";
import { Link, useLocation } from "react-router-dom";

const Navbar = () => {
  const { scrollY } = useScroll();
  const bgOpacity = useTransform(scrollY, [0, 100], [0, 0.8]);
  const borderOpacity = useTransform(scrollY, [0, 100], [0, 1]);

  const location = useLocation();
  const links = [
    { label: "Features", to: "/features" },
    { label: "Architecture", to: "/architecture" },
    { label: "Dataset", to: "/dataset" },
  ];

  return (
    <motion.nav
      className="fixed top-0 left-0 right-0 z-40 backdrop-blur-xl"
      style={{
        backgroundColor: `hsl(220 20% 4% / ${bgOpacity})`,
      }}
    >
      <motion.div
        className="absolute bottom-0 left-0 right-0 h-px"
        style={{
          opacity: borderOpacity,
          background: "linear-gradient(90deg, transparent, hsl(170 80% 50% / 0.15), transparent)",
        }}
      />

      <div className="container px-6 flex items-center justify-between h-16">
        <Link to="/" className="flex items-center gap-2" data-cursor-hover>
          <Shield className="w-5 h-5 text-primary" />
          <span className="font-display font-bold text-lg">
            <span className="text-gradient-primary">Aegis</span>
            <span className="text-foreground">IDS</span>
          </span>
        </Link>

        <div className="hidden md:flex items-center gap-8">
          {links.map((link) => (
            <Link
              key={link.label}
              to={link.to}
              data-cursor-hover
              className={`text-sm transition-colors duration-200 font-mono tracking-wide ${
                location.pathname === link.to ? "text-primary" : "text-muted-foreground hover:text-primary"
              }`}
            >
              {link.label}
            </Link>
          ))}
          <Link
            to="/dashboard"
            data-cursor-hover
            className={`px-5 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
              location.pathname === "/dashboard"
                ? "bg-primary/20 border border-primary/30 text-primary"
                : "bg-primary/10 border border-primary/20 text-primary hover:bg-primary/20"
            }`}
          >
            Dashboard
          </Link>
        </div>
      </div>
    </motion.nav>
  );
};

export default Navbar;
