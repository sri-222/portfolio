import React, { useState, useEffect, useRef } from 'react';
import { motion, useScroll, useTransform, AnimatePresence, useMotionValue, useMotionTemplate } from 'framer-motion';
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "swiper/css/pagination";
import { Pagination } from "swiper/modules";

import { 
  Github, 
  Linkedin, 
  Twitter, 
  Instagram,
  ArrowUpRight, 
  Code2, 
  Menu, 
  X,
  MessageSquare,
  Send,
  Bot,
  Mail,
  Palette,
  Rocket,
  Layout
} from 'lucide-react';

/* --- GEMINI API UTILITIES --- */
const callGemini = async (prompt, systemInstruction = "") => {
  const apiKey = ""; // Runtime environment provides this
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${apiKey}`;

  const payload = {
    contents: [{ parts: [{ text: prompt }] }],
    systemInstruction: { parts: [{ text: systemInstruction }] }
  };

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    if (!response.ok) throw new Error(`API Error: ${response.status}`);
    const data = await response.json();
    return data.candidates?.[0]?.content?.parts?.[0]?.text || "Communication disrupted. Please try again.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Neural link unstable. Unable to process request.";
  }
};

/* --- DATA --- */
const PORTFOLIO_DATA = {
  name: "Sri Vairava Pandi M",
  shortName: "Sri",
  title: "Designer, Developer & Entrepreneur",
  hero: {
    subheadline: "I bridge the gap between creative design, robust engineering, and business strategy. Currently building scalable products and ventures at RVS College of Engineering & Technology And Intern at Blinking Soft.",
    cta: "See My Work"
  },
  about: {
    tagline: "Building Products, Not Just Code.",
    bio: "I view technology through the lens of an entrepreneur. It's not just about writing clean code or designing pretty interfaces—it's about solving real-world problems. As a student entrepreneur, I balance architectural planning with go-to-market strategies to build sustainable ventures.",
    metrics: [
      { label: "Projects", value: "1" },
      { label: "Domain", value: "Full-Stack Development" },
      { label: "Focus", value: "Product + Biz" },
      { label: "Exp", value: "1Y" }
    ]
  },
  expertise: [
    { 
      title: "UI/UX Engineering", 
      icon: <Palette size={24} />,
      desc: "Creating fluid, intuitive interfaces with motion and depth.",
      tools: "Figma, Framer Motion, Tailwind" 
    },
    { 
      title: "Full Stack Dev", 
      icon: <Code2 size={24} />,
      desc: "Building robust backends and scalable frontend architectures.",
      tools: "React, Node.js, MongoDB" 
    },
    { 
      title: "Startup Strategy", 
      icon: <Rocket size={24} />,
      desc: "Zero-to-one product development, MVP iteration, and growth.",
      tools: "Lean Canvas, Analytics, SEO" 
    }
  ],
  projects: [
    // {
    //   title: "Enterprise ERP Suite",
    //   category: "SaaS Product",
    //   description: "A minimalist dashboard for complex data visualization. Focused on reducing cognitive load for users while handling massive datasets.",
    //   tech: ["React", "Node.js", "MongoDB"],
    //   link: "#"
    // },
    {
      title: "DisasterX",
      category: "Mobile App",
      description: "Progressive app allowing civilians to request help, view warnings, and send location data to the DisasterX Response Hub during emergencies.",
      tech: ["React native", "Tailwind", "Express","MongoDB"],
      link: ""
    },
    // {
    //   title: "Secure Commerce API",
    //   category: "Backend Architecture",
    //   description: "The invisible backbone of a retail platform. Architected for speed, security, and scalability.",
    //   tech: ["Express", "PostgreSQL", "Redis"],
    //   link: "#"
    // }
  ],
  socials: [
    { icon: <Github size={20} />, href: "https://github.com/" },
    { icon: <Linkedin size={20} />, href: "https://www.linkedin.com/in/sri-vairava-pandi-m-8001662a4?lipi=urn%3Ali%3Apage%3Ad_flagship3_profile_view_base_contact_details%3B6%2BO5QXagS1K%2FSwmnrKvz6w%3D%3D" },
    // { icon: <Twitter size={20} />, href: "#" },
    // { icon: <Instagram size={20} />, href: "#" }
  ]
};

/* --- VISUAL COMPONENTS --- */

const SLogo = ({ className = "w-10 h-10", strokeWidth = 2 }) => (
  <svg viewBox="0 0 50 50" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
    <motion.path 
      d="M34 14C26 14 18 18 18 22C18 30 32 30 32 38C32 42 24 46 16 46"
      stroke="currentColor" 
      strokeWidth={strokeWidth}
      strokeLinecap="round" 
      strokeLinejoin="round"
      initial={{ pathLength: 0, opacity: 0 }}
      animate={{ pathLength: 1, opacity: 1 }}
      transition={{ duration: 1.5, ease: "easeInOut" }}
    />
    <motion.circle 
      cx="36" cy="14" r="3" 
      fill="currentColor"
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ duration: 0.4, delay: 1.2 }}
    />
  </svg>
);

const NoiseOverlay = () => (
  <div 
    className="absolute inset-0 pointer-events-none z-0 opacity-[0.03]"
    style={{
      backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
    }}
  />
);

const HoverLetter = ({ children }) => (
  <motion.span
    className="inline-block cursor-default transition-colors hover:text-cyan-400"
    whileHover={{ y: -5, scale: 1.1 }}
    transition={{ type: "spring", stiffness: 400, damping: 10 }}
  >
    {children === " " ? "\u00A0" : children}
  </motion.span>
);

const InteractiveText = ({ text }) => (
  <span className="inline-flex flex-wrap">
    {text.split("").map((char, i) => (
      <HoverLetter key={i}>{char}</HoverLetter>
    ))}
  </span>
);

const TypingText = ({ words }) => {
  const [index, setIndex] = useState(0);
  const [subIndex, setSubIndex] = useState(0);
  const [reverse, setReverse] = useState(false);
  const [blink, setBlink] = useState(true);

  useEffect(() => {
    const timeout2 = setTimeout(() => setBlink(!blink), 500);
    return () => clearTimeout(timeout2);
  }, [blink]);

  useEffect(() => {
    if (subIndex === words[index].length + 1 && !reverse) {
      setReverse(true);
      return;
    }
    if (subIndex === 0 && reverse) {
      setReverse(false);
      setIndex((prev) => (prev + 1) % words.length);
      return;
    }
    const timeout = setTimeout(() => {
      setSubIndex((prev) => prev + (reverse ? -1 : 1));
    }, Math.max(reverse ? 75 : subIndex === words[index].length ? 2000 : 150, parseInt(Math.random() * 350)));
    return () => clearTimeout(timeout);
  }, [subIndex, index, reverse, words]);

  return (
    <span className="text-slate-500 inline-block min-w-[200px]">
      {`${words[index].substring(0, subIndex)}${blink ? "|" : " "}`}
    </span>
  );
};

const Button = ({ children, primary = false, onClick, href, icon: Icon, disabled }) => {
  const content = (
    <span className="relative z-10 flex items-center gap-3 tracking-wide text-sm font-bold uppercase">
      {children}
      {Icon && <Icon size={16} />}
      {primary && !Icon && <ArrowUpRight size={16} />}
    </span>
  );
  const classes = `relative px-8 py-4 overflow-hidden transition-all duration-300 rounded-none group border ${
    primary 
      ? 'bg-white text-black border-white hover:bg-transparent hover:text-white' 
      : 'bg-transparent text-white border-white/20 hover:border-white'
  } ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`;

  return href ? <a href={href} className={classes}>{content}</a> : <button onClick={onClick} disabled={disabled} className={classes}>{content}</button>;
};

/* --- MAIN SECTIONS --- */

const Navbar = ({ visible, onSayHello }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  if (!visible) return null;

  return (
    <motion.nav 
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8 }}
      className="fixed top-0 w-full z-40 border-b border-white/10 bg-black/80 backdrop-blur-md"
    >
      <NoiseOverlay />
      <div className="w-full px-6 h-20 flex justify-between items-center relative z-10">
        <a href="#" className="flex items-center gap-3 group">
           <SLogo className="w-8 h-8 text-white group-hover:scale-110 transition-transform duration-300" />
           <span className="text-lg font-bold text-white tracking-widest uppercase">SRI</span>
        </a>

        <div className="hidden md:flex items-center gap-10">
          {["About", "Work"].map((item) => (
            <a key={item} href={`#${item.toLowerCase()}`} className="text-xs font-bold text-slate-400 hover:text-white transition-colors uppercase tracking-widest">
              {item}
            </a>
          ))}
          <button onClick={onSayHello} className="text-xs font-bold text-white hover:text-cyan-400 transition-colors uppercase tracking-widest">
            Contact
          </button>
        </div>

        <button className="md:hidden text-white" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
          {mobileMenuOpen ? <X /> : <Menu />}
        </button>
      </div>
      
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-zinc-900 border-b border-white/10"
          >
            <div className="flex flex-col p-8 gap-6">
              {["About"].map((item) => (
                <a key={item} href={`#${item.toLowerCase()}`} onClick={() => setMobileMenuOpen(false)} className="text-xl text-white font-bold uppercase">
                  {item}
                </a>
              ))}
              <button onClick={() => { setMobileMenuOpen(false); onSayHello(); }} className="text-xl text-white font-bold text-left uppercase">
                Contact
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  );
};

const Hero = ({ onSayHello }) => {
  let mouseX = useMotionValue(0);
  let mouseY = useMotionValue(0);

  function handleMouseMove({ currentTarget, clientX, clientY }) {
    let { left, top } = currentTarget.getBoundingClientRect();
    mouseX.set(clientX - left);
    mouseY.set(clientY - top);
  }

  return (
    <section 
      onMouseMove={handleMouseMove}
      className="relative min-h-screen flex items-center pt-20 bg-black overflow-hidden group"
    >
      <NoiseOverlay />
      {/* Gradient Spotlights */}
      <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-cyan-900/20 rounded-full blur-[120px] -translate-y-1/2 translate-x-1/2 pointer-events-none"></div>
      <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-indigo-900/10 rounded-full blur-[120px] translate-y-1/2 -translate-x-1/2 pointer-events-none"></div>

      <motion.div
        className="pointer-events-none absolute -inset-px opacity-0 transition duration-300 group-hover:opacity-100 z-0"
        style={{
          background: useMotionTemplate`radial-gradient(650px circle at ${mouseX}px ${mouseY}px, rgba(255, 255, 255, 0.03), transparent 80%)`,
        }}
      />
      
      <div className="w-full px-6 relative z-10 w-full">
        <div className="grid lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
            >
              <div className="inline-flex items-center gap-2 border border-white/10 bg-white/5 px-4 py-2 rounded-full mb-8 backdrop-blur-sm">
                <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-white">Available for Work</span>
              </div>

              <h1 className="text-5xl md:text-8xl font-medium text-white mb-8 leading-[1.05] tracking-tight">
                <InteractiveText text="I am a " />
                <br/>
                <TypingText words={["Designer.", "Developer.", "Entrepreneur.", "Innovator."]} />
              </h1>
              <p className="text-lg md:text-xl text-slate-400 mb-10 max-w-2xl font-light leading-relaxed">
                {PORTFOLIO_DATA.hero.subheadline}
              </p>
              <div className="flex flex-wrap gap-6">
                <Button primary href="#work">{PORTFOLIO_DATA.hero.cta}</Button>
                <Button onClick={onSayHello} icon={Mail}>Say Hello</Button>
              </div>
            </motion.div>
          </div>
          
      {/* RIGHT SIDE IMAGE CONTAINER */}
          <div className="lg:col-span-4 hidden lg:block">
             <div className="relative w-full aspect-square flex items-center justify-center">
                
                {/* Outer Ring - Rotates Clockwise (15 seconds) */}
                <div 
                  className="absolute inset-0 border border-white/10 rounded-full animate-spin opacity-30"
                  style={{ animationDuration: '15s' }}
                ></div>
                
                {/* Inner Ring - Rotates Counter-Clockwise (20 seconds) */}
                {/* Note: We use a separate div for reverse rotation logic if 'reverse' isn't in config */}
                <div 
                   className="absolute inset-4 border border-dashed border-white/20 rounded-full opacity-30 animate-spin"
                   style={{ animationDirection: 'reverse', animationDuration: '20s' }}
                ></div>
                
                {/* Photo Container (Static Center) */}
                {/* <div className="relative w-[75%] h-[75%] rounded-2x1 overflow-hidden border-2 border-white/10 shadow-2xl shadow-cyan-900/20 group-hover:border-white/30 transition-all duration-700 z-10">
                   <div className="absolute inset-0 bg-gradient-to-tr from-black/20 via-transparent to-transparent z-10 pointer-events-none"></div>
                   <img 
                     src="./public/sri.jpg" 
                     className="w-full h-full object-cover grayscale hover:grayscale-0 transition-all duration-700 scale-110 hover:scale-100"
                   />
                </div> */}
             </div>
          </div>
        </div>
      </div>
    </section>
  );
};

const About = () => (
  <section id="about" className="py-32 bg-black text-white relative border-t border-white/5">
    <div className="max-w-7xl mx-auto px-6 relative z-10">
      <div className="grid lg:grid-cols-12 gap-16 items-start">
     {/* LEFT SIDE: IMAGE CONTAINER */}
        <div className="lg:col-span-5">
           {/* 1. The 'group' class here is CRITICAL for the hover to work */}
           <div className="relative aspect-[4/5] rounded-2xl overflow-hidden border border-white/10 group cursor-pointer">
              
              {/* Dark Gradient Overlay (Stays on top of image) */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent z-10 pointer-events-none" />
              
              {/* The Image with Hover Effects */}
              <img 
                src="https://images.unsplash.com/photo-1555099962-4199c345e5dd?q=80&w=1000&auto=format&fit=crop" 
                alt="Philosophy Workspace" 
                /* grayscale = Black & White by default
                   group-hover:grayscale-0 = Full Color on hover
                   group-hover:scale-110 = Zoom in on hover
                */
                className="w-full h-full object-cover grayscale group-hover:grayscale-0 group-hover:scale-110 transition-all duration-700 ease-in-out"
              />

              {/* Text Overlay */}
              <div className="absolute bottom-8 left-8 z-20">
                 <h3 className="text-3xl font-bold text-white mb-1">Sri Vairava Pandi</h3>
                 <p className="text-cyan-400 text-xs uppercase tracking-[0.2em]"> Entrepreneur.</p>
              </div>
           </div>
        </div>

        <div className="lg:col-span-7">
          <div className="flex items-center gap-4 mb-12">
            <span className="text-cyan-500 font-mono text-xs tracking-widest">01</span>
            <h2 className="text-4xl font-medium text-white tracking-tight">Philosophy</h2>
          </div>
          
          <h3 className="text-3xl md:text-4xl leading-tight font-light mb-8 text-slate-200">
            {PORTFOLIO_DATA.about.tagline}
          </h3>
          <p className="text-slate-400 text-lg leading-relaxed mb-12 font-light">
            {PORTFOLIO_DATA.about.bio}
          </p>
          
          <div className="grid grid-cols-2 gap-x-12 gap-y-8 border-t border-white/10 pt-8 mb-12">
            {PORTFOLIO_DATA.about.metrics.map((stat, idx) => (
              <div key={idx}>
                <div className="text-4xl font-light text-white mb-1">{stat.value}</div>
                <div className="text-xs text-slate-500 uppercase tracking-widest">{stat.label}</div>
              </div>
            ))}
          </div>

          <div className="space-y-6">
              {PORTFOLIO_DATA.expertise.map((item, idx) => (
                 <div key={idx} className="flex items-start justify-between border-b border-white/5 pb-6 group hover:border-white/20 transition-colors">
                    <div className="flex gap-6">
                       <span className="text-slate-500 mt-1 group-hover:text-cyan-400 transition-colors">{item.icon}</span>
                       <div>
                          <h4 className="text-xl font-medium text-white mb-2">{item.title}</h4>
                          <p className="text-sm text-slate-400 font-light">{item.desc}</p>
                       </div>
                    </div>
                 </div>
              ))}
          </div>
        </div>
      </div>
    </div>
  </section>
);

const Projects = () => (
  <section id="work" className="py-32 bg-black border-t border-white/5">
    <div className="max-w-7xl mx-auto px-6">
      <div className="flex items-center gap-4 mb-24">
        <span className="text-cyan-500 font-mono text-xs tracking-widest">02</span>
        <h2 className="text-4xl font-medium text-white tracking-tight">Selected Work</h2>
      </div>
      
      <div className="space-y-32">
        {PORTFOLIO_DATA.projects.map((project, idx) => (
          <motion.div 
            key={idx} 
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ margin: "-100px" }}
            className="group grid lg:grid-cols-12 gap-12 items-center"
          >
            <div className={`lg:col-span-7 relative ${idx % 2 === 1 ? 'lg:order-last' : ''}`}>
               <div className="aspect-video bg-zinc-900 border border-white/10 overflow-hidden hover:border-cyan-500/30 transition-all duration-500 cursor-pointer group-hover:shadow-2xl group-hover:shadow-cyan-900/10">
               {/* Image from Unsplash (project) */}
              <img 
                src="./public/disaster1.jpg" 
                alt="Coding Workspace" 
                className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-700 scale-105 group-hover:scale-100"
              />
                  {/* <div className="absolute inset-0 flex items-center justify-center opacity-20 group-hover:opacity-40 transition-all duration-700 group-hover:scale-105">
                     <Layout size={64} className="text-white" />
                  </div> */}
               </div>
            </div>

            <div className="lg:col-span-5">
               <div className="flex items-center gap-3 mb-6">
                  <div className="w-8 h-px bg-cyan-500"></div>
                  <span className="text-xs font-mono uppercase tracking-widest text-cyan-500">{project.category}</span>
               </div>
               <h3 className="text-4xl font-medium text-white mb-6 group-hover:text-cyan-200 transition-colors">{project.title}</h3>
               <p className="text-slate-400 mb-8 font-light leading-relaxed text-lg">
                 {project.description}
               </p>
               <div className="flex flex-wrap gap-2 mb-10">
                  {project.tech.map((t, i) => (
                     <span key={i} className="px-4 py-1.5 bg-white/5 text-[10px] uppercase tracking-wider text-slate-300 border border-white/10">
                        {t}
                     </span>
                  ))}
               </div>
               
               <a href={project.link} className="inline-flex items-center gap-3 text-sm font-bold text-white uppercase tracking-widest hover:text-cyan-400 transition-colors">
                  View Case Study <ArrowUpRight size={16} />
               </a>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  </section>
);

/* --- FOOTER --- */
const Footer = () => (
  <footer className="bg-black py-12 border-t border-white/10">
    <div className="max-w-7xl mx-auto px-6">
      <div className="flex flex-col md:flex-row justify-between items-center gap-8">
        
        {/* Left: Brand */}
        <div className="flex items-center gap-4">
          <SLogo className="w-6 h-6 text-white" />
          <div className="h-4 w-px bg-white/20"></div>
          <span className="text-sm font-bold text-white tracking-widest uppercase">SRI</span>
        </div>

        {/* Center: Nav */}
        <div className="flex items-center gap-8">
           {["About", "Work", "Contact"].map((item) => (
              <a key={item} href={`#${item.toLowerCase()}`} className="text-xs font-bold text-slate-500 hover:text-white transition-colors uppercase tracking-widest">
                {item}
              </a>
           ))}
        </div>

        {/* Right: Socials */}
        <div className="flex items-center gap-6">
           {PORTFOLIO_DATA.socials.map((s, i) => (
              <a key={i} href={s.href} className="text-slate-500 hover:text-white transition-colors hover:scale-110 transform duration-200">
                 {React.cloneElement(s.icon, { size: 18 })}
              </a>
           ))}
        </div>
      </div>
      
      <div className="mt-8 pt-8 border-t border-white/5 text-center flex flex-col md:flex-row justify-between items-center gap-4">
         <p className="text-slate-600 text-[10px] uppercase tracking-widest">© {new Date().getFullYear()} Sri Vairava Pandi M.</p>
         <p className="text-slate-600 text-[10px] uppercase tracking-widest">Designed in India</p>
      </div>
    </div>
  </footer>
);

/* --- SAY HELLO OVERLAY --- */
const SayHelloPage = ({ isOpen, onClose }) => (
  <AnimatePresence>
    {isOpen && (
      <motion.div
        initial={{ opacity: 0, y: "100%" }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: "100%" }}
        transition={{ duration: 0.5, ease: "easeInOut" }}
        className="fixed inset-0 z-[60] bg-black text-white flex flex-col items-center justify-center"
      >
        <NoiseOverlay />
        
        <button 
          onClick={onClose}
          className="absolute top-8 right-6 z-20 p-4 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 transition-colors group"
        >
          <X size={24} className="group-hover:rotate-90 transition-transform duration-300" />
        </button>

        <div className="w-full max-w-6xl px-6 grid md:grid-cols-2 gap-20 items-center relative z-10">
           <div>
              <motion.div
                 initial={{ opacity: 0, y: 30 }}
                 animate={{ opacity: 1, y: 0 }}
                 transition={{ delay: 0.2 }}
              >
                 <div className="inline-block px-3 py-1 border border-cyan-500/30 rounded-full mb-6">
                    <span className="text-cyan-400 font-mono text-xs tracking-widest uppercase">Open for Collaboration</span>
                 </div>
                 <h2 className="text-7xl md:text-9xl font-medium tracking-tighter mb-8 leading-[0.9]">
                   Let's<br/> Build<br/> <span className="text-slate-600">Future.</span>
                 </h2>
                 <div className="h-1 w-24 bg-cyan-500 mb-12"></div>

                 <div className="space-y-8">
                    <div>
                       <a 
                          href="https://mail.google.com/mail/?view=cm&fs=1&to=srivairavapandi1@gmail.com"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-3xl md:text-4xl font-light hover:text-cyan-400 transition-colors border-b border-white/10 pb-1 hover:border-cyan-400"
                        >
                          srivairavapandi1@gmail.com
                        </a>
                    </div>
                    
                    <div>
                       <span className="text-xs text-slate-500 uppercase tracking-widest block mb-4">Follow Me</span>
                       <div className="flex gap-6">
                          {PORTFOLIO_DATA.socials.map((s, i) => (
                             <a key={i} href={s.href} className="p-4 border border-white/10 rounded-full hover:bg-white hover:text-black transition-all duration-300">
                                {React.cloneElement(s.icon, { size: 20 })}
                             </a>
                          ))}
                       </div>
                    </div>
                 </div>
              </motion.div>
           </div>

           <div className="hidden md:flex justify-center items-center relative">
              <div className="absolute inset-0 bg-gradient-to-b from-cyan-500/10 to-transparent blur-[100px] rounded-full"></div>
              <div className="relative w-full aspect-square border border-white/5 rounded-full flex items-center justify-center animate-[spin_20s_linear_infinite]">
                 <div className="absolute inset-0 border border-dashed border-white/10 rounded-full animate-[spin_15s_linear_infinite_reverse]"></div>
                 <SLogo className="w-32 h-32 text-white" strokeWidth={1} />
              </div>
           </div>
        </div>
      </motion.div>
    )}
  </AnimatePresence>
);

/* --- AI FEATURES --- */
const ChatWidget = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { role: 'assistant', text: "Hey! I'm Sri's virtual assistant. Curious about my ventures or dev stack?" }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }), [messages]);

  const handleSend = async () => {
    if (!input.trim()) return;
    const userMsg = { role: 'user', text: input };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);
    const systemContext = `Assistant for Sri's portfolio. Data: ${JSON.stringify(PORTFOLIO_DATA)}. Persona: Professional, concise.`;
    const aiResponseText = await callGemini(input, systemContext);
    setMessages(prev => [...prev, { role: 'assistant', text: aiResponseText }]);
    setIsTyping(false);
  };

  return (
    <>
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-8 right-8 z-40 p-4 bg-white text-black rounded-full shadow-2xl hover:bg-slate-200 transition-colors"
      >
        {isOpen ? <X size={24} /> : <MessageSquare size={24} />}
      </motion.button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="fixed bottom-24 right-8 z-50 w-80 md:w-96 h-[500px] bg-zinc-900 border border-white/10 rounded-2xl shadow-2xl flex flex-col overflow-hidden"
          >
            <div className="p-4 border-b border-white/5 bg-zinc-900 flex items-center gap-3">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              <span className="font-mono text-xs text-slate-400 tracking-wider">SRI.AI</span>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin scrollbar-thumb-white/10">
              {messages.map((msg, idx) => (
                <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[85%] p-3 rounded-2xl text-sm ${msg.role === 'user' ? 'bg-white text-black' : 'bg-zinc-800 text-slate-200'}`}>
                    {msg.text}
                  </div>
                </div>
              ))}
              {isTyping && <div className="flex justify-start"><div className="bg-zinc-800 p-3 rounded-2xl flex gap-1"><span className="w-1.5 h-1.5 bg-white rounded-full animate-bounce"></span><span className="w-1.5 h-1.5 bg-white rounded-full animate-bounce delay-100"></span><span className="w-1.5 h-1.5 bg-white rounded-full animate-bounce delay-200"></span></div></div>}
              <div ref={messagesEndRef} />
            </div>
            <div className="p-4 border-t border-white/5 bg-zinc-900 flex gap-2">
              <input type="text" value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleSend()} placeholder="Ask me anything..." className="flex-1 bg-zinc-800 rounded-full px-4 py-2 text-sm text-white focus:outline-none focus:ring-1 focus:ring-white/20 transition-all" />
              <button onClick={handleSend} disabled={isTyping} className="p-2 bg-white text-black rounded-full hover:bg-slate-200 transition-colors disabled:opacity-50"><Send size={16} /></button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

/* --- APP ENTRY POINT --- */
const Preloader = ({ onLoadingComplete }) => {
  const [exit, setExit] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => { setExit(true); setTimeout(onLoadingComplete, 800); }, 2000);
    return () => clearTimeout(timer);
  }, []);
  return (
    <motion.div initial={{ opacity: 1 }} animate={exit ? { opacity: 0, y: -20 } : { opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: "easeInOut" }} className="fixed inset-0 z-[100] bg-black flex flex-col items-center justify-center">
      {/* The line below has been commented out to remove the logo from the preloader */}
      <SLogo className="w-24 h-24 text-white" strokeWidth={1.5} />
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="mt-8 flex flex-col items-center gap-2">
        <span className="text-[10px] font-mono uppercase tracking-[0.3em] text-slate-500">Loading Experience</span>
      </motion.div>
    </motion.div>
  );
};

const App = () => {
  const [loading, setLoading] = useState(true);
  const [showSayHello, setShowSayHello] = useState(false);

  return (
    <div className="bg-black min-h-screen text-slate-200 selection:bg-white selection:text-black font-sans antialiased">
      <AnimatePresence>{loading && <Preloader onLoadingComplete={() => setLoading(false)} />}</AnimatePresence>
      {!loading && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1 }}>
          <Navbar visible={!loading} onSayHello={() => setShowSayHello(true)} />
          <Hero onSayHello={() => setShowSayHello(true)} />
          <About />
          <Projects />
          <Footer />
          <ChatWidget />
          <SayHelloPage isOpen={showSayHello} onClose={() => setShowSayHello(false)} />
        </motion.div>
      )}
    </div>
  );
};

export default App;