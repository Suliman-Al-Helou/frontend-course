"use client";

import { useEffect, useRef } from "react";

interface SilkHeroBackgroundProps {
  className?: string;
  subtle?: boolean;
  darkOnly?: boolean;
}

/**
 * Flowing royal-blue / periwinkle silk ribbon shader rendered on HTML5 Canvas
 * replicating the live 21st.dev hero aesthetic in both light and dark modes.
 */
export function SilkHeroBackground({
  className = "",
  subtle = false,
  darkOnly = false,
}: SilkHeroBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let width = 0;
    let height = 0;
    let isIntersecting = false;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const drawRibbon = (
      t: number,
      isDark: boolean,
      baseY: number,
      amp: number,
      freq: number,
      phase: number,
      thickness: number,
      alpha: number,
      angleDeg: number,
    ) => {
      ctx.save();
      ctx.translate(width / 2, height / 2);
      ctx.rotate((angleDeg * Math.PI) / 180);
      ctx.translate(-width / 2, -height / 2);

      const grad = ctx.createLinearGradient(0, baseY - thickness, width, baseY + thickness);
      if (isDark) {
        grad.addColorStop(0, "rgba(0, 38, 185, 0)");
        grad.addColorStop(0.28, `rgba(0, 56, 255, ${alpha})`);
        grad.addColorStop(0.55, `rgba(48, 102, 255, ${alpha * 1.15})`);
        grad.addColorStop(0.8, `rgba(0, 32, 168, ${alpha * 0.75})`);
        grad.addColorStop(1, "rgba(0, 14, 90, 0)");
      } else {
        grad.addColorStop(0, "rgba(190, 204, 255, 0)");
        grad.addColorStop(0.25, `rgba(155, 174, 255, ${alpha * 0.9})`);
        grad.addColorStop(0.52, `rgba(122, 142, 255, ${alpha * 1.1})`);
        grad.addColorStop(0.76, `rgba(182, 196, 255, ${alpha * 0.72})`);
        grad.addColorStop(1, "rgba(220, 228, 255, 0)");
      }

      ctx.beginPath();
      const step = 40;
      let isFirstPoint = true;
      for (let x = -width * 0.4; x <= width * 1.4; x += step) {
        const y =
          baseY +
          Math.sin(x * freq + t + phase) * amp +
          Math.cos(x * freq * 0.52 - t * 0.65 + phase) * (amp * 0.45);
        if (isFirstPoint) {
          ctx.moveTo(x, y - thickness * 0.5);
          isFirstPoint = false;
        } else {
          ctx.lineTo(x, y - thickness * 0.5);
        }
      }
      for (let x = width * 1.4; x >= -width * 0.4; x -= step) {
        const fold = Math.sin(x * freq * 0.8 + t * 0.8 + phase) * 0.25 + 1;
        const y =
          baseY +
          Math.sin(x * freq + t + phase) * amp +
          Math.cos(x * freq * 0.52 - t * 0.65 + phase) * (amp * 0.45);
        ctx.lineTo(x, y + thickness * 0.5 * fold);
      }
      ctx.closePath();
      ctx.fillStyle = grad;
      ctx.filter = subtle ? "blur(52px)" : "blur(42px)";
      ctx.fill();
      ctx.filter = "none";
      ctx.restore();
    };

    const draw = (time: number) => {
      const t = reducedMotion ? 0.6 : time * 0.00038;
      const isDark = darkOnly || document.documentElement.classList.contains("dark");

      ctx.clearRect(0, 0, width, height);

      if (isDark) {
        const bg = ctx.createRadialGradient(
          width * 0.52,
          height * 0.28,
          20,
          width * 0.5,
          height * 0.4,
          Math.max(width, height) * 0.85,
        );
        bg.addColorStop(0, subtle ? "rgba(6, 18, 92, 0.35)" : "rgba(6, 20, 110, 0.72)");
        bg.addColorStop(0.55, subtle ? "rgba(4, 9, 44, 0.14)" : "rgba(3, 7, 36, 0.86)");
        bg.addColorStop(1, "rgba(7, 7, 10, 0)");
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, width, height);

        const k = subtle ? 0.26 : 0.62;
        drawRibbon(t, true, height * 0.18, 86, 0.0022, 0.2, 220, k, -10);
        drawRibbon(t * 0.85, true, height * 0.44, 105, 0.0019, 1.9, 260, k * 0.88, 12);
        drawRibbon(t * 1.1, true, height * 0.68, 72, 0.0026, 3.6, 190, k * 0.72, -16);
      } else {
        const bg = ctx.createLinearGradient(0, 0, width, height);
        if (!subtle) {
          bg.addColorStop(0, "rgba(232, 236, 255, 0.92)");
          bg.addColorStop(0.42, "rgba(246, 247, 255, 0.96)");
          bg.addColorStop(1, "rgba(230, 234, 255, 0.78)");
        } else {
          bg.addColorStop(0, "rgba(248, 249, 255, 0)");
          bg.addColorStop(0.5, "rgba(220, 228, 255, 0.28)");
          bg.addColorStop(1, "rgba(248, 249, 255, 0)");
        }
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, width, height);

        const k = subtle ? 0.28 : 0.56;
        drawRibbon(t, false, height * 0.2, 82, 0.0021, 0.4, 210, k, -12);
        drawRibbon(t * 0.82, false, height * 0.42, 110, 0.0018, 2.2, 270, k * 0.92, 14);
        drawRibbon(t * 1.08, false, height * 0.64, 70, 0.0025, 3.8, 190, k * 0.7, -18);

        const shine = ctx.createRadialGradient(
          width * 0.48 + Math.sin(t * 0.8) * 60,
          height * 0.34 + Math.cos(t * 0.6) * 28,
          10,
          width * 0.5,
          height * 0.35,
          Math.max(width, height) * 0.52,
        );
        shine.addColorStop(0, subtle ? "rgba(255,255,255,0.4)" : "rgba(255,255,255,0.72)");
        shine.addColorStop(1, "rgba(255,255,255,0)");
        ctx.fillStyle = shine;
        ctx.fillRect(0, 0, width, height);
      }
    };

    const tick = (time: number) => {
      draw(time);
      if (isIntersecting && !document.hidden && !reducedMotion) {
        raf = requestAnimationFrame(tick);
      } else {
        raf = 0;
      }
    };

    const syncLoop = () => {
      if (isIntersecting && !document.hidden && !reducedMotion) {
        if (raf === 0) {
          raf = requestAnimationFrame(tick);
        }
      } else if (raf !== 0) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    };

    resize();
    draw(0);

    const ro = new ResizeObserver(() => {
      resize();
      draw(0);
    });
    ro.observe(canvas);

    const io = new IntersectionObserver(
      ([entry]) => {
        isIntersecting = Boolean(entry?.isIntersecting);
        syncLoop();
      },
      { rootMargin: "120px 0px", threshold: 0 },
    );
    io.observe(canvas);

    const onVisibilityChange = () => syncLoop();
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      io.disconnect();
      ro.disconnect();
      document.removeEventListener("visibilitychange", onVisibilityChange);
      if (raf !== 0) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    };
  }, [subtle, darkOnly]);

  return (
    <canvas
      ref={canvasRef}
      role="presentation"
      tabIndex={-1}
      className={`pointer-events-none block h-full w-full ${className}`}
    />
  );
}
