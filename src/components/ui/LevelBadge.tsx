import { getLevel } from "../../utils/insurance";

type LevelBadgeProps = {
  pts: number;
  size?: number;
};

const LevelBadge = ({ pts, size = 56 }: LevelBadgeProps) => {
  const lv = getLevel(pts);
  const S = size;
  const shieldPath = "M12 2L4 5.5V12c0 5.25 3.5 8.75 8 10 4.5-1.25 8-4.75 8-10V5.5L12 2z";
  return (
    <svg width={S} height={S} viewBox="0 0 24 24">
      <defs>
        <radialGradient id={`sg${lv.key}`} cx="50%" cy="30%" r="70%">
          <stop offset="0%" stopColor={lv.color} stopOpacity=".3" />
          <stop offset="100%" stopColor={lv.color} stopOpacity=".05" />
        </radialGradient>
      </defs>
      <path d={shieldPath} fill={`url(#sg${lv.key})`} stroke={lv.color} strokeWidth="1.2" />
      <text x="12" y="14.5" textAnchor="middle" fontSize="7" fontWeight="800" fill={lv.color} fontFamily="system-ui">
        {lv.label[0]}
      </text>
    </svg>
  );
};

export default LevelBadge;
