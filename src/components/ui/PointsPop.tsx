import { T } from "../../styles/tokens";

type PointsPopProps = {
  text: string;
  visible: boolean;
};

const PointsPop = ({ text, visible }: PointsPopProps) =>
  visible ? (
    <div
      style={{
        position: "fixed",
        top: "20%",
        left: "50%",
        zIndex: 200,
        pointerEvents: "none",
        background: T.success,
        color: T.text,
        padding: "8px 22px",
        borderRadius: 99,
        fontSize: 15,
        fontWeight: 800,
        fontFamily: "'Sora',system-ui",
        boxShadow: `0 4px 20px ${T.success}55`,
        animation: "pointsFloat 1.8s cubic-bezier(.16,1,.3,1) forwards",
      }}
    >
      {text}
    </div>
  ) : null;

export default PointsPop;
