import { useState } from "react";
import { Collapse, Group } from "@mantine/core";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faQuestionCircle,
  faUser,
  faUserXmark,
} from "@fortawesome/free-solid-svg-icons";

import classes from "./Header.module.css";
import { SearchInput } from "./SearchInput";
import { MenuDropDownItem } from "./MenuDropDownItem";
import { HELP_ITEMS } from "./HelpDropDown";
import { useLoginItems } from "./LoginDropdown";
import { useVBPLocale, SUPPORTED_LOCALE } from "../I18n/VBPIntlProvider";

/** Icon row of the burger menu: tapping an icon expands its panel below. */
export function BurgerIcons() {
  const [open, setOpen] = useState<string | null>(null);
  const [locale, setLocale] = useVBPLocale();
  const { isAuthenticated, authState, items: loginMenuItems } = useLoginItems();

  // Test ids differ from the desktop menu's, which is in the page too
  const rows = (
    items: typeof loginMenuItems | typeof HELP_ITEMS,
    testIdPrefix?: string,
  ) =>
    items.flatMap((item) =>
      item
        ? [
            <MenuDropDownItem
              key={item.id}
              plain
              testId={testIdPrefix && `${testIdPrefix}-${item.id}`}
              {...item}
            />,
          ]
        : [],
    );

  const panels: Record<string, React.ReactNode> = {
    help: rows(HELP_ITEMS),
    login: rows(loginMenuItems, "burger-auth"),
    language: [
      { value: SUPPORTED_LOCALE.NL, label: "Nederlands" },
      { value: SUPPORTED_LOCALE.EN, label: "English" },
    ].map(({ value, label }) => (
      <div
        key={label}
        className={classes.menuDropDownItem}
        onClick={() => setLocale(value)}
      >
        <a className={classes.menuDropDownLink}>{label}</a>
      </div>
    )),
  };

  const toggle = (id: string) => setOpen((prev) => (prev === id ? null : id));

  return (
    <>
      <Group className={classes.burgerIcons} gap={0} grow wrap="nowrap">
        <SearchInput expandRight />
        <a
          className={`${classes.menuLink} ${classes.iconLink}`}
          onClick={() => toggle("help")}
        >
          <FontAwesomeIcon icon={faQuestionCircle} />
        </a>
        <a
          className={`${classes.menuLink} ${classes.iconLink} ${classes.LanguageDropDownTarget} ${isAuthenticated ? classes.loggedIn : classes.loggedOut}`}
          onClick={() => toggle("login")}
          data-testid="burger-auth-menu"
          data-auth-state={authState}
        >
          <FontAwesomeIcon icon={isAuthenticated ? faUser : faUserXmark} />
        </a>
        <a
          className={`${classes.menuLink} ${classes.iconLink} ${classes.LanguageDropDownTarget}`}
          onClick={() => toggle("language")}
        >
          {locale}
        </a>
      </Group>
      <Collapse in={open !== null}>
        {/* ponytail: border on an inner div so it's clipped when collapsed */}
        <div className={classes.burgerPanel}>{open && panels[open]}</div>
      </Collapse>
    </>
  );
}
