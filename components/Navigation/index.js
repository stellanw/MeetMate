import { useRouter } from "next/router";
import styled from "styled-components";
import { FiCalendar, FiHome, FiList, FiPlus, FiUsers } from "react-icons/fi";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Layout";
import useMates from "@/utils/useMates";

/*
 * Bottom tab bar – square icon tabs, "+" in the middle fills the free space,
 * every tab always does the same.
 * The tab of the current page is shown pressed (aria-current).
 * Open mate requests show as a number on the mates tab.
 */
const TABS = [
  { href: "/", label: "Startseite", icon: <FiHome /> },
  { href: "/aktivitaeten", label: "Meine Aktivitäten", icon: <FiList /> },
  { create: true, label: "Neue Aktivität", icon: <FiPlus /> },
  { href: "/mates", label: "Meine Mates", icon: <FiUsers />, countsRequests: true },
  { href: "/kalender", label: "Kalender", icon: <FiCalendar /> },
];

export default function Navigation({ onCreateClick }) {
  const { pathname } = useRouter();
  const { data: mates } = useMates();
  const requestCount = mates?.incoming?.length ?? 0;

  return (
    <StyledNavigation aria-label="Hauptnavigation">
      <StyledNavInner>
        {TABS.map(({ href, create, label, icon, countsRequests }) =>
          create ? (
            <Button
              key={label}
              onClick={onCreateClick}
              $fill
              aria-label={label}
            >
              {icon}
            </Button>
          ) : (
            <ButtonLink
              key={label}
              href={href}
              $square
              aria-label={
                countsRequests && requestCount > 0
                  ? `${label} (${requestCount} neue Anfragen)`
                  : label
              }
              aria-current={isCurrent(pathname, href) ? "page" : undefined}
            >
              {icon}
              {countsRequests && requestCount > 0 && (
                <StyledCount aria-hidden="true">{requestCount}</StyledCount>
              )}
            </ButtonLink>
          )
        )}
      </StyledNavInner>
    </StyledNavigation>
  );
}

/* a section counts as current on its sub pages too (/mates/123) */
function isCurrent(pathname, href) {
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}

/* number in the top right corner of a tab */
const StyledCount = styled.span`
  position: absolute;
  top: calc(-1 * var(--count-badge-size) / 2);
  right: calc(-1 * var(--count-badge-size) / 2);
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: var(--count-badge-size);
  height: var(--count-badge-size);
  padding-inline: var(--space-xs);
  font-size: var(--font-size-xs);
  background-color: var(--color-alert);
  border: var(--border-medium) solid var(--color-text);
  border-radius: var(--count-badge-size);
`;

const StyledNavigation = styled.nav`
  position: fixed;
  inset: auto 0 0 0;
  z-index: var(--z-nav);
  background-color: var(--color-bg);
`;

const StyledNavInner = styled(Container)`
  display: flex;
  gap: var(--space-s);
  padding-block: var(--space-m);
  border-top: var(--border-thin) solid var(--color-text);
`;
