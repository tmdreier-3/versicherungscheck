import { useEffect, useState } from "react";
import { T } from "../../styles/tokens";
import Btn from "./Btn";
import LevelBadge from "./LevelBadge";

type LevelLike = {
  min: number;
  label: string;
  color: string;
};

type LevelUpOverlayProps = {
  visible: boolean;
  from?: LevelLike | null;
  to?: LevelLike | null;
  onClose: () => void;
};

const LevelUpOverlay = ({ visible, from: fromLv, to: toLv, onClose }: LevelUpOverlayProps) => {
  const [showCta, setShowCta] = useState(false);
  useEffect(() => {
    if (!visible) {
      setShowCta(false);
      return;
    }
    const t = setTimeout(() => setShowCta(true), 1800);
    return () => clearTimeout(t);
  }, [visible]);
  if (!visible || !toLv) return null;
  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,.7)",
        zIndex: 300,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 24,
        animation: "lvlBg .3s ease both",
      }}
    >
      <div
        style={{
          background: T.bgCard,
          borderRadius: 24,
          padding: "36px 24px",
          textAlign: "center",
          width: "100%",
          maxWidth: 340,
          position: "relative",
          border: `1px solid ${toLv.color}44`,
          animation: "lvlCard .5s cubic-bezier(.16,1,.3,1) .1s both",
        }}
      >
        <div style={{ position: "absolute", top: "40%", left: "50%", pointerEvents: "none" }}>
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <div key={i} className={`conf conf${i}`} style={{ animationDelay: `${i * 0.07}s` }} />
          ))}
        </div>
        <div style={{ fontSize: 14, fontWeight: 700, color: T.textSub, letterSpacing: 0.8, textTransform: "uppercase", marginBottom: 16 }}>
          Aufgestiegen
        </div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 20, marginBottom: 20 }}>
          <div style={{ textAlign: "center", opacity: 0.5 }}>
            <LevelBadge pts={fromLv?.min || 0} size={48} />
            <div style={{ fontSize: 12, color: T.textSub, marginTop: 4 }}>{fromLv?.label}</div>
          </div>
          <div style={{ color: toLv.color }}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16">
              <line x1="5" y1="12" x2="19" y2="12" />
              <polyline points="13 6 19 12 13 18" />
            </svg>
          </div>
          <div style={{ textAlign: "center" }}>
            <LevelBadge pts={toLv.min} size={56} />
            <div style={{ fontSize: 13, fontWeight: 700, color: toLv.color, marginTop: 4 }}>{toLv.label}</div>
          </div>
        </div>
        <div className="sora" style={{ fontSize: 22, fontWeight: 800, marginBottom: 6 }}>
          Stark gemacht!
        </div>
        <div style={{ fontSize: 14, color: T.textSub, lineHeight: 1.6, marginBottom: 24 }}>Du bist aufgestiegen. Weiter so.</div>
        {showCta && (
          <div style={{ animation: "slideUp .38s cubic-bezier(.16,1,.3,1) both" }}>
            <Btn onClick={onClose}>Weiter</Btn>
          </div>
        )}
      </div>
    </div>
  );
};

export default LevelUpOverlay;
