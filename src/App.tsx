import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useScroll, useSpring } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  ChevronRight,
  ExternalLink,
  GraduationCap,
  Mail,
  MapPin,
  Menu,
  MessageCircle,
  X,
} from 'lucide-react';
import { PORTFOLIO_DATA } from './data/portfolioData';
import { PersistentScene3D } from './components/PersistentScene3D';
import { SkillsConstellation3D } from './components/SkillsConstellation3D';
import { ProjectMockupPreview } from './components/ProjectMockupPreview';
import type { ProjectItem, SkillId } from './types/portfolio';

gsap.registerPlugin(ScrollTrigger);

const Github = ({ className = 'w-4 h-4' }: { className?: string }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
    <path d="M9 18c-4.51 2-5-2-7-2" />
  </svg>
);

const Linkedin = ({ className = 'w-4 h-4' }: { className?: string }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
    <rect width="4" height="12" x="2" y="9" />
    <circle cx="4" cy="4" r="2" />
  </svg>
);

function HeroFallbackSVG() {
  return (
    <div className="w-full h-full flex items-center justify-center p-6">
      <svg
        viewBox="0 0 360 360"
        className="w-full max-w-[360px] h-auto"
        aria-label="Abstract architectural geometry"
      >
        <circle cx="180" cy="180" r="130" fill="none" stroke="#171717" strokeWidth="1" strokeDasharray="4 6" />
        <ellipse
          cx="180"
          cy="180"
          rx="145"
          ry="52"
          fill="none"
          stroke="#3457E8"
          strokeWidth="2.5"
          transform="rotate(-24 180 180)"
        />
        <ellipse
          cx="180"
          cy="180"
          rx="120"
          ry="44"
          fill="none"
          stroke="#171717"
          strokeWidth="1.2"
          transform="rotate(32 180 180)"
        />
        <polygon points="180,82 262,180 180,278 98,180" fill="none" stroke="#171717" strokeWidth="1.8" />
        <polygon points="180,122 228,180 180,238 132,180" fill="#3457E8" fillOpacity="0.92" />
        <circle cx="298" cy="126" r="7" fill="#F36B3F" />
        <circle cx="62" cy="234" r="6" fill="#171717" />
        <circle cx="180" cy="50" r="5" fill="#F36B3F" />
      </svg>
    </div>
  );
}

function NodalClosingFallback() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let width = (canvas.width = canvas.offsetWidth || 600);
    let height = (canvas.height = canvas.offsetHeight || 400);

    const nodes = Array.from({ length: 24 }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.3,
      vy: (Math.random() - 0.5) * 0.3,
      r: i % 5 === 0 ? 3 : 1.8,
      accent: i % 7 === 0 ? '#F36B3F' : i % 3 === 0 ? '#3457E8' : 'rgba(245,243,238,0.45)',
    }));

    const onResize = () => {
      if (!canvas) return;
      width = canvas.width = canvas.offsetWidth || 600;
      height = canvas.height = canvas.offsetHeight || 400;
    };
    window.addEventListener('resize', onResize, { passive: true });

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        a.x += a.vx;
        a.y += a.vy;
        if (a.x < 0 || a.x > width) a.vx *= -1;
        if (a.y < 0 || a.y > height) a.vy *= -1;

        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const dist = Math.hypot(a.x - b.x, a.y - b.y);
          if (dist < 140) {
            ctx.strokeStyle = `rgba(245,243,238,${0.12 * (1 - dist / 140)})`;
            ctx.lineWidth = 0.8;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
        ctx.fillStyle = a.accent;
        ctx.beginPath();
        ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
        ctx.fill();
      }
      rafId = requestAnimationFrame(draw);
    };
    draw();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  return <canvas ref={canvasRef} className="w-full h-full opacity-70 pointer-events-none" />;
}

export default function App() {
  const [activeSection, setActiveSection] = useState<string>('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const [scrolled, setScrolled] = useState<boolean>(false);
  const [selectedSkillId, setSelectedSkillId] = useState<SkillId>('frontend');
  const [activeProject, setActiveProject] = useState<ProjectItem | null>(null);
  const [sceneFallback, setSceneFallback] = useState<boolean>(false);

  const heroAnchorRef = useRef<HTMLDivElement | null>(null);
  const pageRootRef = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 24,
    restDelta: 0.001,
  });

  // Inject Google Fonts cleanly
  useEffect(() => {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href =
      'https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Inter:wght@300;400;500;600&family=Space+Grotesk:wght@400;500;600;700&display=swap';
    document.head.appendChild(link);

    document.title = 'Arnab Roy | Full Stack Web Developer | React.js, Node.js & Python';

    return () => {
      if (link.parentNode) link.parentNode.removeChild(link);
    };
  }, []);

  // Track scrolled navbar state & active navigation section
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 32);
      const sections = PORTFOLIO_DATA.navLinks.map((n) => document.getElementById(n.id));
      let current = 'home';
      for (const sec of sections) {
        if (sec) {
          const rect = sec.getBoundingClientRect();
          if (rect.top <= 180) current = sec.id;
        }
      }
      setActiveSection(current);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // GSAP ScrollTrigger 3D Depth Choreography for DOM sections (Projects, Experience, Architecture)
  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion || !pageRootRef.current) return;

    const ctx = gsap.context(() => {
      // Scene 2: Architecture Strip card depth entrance
      gsap.fromTo(
        '.arch-node-card',
        { y: 26, rotateX: 8, opacity: 0.4 },
        {
          y: 0,
          rotateX: 0,
          opacity: 1,
          stagger: 0.08,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: '#architecture',
            start: 'top 88%',
            end: 'center 62%',
            scrub: 0.8,
          },
        }
      );

      // Scene 5: Experience Timeline Rows subtle 3D depth glide
      gsap.utils.toArray<HTMLElement>('.experience-3d-row').forEach((row, idx) => {
        gsap.fromTo(
          row,
          { y: 28, rotateX: 6, scale: 0.98 },
          {
            y: 0,
            rotateX: 0,
            scale: 1,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: row,
              start: 'top 90%',
              end: 'top 48%',
              scrub: 0.75 + idx * 0.05,
            },
          }
        );
      });

      // Scene 6: Distinctive 3D scroll presentation per Project Showcase Card
      const projectCards = gsap.utils.toArray<HTMLElement>('.project-3d-stage');
      const signatures = [
        { fromRotY: -10, toRotY: 4, fromRotX: 5, toRotX: -2, fromScale: 0.93 },
        { fromRotY: 11, toRotY: -4, fromRotX: 6, toRotX: -2, fromScale: 0.93 },
        { fromRotY: -9, toRotY: 3, fromRotX: -5, toRotX: 3, fromScale: 0.94 },
        { fromRotY: 9, toRotY: -3, fromRotX: 7, toRotX: -3, fromScale: 0.93 },
      ];

      projectCards.forEach((card, idx) => {
        const preview = card.querySelector<HTMLElement>('.project-3d-preview');
        const copy = card.querySelector<HTMLElement>('.project-3d-copy');
        const sig = signatures[idx % signatures.length];

        if (preview) {
          gsap.fromTo(
            preview,
            {
              rotateY: sig.fromRotY,
              rotateX: sig.fromRotX,
              scale: sig.fromScale,
              z: -60,
            },
            {
              rotateY: sig.toRotY,
              rotateX: sig.toRotX,
              scale: 1.02,
              z: 24,
              ease: 'none',
              scrollTrigger: {
                trigger: card,
                start: 'top 92%',
                end: 'bottom 12%',
                scrub: 0.85,
              },
            }
          );
        }

        if (copy) {
          gsap.fromTo(
            copy,
            { y: 24 },
            {
              y: -14,
              ease: 'none',
              scrollTrigger: {
                trigger: card,
                start: 'top 92%',
                end: 'bottom 12%',
                scrub: 0.85,
              },
            }
          );
        }
      });
    }, pageRootRef);

    return () => ctx.revert();
  }, []);

  // Keyboard Escape handler for Project Drawer & Mobile Menu
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveProject(null);
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const selectedSkillCategory = useMemo(
    () =>
      PORTFOLIO_DATA.skillCategories.find((c) => c.id === selectedSkillId) ||
      PORTFOLIO_DATA.skillCategories[0],
    [selectedSkillId]
  );

  const scrollToSection = (id: string) => {
    setMobileMenuOpen(false);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleProjectPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const target = e.currentTarget;
    const rect = target.getBoundingClientRect();
    const rx = ((e.clientY - rect.top) / rect.height - 0.5) * -7;
    const ry = ((e.clientX - rect.left) / rect.width - 0.5) * 9;
    target.style.transform = `perspective(1100px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-4px)`;
  };

  const handleProjectPointerLeave = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.style.transform = 'perspective(1100px) rotateX(0deg) rotateY(0deg) translateY(0px)';
  };

  return (
    <div
      ref={pageRootRef}
      className="relative min-h-screen bg-[#F5F3EE] text-[#171717] selection:bg-[#3457E8] selection:text-[#F5F3EE] overflow-x-hidden"
      style={{ fontFamily: "'Inter', sans-serif" }}
    >
      <style>{`
        .font-display { font-family: 'Space Grotesk', sans-serif; }
        .font-serif-editorial { font-family: 'Instrument Serif', serif; }
        html { scroll-behavior: smooth; }
        .perspective-stage { perspective: 1200px; transform-style: preserve-3d; }
      `}</style>

      {/* Persistent 3D WebGL Scene across all 7 scroll chapters */}
      <PersistentScene3D heroAnchorRef={heroAnchorRef} onFallbackChange={setSceneFallback} />

      {/* Top Scroll Progress Bar (Cobalt Blue) */}
      <motion.div
        style={{ scaleX: smoothProgress }}
        className="fixed top-0 left-0 right-0 h-[3px] bg-[#3457E8] origin-left z-50"
      />

      {/* Minimal Floating / Fixed Top Navigation */}
      <header
        className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
          scrolled
            ? 'bg-[#F5F3EE]/95 backdrop-blur-md border-b border-[#171717]/10 py-3.5'
            : 'bg-transparent py-5'
        }`}
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 flex items-center justify-between">
          <button
            onClick={() => scrollToSection('home')}
            className="flex items-center gap-2.5 group text-left"
            aria-label="Arnab Roy Home"
          >
            <span className="font-display font-bold text-lg tracking-tight text-[#171717]">
              {PORTFOLIO_DATA.brand.initials}
            </span>
            <span className="w-px h-4 bg-[#171717]/25" />
            <span className="text-xs sm:text-sm font-medium tracking-wide text-[#171717]/80 group-hover:text-[#3457E8] transition-colors">
              {PORTFOLIO_DATA.brand.name}
            </span>
          </button>

          {/* Desktop Links */}
          <nav className="hidden md:flex items-center gap-7" aria-label="Primary Navigation">
            {PORTFOLIO_DATA.navLinks.map((link) => {
              const isActive = activeSection === link.id;
              return (
                <button
                  key={link.id}
                  onClick={() => scrollToSection(link.id)}
                  className={`relative text-xs uppercase tracking-[0.14em] font-medium transition-colors py-1 ${
                    isActive ? 'text-[#3457E8]' : 'text-[#171717]/75 hover:text-[#171717]'
                  }`}
                >
                  {link.label}
                  {isActive && (
                    <motion.span
                      layoutId="nav-active-line"
                      className="absolute left-0 right-0 -bottom-0.5 h-[1.5px] bg-[#3457E8]"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Mobile Drawer Trigger */}
          <button
            onClick={() => setMobileMenuOpen(true)}
            className="md:hidden p-2 border border-[#171717]/20 text-[#171717]"
            aria-label="Open Navigation Menu"
          >
            <Menu className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-[#151515] text-[#F5F3EE] flex flex-col justify-between p-6"
          >
            <div className="flex items-center justify-between border-b border-[#F5F3EE]/15 pb-4">
              <span className="font-display font-bold text-lg">AR — Arnab Roy</span>
              <button
                onClick={() => setMobileMenuOpen(false)}
                className="p-2 border border-[#F5F3EE]/25"
                aria-label="Close Menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex flex-col gap-5 my-auto">
              {PORTFOLIO_DATA.navLinks.map((link, idx) => (
                <button
                  key={link.id}
                  onClick={() => scrollToSection(link.id)}
                  className="text-left font-display text-3xl sm:text-4xl font-semibold flex items-baseline gap-4 hover:text-[#3457E8] transition-colors"
                >
                  <span className="font-mono text-xs text-[#F36B3F]">0{idx + 1}</span>
                  {link.label}
                </button>
              ))}
            </nav>
            <div className="border-t border-[#F5F3EE]/15 pt-4 text-xs text-[#F5F3EE]/60 flex justify-between">
              <span>{PORTFOLIO_DATA.brand.location}</span>
              <span>{PORTFOLIO_DATA.brand.email}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ====================================================================
          SCENE 1: HERO SECTION — EDITORIAL + INTERACTIVE 3D SCULPTURE
      ==================================================================== */}
      <section
        id="home"
        className="relative min-h-screen flex items-center pt-24 pb-16 lg:pt-28 lg:pb-20 border-b border-[#171717]/15"
      >
        <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 w-full grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
          {/* Left Editorial Typography */}
          <div className="lg:col-span-7">
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="flex items-center gap-3 mb-6"
            >
              <span className="w-8 h-[1.5px] bg-[#F36B3F]" />
              <span className="font-mono text-[11px] sm:text-xs uppercase tracking-[0.22em] text-[#171717]/80">
                Hello, I&apos;m Arnab Roy
              </span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75, delay: 0.08 }}
              className="font-display font-bold text-5xl sm:text-6xl xl:text-[5.2rem] leading-[0.98] tracking-[-0.03em] text-[#171717]"
            >
              I BUILD{' '}
              <span className="font-serif-editorial italic font-normal text-[#3457E8] tracking-normal">
                digital
              </span>{' '}
              EXPERIENCES THAT{' '}
              <span className="text-[#3457E8]">WORK.</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.18 }}
              className="mt-7 text-base sm:text-lg text-[#777777] max-w-xl leading-relaxed"
            >
              {PORTFOLIO_DATA.brand.heroSub}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.28 }}
              className="mt-10 flex flex-wrap items-center gap-4"
            >
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => scrollToSection('projects')}
                className="px-7 py-4 bg-[#171717] text-[#F5F3EE] font-display text-sm font-medium tracking-wide flex items-center gap-3 hover:bg-[#3457E8] transition-colors"
              >
                Explore My Work
                <ArrowUpRight className="w-4 h-4" />
              </motion.button>

              <button
                onClick={() => scrollToSection('contact')}
                className="px-7 py-4 border border-[#171717]/30 text-[#171717] font-display text-sm font-medium tracking-wide hover:border-[#3457E8] hover:text-[#3457E8] transition-colors"
              >
                Let&apos;s Talk
              </button>
            </motion.div>

            {/* Minimal Meta Footer inside Hero */}
            <div className="mt-12 pt-6 border-t border-[#171717]/15 flex flex-wrap items-center gap-6 text-xs font-mono uppercase tracking-widest text-[#777777]">
              <span className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-[#F36B3F]" />
                {PORTFOLIO_DATA.brand.location}
              </span>
              <span>Full Stack Web Developer</span>
            </div>
          </div>

          {/* Right Anchor Slot for Persistent 3D Architectural Sculpture */}
          <div className="lg:col-span-5 relative flex items-center justify-center">
            <div
              ref={heroAnchorRef}
              className="w-full h-full min-h-[320px] sm:min-h-[400px] lg:min-h-[500px] relative"
              aria-label="Interactive 3D architectural sculpture"
            >
              {sceneFallback && <HeroFallbackSVG />}
            </div>
          </div>
        </div>
      </section>

      {/* ====================================================================
          SCENE 2: SCROLL-LINKED ENGINEERING ARCHITECTURE STRIP
      ==================================================================== */}
      <section
        id="architecture"
        className="relative bg-[#151515] text-[#F5F3EE] py-20 sm:py-24 border-b border-[#F5F3EE]/10 overflow-hidden"
      >
        <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 perspective-stage">
            <div className="max-w-xs bg-[#151515]/80 backdrop-blur-[2px] p-4 sm:p-5 border border-[#F5F3EE]/10">
              <div className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#F36B3F] mb-2">
                System Storytelling
              </div>
              <p className="font-display text-lg font-medium leading-snug">
                Connected end-to-end engineering from interface to database.
              </p>
            </div>

            <div className="flex-1 grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6 items-center">
              {[
                { step: '01', name: 'Frontend', sub: 'React, Tailwind, Motion', color: '#3457E8' },
                { step: '02', name: 'Backend & APIs', sub: 'Node, Express, Flask, FastAPI', color: '#F5F3EE' },
                { step: '03', name: 'Database', sub: 'PostgreSQL, Supabase, MongoDB', color: '#F36B3F' },
              ].map((node) => (
                <div
                  key={node.step}
                  className="arch-node-card border border-[#F5F3EE]/15 bg-[#151515]/80 backdrop-blur-[2px] p-5 relative"
                >
                  <div className="flex items-center justify-between mb-3">
                    <span className="font-mono text-xs text-[#F5F3EE]/50">{node.step}</span>
                    <span className="w-2.5 h-2.5" style={{ backgroundColor: node.color }} />
                  </div>
                  <div className="font-display text-base font-semibold">{node.name}</div>
                  <div className="text-xs text-[#F5F3EE]/60 mt-1">{node.sub}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ====================================================================
          SCENE 3: ABOUT SECTION — EDITORIAL ASYMMETRIC
      ==================================================================== */}
      <section id="about" className="relative py-24 lg:py-32 border-b border-[#171717]/15">
        <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
            <div className="lg:col-span-5">
              <div className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#3457E8] mb-4">
                01 / About
              </div>
              <h2 className="font-display font-bold text-4xl sm:text-5xl tracking-[-0.025em] leading-[1.05]">
                More Than Just Writing{' '}
                <span className="font-serif-editorial italic font-normal text-[#3457E8]">Code.</span>
              </h2>
            </div>

            <div className="lg:col-span-7 space-y-6 text-base sm:text-lg text-[#171717]/85 leading-relaxed bg-[#F5F3EE]/82 backdrop-blur-[2px] p-4 sm:p-6 border border-[#171717]/10">
              <p>
                I&apos;m Arnab Roy, a Full Stack Developer and BCA graduate based in Kolkata, India. I enjoy transforming ideas into functional digital products by combining modern frontend experiences with reliable backend systems.
              </p>
              <p className="text-[#777777]">
                I work across the development lifecycle — from building responsive interfaces and designing REST APIs to managing databases, integrating external services, and developing administrative systems.
              </p>

              {/* Typographic Index Rows */}
              <div className="pt-4">
                {PORTFOLIO_DATA.aboutHighlights.map((item) => (
                  <div
                    key={item.index}
                    className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 py-4 border-t border-[#171717]/15 hover:border-[#3457E8] transition-colors group"
                  >
                    <div className="flex items-baseline gap-4">
                      <span className="font-mono text-xs text-[#F36B3F]">{item.index}</span>
                      <span className="font-display text-lg font-medium text-[#171717] group-hover:text-[#3457E8] transition-colors">
                        {item.label}
                      </span>
                    </div>
                    <span className="text-xs font-mono text-[#777777] sm:text-right">{item.meta}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ====================================================================
          SCENE 4: TECHNICAL SKILLS SECTION — INTERACTIVE 3D CONSTELLATION
      ==================================================================== */}
      <section id="skills" className="relative py-24 lg:py-32 border-b border-[#171717]/15 bg-[#EFECE5]">
        <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
            <div>
              <div className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#3457E8] mb-3">
                02 / Capabilities
              </div>
              <h2 className="font-display font-bold text-4xl sm:text-5xl tracking-[-0.025em]">
                My Development{' '}
                <span className="font-serif-editorial italic font-normal text-[#3457E8]">Toolkit.</span>
              </h2>
            </div>
            <p className="text-sm text-[#777777] max-w-sm">
              Select a layer below or click any node in the 3D architecture constellation to inspect connected technologies.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            {/* Interactive 3D Three.js Technology Constellation */}
            <div className="lg:col-span-7 bg-[#F5F3EE] border border-[#171717]/15 relative min-h-[380px] sm:min-h-[420px] flex items-center justify-center">
              <SkillsConstellation3D
                categories={PORTFOLIO_DATA.skillCategories}
                selectedSkillId={selectedSkillId}
                onSelectSkill={setSelectedSkillId}
              />
            </div>

            {/* Detail Panel for Selected Category */}
            <div className="lg:col-span-5 flex flex-col justify-between bg-[#171717] text-[#F5F3EE] p-7 sm:p-9">
              <div>
                <div className="flex flex-wrap gap-2 mb-8">
                  {PORTFOLIO_DATA.skillCategories.map((cat) => (
                    <button
                      key={cat.id}
                      onClick={() => setSelectedSkillId(cat.id)}
                      className={`px-3 py-1.5 text-[11px] font-mono uppercase tracking-wider border transition-colors ${
                        selectedSkillId === cat.id
                          ? 'bg-[#3457E8] border-[#3457E8] text-[#F5F3EE]'
                          : 'border-[#F5F3EE]/20 text-[#F5F3EE]/70 hover:border-[#F5F3EE]'
                      }`}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>

                <AnimatePresence mode="wait">
                  <motion.div
                    key={selectedSkillCategory.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.25 }}
                  >
                    <div className="flex items-center gap-3 mb-3">
                      <selectedSkillCategory.icon className="w-5 h-5 text-[#F36B3F]" />
                      <h3 className="font-display text-2xl font-bold">{selectedSkillCategory.label}</h3>
                    </div>
                    <p className="text-sm text-[#F5F3EE]/70 mb-7 leading-relaxed">
                      {selectedSkillCategory.description}
                    </p>

                    <div className="flex flex-wrap gap-2.5">
                      {selectedSkillCategory.skills.map((skill) => (
                        <span
                          key={skill}
                          className="px-3.5 py-2 border border-[#F5F3EE]/20 bg-[#F5F3EE]/5 text-xs font-mono text-[#F5F3EE]"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>

              <div className="mt-10 pt-4 border-t border-[#F5F3EE]/15 text-[11px] font-mono text-[#F5F3EE]/50 uppercase tracking-widest">
                Connected nodes: {selectedSkillCategory.connections.join(' · ')}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ====================================================================
          SCENE 5: EXPERIENCE SECTION — EDITORIAL + 3D ARCHITECTURAL TIMELINE
      ==================================================================== */}
      <section id="experience" className="relative py-24 lg:py-32 border-b border-[#171717]/15">
        <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">
          <div className="mb-14">
            <div className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#3457E8] mb-3">
              03 / Experience
            </div>
            <h2 className="font-display font-bold text-4xl sm:text-5xl tracking-[-0.025em]">
              Where I&apos;ve Built &amp;{' '}
              <span className="font-serif-editorial italic font-normal text-[#3457E8]">Learned.</span>
            </h2>
          </div>

          <div className="space-y-0 border-t border-[#171717]/15 perspective-stage">
            {PORTFOLIO_DATA.experiences.map((exp) => (
              <div
                key={exp.company}
                className="experience-3d-row grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 py-10 px-4 sm:px-6 bg-[#F5F3EE]/82 backdrop-blur-[2px] border-b border-[#171717]/15 group"
              >
                <div className="lg:col-span-4">
                  <div className="flex items-center gap-2.5 mb-2">
                    <span className="w-2 h-2" style={{ backgroundColor: exp.accent }} />
                    <span className="font-mono text-[11px] uppercase tracking-widest text-[#777777]">
                      {exp.tag}
                    </span>
                  </div>
                  <div className="font-mono text-sm text-[#171717] font-medium">{exp.period}</div>
                </div>

                <div className="lg:col-span-8">
                  <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#171717] group-hover:text-[#3457E8] transition-colors">
                    {exp.role}
                  </h3>
                  <div className="text-sm font-medium text-[#F36B3F] mt-1 mb-5">{exp.company}</div>
                  <ul className="space-y-2.5">
                    {exp.responsibilities.map((item) => (
                      <li key={item} className="flex items-start gap-3 text-sm sm:text-base text-[#171717]/80">
                        <ChevronRight className="w-4 h-4 text-[#3457E8] shrink-0 mt-1" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ====================================================================
          SCENE 6: FEATURED PROJECTS — CINEMATIC 3D SCROLL SHOWCASE
      ==================================================================== */}
      <section id="projects" className="relative py-24 lg:py-32 border-b border-[#171717]/15 bg-[#F5F3EE]">
        <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-16">
            <div>
              <div className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#3457E8] mb-3">
                04 / Selected Works
              </div>
              <h2 className="font-display font-bold text-4xl sm:text-6xl tracking-[-0.03em]">
                Selected{' '}
                <span className="font-serif-editorial italic font-normal text-[#3457E8]">Works.</span>
              </h2>
            </div>
            <p className="text-sm sm:text-base text-[#777777] max-w-sm">
              Real products. Practical engineering. Meaningful solutions.
            </p>
          </div>

          {/* Alternating Asymmetric 3D Editorial Spreads */}
          <div className="space-y-16 lg:space-y-24">
            {PORTFOLIO_DATA.projects.map((project, idx) => {
              const isReversed = idx % 2 === 1;
              return (
                <article
                  key={project.id}
                  className="project-3d-stage perspective-stage grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center border-t border-[#171717]/15 pt-12"
                >
                  {/* Visual Preview Frame with Scroll 3D Depth + Hover Tilt */}
                  <div
                    onClick={() => setActiveProject(project)}
                    className={`project-3d-preview lg:col-span-6 cursor-pointer group ${
                      isReversed ? 'lg:order-2' : ''
                    }`}
                    style={{ transformStyle: 'preserve-3d', willChange: 'transform' }}
                  >
                    <div
                      onPointerMove={handleProjectPointerMove}
                      onPointerLeave={handleProjectPointerLeave}
                      className="aspect-[16/11] w-full overflow-hidden border border-[#171717]/15 shadow-[0_24px_50px_-24px_rgba(23,23,23,0.22)] transition-transform duration-300 ease-out"
                    >
                      <ProjectMockupPreview projectId={project.id} />
                    </div>
                  </div>

                  {/* Editorial Details */}
                  <div
                    className={`project-3d-copy bg-[#F5F3EE]/88 backdrop-blur-[2px] p-4 sm:p-6 lg:col-span-6 ${
                      isReversed ? 'lg:order-1' : ''
                    }`}
                  >
                    <div className="flex items-center gap-3 mb-4">
                      <span className="font-mono text-xs text-[#F36B3F] font-semibold">
                        PROJECT {project.number}
                      </span>
                      <span className="w-6 h-px bg-[#171717]/25" />
                      <span className="font-mono text-[11px] uppercase tracking-widest text-[#777777]">
                        {project.category}
                      </span>
                    </div>

                    <h3 className="font-display font-bold text-3xl sm:text-4xl tracking-[-0.02em] text-[#171717]">
                      {project.title}
                    </h3>
                    <p className="mt-4 text-base text-[#777777] leading-relaxed">
                      {project.description}
                    </p>

                    <div className="mt-6 flex flex-wrap gap-2">
                      {project.tech.map((t) => (
                        <span
                          key={t}
                          className="text-[11px] font-mono px-2.5 py-1 border border-[#171717]/20 text-[#171717]"
                        >
                          {t}
                        </span>
                      ))}
                    </div>

                    <div className="mt-8 flex flex-wrap items-center gap-4">
                      <button
                        onClick={() => setActiveProject(project)}
                        className="px-6 py-3.5 bg-[#171717] text-[#F5F3EE] font-display text-xs uppercase tracking-widest font-medium flex items-center gap-2 hover:bg-[#3457E8] transition-colors"
                      >
                        Project Details
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>

                      {project.liveUrl && (
                        <a
                          href={project.liveUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="px-6 py-3.5 border border-[#171717]/25 text-[#171717] font-display text-xs uppercase tracking-widest font-medium flex items-center gap-2 hover:border-[#3457E8] hover:text-[#3457E8] transition-colors"
                        >
                          Live Website
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* ====================================================================
          DEVELOPMENT PROCESS — FROM IDEA TO DEPLOYMENT
      ==================================================================== */}
      <section className="relative py-24 lg:py-28 border-b border-[#171717]/15 bg-[#EFECE5]">
        <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">
          <div className="mb-14">
            <div className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#3457E8] mb-3">
              05 / Process
            </div>
            <h2 className="font-display font-bold text-4xl sm:text-5xl tracking-[-0.025em]">
              From Idea to{' '}
              <span className="font-serif-editorial italic font-normal text-[#3457E8]">Deployment.</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-px bg-[#171717]/15 border border-[#171717]/15">
            {PORTFOLIO_DATA.process.map((step, i) => (
              <motion.div
                key={step.num}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.45, delay: i * 0.05 }}
                className="bg-[#F5F3EE] p-7 sm:p-8 flex flex-col justify-between min-h-[190px]"
              >
                <div className="flex items-center justify-between mb-6">
                  <span className="font-mono text-xs text-[#F36B3F] font-semibold">{step.num}</span>
                  <span className="w-2 h-2 bg-[#171717]/20" />
                </div>
                <div>
                  <h3 className="font-display text-xl font-bold text-[#171717] mb-2">{step.title}</h3>
                  <p className="text-sm text-[#777777] leading-relaxed">{step.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ====================================================================
          EDUCATION STRIP
      ==================================================================== */}
      <section className="relative py-16 border-b border-[#171717]/15">
        <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <div className="p-3 border border-[#171717]/20 text-[#3457E8]">
              <GraduationCap className="w-6 h-6" />
            </div>
            <div>
              <div className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#777777] mb-1">
                Education
              </div>
              <h3 className="font-display text-xl sm:text-2xl font-bold text-[#171717]">
                {PORTFOLIO_DATA.education.degree}
              </h3>
              <p className="text-sm text-[#777777] mt-0.5">{PORTFOLIO_DATA.education.institution}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-6 font-mono text-xs text-[#171717]">
            <span>{PORTFOLIO_DATA.education.period}</span>
            <span className="px-3 py-1.5 bg-[#171717] text-[#F5F3EE]">
              CGPA: {PORTFOLIO_DATA.education.cgpa}
            </span>
          </div>
        </div>
      </section>

      {/* ====================================================================
          SCENE 7: CONTACT SECTION — DARK ARCHITECTURAL FINALE
      ==================================================================== */}
      <footer id="contact" className="relative bg-[#151515] text-[#F5F3EE] overflow-hidden">
        {sceneFallback && (
          <div className="absolute inset-0 z-0">
            <NodalClosingFallback />
          </div>
        )}

        <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 pt-24 pb-12 lg:pt-32">
          <div className="max-w-3xl bg-[#151515]/75 backdrop-blur-[2px] p-4 sm:p-6 -mx-4 sm:-mx-6">
            <div className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#F36B3F] mb-5">
              06 / Contact
            </div>
            <h2 className="font-display font-bold text-4xl sm:text-6xl xl:text-7xl leading-[1.02] tracking-[-0.03em]">
              HAVE AN IDEA?{' '}
              <span className="font-serif-editorial italic font-normal text-[#3457E8]">
                LET&apos;S BUILD IT.
              </span>
            </h2>
            <p className="mt-7 text-base sm:text-lg text-[#F5F3EE]/70 max-w-xl leading-relaxed">
              I&apos;m always interested in building meaningful digital products, collaborating on exciting projects, and exploring new opportunities.
            </p>

            <div className="mt-10 flex flex-wrap gap-4">
              <a
                href={`mailto:${PORTFOLIO_DATA.brand.email}`}
                className="px-7 py-4 bg-[#3457E8] text-[#F5F3EE] font-display text-sm font-medium flex items-center gap-3 hover:bg-[#F36B3F] transition-colors"
              >
                <Mail className="w-4 h-4" />
                {PORTFOLIO_DATA.brand.email}
              </a>
              <a
                href={PORTFOLIO_DATA.brand.whatsapp}
                target="_blank"
                rel="noreferrer"
                className="px-7 py-4 border border-[#F5F3EE]/25 text-[#F5F3EE] font-display text-sm font-medium flex items-center gap-3 hover:border-[#F36B3F] hover:text-[#F36B3F] transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                WhatsApp
              </a>
              <a
                href={PORTFOLIO_DATA.brand.linkedin}
                target="_blank"
                rel="noreferrer"
                className="px-6 py-4 border border-[#F5F3EE]/25 text-[#F5F3EE] font-display text-sm font-medium flex items-center gap-2 hover:border-[#3457E8] transition-colors"
              >
                <Linkedin className="w-4 h-4" />
                LinkedIn
              </a>
              <a
                href={PORTFOLIO_DATA.brand.github}
                target="_blank"
                rel="noreferrer"
                className="px-6 py-4 border border-[#F5F3EE]/25 text-[#F5F3EE] font-display text-sm font-medium flex items-center gap-2 hover:border-[#3457E8] transition-colors"
              >
                <Github className="w-4 h-4" />
                GitHub
              </a>
            </div>
          </div>

          <div className="mt-24 pt-8 border-t border-[#F5F3EE]/15 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs font-mono text-[#F5F3EE]/50">
            <span>© 2026 Arnab Roy — Kolkata, India.</span>
            <span>Full Stack Web Developer</span>
          </div>
        </div>
      </footer>

      {/* ====================================================================
          PROJECT DETAIL FULL-SCREEN DRAWER / MODAL
      ==================================================================== */}
      <AnimatePresence>
        {activeProject && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-[#151515]/80 backdrop-blur-sm flex justify-end"
            onClick={() => setActiveProject(null)}
          >
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', stiffness: 260, damping: 28 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-3xl bg-[#F5F3EE] text-[#171717] h-full overflow-y-auto p-6 sm:p-10 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between border-b border-[#171717]/15 pb-5 mb-8">
                  <div className="font-mono text-xs uppercase tracking-widest text-[#F36B3F]">
                    PROJECT {activeProject.number} — {activeProject.category}
                  </div>
                  <button
                    onClick={() => setActiveProject(null)}
                    className="p-2 border border-[#171717]/20 hover:bg-[#171717] hover:text-[#F5F3EE] transition-colors flex items-center gap-2 text-xs font-mono"
                    aria-label="Close Project Details"
                  >
                    <span>Close</span>
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <h2 className="font-display font-bold text-3xl sm:text-5xl tracking-[-0.02em]">
                  {activeProject.title}
                </h2>
                <p className="mt-2 text-sm font-mono text-[#3457E8]">{activeProject.subtitle}</p>

                <div className="my-8 aspect-[16/9] border border-[#171717]/15 overflow-hidden">
                  <ProjectMockupPreview projectId={activeProject.id} />
                </div>

                <div className="space-y-8">
                  <div>
                    <h3 className="font-mono text-[11px] uppercase tracking-widest text-[#777777] mb-2">
                      Overview
                    </h3>
                    <p className="text-base text-[#171717]/85 leading-relaxed">
                      {activeProject.description}
                    </p>
                  </div>

                  <div>
                    <h3 className="font-mono text-[11px] uppercase tracking-widest text-[#777777] mb-2">
                      Problem Solved
                    </h3>
                    <p className="text-base text-[#171717]/85 leading-relaxed">
                      {activeProject.problem}
                    </p>
                  </div>

                  <div>
                    <h3 className="font-mono text-[11px] uppercase tracking-widest text-[#777777] mb-3">
                      My Role &amp; Contributions
                    </h3>
                    <div className="text-sm font-medium text-[#171717] mb-3">{activeProject.role}</div>
                    <ul className="space-y-2.5">
                      {activeProject.contributions.map((c) => (
                        <li key={c} className="flex items-start gap-3 text-sm text-[#171717]/80">
                          <CheckCircle2 className="w-4 h-4 text-[#3457E8] shrink-0 mt-0.5" />
                          <span>{c}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <h3 className="font-mono text-[11px] uppercase tracking-widest text-[#777777] mb-3">
                      Technology Stack
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {activeProject.tech.map((t) => (
                        <span
                          key={t}
                          className="px-3 py-1.5 bg-[#171717] text-[#F5F3EE] text-xs font-mono"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-10 pt-6 border-t border-[#171717]/15 flex flex-wrap items-center gap-4">
                {activeProject.liveUrl && (
                  <a
                    href={activeProject.liveUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="px-6 py-3.5 bg-[#3457E8] text-[#F5F3EE] font-display text-xs uppercase tracking-widest font-medium flex items-center gap-2 hover:bg-[#171717] transition-colors"
                  >
                    Visit Live Website
                    <ArrowUpRight className="w-4 h-4" />
                  </a>
                )}
                {activeProject.secondaryUrl && (
                  <a
                    href={activeProject.secondaryUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="px-6 py-3.5 border border-[#171717]/25 text-[#171717] font-display text-xs uppercase tracking-widest font-medium flex items-center gap-2 hover:border-[#3457E8] hover:text-[#3457E8] transition-colors"
                  >
                    Visit Helpdesk
                    <ExternalLink className="w-4 h-4" />
                  </a>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
