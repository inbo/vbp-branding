import { Divider, Menu } from "@mantine/core";

import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faBell,
  faFlag,
  faIdBadge,
  faListCheck,
  faMap,
  faPalette,
  faRightFromBracket,
  faRightToBracket,
  faUser,
  faUserXmark,
} from "@fortawesome/free-solid-svg-icons";
import classes from "./Header.module.css";

import { MenuDropDownItem } from "./MenuDropDownItem";
import { useVBPAuth } from "../auth/VBPAuthProvider";
import { loginArgsForClick } from "../auth/auth-client";

/** The colour scheme lives in the browser: for everyone, logged in or not */
const colorsItem = { id: "colors", url: "/my-profile/colors.html", icon: faPalette };

const loginItems = (
  isAuthenticated: boolean,
  userId: string | null,
  onAuthClick: React.MouseEventHandler<HTMLButtonElement>,
) =>
  isAuthenticated
    ? [
        { id: "my-profile", url: "/my-profile.html", icon: faIdBadge },
        colorsItem,
        null,
        { id: "my-lists", url: "/lists/my-lists", icon: faListCheck },
        {
          id: "my-annotation",
          url: `/biocache-hub/occurrences/search/?q=*:*&fq=assertion_user_id:%22${userId}%22`,
          icon: faFlag,
        },
        { id: "my-alerts", url: "/alerts/", icon: faBell },
        { id: "my-analysis", url: "/spatial-hub/?tool=log", icon: faMap },
        null,
        { id: "logout", onClick: onAuthClick, icon: faRightFromBracket },
      ]
    : [{ id: "login", onClick: onAuthClick, icon: faRightToBracket }, colorsItem];

/**
 * Auth state and the login/logout menu entries, straight from the auth context.
 * Must be rendered inside a `VBPAuthProviderWrapper`.
 */
export function useLoginItems() {
  const { isAuthenticated, isLoading, login, logout, userId } = useVBPAuth();
  return {
    isAuthenticated,
    /** Shared with the portal banner, for the e2e tests */
    authState: isLoading
      ? "loading"
      : isAuthenticated
        ? "signed-in"
        : "signed-out",
    items: loginItems(
      isAuthenticated,
      userId,
      (event) =>
        void (isAuthenticated ? logout() : login(loginArgsForClick(event))),
    ),
  };
}

export function LoginDropDown() {
  const { isAuthenticated, authState, items } = useLoginItems();
  return (
    <Menu
      trigger="hover"
      transitionProps={{ exitDuration: 0 }}
      withinPortal
      position="bottom-start"
      offset={1}
    >
      <Menu.Target>
        <a
          href="#"
          className={`${classes.menuLink} ${classes.iconLink} ${classes.LanguageDropDownTarget} ${isAuthenticated ? classes.loggedIn : classes.loggedOut}`}
          onClick={(event) => event.preventDefault()}
          data-testid="auth-menu"
          data-auth-state={authState}
        >
          <FontAwesomeIcon
            className={classes.loginUserIcon}
            icon={isAuthenticated ? faUser : faUserXmark}
          />
        </a>
      </Menu.Target>
      <Menu.Dropdown
        className={`${classes.dropDown} ${classes.LanguageDropDown}`}
      >
        {items.map((item, i) =>
          item ? (
            <MenuDropDownItem
              key={item.id}
              testId={`auth-${item.id}`}
              {...item}
            />
          ) : (
            <Divider key={`divider-${i}`} />
          ),
        )}
      </Menu.Dropdown>
    </Menu>
  );
}
