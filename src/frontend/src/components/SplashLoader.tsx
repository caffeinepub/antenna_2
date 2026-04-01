import { useEffect, useRef, useState } from "react";

interface SplashLoaderProps {
  onDone: () => void;
}

const SLOGANS = ["ACQUIRING SIGNAL", "TUNING FREQUENCY", "SCANNING AIRWAVES"];

export function SplashLoader({ onDone }: SplashLoaderProps) {
  const [fading, setFading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [sloganIdx, setSloganIdx] = useState(0);
  const [dots, setDots] = useState("");
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef = useRef<number>(0);

  // Canvas wave animation
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    let frame = 0;

    const draw = () => {
      const W = canvas.width;
      const H = canvas.height;
      ctx.clearRect(0, 0, W, H);

      // Background
      ctx.fillStyle = "#0d0806";
      ctx.fillRect(0, 0, W, H);

      const cx = W / 2;
      const cy = H / 2 - H * 0.06;
      const t = frame * 0.016;

      // Concentric radio rings
      const numRings = 6;
      for (let i = 0; i < numRings; i++) {
        const phase = (t * 0.7 + i * 0.55) % 1;
        const radius = phase * Math.min(W, H) * 0.45;
        const alpha = (1 - phase) * 0.35;
        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(220, 100, 30, ${alpha})`;
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }

      // Waveform bar in the center
      const barCount = 32;
      const barW = 3;
      const barGap = 4;
      const totalW = barCount * (barW + barGap);
      const barBaseY = cy;

      for (let i = 0; i < barCount; i++) {
        const x = cx - totalW / 2 + i * (barW + barGap);
        const wave =
          Math.sin(t * 3 + i * 0.4) * 0.6 +
          Math.sin(t * 5.3 + i * 0.7) * 0.3 +
          Math.sin(t * 1.7 + i * 0.2) * 0.1;
        const amp = 28 + wave * 22;
        const bright = 0.5 + Math.abs(wave) * 0.5;
        ctx.fillStyle = `rgba(220, ${Math.floor(80 + bright * 60)}, 20, ${0.6 + bright * 0.4})`;
        ctx.fillRect(x, barBaseY - amp / 2, barW, amp);
      }

      // Antenna icon — vertical mast + two diagonal arms
      const mast = 38;
      const armLen = 22;
      ctx.strokeStyle = "rgba(255, 160, 60, 0.95)";
      ctx.lineWidth = 2.5;
      ctx.lineCap = "round";

      // Mast
      ctx.beginPath();
      ctx.moveTo(cx, cy - mast);
      ctx.lineTo(cx, cy + mast * 0.3);
      ctx.stroke();

      // Left arm
      ctx.beginPath();
      ctx.moveTo(cx, cy - mast * 0.45);
      ctx.lineTo(cx - armLen, cy - mast * 0.05);
      ctx.stroke();

      // Right arm
      ctx.beginPath();
      ctx.moveTo(cx, cy - mast * 0.45);
      ctx.lineTo(cx + armLen, cy - mast * 0.05);
      ctx.stroke();

      // Base tripod legs
      ctx.beginPath();
      ctx.moveTo(cx, cy + mast * 0.3);
      ctx.lineTo(cx - 16, cy + mast * 0.62);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx, cy + mast * 0.3);
      ctx.lineTo(cx + 16, cy + mast * 0.62);
      ctx.stroke();

      // Tip glow pulse
      const pulse = 0.7 + Math.sin(t * 4) * 0.3;
      const grd = ctx.createRadialGradient(cx, cy - mast, 0, cx, cy - mast, 10);
      grd.addColorStop(0, `rgba(255, 180, 60, ${pulse})`);
      grd.addColorStop(1, "rgba(255, 120, 0, 0)");
      ctx.fillStyle = grd;
      ctx.beginPath();
      ctx.arc(cx, cy - mast, 10, 0, Math.PI * 2);
      ctx.fill();

      frame++;
      animRef.current = requestAnimationFrame(draw);
    };

    animRef.current = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(animRef.current);
      window.removeEventListener("resize", resize);
    };
  }, []);

  // Progress bar
  useEffect(() => {
    const interval = setInterval(() => {
      setProgress((p) => {
        if (p >= 100) {
          clearInterval(interval);
          return 100;
        }
        return p + 2;
      });
    }, 36);
    return () => clearInterval(interval);
  }, []);

  // Slogan cycle
  useEffect(() => {
    const interval = setInterval(() => {
      setSloganIdx((i) => (i + 1) % SLOGANS.length);
    }, 600);
    return () => clearInterval(interval);
  }, []);

  // Dot animation
  useEffect(() => {
    const interval = setInterval(() => {
      setDots((d) => (d.length >= 3 ? "" : `${d}.`));
    }, 300);
    return () => clearInterval(interval);
  }, []);

  // Fade out
  useEffect(() => {
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";

    const fadeTimer = setTimeout(() => setFading(true), 1900);
    const doneTimer = setTimeout(() => {
      document.body.style.overflow = "";
      document.documentElement.style.overflow = "";
      onDone();
    }, 2400);

    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(doneTimer);
      document.body.style.overflow = "";
      document.documentElement.style.overflow = "";
    };
  }, [onDone]);

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        width: "100vw",
        height: "100vh",
        zIndex: 99999,
        overflow: "hidden",
        opacity: fading ? 0 : 1,
        transition: "opacity 0.5s ease",
        pointerEvents: fading ? "none" : "all",
        backgroundColor: "#0d0806",
      }}
    >
      {/* Animated canvas */}
      <canvas
        ref={canvasRef}
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
        }}
      />

      {/* Bottom HUD */}
      <div
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          padding: "0 10% 8%",
          display: "flex",
          flexDirection: "column",
          gap: "14px",
        }}
      >
        {/* App name */}
        <div
          style={{
            fontFamily: '"Space Mono", monospace',
            fontSize: "clamp(1.4rem, 5vw, 2rem)",
            letterSpacing: "0.35em",
            color: "rgba(255, 180, 80, 0.95)",
            textTransform: "uppercase",
            textAlign: "center",
          }}
        >
          ANTENNA
        </div>

        {/* Status line */}
        <div
          style={{
            fontFamily: '"Space Mono", monospace',
            fontSize: "0.65rem",
            letterSpacing: "0.2em",
            color: "rgba(200, 100, 40, 0.7)",
            textTransform: "uppercase",
            textAlign: "center",
            minHeight: "1.2em",
          }}
        >
          {SLOGANS[sloganIdx]}
          {dots}
        </div>

        {/* Signal bars */}
        <div
          style={{
            display: "flex",
            alignItems: "flex-end",
            gap: "4px",
            justifyContent: "center",
            height: "20px",
          }}
        >
          {[4, 7, 11, 15, 20].map((h) => {
            const idx = [4, 7, 11, 15, 20].indexOf(h);
            const threshold = (idx + 1) * 20;
            const active = progress >= threshold;
            return (
              <div
                key={h}
                style={{
                  width: "6px",
                  height: `${h}px`,
                  borderRadius: "1px",
                  backgroundColor: active
                    ? `rgba(220, 100, 30, ${0.6 + idx * 0.08})`
                    : "rgba(255, 255, 255, 0.1)",
                  transition: "background-color 0.2s ease",
                }}
              />
            );
          })}
        </div>

        {/* Progress track */}
        <div
          style={{
            height: "2px",
            background: "rgba(255,255,255,0.08)",
            borderRadius: "1px",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              height: "100%",
              width: `${progress}%`,
              background:
                "linear-gradient(90deg, rgba(180,60,10,0.8), rgba(255,160,40,0.95))",
              borderRadius: "1px",
              transition: "width 0.06s linear",
            }}
          />
        </div>
      </div>
    </div>
  );
}
