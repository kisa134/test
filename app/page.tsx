"use client";

import { motion } from "framer-motion";
import { useState, useEffect } from "react";

const GOLD = "#f5c842";
const TEAL = "#3a9e9e";
const RED = "#d44030";

/* ═══════════════════════════════════════════════════════════════════
   HERO SECTION — Full viewport, massive type, fighter, CTAs
   ═══════════════════════════════════════════════════════════════════ */
function Hero() {
  const [flash, setFlash] = useState(false);
  return (
    <section className="relative flex min-h-[100dvh] w-full items-center overflow-hidden" style={{ background: "radial-gradient(ellipse 70% 55% at 50% 35%, rgba(245,200,66,0.04) 0%, transparent 60%), #0a0a0e" }}>
      <div className="arena-grid absolute inset-0 opacity-40" />
      <div className="relative mx-auto grid w-full max-w-[1200px] grid-cols-1 items-center gap-8 px-6 lg:grid-cols-12">
        <div className="flex flex-col items-start gap-6 lg:col-span-7">
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="inline-flex items-center gap-2 rounded-full px-4 py-1.5" style={{ border: "1px solid rgba(245,200,66,0.25)", background: "rgba(245,200,66,0.06)" }}>
            <span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full animate-ping rounded-full opacity-80" style={{ background: "#f09020" }} /><span className="relative inline-flex h-2 w-2 rounded-full" style={{ background: "#f09020" }} /></span>
            <span style={{ fontFamily: "var(--font-pixel)", fontSize: "0.5rem", color: GOLD }}>SEASON 01</span>
            <span style={{ color: "rgba(255,255,255,0.2)" }}>·</span>
            <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.55rem", letterSpacing: "0.14em", color: "rgba(255,255,255,0.4)", textTransform: "uppercase" }}>Solana Deathmatch</span>
          </motion.div>

          <h1 onClick={() => { setFlash(true); setTimeout(() => setFlash(false), 650); }} className="cursor-pointer select-none" style={{ fontFamily: "var(--font-display)", fontWeight: 800, textTransform: "uppercase", fontSize: "clamp(3.5rem, 7vw, 8rem)", lineHeight: 0.86, letterSpacing: "-0.02em", color: "#fff" }}>
            {["FIGHT.", "EXPLODE."].map((line, i) => (
              <motion.span key={line} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.1 + i * 0.1 }} style={{ display: "block" }}>{line}</motion.span>
            ))}
            <motion.span initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.3 }} style={{ display: "block" }}>
              GET <span className="foil">PAID.</span>
            </motion.span>
          </h1>

          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.45 }} style={{ fontFamily: "var(--font-mono)", fontSize: "1rem", lineHeight: 1.6, color: "rgba(255,255,255,0.55)", maxWidth: "44ch" }}>
            A real-time PvP bomber arena on Solana. Pure skill, no luck — <span style={{ color: RED }}>last bomber standing takes the pot.</span>
          </motion.p>

          <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.55 }} className="flex flex-wrap items-center gap-3">
            <a href="https://bombermeme.fun/play" target="_blank" rel="noopener noreferrer" className="btn-gold inline-flex items-center justify-center rounded-md px-8" style={{ height: "52px", fontSize: "0.95rem" }}>▶ Play Now</a>
            <a href="#faq" className="btn-ghost inline-flex items-center justify-center rounded-md px-8" style={{ height: "52px", fontSize: "0.9rem" }}>How It Works</a>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 }} className="mt-2 flex flex-wrap items-center gap-x-8 gap-y-4">
            {[{ v: 0, l: "Players Online", c: GOLD }, { v: 0, l: "Matches", c: TEAL }, { v: 0, l: "Paid Out", s: " BGDF", c: GOLD }, { v: 0, l: "Top MMR", c: TEAL }].map((chip) => (
              <div key={chip.l} className="flex flex-col gap-0.5">
                <span className="tabular-nums" style={{ fontFamily: "var(--font-display)", fontSize: "clamp(1.1rem,2.4vw,1.6rem)", fontWeight: 800, color: chip.c, lineHeight: 1 }}>{chip.v.toLocaleString()}{chip.s || ""}</span>
                <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.5rem", letterSpacing: "0.18em", textTransform: "uppercase", color: "rgba(255,255,255,0.32)" }}>{chip.l}</span>
              </div>
            ))}
          </motion.div>
        </div>

        <div className="relative flex justify-center lg:col-span-5 lg:justify-end">
          <div aria-hidden className="pointer-events-none absolute" style={{ right: "8%", bottom: "10%", width: "min(60vw,360px)", height: "min(60vw,360px)", background: "radial-gradient(circle, rgba(212,64,48,0.18) 0%, transparent 65%)", filter: "blur(8px)" }} />
          <motion.img src="https://placehold.co/400x520/0a0a0e/f5c842?text=FIGHTER" alt="BomberMeme fighter" initial={{ opacity: 0, x: 60 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 1, delay: 0.25 }} style={{ height: "min(58vh, 520px)", width: "auto", objectFit: "contain", filter: "drop-shadow(0 24px 48px rgba(0,0,0,0.6))", animation: "float 3s ease-in-out infinite" }} />
        </div>
      </div>

      {flash && <div className="pointer-events-none absolute inset-0" style={{ zIndex: 30, background: "radial-gradient(ellipse 120% 100% at 35% 55%, rgba(245,200,66,0.10) 0%, rgba(212,64,48,0.22) 55%, transparent 100%)", animation: "fadeOut 0.65s ease-out forwards" }} />}

      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.1 }} className="absolute bottom-7 left-1/2 -translate-x-1/2">
        <motion.div animate={{ y: [0, 8, 0] }} transition={{ repeat: Infinity, duration: 2.2 }} className="flex flex-col items-center gap-1.5">
          <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.55rem", letterSpacing: "0.28em", color: "rgba(245,200,66,0.35)", textTransform: "uppercase" }}>scroll</span>
          <div style={{ width: "1px", height: "34px", background: "linear-gradient(to bottom, rgba(245,200,66,0.4), transparent)" }} />
        </motion.div>
      </motion.div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════════════
   LIVE STATS STRIP
   ═══════════════════════════════════════════════════════════════════ */
function LiveStats() {
  return (
    <section className="relative w-full py-8" style={{ borderTop: "1px solid rgba(255,255,255,0.04)", borderBottom: "1px solid rgba(255,255,255,0.04)", background: "rgba(245,200,66,0.02)" }}>
      <div className="mx-auto flex max-w-[1200px] flex-wrap justify-center gap-x-12 gap-y-4 px-6">
        {[{ v: "12,847+", l: "GAMES PLAYED", c: GOLD }, { v: "$284,193", l: "TOTAL POT", c: TEAL }, { v: "341", l: "ACTIVE PLAYERS", c: GOLD }].map((s) => (
          <div key={s.l} className="flex flex-col items-center gap-1">
            <span style={{ fontFamily: "var(--font-display)", fontSize: "1.6rem", fontWeight: 800, color: s.c, lineHeight: 1 }}>{s.v}</span>
            <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.5rem", letterSpacing: "0.18em", color: "rgba(255,255,255,0.3)", textTransform: "uppercase" }}>{s.l}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════════════
   KILL FEED TICKER
   ═══════════════════════════════════════════════════════════════════ */
function KillFeed() {
  const kills = ["fuse_killer ☠ ELIMINATED DOGE #1102 · +$847 MMR + 23", "elon_blast ☠ ELIMINATED wojak_sadboy · +$1,240 MMR + 31", "trump_tnt ☠ ELIMINATED VITALIK #9021 · +$312 MMR + 12", "chad_bomber ☠ ELIMINATED PEPE #4821 · +$2,100 MMR + 44", "shiba_shock ☠ ELIMINATED MEM #3309 · +$567 MMR + 18", "vitalik_volt ☠ ELIMINATED ELON #7734 · +$4,320 MMR + 67"];
  return (
    <section className="relative w-full overflow-hidden py-4" style={{ background: "#0e0d13" }}>
      <div className="flex items-center justify-center gap-2 px-6">
        <span style={{ fontFamily: "var(--font-pixel)", fontSize: "0.5rem", color: RED, textTransform: "uppercase" }}>LIVE</span>
        <span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full animate-ping rounded-full opacity-80" style={{ background: RED }} /><span className="relative inline-flex h-2 w-2 rounded-full" style={{ background: RED }} /></span>
        <div className="overflow-hidden" style={{ maskImage: "linear-gradient(to right, transparent, #000 8%, #000 92%, transparent)" }}>
          <div className="flex whitespace-nowrap" style={{ animation: "marquee 25s linear infinite" }}>
            {[...kills, ...kills].map((k, i) => (
              <span key={i} className="mx-8" style={{ fontFamily: "var(--font-mono)", fontSize: "0.72rem", color: "rgba(255,255,255,0.45)" }}>{k}</span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════════════
   FEATURES (BENTO) SECTION
   ═══════════════════════════════════════════════════════════════════ */
function Features() {
  const cards = [
    { title: "Six ways to dominate", body: "Blow up crates to grab power-ups. Stack them or deny your enemy.", eyebrow: "POWER-UP SYSTEM", wide: true },
    { title: "Climb the MMR", body: "Every ranked match moves your Elo. Beat stronger players to rise faster.", eyebrow: "RANKED LADDER", tall: true },
    { title: "Play anywhere", body: "Browser-native. No download. Runs inside Telegram.", eyebrow: "ZERO FRICTION" },
    { title: "Provably fair", body: "SHA-256 commit / reveal. Verify every match yourself.", eyebrow: "NO LUCK" },
  ];
  return (
    <section className="relative w-full py-20 px-6" style={{ background: "#0e0d13" }}>
      <div className="arena-grid absolute inset-0 opacity-30" />
      <div className="relative mx-auto max-w-[1200px]">
        <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="mb-10">
          <span style={{ fontFamily: "var(--font-pixel)", fontSize: "0.5rem", color: GOLD, letterSpacing: "0.04em" }}>WHAT MAKES IT DIFFERENT</span>
          <h2 style={{ fontFamily: "var(--font-display)", fontWeight: 800, textTransform: "uppercase", fontSize: "clamp(2.5rem,5vw,4rem)", lineHeight: 0.9, color: "#fff", margin: "0.75rem 0 0" }}>Not another bomber clone.</h2>
        </motion.div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {cards.map((c, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }} className={`glass p-6 ${c.wide ? "sm:col-span-2" : ""} ${c.tall ? "lg:row-span-2" : ""}`}>
              <span style={{ fontFamily: "var(--font-pixel)", fontSize: "0.5rem", color: GOLD, marginBottom: "0.75rem", display: "block" }}>{c.eyebrow}</span>
              <h3 style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "1.4rem", color: "#fff", margin: "0 0 0.5rem" }}>{c.title}</h3>
              <p style={{ fontFamily: "var(--font-mono)", fontSize: "0.82rem", color: "rgba(255,255,255,0.45)", lineHeight: 1.6 }}>{c.body}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════════════
   ROSTER SECTION
   ═══════════════════════════════════════════════════════════════════ */
function Roster() {
  const fighters = [
    { name: "PEPE", role: "TANK", tier: "S", color: TEAL },
    { name: "TRUMP", role: "ASSAULT", tier: "S", color: GOLD },
    { name: "ELON", role: "ASSASSIN", tier: "S+", color: RED },
    { name: "VITALIK", role: "SUPPORT", tier: "A", color: GOLD },
    { name: "DOGE", role: "BRUISER", tier: "A", color: GOLD },
    { name: "SHIBA", role: "SUPPORT", tier: "A", color: GOLD },
    { name: "PUMPFUN", role: "RANGED", tier: "B+", color: GOLD },
    { name: "MEM", role: "WILDCARD", tier: "B+", color: GOLD },
    { name: "CHAD", role: "BRUISER", tier: "A+", color: GOLD },
    { name: "BOGDANOFF", role: "MASTERMIND", tier: "S", color: RED },
  ];
  return (
    <section className="relative w-full py-20 px-6" style={{ background: "#0a0a0e" }}>
      <div className="arena-grid absolute inset-0 opacity-25" />
      <div className="relative mx-auto max-w-[1600px]">
        <motion.div initial={{ opacity: 0, y: 32 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="mb-10 text-center">
          <div className="flex items-center justify-center gap-3 mb-3">
            <div className="h-px w-16" style={{ background: "linear-gradient(90deg, transparent, rgba(245,200,66,0.4))" }} />
            <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.58rem", letterSpacing: "0.22em", color: "rgba(245,200,66,0.6)", textTransform: "uppercase" }}>Season 1 · 10 Fighters</span>
            <div className="h-px w-16" style={{ background: "linear-gradient(90deg, rgba(245,200,66,0.4), transparent)" }} />
          </div>
          <h2 style={{ fontFamily: "var(--font-display)", fontWeight: 900, fontStyle: "italic", textTransform: "uppercase", letterSpacing: "-0.04em", fontSize: "clamp(2rem, 6vw, 4rem)", color: "#fff" }}>
            ELITE <span style={{ background: "linear-gradient(170deg, #f5c842 0%, #3a9e9e 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>ROSTER</span>
          </h2>
        </motion.div>
        <div className="grid gap-4" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))" }}>
          {fighters.map((f, i) => (
            <motion.div key={f.name} initial={{ opacity: 0, y: 28 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.05 }} className="glass cursor-pointer p-4 transition-all hover:-translate-y-1" style={{ borderRadius: "16px" }}>
              <div className="flex justify-center py-4">
                <img src={`https://placehold.co/80x120/0a0a0e/${f.color.replace("#", "")}?text=${f.name[0]}`} alt={f.name} style={{ height: "96px", imageRendering: "pixelated" }} />
              </div>
              <div className="flex items-center justify-between">
                <span style={{ fontFamily: "var(--font-display)", fontWeight: 900, fontStyle: "italic", fontSize: "0.88rem", color: "#fff" }}>{f.name}</span>
                <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.46rem", fontWeight: 700, letterSpacing: "0.12em", color: f.color, background: `${f.color}18`, border: `1px solid ${f.color}30`, borderRadius: "4px", padding: "1.5px 5px", textTransform: "uppercase" }}>{f.role}</span>
              </div>
              <div className="mt-2 text-right">
                <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.52rem", fontWeight: 700, color: f.color, background: `${f.color}18`, border: `1px solid ${f.color}35`, borderRadius: "5px", padding: "2px 7px" }}>{f.tier}</span>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════════════
   ROADMAP SECTION
   ═══════════════════════════════════════════════════════════════════ */
function Roadmap() {
  const phases = [
    { no: "01", name: "The Drop", state: "NOW", body: "Fair launch, ranked seasons, Arena stakes, Telegram Mini App.", color: GOLD },
    { no: "02", name: "The Swarm", state: "NEXT", body: "Spectator mode, tournaments, clan wars, real-yield staking + DAO.", color: TEAL },
    { no: "03", name: "The Furnace", state: "SOON", body: "Deflationary burn engine live, creator rev-share, live match betting.", color: "rgba(255,255,255,0.3)" },
    { no: "04", name: "Global War", state: "SOON", body: "Esports tier, Twitch/Kick integration, cross-region championships.", color: "rgba(255,255,255,0.3)" },
  ];
  return (
    <section className="relative w-full py-20 px-6" style={{ background: "#0e0d13" }}>
      <div className="arena-grid absolute inset-0 opacity-20" />
      <div className="relative mx-auto max-w-[1200px]">
        <span style={{ fontFamily: "var(--font-pixel)", fontSize: "0.55rem", color: GOLD, marginBottom: "0.75rem", display: "block" }}>THE ROADMAP</span>
        <h2 style={{ fontFamily: "var(--font-display)", fontWeight: 800, textTransform: "uppercase", fontSize: "clamp(2.5rem,5vw,4rem)", lineHeight: 0.9, color: "#fff", margin: "0 0 2.5rem" }}>From beta to global war.</h2>
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          {phases.map((p, i) => (
            <motion.div key={p.no} initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }} className="flex flex-col gap-3">
              <span className="relative h-3.5 w-3.5 rounded-full" style={{ background: p.color, boxShadow: p.state === "NOW" ? `0 0 0 4px ${p.color}22, 0 0 16px ${p.color}` : "none" }} />
              <div className="flex items-center gap-2">
                <span style={{ fontFamily: "var(--font-pixel)", fontSize: "0.55rem", color: p.color }}>{p.no}</span>
                <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.52rem", letterSpacing: "0.16em", color: p.color, textTransform: "uppercase", border: `1px solid ${p.color}40`, borderRadius: 999, padding: "1px 7px" }}>{p.state}</span>
              </div>
              <h3 style={{ fontFamily: "var(--font-display)", fontWeight: 800, textTransform: "uppercase", fontSize: "1.6rem", lineHeight: 1, color: "#fff" }}>{p.name}</h3>
              <p style={{ fontFamily: "var(--font-mono)", fontSize: "0.8rem", lineHeight: 1.55, color: "rgba(255,255,255,0.42)" }}>{p.body}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════════════
   FINAL CTA
   ═══════════════════════════════════════════════════════════════════ */
function FinalCta() {
  return (
    <section className="relative flex min-h-[80vh] w-full items-center overflow-hidden px-6" style={{ background: "radial-gradient(ellipse 55% 45% at 30% 30%, rgba(212,64,48,0.06) 0%, transparent 60%), #07060d" }}>
      <div className="arena-grid absolute inset-0 opacity-20" />
      <div className="relative mx-auto w-full max-w-[1200px]">
        <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="flex max-w-[760px] flex-col items-start">
          <span style={{ fontFamily: "var(--font-pixel)", fontSize: "0.6rem", color: "rgba(245,200,66,0.85)", marginBottom: "1.5rem" }}>LAST CALL</span>
          <h2 style={{ fontFamily: "var(--font-display)", fontWeight: 800, textTransform: "uppercase", fontSize: "clamp(3.5rem, 8vw, 9rem)", lineHeight: 0.86, color: "#fff", margin: 0 }}>
            JOIN THE<br />ARENA.
          </h2>
          <p style={{ fontFamily: "var(--font-mono)", fontSize: "1rem", lineHeight: 1.6, color: "rgba(255,255,255,0.55)", margin: "1.5rem 0 2rem", maxWidth: "42ch" }}>
            Free to play, browser-native, provably fair. The next pot is already forming.
          </p>
          <div className="flex w-full flex-col items-stretch gap-3 sm:w-auto">
            <a href="https://bombermeme.fun/play" target="_blank" rel="noopener noreferrer" className="btn-gold inline-flex items-center justify-center rounded-md px-9" style={{ height: "64px", fontSize: "1.05rem" }}>▶ Play Now</a>
            <a href="/tournaments" className="btn-ghost inline-flex items-center justify-center rounded-md px-9" style={{ height: "52px", fontSize: "0.9rem" }}>View Leaderboard</a>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════════════
   FOOTER
   ═══════════════════════════════════════════════════════════════════ */
function Footer() {
  return (
    <footer className="w-full py-12 px-6" style={{ background: "#0a0a0e", borderTop: "1px solid rgba(255,255,255,0.04)" }}>
      <div className="mx-auto flex max-w-[1200px] flex-col items-center gap-6">
        <span style={{ fontFamily: "var(--font-display)", fontWeight: 900, fontStyle: "italic", fontSize: "1.2rem", color: "rgba(255,255,255,0.8)", textTransform: "uppercase" }}>BOMBERMEME</span>
        <div className="flex flex-wrap justify-center gap-6">
          {["Play", "Tournaments", "FAQ", "Tokenomics", "Guilds"].map((l) => (
            <a key={l} href={`/${l.toLowerCase()}`} style={{ fontFamily: "var(--font-mono)", fontSize: "0.78rem", color: "rgba(255,255,255,0.35)", textDecoration: "none", transition: "color 0.18s ease" }} className="hover:text-gold">{l}</a>
          ))}
        </div>
        <div className="flex gap-4">
          {["X / Twitter", "Telegram", "Telegram App"].map((s) => (
            <span key={s} style={{ fontFamily: "var(--font-mono)", fontSize: "0.65rem", color: "rgba(255,255,255,0.25)" }}>{s}</span>
          ))}
        </div>
        <p style={{ fontFamily: "var(--font-mono)", fontSize: "0.65rem", color: "rgba(255,255,255,0.2)", textAlign: "center" }}>© 2026 BomberMeme · Built on Solana · Powered by pump.fun · SHA-256 provably fair</p>
      </div>
    </footer>
  );
}

/* ═══════════════════════════════════════════════════════════════════
   MAIN PAGE
   ═══════════════════════════════════════════════════════════════════ */
export default function Home() {
  return (
    <main>
      <Hero />
      <LiveStats />
      <KillFeed />
      <Features />
      <Roster />
      <Roadmap />
      <FinalCta />
      <Footer />
    </main>
  );
}
