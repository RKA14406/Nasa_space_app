"use client";

import { useEffect, useRef } from "react";
import { connectStars, makeStars, type Star } from "@/lib/constellation";
import { useMotion } from "./MotionProvider";

export function Starfield({ className = "", quiet = false }: { className?: string; quiet?: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { allowed } = useMotion();
  const allowedRef = useRef(allowed);
  const restartRef = useRef<() => void>(() => {});

  useEffect(() => { allowedRef.current = allowed; restartRef.current(); }, [allowed]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    const scene = canvas?.parentElement;
    if (!canvas || !context || !scene) return;
    const finePointer = window.matchMedia("(pointer: fine)");
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let width = 0, height = 0, frame = 0, previousTime = 0;
    let onScreen = true, compact = false, stars: Star[] = [];
    const pointer = { x: -1000, y: -1000, targetX: -1000, targetY: -1000, inside: false, boost: 0 };
    const canMove = () => allowedRef.current && !motionQuery.matches && onScreen && document.visibilityState === "visible";

    const draw = (time: number, moving: boolean) => {
      const dt = previousTime ? Math.min((time - previousTime) / 1000, 0.04) : 0;
      previousTime = time;
      context.clearRect(0, 0, width, height);
      // Preserve MENA's eased pointer, proximity push and brightening.
      if (moving) {
        const easing = 1 - Math.exp(-7 * dt);
        pointer.x += (pointer.targetX - pointer.x) * easing;
        pointer.y += (pointer.targetY - pointer.y) * easing;
      }
      for (const star of stars) {
        if (moving) {
          star.x = (star.x + star.vx * dt + width) % width;
          star.y = (star.y + star.vy * dt + height) % height;
        }
        const dx = star.x - pointer.x, dy = star.y - pointer.y;
        const distance = Math.hypot(dx, dy);
        const force = moving && pointer.inside ? Math.max(0, 1 - distance / 180) : 0;
        star.active = force;
        const push = force * (16 + pointer.boost * 6);
        const depthX = moving && pointer.inside ? (pointer.x / width - 0.5) * star.depth * 5 : 0;
        star.drawX = star.x + (distance ? dx / distance * push : 0) + depthX;
        star.drawY = star.y + (distance ? dy / distance * push : 0);
      }
      const links = connectStars(stars, compact ? 105 : 155, compact ? 2 : 3);
      context.lineWidth = 0.8;
      for (const link of links) {
        const a = stars[link.from], b = stars[link.to];
        context.beginPath(); context.moveTo(a.drawX, a.drawY); context.lineTo(b.drawX, b.drawY);
        context.strokeStyle = "rgba(46,150,245," + link.alpha + ")";
        context.stroke();
      }
      for (const star of stars) {
        const twinkle = moving ? 0.84 + Math.sin(time * 0.0006 + star.phase) * 0.16 : 1;
        context.beginPath(); context.arc(star.drawX, star.drawY, star.radius + star.active * 0.6, 0, Math.PI * 2);
        context.fillStyle = "rgba(" + star.color + "," + Math.min(1, star.alpha * twinkle + star.active * 0.3) + ")";
        context.fill();
      }
    };
    const tick = (time: number) => {
      draw(time, true);
      frame = canMove() ? requestAnimationFrame(tick) : 0;
    };
    const restart = () => {
      cancelAnimationFrame(frame); frame = 0; previousTime = 0;
      canvas.dataset.state = canMove() ? "active" : onScreen ? "static" : "offscreen";
      if (canMove()) frame = requestAnimationFrame(tick);
      else draw(performance.now(), false);
    };
    const resize = () => {
      width = canvas.clientWidth; height = canvas.clientHeight;
      if (!width || !height) return;
      compact = width < 700 || !finePointer.matches;
      const dpr = Math.min(window.devicePixelRatio || 1, compact ? 1.5 : 2);
      canvas.width = Math.round(width * dpr); canvas.height = Math.round(height * dpr);
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      stars = makeStars(width, height, compact, quiet);
      canvas.dataset.nodes = String(stars.length);
      restart();
    };
    const move = (event: PointerEvent) => {
      if (!finePointer.matches || !canMove()) return;
      const rect = canvas.getBoundingClientRect();
      pointer.targetX = event.clientX - rect.left; pointer.targetY = event.clientY - rect.top;
      if (!pointer.inside) { pointer.x = pointer.targetX; pointer.y = pointer.targetY; }
      pointer.inside = true;
      pointer.boost = (event.target as Element).closest("a,button") ? 1 : 0;
    };
    const leave = () => { pointer.inside = false; pointer.boost = 0; };
    const resizeObserver = new ResizeObserver(resize);
    const intersection = new IntersectionObserver(([entry]) => { onScreen = entry.isIntersecting; restart(); });
    resizeObserver.observe(canvas); intersection.observe(scene);
    scene.addEventListener("pointermove", move, { passive: true });
    scene.addEventListener("pointerleave", leave);
    document.addEventListener("visibilitychange", restart);
    motionQuery.addEventListener("change", restart);
    restartRef.current = restart;
    resize();
    return () => {
      cancelAnimationFrame(frame); restartRef.current = () => {};
      resizeObserver.disconnect(); intersection.disconnect();
      scene.removeEventListener("pointermove", move); scene.removeEventListener("pointerleave", leave);
      document.removeEventListener("visibilitychange", restart); motionQuery.removeEventListener("change", restart);
    };
  }, [quiet]);

  return <canvas ref={canvasRef} className={["starfield", quiet ? "starfield--quiet" : "", className].join(" ")} aria-hidden="true" />;
}
