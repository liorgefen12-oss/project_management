import type { ReactNode } from "react";
import UserInfo from "./userInfo";
import bookStack from "../pictures/icon-no-background.png";
import "../styles/ProjectHeader.css";

type AppHeaderProps = {
  children?: ReactNode;
};

// The user's info and log out button show only when someone is logged in (see UserInfo)
export default function AppHeader({ children }: AppHeaderProps) {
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
      <UserInfo />
    </header>
  );
}
