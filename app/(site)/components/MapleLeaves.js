"use client";

const MAPLE_PATH =
  "M16 2 L18.2 7.4 L21.4 6.2 L20.1 10.6 L25.8 8.8 L24.2 12.2 L28.8 13.8 L23.5 16.4 L24.6 19.6 L19.2 19.0 L20.2 22.8 L16.7 21.4 L16.9 29.5 L15.1 29.5 L15.3 21.4 L11.8 22.8 L12.8 19.0 L7.4 19.6 L8.5 16.4 L3.2 13.8 L7.8 12.2 L6.2 8.8 L11.9 10.6 L10.6 6.2 L13.8 7.4 Z";

const FALLING_LEAVES = [
  { left: "3%", size: 24, duration: "10.5s", delay: "-1.5s", sway: "44px", tilt: "-22deg", scale: 1.04, color: "#dc2626", opacity: 0.85 },
  { left: "8%", size: 18, duration: "13.5s", delay: "-7.2s", sway: "-34px", tilt: "26deg", scale: 0.9, color: "#ea580c", opacity: 0.78 },
  { left: "14%", size: 26, duration: "12s", delay: "-4.8s", sway: "52px", tilt: "-16deg", scale: 1.08, color: "#f59e0b", opacity: 0.82 },
  { left: "20%", size: 19, duration: "15s", delay: "-11.4s", sway: "-40px", tilt: "20deg", scale: 0.92, color: "#b91c1c", opacity: 0.74 },
  { left: "27%", size: 22, duration: "12.8s", delay: "-3.1s", sway: "36px", tilt: "-28deg", scale: 1.0, color: "#d97706", opacity: 0.76 },
  { left: "34%", size: 17, duration: "16s", delay: "-9.3s", sway: "-42px", tilt: "22deg", scale: 0.88, color: "#ea580c", opacity: 0.72 },
  { left: "42%", size: 24, duration: "11.8s", delay: "-0.9s", sway: "46px", tilt: "-18deg", scale: 1.05, color: "#dc2626", opacity: 0.8 },
  { left: "50%", size: 20, duration: "14.2s", delay: "-6.7s", sway: "-36px", tilt: "28deg", scale: 0.95, color: "#f59e0b", opacity: 0.76 },
  { left: "58%", size: 23, duration: "11.2s", delay: "-4.1s", sway: "40px", tilt: "-24deg", scale: 1.02, color: "#c2410c", opacity: 0.78 },
  { left: "65%", size: 18, duration: "15.2s", delay: "-12.1s", sway: "-46px", tilt: "16deg", scale: 0.9, color: "#b91c1c", opacity: 0.74 },
  { left: "73%", size: 25, duration: "13s", delay: "-5.8s", sway: "34px", tilt: "-20deg", scale: 1.06, color: "#f59e0b", opacity: 0.82 },
  { left: "80%", size: 19, duration: "11.8s", delay: "-9.1s", sway: "-38px", tilt: "24deg", scale: 0.94, color: "#ea580c", opacity: 0.78 },
  { left: "86%", size: 24, duration: "13.8s", delay: "-2.4s", sway: "42px", tilt: "-26deg", scale: 1.05, color: "#dc2626", opacity: 0.84 },
  { left: "92%", size: 17, duration: "10.2s", delay: "-6.2s", sway: "-30px", tilt: "20deg", scale: 0.88, color: "#d97706", opacity: 0.78 },
  { left: "96%", size: 21, duration: "14.6s", delay: "-10.5s", sway: "-36px", tilt: "-15deg", scale: 0.98, color: "#b45309", opacity: 0.76 },
  { left: "11%", size: 16, duration: "13.2s", delay: "-10.1s", sway: "28px", tilt: "14deg", scale: 0.86, color: "#b45309", opacity: 0.7 },
  { left: "46%", size: 17, duration: "14.8s", delay: "-8.4s", sway: "-30px", tilt: "-19deg", scale: 0.9, color: "#c2410c", opacity: 0.72 },
  { left: "89%", size: 21, duration: "14.4s", delay: "-12.8s", sway: "-32px", tilt: "-16deg", scale: 0.98, color: "#c2410c", opacity: 0.78 },
];

export default function MapleLeaves() {
  return (
    <div className="os-leaves-layer" aria-hidden="true">
      {FALLING_LEAVES.map((leaf, index) => (
        <span
          key={index}
          className="os-leaf-wrap"
          style={{
            left: leaf.left,
            "--leaf-duration": leaf.duration,
            "--leaf-delay": leaf.delay,
            "--leaf-sway": leaf.sway,
            "--leaf-tilt": leaf.tilt,
            "--leaf-scale": leaf.scale,
            "--leaf-opacity": leaf.opacity,
          }}
        >
          <span className="os-leaf-svg">
            <svg width={leaf.size} height={leaf.size} viewBox="0 0 32 32" fill="none">
              <path d={MAPLE_PATH} fill={leaf.color} />
              <path
                d="M16 5.5 V21.2 M16 14.5 L24.5 13.4 M16 14.5 L7.5 13.4 M16 17.6 L21.2 19.3 M16 17.6 L10.8 19.3"
                stroke="rgba(255, 245, 225, 0.28)"
                strokeWidth="0.9"
                strokeLinecap="round"
              />
            </svg>
          </span>
        </span>
      ))}
    </div>
  );
}
