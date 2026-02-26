import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Database, FileText, BarChart3 } from "lucide-react";
import CustomCursor from "@/components/CustomCursor";
import Navbar from "@/components/Navbar";
import FooterSection from "@/components/FooterSection";

const categories = [
  { name: "Normal", count: "67,343", percentage: 53, description: "Legitimate network traffic" },
  { name: "DoS", count: "45,927", percentage: 36, description: "Denial of Service attacks (e.g., Neptune, Smurf, Back)" },
  { name: "Probe", count: "11,656", percentage: 9, description: "Surveillance & scanning (e.g., Satan, IPsweep, Portsweep)" },
  { name: "R2L", count: "995", percentage: 1, description: "Remote to Local access (e.g., Warezclient, Guess_passwd)" },
  { name: "U2R", count: "52", percentage: 0.5, description: "User to Root privilege escalation (e.g., Buffer_overflow, Rootkit)" },
];

const datasetStats = [
  { label: "Training Records", value: "125,973" },
  { label: "Test Records", value: "22,544" },
  { label: "Features per Record", value: "41" },
  { label: "Attack Types", value: "39" },
  { label: "Attack Categories", value: "4" },
  { label: "Feature Types", value: "3 (Numeric, Binary, Nominal)" },
];

const featureGroups = [
  {
    title: "Intrinsic Features",
    count: 9,
    examples: ["duration", "protocol_type", "service", "flag", "src_bytes", "dst_bytes"],
    description: "Derived from packet headers without inspecting payload. Capture basic connection attributes.",
  },
  {
    title: "Content Features",
    count: 13,
    examples: ["hot", "num_failed_logins", "logged_in", "root_shell", "num_access_files"],
    description: "Extracted from connection payload. Indicate suspicious content patterns within sessions.",
  },
  {
    title: "Time-based Traffic Features",
    count: 9,
    examples: ["count", "srv_count", "serror_rate", "srv_serror_rate", "same_srv_rate"],
    description: "Computed over 2-second windows. Capture temporal patterns in network behavior.",
  },
  {
    title: "Host-based Traffic Features",
    count: 10,
    examples: ["dst_host_count", "dst_host_srv_count", "dst_host_same_srv_rate", "dst_host_serror_rate"],
    description: "Computed over 100-connection windows to the same host. Detect slow probing attacks.",
  },
];

const Dataset = () => {
  const heroRef = useRef(null);
  const heroInView = useInView(heroRef, { once: true });
  const distRef = useRef(null);
  const distInView = useInView(distRef, { once: true, margin: "-100px" });
  const featRef = useRef(null);
  const featInView = useInView(featRef, { once: true, margin: "-100px" });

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
              <span className="text-xs font-mono text-primary tracking-widest uppercase mb-4 block">Training Data</span>
              <h1 className="text-4xl md:text-6xl font-bold mb-6 leading-tight">
                <span className="text-gradient-primary">NSL-KDD</span>{" "}
                <span className="text-foreground">Dataset</span>
              </h1>
              <p className="text-lg text-muted-foreground leading-relaxed max-w-2xl">
                The industry-standard benchmark for network intrusion detection research. A refined version of KDD Cup 1999 that eliminates redundant records and class imbalance issues.
              </p>
            </motion.div>
          </div>
        </section>

        {/* Dataset Stats */}
        <section className="relative py-16">
          <div className="container px-6">
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              {datasetStats.map((stat, i) => (
                <motion.div
                  key={stat.label}
                  initial={{ opacity: 0, y: 20 }}
                  animate={heroInView ? { opacity: 1, y: 0 } : {}}
                  transition={{ delay: 0.2 + i * 0.06 }}
                  className="glass-surface rounded-xl p-4 text-center"
                >
                  <p className="text-xl font-bold text-primary font-mono">{stat.value}</p>
                  <p className="text-xs text-muted-foreground mt-1">{stat.label}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Attack Distribution */}
        <section className="relative py-24 overflow-hidden" ref={distRef}>
          <div className="container px-6">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={distInView ? { opacity: 1, y: 0 } : {}}
              className="text-center mb-16"
            >
              <span className="text-xs font-mono text-primary tracking-widest uppercase mb-4 block">Distribution</span>
              <h2 className="text-3xl md:text-4xl font-bold">
                <span className="text-foreground">Attack</span>{" "}
                <span className="text-gradient-primary">Categories</span>
              </h2>
            </motion.div>

            <div className="max-w-3xl mx-auto space-y-4">
              {categories.map((cat, i) => (
                <motion.div
                  key={cat.name}
                  initial={{ opacity: 0, x: -30 }}
                  animate={distInView ? { opacity: 1, x: 0 } : {}}
                  transition={{ delay: i * 0.1 }}
                  className="glass-surface rounded-xl p-5"
                  data-cursor-hover
                >
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <span className="font-semibold text-foreground">{cat.name}</span>
                      <span className="text-xs font-mono text-muted-foreground ml-3">{cat.count} records</span>
                    </div>
                    <span className="text-sm font-mono text-primary">{cat.percentage}%</span>
                  </div>
                  <div className="h-2 bg-secondary rounded-full overflow-hidden mb-2">
                    <motion.div
                      className="h-full rounded-full bg-primary"
                      initial={{ width: 0 }}
                      animate={distInView ? { width: `${Math.max(cat.percentage, 1)}%` } : {}}
                      transition={{ delay: i * 0.1 + 0.3, duration: 1, ease: "easeOut" }}
                    />
                  </div>
                  <p className="text-xs text-muted-foreground">{cat.description}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Feature Groups */}
        <section className="relative py-24 overflow-hidden" ref={featRef}>
          <div className="absolute inset-0 bg-grid-dense" />
          <div className="container relative px-6">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={featInView ? { opacity: 1, y: 0 } : {}}
              className="text-center mb-16"
            >
              <span className="text-xs font-mono text-primary tracking-widest uppercase mb-4 block">41 Features</span>
              <h2 className="text-3xl md:text-4xl font-bold">
                <span className="text-foreground">Feature</span>{" "}
                <span className="text-gradient-primary">Groups</span>
              </h2>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
              {featureGroups.map((group, i) => (
                <motion.div
                  key={group.title}
                  initial={{ opacity: 0, y: 30 }}
                  animate={featInView ? { opacity: 1, y: 0 } : {}}
                  transition={{ delay: i * 0.1 }}
                  className="glass-surface-hover rounded-xl p-6"
                  data-cursor-hover
                >
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-base font-semibold text-foreground">{group.title}</h3>
                    <span className="text-xs font-mono px-2 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20">{group.count} features</span>
                  </div>
                  <p className="text-sm text-muted-foreground mb-4 leading-relaxed">{group.description}</p>
                  <div className="flex flex-wrap gap-1.5">
                    {group.examples.map((ex) => (
                      <span key={ex} className="text-xs font-mono px-2 py-0.5 rounded bg-secondary text-secondary-foreground">{ex}</span>
                    ))}
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        <FooterSection />
      </div>
    </>
  );
};

export default Dataset;
