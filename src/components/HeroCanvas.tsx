"use client";

import { useEffect, useRef } from "react";

/**
 * Algorithmic Philosophy: "Molecular Drift"
 *
 * Invisible networks of molecular connections drift through a quiet field,
 * evoking the hidden order within laboratory protocols. Nodes represent
 * reagents and steps; translucent bonds form and dissolve as proximity
 * shifts — the living structure of a protocol in flux. Layered Perlin-style
 * noise drives gentle orbital motion while connection lines pulse with a
 * subtle gradient that echoes the app's blue palette. The composition
 * breathes: never static, never chaotic — a meticulously tuned equilibrium
 * between structure and organic drift.
 */

interface Particle {
  x: number;
  y: number;
  baseX: number;
  baseY: number;
  radius: number;
  phase: number;
  speed: number;
  orbitRadius: number;
  opacity: number;
  hue: number;
}

const PARTICLE_COUNT = 90;
const CONNECTION_DIST = 140;
// Pixels to keep clear below the top of the viewport (header height + buffer)
const HEADER_EXCLUSION = 90;
const COLORS = [
  { r: 59, g: 130, b: 246 },  // blue-500
  { r: 99, g: 102, b: 241 },  // indigo-500
  { r: 14, g: 165, b: 233 },  // sky-500
  { r: 139, g: 92, b: 246 },  // violet-500
  { r: 6, g: 182, b: 212 },   // cyan-500
];

function createParticles(w: number, h: number): Particle[] {
  const particles: Particle[] = [];
  for (let i = 0; i < PARTICLE_COUNT; i++) {
    const col = COLORS[i % COLORS.length];
    particles.push({
      x: 0,
      y: 0,
      baseX: Math.random() * w,
      baseY: HEADER_EXCLUSION + Math.random() * (h - HEADER_EXCLUSION),
      radius: 2 + Math.random() * 3,
      phase: Math.random() * Math.PI * 2,
      speed: 0.0003 + Math.random() * 0.0006,
      orbitRadius: 20 + Math.random() * 50,
      opacity: 0.15 + Math.random() * 0.25,
      hue: col.r + col.g + col.b, // used as ID for color lookup
    });
  }
  return particles;
}

export function HeroCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef = useRef<number>(0);
  const particlesRef = useRef<Particle[]>([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      const w = window.innerWidth;
      const h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.scale(dpr, dpr);
      particlesRef.current = createParticles(w, h);
    };

    resize();
    let resizeTimer: ReturnType<typeof setTimeout>;
    const debouncedResize = () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(resize, 200);
    };
    window.addEventListener("resize", debouncedResize);

    const draw = (time: number) => {
      const w = canvas.width / (window.devicePixelRatio || 1);
      const h = canvas.height / (window.devicePixelRatio || 1);
      ctx.clearRect(0, 0, w, h);

      const particles = particlesRef.current;

      // Update positions — gentle orbital drift
      for (const p of particles) {
        const t = time * p.speed + p.phase;
        // Layered sinusoidal motion for organic feel
        p.x = p.baseX + Math.sin(t) * p.orbitRadius + Math.sin(t * 0.7 + 1.3) * p.orbitRadius * 0.4;
        p.y = p.baseY + Math.cos(t * 0.8 + 0.5) * p.orbitRadius + Math.cos(t * 0.5 + 2.1) * p.orbitRadius * 0.3;

        // Slow drift of base position
        p.baseX += Math.sin(time * 0.00005 + p.phase) * 0.02;
        p.baseY += Math.cos(time * 0.00004 + p.phase * 1.3) * 0.02;

        // Repel from header zone — push base downward when too close to top
        if (p.baseY < HEADER_EXCLUSION) {
          p.baseY += (HEADER_EXCLUSION - p.baseY) * 0.05;
        }

        // Wrap around
        if (p.baseX < -50) p.baseX = w + 50;
        if (p.baseX > w + 50) p.baseX = -50;
        if (p.baseY < HEADER_EXCLUSION) p.baseY = HEADER_EXCLUSION;
        if (p.baseY > h + 50) p.baseY = HEADER_EXCLUSION;
      }

      // Draw connections
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const a = particles[i];
          const b = particles[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < CONNECTION_DIST) {
            const alpha = (1 - dist / CONNECTION_DIST) * 0.12;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.strokeStyle = `rgba(99, 130, 241, ${alpha})`;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
      }

      // Draw particles
      for (const p of particles) {
        const ci = COLORS[Math.abs(Math.round(p.phase * 10)) % COLORS.length];
        // Glow
        const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.radius * 4);
        grad.addColorStop(0, `rgba(${ci.r}, ${ci.g}, ${ci.b}, ${p.opacity * 0.5})`);
        grad.addColorStop(1, `rgba(${ci.r}, ${ci.g}, ${ci.b}, 0)`);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius * 4, 0, Math.PI * 2);
        ctx.fill();

        // Core dot
        ctx.fillStyle = `rgba(${ci.r}, ${ci.g}, ${ci.b}, ${p.opacity})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();
      }

      animRef.current = requestAnimationFrame(draw);
    };

    animRef.current = requestAnimationFrame(draw);

    return () => {
      window.removeEventListener("resize", debouncedResize);
      clearTimeout(resizeTimer);
      cancelAnimationFrame(animRef.current);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 z-0 pointer-events-none"
      aria-hidden="true"
    />
  );
}
