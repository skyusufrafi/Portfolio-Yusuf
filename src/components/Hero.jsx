import React, { useEffect, useRef, useState } from "react";
import {
  motion, useMotionValue, useMotionTemplate, useSpring, useTransform,
  useReducedMotion, useInView, animate,
} from "framer-motion";

// ⚠️ KEEP YOUR EXISTING RESUME LINE: replace the line below with your original
// const RESUME_B64 = "JVBERi0x...";   (same long string as in your old Hero.jsx)
const RESUME_B64 = "PASTE_YOUR_EXISTING_RESUME_BASE64_STRING_HERE";

const ROLES = ["Full-Stack Developer", "Cybersecurity Enthusiast", "Hackathon Builder", "Open-Source Contributor"];
const STATS = [
  { n: 10, suffix: "+", label: "Projects" },
  { n: 5, suffix: "+", label: "Hackathons" },
  { n: 2, suffix: "+", label: "Years Exp." },
];
const STACK = ["React", "Node.js", "MongoDB", "Python", "Java", "FastAPI", "Google Gemini", "Tesseract OCR", "REST APIs", "Git & GitHub", "Google Sheets API"];
const LINKS = {
  github: "https://github.com/skyusufrafi",
  linkedin: "https://www.linkedin.com/in/shaikh-mohammed-yusuf-3a54a9381/",
};

// ── Interactive particle network (reacts to cursor) ───────────────────────────
function NetworkCanvas({ reduce }) {
  const ref = useRef(null);
  useEffect(() => {
    const c = ref.current;
    const ctx = c.getContext("2d");
    const host = c.parentElement;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const mouse = { x: -999, y: -999 };
    let w = 0, h = 0, pts = [], raf = 0;

    const init = () => {
      w = c.offsetWidth; h = c.offsetHeight;
      c.width = w * dpr; c.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.min(80, Math.floor(w / 16));
      pts = Array.from({ length: n }, () => ({
        x: Math.random() * w, y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.35, vy: (Math.random() - 0.5) * 0.35,
        r: Math.random() * 1.5 + 0.5,
      }));
    };
    const frame = () => {
      ctx.clearRect(0, 0, w, h);
      for (const p of pts) {
        const dx = p.x - mouse.x, dy = p.y - mouse.y, d = Math.hypot(dx, dy);
        if (d < 110 && d > 0) { p.x += (dx / d) * 0.9; p.y += (dy / d) * 0.9; }
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > w) p.vx *= -1;
        if (p.y < 0 || p.y > h) p.vy *= -1;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283);
        ctx.fillStyle = "rgba(0,245,196,0.55)"; ctx.fill();
      }
      for (let i = 0; i < pts.length; i++) {
        for (let j = i + 1; j < pts.length; j++) {
          const d = Math.hypot(pts[i].x - pts[j].x, pts[i].y - pts[j].y);
          if (d < 120) {
            ctx.strokeStyle = `rgba(0,245,196,${0.12 * (1 - d / 120)})`; ctx.lineWidth = 0.6;
            ctx.beginPath(); ctx.moveTo(pts[i].x, pts[i].y); ctx.lineTo(pts[j].x, pts[j].y); ctx.stroke();
          }
        }
        const dm = Math.hypot(pts[i].x - mouse.x, pts[i].y - mouse.y);
        if (dm < 170) {
          ctx.strokeStyle = `rgba(96,165,250,${0.45 * (1 - dm / 170)})`; ctx.lineWidth = 0.8;
          ctx.beginPath(); ctx.moveTo(pts[i].x, pts[i].y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
        }
      }
      raf = requestAnimationFrame(frame);
    };
    const onMove = (e) => { const r = c.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; };
    const onLeave = () => { mouse.x = mouse.y = -999; };

    init();
    if (reduce) { frame(); cancelAnimationFrame(raf); return; }
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { if (!raf) raf = requestAnimationFrame(frame); }
      else { cancelAnimationFrame(raf); raf = 0; }
    });
    io.observe(c);
    host.addEventListener("mousemove", onMove);
    host.addEventListener("mouseleave", onLeave);
    window.addEventListener("resize", init);
    return () => {
      cancelAnimationFrame(raf); io.disconnect();
      host.removeEventListener("mousemove", onMove);
      host.removeEventListener("mouseleave", onLeave);
      window.removeEventListener("resize", init);
    };
  }, [reduce]);
  return <canvas ref={ref} className="hero-canvas" />;
}

// ── Typewriter hook ───────────────────────────────────────────────────────────
function useTypewriter(words, speed = 80, pause = 1800) {
  const [display, setDisplay] = useState("");
  const [wordIdx, setWordIdx] = useState(0);
  const [charIdx, setCharIdx] = useState(0);
  const [deleting, setDeleting] = useState(false);
  useEffect(() => {
    const current = words[wordIdx];
    let timeout;
    if (!deleting && charIdx <= current.length) {
      timeout = setTimeout(() => { setDisplay(current.slice(0, charIdx)); setCharIdx((c) => c + 1); }, speed);
    } else if (!deleting && charIdx > current.length) {
      timeout = setTimeout(() => setDeleting(true), pause);
    } else if (deleting && charIdx >= 0) {
      timeout = setTimeout(() => { setDisplay(current.slice(0, charIdx)); setCharIdx((c) => c - 1); }, speed / 2);
    } else {
      setDeleting(false); setWordIdx((w) => (w + 1) % words.length);
    }
    return () => clearTimeout(timeout);
  }, [charIdx, deleting, wordIdx, words, speed, pause]);
  return display;
}

// ── Count-up number ───────────────────────────────────────────────────────────
function CountUp({ to, suffix = "" }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });
  const reduce = useReducedMotion();
  const [v, setV] = useState(reduce ? to : 0);
  useEffect(() => {
    if (!inView || reduce) return;
    const ctl = animate(0, to, { duration: 1.6, ease: "easeOut", onUpdate: (x) => setV(Math.round(x)) });
    return () => ctl.stop();
  }, [inView, reduce, to]);
  return <span ref={ref}>{v}{suffix}</span>;
}

// ── Per-letter name reveal (words never break mid-word) ───────────────────────
function Letters({ text, base }) {
  let k = 0;
  return text.split(" ").map((word, wi) => (
    <React.Fragment key={wi}>
      <span className="hw">
        {word.split("").map((ch) => (
          <motion.span
            key={k}
            className="hl"
            initial={{ opacity: 0, y: 42, rotateX: -70, filter: "blur(8px)" }}
            animate={{ opacity: 1, y: 0, rotateX: 0, filter: "blur(0px)" }}
            transition={{ delay: base + k++ * 0.04, duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          >
            {ch}
          </motion.span>
        ))}
      </span>{" "}
    </React.Fragment>
  ));
}

// ── Magnetic button ───────────────────────────────────────────────────────────
function MagneticButton({ href, variant = "secondary", children, onClick, ...rest }) {
  const ref = useRef(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 200, damping: 18 });
  const sy = useSpring(y, { stiffness: 200, damping: 18 });
  const onMove = (e) => {
    const r = ref.current.getBoundingClientRect();
    x.set((e.clientX - (r.left + r.width / 2)) * 0.28);
    y.set((e.clientY - (r.top + r.height / 2)) * 0.28);
  };
  return (
    <motion.a
      ref={ref} href={href} onClick={onClick} {...rest}
      onMouseMove={onMove} onMouseLeave={() => { x.set(0); y.set(0); }}
      style={{ x: sx, y: sy }} whileTap={{ scale: 0.95 }}
      className={`hero-btn hero-btn-${variant}`}
    >
      {children}
    </motion.a>
  );
}

const fade = (delay) => ({
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { delay, duration: 0.6, ease: "easeOut" },
});

export default function Hero() {
  const reduce = useReducedMotion();
  const role = useTypewriter(ROLES, 75, 2000);

  // cursor spotlight + parallax
  const mx = useMotionValue(-600);
  const my = useMotionValue(-600);
  const nx = useMotionValue(0);
  const ny = useMotionValue(0);
  const sx = useSpring(nx, { stiffness: 60, damping: 20 });
  const sy = useSpring(ny, { stiffness: 60, damping: 20 });
  const spot = useMotionTemplate`radial-gradient(520px circle at ${mx}px ${my}px, rgba(0,245,196,0.10), transparent 65%)`;
  const gx = useTransform(sx, (v) => v * -70);
  const gy = useTransform(sy, (v) => v * -70);
  const cx = useTransform(sx, (v) => v * 26);
  const cy = useTransform(sy, (v) => v * 26);

  const onMove = (e) => {
    if (reduce) return;
    const r = e.currentTarget.getBoundingClientRect();
    mx.set(e.clientX - r.left); my.set(e.clientY - r.top);
    nx.set((e.clientX - r.left) / r.width - 0.5); ny.set((e.clientY - r.top) / r.height - 0.5);
  };

  const handleDownload = () => {
    const link = document.createElement("a");
    link.href = `data:application/pdf;base64,${RESUME_B64}`;
    link.download = "Shaikh_Mohammed_Yusuf_Resume.pdf";
    link.click();
  };

  const loop = [...STACK, ...STACK];

  return (
    <>
      <style>{`
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        .hero-section{position:relative;min-height:100vh;display:flex;align-items:center;justify-content:center;
          background:#050a15;overflow:hidden;font-family:'Inter','Segoe UI',system-ui,sans-serif;padding:6rem 1.5rem 9.5rem}
        .hero-grid{position:absolute;inset:0;z-index:0;
          background-image:linear-gradient(rgba(0,245,196,.035) 1px,transparent 1px),linear-gradient(90deg,rgba(0,245,196,.035) 1px,transparent 1px);
          background-size:60px 60px;-webkit-mask-image:radial-gradient(ellipse at 50% 40%,#000 25%,transparent 78%);mask-image:radial-gradient(ellipse at 50% 40%,#000 25%,transparent 78%)}
        .hero-glow{position:absolute;border-radius:50%;filter:blur(110px);pointer-events:none;z-index:0}
        .hero-glow.teal{width:620px;height:620px;background:radial-gradient(circle,rgba(0,245,196,.16),transparent 70%);top:-160px;left:calc(50% - 310px)}
        .hero-glow.blue{width:460px;height:460px;background:radial-gradient(circle,rgba(59,130,246,.14),transparent 70%);bottom:-40px;right:4%}
        .hero-glow.violet{width:380px;height:380px;background:radial-gradient(circle,rgba(168,85,247,.10),transparent 70%);bottom:8%;left:3%}
        .hero-canvas{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:0}
        .hero-spot{position:absolute;inset:0;pointer-events:none;z-index:0}
        .hero-vignette{position:absolute;inset:0;pointer-events:none;z-index:0;background:radial-gradient(ellipse at center,transparent 55%,rgba(5,10,21,.75))}

        .hero-content{position:relative;z-index:2;max-width:820px;width:100%;display:flex;flex-direction:column;align-items:center;text-align:center;gap:1.4rem}
        .hero-badge{display:inline-flex;align-items:center;gap:.55rem;padding:.38rem 1rem;border-radius:99px;border:1px solid rgba(0,245,196,.28);
          background:rgba(0,245,196,.06);backdrop-filter:blur(8px);font-size:.76rem;letter-spacing:.12em;text-transform:uppercase;color:#00f5c4;font-weight:600}
        .badge-dot{position:relative;width:7px;height:7px;border-radius:50%;background:#00f5c4}
        .badge-dot::after{content:'';position:absolute;inset:-4px;border-radius:50%;border:1px solid #00f5c4;animation:hero-ping 1.8s ease-out infinite}
        @keyframes hero-ping{0%{transform:scale(.6);opacity:.9}100%{transform:scale(2);opacity:0}}

        .hero-name{font-size:clamp(2.5rem,6.4vw,5.2rem);font-weight:800;line-height:1.06;letter-spacing:-.035em;color:#e8f0fe;perspective:800px}
        .hw{display:inline-block;white-space:nowrap}
        .hl{display:inline-block;transform-origin:50% 100%;will-change:transform,filter}
        .hero-accent{display:inline-block;background:linear-gradient(110deg,#00f5c4,#3b82f6,#a855f7,#00f5c4);background-size:220% auto;
          -webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;animation:hero-shine 5s linear infinite}
        @keyframes hero-shine{to{background-position:220% center}}

        .hero-role{height:2rem;display:flex;align-items:center;justify-content:center;gap:.5rem;font-size:clamp(1rem,2.2vw,1.22rem);color:#8ba3c7;font-weight:500}
        .hero-role .prompt{color:#00f5c4;font-family:ui-monospace,SFMono-Regular,Menlo,monospace}
        .hero-cursor{display:inline-block;width:2px;height:1.1em;background:#00f5c4;border-radius:1px;animation:hero-blink 1s step-end infinite;vertical-align:middle}
        @keyframes hero-blink{0%,100%{opacity:1}50%{opacity:0}}
        .hero-divider{width:56px;height:2px;background:linear-gradient(90deg,#00f5c4,#3b82f6);border-radius:2px;transform-origin:center}
        .hero-desc{max-width:560px;font-size:clamp(.95rem,1.8vw,1.05rem);line-height:1.75;color:#7a90b0}

        .stats-row{display:flex;gap:1.1rem;flex-wrap:wrap;justify-content:center}
        .stat-pill{display:flex;flex-direction:column;align-items:center;gap:.2rem;min-width:100px;padding:.75rem 1.4rem;border-radius:16px;
          border:1px solid rgba(255,255,255,.08);background:rgba(255,255,255,.035);backdrop-filter:blur(10px);transition:border-color .25s,background .25s,transform .25s}
        .stat-pill:hover{border-color:rgba(0,245,196,.35);background:rgba(0,245,196,.06);transform:translateY(-3px)}
        .stat-value{font-size:1.6rem;font-weight:800;line-height:1;background:linear-gradient(135deg,#00f5c4,#3b82f6);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;font-variant-numeric:tabular-nums}
        .stat-label{font-size:.68rem;color:#5a7090;text-transform:uppercase;letter-spacing:.1em;font-weight:600}

        .hero-buttons{display:flex;gap:.9rem;flex-wrap:wrap;justify-content:center;margin-top:.3rem}
        .hero-btn{position:relative;overflow:hidden;display:inline-flex;align-items:center;gap:.5rem;padding:.82rem 1.8rem;border-radius:12px;font-size:.92rem;font-weight:600;
          letter-spacing:.02em;text-decoration:none;cursor:pointer;transition:box-shadow .25s,background .25s,border-color .25s}
        .hero-btn-primary{background:linear-gradient(135deg,#00f5c4,#0abf9a);color:#050a15}
        .hero-btn-primary:hover{box-shadow:0 0 32px rgba(0,245,196,.45)}
        .hero-btn-primary::after{content:'';position:absolute;top:0;left:-120%;width:55%;height:100%;background:linear-gradient(100deg,transparent,rgba(255,255,255,.5),transparent);transform:skewX(-20deg);transition:left .7s}
        .hero-btn-primary:hover::after{left:150%}
        .hero-btn-secondary{background:rgba(0,245,196,.03);color:#00f5c4;border:1px solid rgba(0,245,196,.35)}
        .hero-btn-secondary:hover{background:rgba(0,245,196,.08);border-color:rgba(0,245,196,.7)}
        .hero-btn-resume{background:rgba(255,255,255,.03);color:#e8f0fe;border:1px solid rgba(255,255,255,.16)}
        .hero-btn-resume:hover{border-color:rgba(255,255,255,.32);box-shadow:0 0 22px rgba(59,130,246,.2)}
        .hero-btn svg{width:17px;height:17px;flex-shrink:0}
        .hero-btn-resume svg{animation:hero-bounce 2s ease-in-out infinite}
        @keyframes hero-bounce{0%,100%{transform:translateY(0)}50%{transform:translateY(3px)}}

        .hero-social{display:flex;gap:.7rem;justify-content:center}
        .hero-social a{width:42px;height:42px;display:flex;align-items:center;justify-content:center;border-radius:12px;color:#8ba3c7;
          border:1px solid rgba(255,255,255,.09);background:rgba(255,255,255,.03);transition:color .2s,border-color .2s,transform .2s,box-shadow .2s}
        .hero-social a:hover{color:#00f5c4;border-color:rgba(0,245,196,.45);transform:translateY(-3px);box-shadow:0 8px 24px rgba(0,245,196,.15)}
        .hero-social svg{width:18px;height:18px}

        /* floating code card + chips (wide screens only) */
        .hero-float{position:absolute;z-index:2;display:none}
        .code-card{right:3%;top:50%;margin-top:-120px;width:290px;border-radius:16px;border:1px solid rgba(255,255,255,.1);
          background:rgba(8,16,32,.7);backdrop-filter:blur(14px);box-shadow:0 20px 60px rgba(0,0,0,.45);overflow:hidden;
          font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:.74rem;line-height:1.75;color:#8ba3c7;text-align:left;animation:hero-bob 7s ease-in-out infinite}
        .code-bar{display:flex;gap:6px;padding:.6rem .8rem;border-bottom:1px solid rgba(255,255,255,.07)}
        .code-bar i{width:9px;height:9px;border-radius:50%;background:#334155}
        .code-bar i:nth-child(1){background:#ff5f57}.code-bar i:nth-child(2){background:#febc2e}.code-bar i:nth-child(3){background:#28c840}
        .code-body{padding:.8rem 1rem 1rem}
        .k{color:#a855f7}.s{color:#00f5c4}.p{color:#60a5fa}
        .chip-float{padding:.45rem .85rem;border-radius:99px;font-size:.7rem;font-weight:700;letter-spacing:.04em;color:#dbe7f8;
          background:rgba(8,16,32,.72);border:1px solid rgba(0,245,196,.3);backdrop-filter:blur(10px);box-shadow:0 10px 30px rgba(0,0,0,.35);white-space:nowrap;animation:hero-bob 6s ease-in-out infinite}
        .chip-a{left:4%;top:34%}.chip-b{left:7%;top:58%;animation-delay:-2s}
        @keyframes hero-bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-10px)}}
        @media (min-width:1440px){.hero-float{display:block}}

        /* tech marquee */
        .hero-marquee{position:absolute;left:0;right:0;bottom:4.6rem;z-index:2;overflow:hidden;
          -webkit-mask-image:linear-gradient(90deg,transparent,#000 12%,#000 88%,transparent);mask-image:linear-gradient(90deg,transparent,#000 12%,#000 88%,transparent)}
        .marquee-track{display:flex;gap:.8rem;width:max-content;animation:hero-marquee 34s linear infinite}
        .hero-marquee:hover .marquee-track{animation-play-state:paused}
        .marquee-item{padding:.4rem 1rem;border-radius:99px;font-size:.74rem;font-weight:600;letter-spacing:.06em;color:#6a82a2;
          border:1px solid rgba(255,255,255,.07);background:rgba(255,255,255,.025);white-space:nowrap}
        @keyframes hero-marquee{to{transform:translateX(-50%)}}

        .scroll-hint{position:absolute;bottom:1.4rem;left:50%;transform:translateX(-50%);z-index:2;display:flex;flex-direction:column;align-items:center;gap:.4rem;
          color:#3a5070;font-size:.66rem;letter-spacing:.12em;text-transform:uppercase;text-decoration:none}
        .scroll-mouse{width:22px;height:34px;border:1.5px solid rgba(0,245,196,.28);border-radius:11px;display:flex;justify-content:center;padding-top:5px}
        .scroll-wheel{width:3px;height:6px;background:#00f5c4;border-radius:2px;animation:hero-wheel 1.6s ease-in-out infinite}
        @keyframes hero-wheel{0%{transform:translateY(0);opacity:1}100%{transform:translateY(10px);opacity:0}}

        @media (max-width:520px){
          .hero-btn{padding:.75rem 1.4rem;font-size:.88rem}
          .stats-row{gap:.8rem}
        }
        @media (prefers-reduced-motion:reduce){.hero-section *{animation:none!important}}
      `}</style>

      <section id="home" className="hero-section" onMouseMove={onMove}>
        <div className="hero-grid" />
        <motion.div className="hero-glow teal" style={{ x: gx, y: gy }} />
        <motion.div className="hero-glow blue" style={{ x: cx, y: cy }} />
        <div className="hero-glow violet" />
        <NetworkCanvas reduce={reduce} />
        <motion.div className="hero-spot" style={{ background: spot }} />
        <div className="hero-vignette" />

        {/* floating decor (≥1440px) */}
        <motion.div className="hero-float chip-float chip-a" style={{ x: cx, y: cy }}>📸 GDGC Media · 26–27</motion.div>
        <motion.div className="hero-float chip-float chip-b" style={{ x: cx, y: cy }}>🌿 GFG Campus Mantri</motion.div>
        <motion.div className="hero-float code-card" style={{ x: gx, y: gy }}>
          <div className="code-bar"><i /><i /><i /></div>
          <div className="code-body">
            <div><span className="k">const</span> <span className="p">yusuf</span> = {"{"}</div>
            <div>&nbsp;&nbsp;role: <span className="s">"Full-Stack Dev"</span>,</div>
            <div>&nbsp;&nbsp;stack: [<span className="s">"React"</span>, <span className="s">"Node"</span>,</div>
            <div>&nbsp;&nbsp;&nbsp;&nbsp;<span className="s">"MongoDB"</span>, <span className="s">"Python"</span>],</div>
            <div>&nbsp;&nbsp;hackathon: <span className="s">"TechSprint Top 10"</span>,</div>
            <div>&nbsp;&nbsp;now: <span className="s">"GDGC Media '26–27"</span>,</div>
            <div>{"}"};</div>
          </div>
        </motion.div>

        <div className="hero-content">
          <motion.div className="hero-badge" initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <span className="badge-dot" />
            Open to Opportunities
          </motion.div>

          <h1 className="hero-name" aria-label="Shaikh Mohammed Yusuf">
            <span aria-hidden="true">
              <Letters text="Shaikh Mohammed" base={0.15} />
              <motion.span
                className="hero-accent"
                initial={{ opacity: 0, y: 30, filter: "blur(10px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                transition={{ delay: 0.85, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
              >
                Yusuf
              </motion.span>
            </span>
          </h1>

          <motion.div className="hero-role" {...fade(0.5)}>
            <span className="prompt">&gt;</span>
            <span>{role}</span>
            <span className="hero-cursor" />
          </motion.div>

          <motion.div className="hero-divider" initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ delay: 0.6, duration: 0.5 }} />

          <motion.p className="hero-desc" {...fade(0.65)}>
            Passionate about building secure, scalable, and intelligent systems.
            I specialise in full-stack development and love competing in hackathons
            to ship solutions that tackle real-world problems.
          </motion.p>

          <motion.div className="stats-row" {...fade(0.8)}>
            {STATS.map((s) => (
              <div className="stat-pill" key={s.label}>
                <span className="stat-value"><CountUp to={s.n} suffix={s.suffix} /></span>
                <span className="stat-label">{s.label}</span>
              </div>
            ))}
          </motion.div>

          <motion.div className="hero-buttons" {...fade(0.95)}>
            <MagneticButton href="#projects" variant="primary">View Projects →</MagneticButton>
            <MagneticButton href="#contact" variant="secondary">Contact Me</MagneticButton>
            <MagneticButton variant="resume" onClick={handleDownload} role="button">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" />
              </svg>
              Download Resume
            </MagneticButton>
          </motion.div>

          <motion.div className="hero-social" {...fade(1.1)}>
            <a href={LINKS.github} target="_blank" rel="noreferrer" aria-label="GitHub">
              <svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" /></svg>
            </a>
            <a href={LINKS.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn">
              <svg viewBox="0 0 24 24" fill="currentColor"><path d="M20.45 20.45h-3.56v-5.57c0-1.33-.03-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 110-4.12 2.06 2.06 0 010 4.12zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z" /></svg>
            </a>
          </motion.div>
        </div>

        <motion.div className="hero-marquee" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.3, duration: 0.8 }}>
          <div className="marquee-track">
            {loop.map((t, i) => <span className="marquee-item" key={i}>{t}</span>)}
          </div>
        </motion.div>

        <motion.a href="#about" className="scroll-hint" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.5, duration: 0.7 }}>
          <div className="scroll-mouse"><div className="scroll-wheel" /></div>
          Scroll
        </motion.a>
      </section>
    </>
  );
}
