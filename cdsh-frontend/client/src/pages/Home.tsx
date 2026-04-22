import React from 'react';
import { useLocation } from 'wouter';
import GuestLayoutHome from '@/components/GuestLayoutHome';
import {
  Briefcase,
  Calendar,
  Trophy,
  Leaf,
  ArrowRight,
  ChevronDown,
  Sparkles,
  Users,
  TrendingUp,
  Target,
} from 'lucide-react';
import { motion } from 'framer-motion';
import './Guest.css';

const fadeUp = {
  hidden:  { opacity: 0, y: 18 },
  visible: (d = 0) => ({ opacity: 1, y: 0, transition: { duration: 0.65, delay: d, ease: [0.16, 1, 0.3, 1] } }),
};
const stagger = {
  hidden:  {},
  visible: { transition: { staggerChildren: 0.12, delayChildren: 0.2 } },
};

/* ─── Feature card data ────────────────────────────────────────────────────── */
const features = [
  {
    icon: Briefcase,
    iconCls: 'gh-feature-icon-amber',
    title: 'Career Opportunities',
    description: 'Explore diverse career and internship opportunities tailored to your interests and skills.',
    image: 'https://d2xsxph8kpxj0f.cloudfront.net/310519663451537263/PkiH7U8Wn3EMgP4hc3actV/cdsh-feature-opportunities-NSfxGBMAtc8KpLyTCGC9eV.webp',
  },
  {
    icon: Calendar,
    iconCls: 'gh-feature-icon-teal',
    title: 'Networking Events',
    description: 'Connect with industry professionals and peers at exclusive, curated events.',
    image: 'https://d2xsxph8kpxj0f.cloudfront.net/310519663451537263/PkiH7U8Wn3EMgP4hc3actV/cdsh-feature-networking-HyNzSsjLk92n4xDxAx6D.webp',
  },
  {
    icon: Trophy,
    iconCls: 'gh-feature-icon-rose',
    title: 'Achievements',
    description: 'Earn badges and recognition for your accomplishments and active participation.',
    image: 'https://d2xsxph8kpxj0f.cloudfront.net/310519663451537263/PkiH7U8Wn3EMgP4hc3actV/cdsh-feature-achievements-a8xkWhJ4g6ZGjn5QLFACoD.webp',
  },
  {
    icon: Leaf,
    iconCls: 'gh-feature-icon-green',
    title: 'Sustainability',
    description: 'Contribute to sustainability initiatives and create lasting positive impact.',
    image: 'https://d2xsxph8kpxj0f.cloudfront.net/310519663451537263/PkiH7U8Wn3EMgP4hc3actV/cdsh-feature-sustainability-Q7aEym9frzNzg8MheqhDN9.webp',
  },
];

const stats = [
  { label: 'Active Students', value: '1,000+', icon: Users },
  { label: 'Opportunities',   value: '500+',   icon: Briefcase },
  { label: 'Events Hosted',   value: '100+',   icon: Calendar  },
  { label: 'Achievements',    value: '50+',    icon: Trophy    },
];

const steps = [
  { step: 1, title: 'Create Account',        description: 'Sign up for free and complete your student profile.', icon: Users       },
  { step: 2, title: 'Explore Opportunities', description: 'Browse career and sustainability opportunities.',      icon: Briefcase   },
  { step: 3, title: 'Apply & Register',      description: 'Apply for roles and register for events.',            icon: TrendingUp  },
  { step: 4, title: 'Earn Achievements',     description: 'Unlock badges and track your progress over time.',    icon: Trophy      },
];

/* ─── Float card definitions ───────────────────────────────────────────────── */
const floatCards = [
  {
    title: '500+ Opportunities',
    sub: 'Career & sustainability roles',
    iconBg: 'var(--amber)',
    icon: Briefcase,
    pos: { top: 0, right: 0 },
    anim: { y: [0, -18, 0] },
    dur: 4,
    delay: 0,
  },
  {
    title: '1,000+ Students',
    sub: 'A thriving learning community',
    iconBg: 'var(--teal)',
    icon: Users,
    pos: { bottom: 20, left: 0 },
    anim: { y: [0, 18, 0] },
    dur: 4.5,
    delay: 0.5,
  },
  {
    title: 'Career Growth',
    sub: 'Accelerate your development',
    iconBg: 'var(--green)',
    icon: TrendingUp,
    pos: { top: '42%', right: '18%' },
    anim: { y: [0, -12, 0], x: [0, 8, 0] },
    dur: 5,
    delay: 1,
  },
];

/* ─── Component ────────────────────────────────────────────────────────────── */
export default function Home() {
  const [, navigate] = useLocation();

  return (
    <GuestLayoutHome>

      {/* ══════════════ HERO ══════════════ */}
      <section className="gh-hero">
        {/* BG image + overlays */}
        <div
          className="gh-hero-bg"
          style={{ backgroundImage: `url('https://d2xsxph8kpxj0f.cloudfront.net/310519663451537263/PkiH7U8Wn3EMgP4hc3actV/cdsh-hero-career-RzNdGSUTDXvnbLCQUoR2co.webp')` }}
        />
        <div className="gh-hero-overlay" />
        <div className="gh-hero-grain" />
        <div className="gh-hero-glow" />

        <div className="gh-hero-inner">
          {/* ── Left: copy ── */}
          <motion.div variants={stagger} initial="hidden" animate="visible">

            <motion.div custom={0} variants={fadeUp}>
              <div className="gh-hero-pill">
                <Sparkles size={13} />
                Launch Your Career Today
              </div>
            </motion.div>

            <motion.h1 className="gh-hero-title" custom={0.05} variants={fadeUp}>
              Your Future Starts{' '}
              <span className="gh-hero-title-accent">Here</span>
            </motion.h1>

            <motion.p className="gh-hero-subtitle" custom={0.1} variants={fadeUp}>
              Discover career opportunities, attend networking events, build your professional network, and contribute to sustainability initiatives — all in one powerful platform.
            </motion.p>

            <motion.div className="gh-hero-ctas" custom={0.15} variants={fadeUp}>
              <motion.button
                className="gh-cta-primary"
                onClick={() => navigate('/opportunities')}
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.97 }}
              >
                Browse Opportunities <ArrowRight size={16} />
              </motion.button>
              <motion.button
                className="gh-cta-secondary"
                onClick={() => navigate('/student/login')}
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.97 }}
              >
                Create Account
              </motion.button>
            </motion.div>

            {/* Stats strip */}
            <motion.div className="gh-hero-stats" custom={0.2} variants={fadeUp}>
              {stats.map((s, i) => (
                <div key={i}>
                  <p className="gh-stat-value">{s.value}</p>
                  <p className="gh-stat-label">{s.label}</p>
                </div>
              ))}
            </motion.div>
          </motion.div>

          {/* ── Right: floating cards ── */}
          <motion.div
            className="gh-float-wrap"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5, duration: 0.8 }}
          >
            {floatCards.map((fc, i) => {
              const Icon = fc.icon;
              return (
                <motion.div
                  key={i}
                  className="gh-float-card"
                  style={{ ...fc.pos }}
                  animate={fc.anim}
                  transition={{ duration: fc.dur, repeat: Infinity, delay: fc.delay, ease: 'easeInOut' }}
                >
                  <div className="gh-float-card-icon" style={{ background: fc.iconBg }}>
                    <Icon size={18} color="#fff" />
                  </div>
                  <p className="gh-float-card-title">{fc.title}</p>
                  <p className="gh-float-card-sub">{fc.sub}</p>
                </motion.div>
              );
            })}
          </motion.div>
        </div>

        {/* Scroll caret */}
        <motion.div
          className="gh-scroll-caret"
          animate={{ y: [0, 10, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          <ChevronDown size={24} />
        </motion.div>
      </section>

      {/* ══════════════ FEATURES ══════════════ */}
      <section className="gh-section gh-section-cream">
        <div className="gh-section-inner">
          <motion.div
            className="gh-section-header"
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65 }}
            viewport={{ once: true }}
          >
            <div className="gh-section-eyebrow"><Target size={12} /> What We Offer</div>
            <h2 className="gh-section-title">Everything you need to grow</h2>
            <p className="gh-section-sub">
              A comprehensive platform designed to accelerate your career development and foster sustainable practices.
            </p>
          </motion.div>

          <motion.div
            className="gh-features-grid"
            variants={stagger}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
          >
            {features.map((f, i) => {
              const Icon = f.icon;
              return (
                <motion.div key={i} className="gh-feature-card" variants={fadeUp} custom={i * 0.05}>
                  <div className="gh-feature-img-wrap">
                    <img src={f.image} alt={f.title} className="gh-feature-img" loading="lazy" />
                  </div>
                  <div className="gh-feature-body">
                    <div className={`gh-feature-icon-wrap ${f.iconCls}`}>
                      <Icon size={20} />
                    </div>
                    <h3 className="gh-feature-title">{f.title}</h3>
                    <p className="gh-feature-desc">{f.description}</p>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </section>

      {/* ══════════════ HOW IT WORKS ══════════════ */}
      <section className="gh-section gh-section-white">
        <div className="gh-section-inner">
          <motion.div
            className="gh-section-header"
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65 }}
            viewport={{ once: true }}
          >
            <div className="gh-section-eyebrow"><Sparkles size={12} /> How It Works</div>
            <h2 className="gh-section-title">Get started in four steps</h2>
            <p className="gh-section-sub">From sign-up to your first achievement in minutes.</p>
          </motion.div>

          <motion.div
            className="gh-steps-grid"
            variants={stagger}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
          >
            {steps.map((s, i) => {
              const Icon = s.icon;
              return (
                <motion.div key={i} className="gh-step" variants={fadeUp} custom={i * 0.07}>
                  <div className="gh-step-num">{s.step}</div>
                  <div className="gh-step-icon-wrap"><Icon size={18} /></div>
                  <h3 className="gh-step-title">{s.title}</h3>
                  <p className="gh-step-desc">{s.description}</p>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </section>

      {/* ══════════════ CTA BANNER ══════════════ */}
      <section className="gh-cta-section">
        <motion.div
          className="gh-cta-inner"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          viewport={{ once: true }}
        >
          <h2 className="gh-cta-title">Ready to start your journey?</h2>
          <p className="gh-cta-sub">
            Join thousands of students already advancing their careers and making a positive difference.
          </p>
          <div className="gh-cta-btns">
            <motion.button
              className="gh-cta-btn-primary"
              onClick={() => navigate('/student/login')}
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.97 }}
            >
              Get Started Free <ArrowRight size={15} />
            </motion.button>
            <motion.button
              className="gh-cta-btn-outline"
              onClick={() => navigate('/opportunities')}
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.97 }}
            >
              Browse Opportunities
            </motion.button>
          </div>
        </motion.div>
      </section>

    </GuestLayoutHome>
  );
}