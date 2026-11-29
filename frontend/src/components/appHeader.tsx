import type { ReactNode } from "react";
import UserInfo from "./userInfo";
import bookStack from "../pictures/icon-no-background.png";
import "../styles/ProjectHeader.css";

type AppHeaderProps = {
  onLogout?: () => void;
  disabled?: boolean;
  children?: ReactNode;
};

export default function AppHeader({
  onLogout,
  disabled = false,
  children,
}: AppHeaderProps) {
  return (
    <header className="project-header">
      <h1 className="project-header__title">
        Library Projects Management
        <img
          className="project-header__icon"
          src={bookStack}
          alt=""
          width={48}
          height={48}
        />
      </h1>
      {children}
      {onLogout && <UserInfo onLogout={onLogout} disabled={disabled} />}
    </header>
  );
}
