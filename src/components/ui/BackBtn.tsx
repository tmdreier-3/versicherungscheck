import { T } from "../../styles/tokens";

type BackBtnProps = {
  onClick?: () => void;
};

const BackBtn = ({ onClick }: BackBtnProps) => (
  <button
    onClick={onClick}
    className="btn-p"
    style={{
      background: "none",
      border: "none",
      display: "flex",
      alignItems: "center",
      gap: 6,
      color: T.textSub,
      fontSize: 14,
      fontFamily: "inherit",
      padding: "4px 0",
    }}
  >
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="18" height="18">
      <polyline points="15 18 9 12 15 6" />
    </svg>
    Zurück
  </button>
);

export default BackBtn;
