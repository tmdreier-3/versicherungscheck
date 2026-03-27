import { T } from "../../styles/tokens";

type CardProps = {
  children: React.ReactNode;
  style?: React.CSSProperties;
  cls?: string;
};

const Card = ({ children, style = {}, cls = "" }: CardProps) => (
  <div
    className={cls}
    style={{ background: T.bgCard, borderRadius: 16, border: `1px solid ${T.border}`, padding: "16px", ...style }}
  >
    {children}
  </div>
);

export default Card;
