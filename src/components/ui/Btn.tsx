import { T } from "../../styles/tokens";

type BtnProps = {
  children: React.ReactNode;
  onClick?: () => void;
  secondary?: boolean;
  disabled?: boolean;
  pulse?: boolean;
  style?: React.CSSProperties;
};

const Btn = ({ children, onClick, secondary = false, disabled = false, pulse = false, style = {} }: BtnProps) => (
  <button
    onClick={onClick}
    disabled={disabled}
    className="btn-p"
    style={{
      width: "100%",
      height: 48,
      borderRadius: 12,
      border: secondary ? `1px solid ${T.border}` : "none",
      background: disabled ? "#1A2540" : secondary ? T.bgCard2 : T.primary,
      color: disabled ? T.textHint : secondary ? T.textSub : T.text,
      fontFamily: "'Plus Jakarta Sans',system-ui",
      fontSize: 15,
      fontWeight: 700,
      animation: pulse ? "ctaIdle 5s ease-in-out 2s infinite" : "none",
      ...style,
    }}
  >
    {children}
  </button>
);

export default Btn;
