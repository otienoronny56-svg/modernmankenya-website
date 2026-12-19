'use client';

import React, { useEffect, useRef } from 'react';

type FlakeKind = 'crystal' | 'star' | 'bokeh';

interface Flake {
  x: number;
  y: number;
  r: number;
  speedY: number;
  speedX: number;
  opacity: number;
  isGold: boolean;
  kind: FlakeKind;
  swayOffset: number;
  swayAmp: number;
  rotation: number;
  rotSpeed: number;
}

function drawCrystalFlake(
  ctx: CanvasRenderingContext2D,
  r: number,
  color: string,
  outlineColor: string
) {
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const drawArm = () => {
    for (let i = 0; i < 6; i++) {
      ctx.save();
      ctx.rotate((Math.PI / 3) * i);

      // Main spoke
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -r);
      ctx.stroke();

      // Outer V-branch
      const b1 = r * 0.62;
      const b1Len = r * 0.34;
      ctx.beginPath();
      ctx.moveTo(0, -b1);
      ctx.lineTo(-b1Len * 0.72, -b1 - b1Len * 0.68);
      ctx.moveTo(0, -b1);
      ctx.lineTo(b1Len * 0.72, -b1 - b1Len * 0.68);
      ctx.stroke();

      // Inner V-branch for larger flakes
      if (r >= 8.5) {
        const b2 = r * 0.34;
        const b2Len = r * 0.24;
        ctx.beginPath();
        ctx.moveTo(0, -b2);
        ctx.lineTo(-b2Len * 0.72, -b2 - b2Len * 0.68);
        ctx.moveTo(0, -b2);
        ctx.lineTo(b2Len * 0.72, -b2 - b2Len * 0.68);
        ctx.stroke();
      }

      ctx.restore();
    }
  };

  // Subtle dark/icy outline so snowflakes remain crisp on light backgrounds too
  ctx.strokeStyle = outlineColor;
  ctx.lineWidth = Math.max(1.6, r * 0.2);
  drawArm();

  // Crisp inner crystal
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(0.95, r * 0.11);
  drawArm();

  // Center jewel dot
  ctx.beginPath();
  ctx.arc(0, 0, Math.max(1, r * 0.12), 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
}

function drawStarFlake(
  ctx: CanvasRenderingContext2D,
  r: number,
  color: string,
  outlineColor: string
) {
  ctx.lineCap = 'round';
  const drawCross = () => {
    for (let i = 0; i < 3; i++) {
      ctx.save();
      ctx.rotate((Math.PI / 3) * i);
      ctx.beginPath();
      ctx.moveTo(0, -r);
      ctx.lineTo(0, r);
      ctx.stroke();
      ctx.restore();
    }
  };

  ctx.strokeStyle = outlineColor;
  ctx.lineWidth = Math.max(1.5, r * 0.26);
  drawCross();

  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(0.9, r * 0.14);
  drawCross();
}

export const ChristmasVibesOverlay: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Respect user reduced-motion preference
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    let animId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const sizeCanvas = () => {
      if (!canvas) return;
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    sizeCanvas();
    window.addEventListener('resize', sizeCanvas);

    const flakeCount = width < 640 ? 28 : 48;
    const flakes: Flake[] = Array.from({ length: flakeCount }, (_, i) => {
      const mod = i % 10;
      const kind: FlakeKind =
        mod < 5 ? 'crystal' : mod < 8 ? 'star' : 'bokeh';

      const r =
        kind === 'crystal'
          ? Math.random() * 6.5 + 6.5 // 6.5px - 13px detailed crystals
          : kind === 'star'
          ? Math.random() * 3.0 + 3.8 // 3.8px - 6.8px crisp stars
          : Math.random() * 2.0 + 1.8; // 1.8px - 3.8px soft bokeh

      return {
        x: Math.random() * width,
        y: Math.random() * height,
        r,
        speedY:
          kind === 'crystal'
            ? Math.random() * 0.65 + 0.55
            : Math.random() * 0.55 + 0.35,
        speedX: (Math.random() - 0.5) * 0.35,
        opacity:
          kind === 'crystal'
            ? Math.random() * 0.35 + 0.5
            : Math.random() * 0.4 + 0.35,
        isGold: i % 4 === 0, // 25% champagne-gold, 75% frost-white
        kind,
        swayOffset: Math.random() * Math.PI * 2,
        swayAmp: kind === 'crystal' ? 0.42 : 0.25,
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.014,
      };
    });

    let tick = 0;
    const draw = () => {
      tick += 0.015;
      ctx.clearRect(0, 0, width, height);

      for (const f of flakes) {
        f.y += f.speedY;
        f.x += f.speedX + Math.sin(tick + f.swayOffset) * f.swayAmp;
        f.rotation += f.rotSpeed;

        const pad = f.r + 12;
        if (f.y > height + pad) {
          f.y = -pad;
          f.x = Math.random() * width;
        }
        if (f.x > width + pad) f.x = -pad;
        if (f.x < -pad) f.x = width + pad;

        const color = f.isGold
          ? `rgba(212, 175, 55, ${Math.min(1, f.opacity + 0.15)})`
          : `rgba(255, 255, 255, ${f.opacity})`;

        const outlineColor = f.isGold
          ? `rgba(120, 88, 20, ${f.opacity * 0.35})`
          : `rgba(15, 23, 42, ${f.opacity * 0.22})`;

        ctx.save();
        ctx.translate(f.x, f.y);
        ctx.rotate(f.rotation);

        if (f.kind === 'crystal') {
          drawCrystalFlake(ctx, f.r, color, outlineColor);
        } else if (f.kind === 'star') {
          drawStarFlake(ctx, f.r, color, outlineColor);
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, f.r, 0, Math.PI * 2);
          ctx.fillStyle = color;
          ctx.fill();
        }

        ctx.restore();
      }

      animId = requestAnimationFrame(draw);
    };

    animId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', sizeCanvas);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-20"
    />
  );
};
