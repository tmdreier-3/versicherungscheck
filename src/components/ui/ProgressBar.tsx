import { useEffect, useState } from "react";
import { T } from "../../styles/tokens";

type ProgressBarProps = {
  pct: number;
  color?: string;
  height?: number;
  delay?: number;
};

const ProgressBar = ({ pct, color = T.primary, height = 4, delay = 0 }: ProgressBarProps) => {
  const [w, setW] = useState(0);
  useEffect(() => {
    const t = setTimeout(() => setW(pct), delay);
    return () => clearTimeout(t);
  }, [pct, delay]);
  return (
    <div style={{ height, background: `${T.border}`, borderRadius: 99, overflow: "hidden" }}>
      <div
        style={{
          height: "100%",
          width: `${w}%`,
          background: color,
          borderRadius: 99,
          transition: `width 700ms cubic-bezier(.16,1,.3,1)`,
        }}
      />
    </div>
  );
};

export default ProgressBar;
