import { useRouter } from "next/router";
import useSWR from "swr";
import { useSession } from "next-auth/react";
import { format } from "date-fns";
import styled from "styled-components";
import { FiCalendar, FiHome, FiList, FiPlus, FiUsers } from "react-icons/fi";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Layout";
import useMates from "@/utils/useMates";
import { isParticipant } from "@/utils/participation";

/*
 * Bottom tab bar – square icon tabs, "+" in the middle fills the free space,
 * every tab always does the same.
 * The tab of the current page is shown pressed (aria-current).
 * Numbers on tabs (red circle):
 *   mates     open mate requests
 *   calendar  activities today you take part in
 */
const TABS = [
  { href: "/", label: "Startseite", icon: <FiHome /> },
  { href: "/aktivitaeten", label: "Meine Aktivitäten", icon: <FiList /> },
  { create: true, label: "Neue Aktivität", icon: <FiPlus /> },
  { href: "/mates", label: "Meine Mates", icon: <FiUsers />, count: "requests" },
  { href: "/kalender", label: "Kalender", icon: <FiCalendar />, count: "today" },
];

export default function Navigation({ onCreateClick }) {
  const { pathname } = useRouter();
  const counts = useTabCounts();

  return (
    <StyledNavigation aria-label="Hauptnavigation">
      <StyledNavInner>
        {TABS.map(({ href, create, label, icon, count }) =>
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
              aria-label={counts[count] ? `${label} (${COUNT_TEXT[count](counts[count])})` : label}
              aria-current={isCurrent(pathname, href) ? "page" : undefined}
            >
              {icon}
              {counts[count] > 0 && (
                <StyledCount aria-hidden="true">{counts[count]}</StyledCount>
              )}
            </ButtonLink>
          )
        )}
      </StyledNavInner>
    </StyledNavigation>
  );
}

const COUNT_TEXT = {
  requests: (n) => (n === 1 ? "1 neue Anfrage" : `${n} neue Anfragen`),
  today: (n) => (n === 1 ? "heute 1 Aktivität" : `heute ${n} Aktivitäten`),
};

function useTabCounts() {
  const { data: session } = useSession();
  const { data: mates } = useMates();
  // same request as home and calendar – SWR shares the data
  const { data: activities } = useSWR(session ? "/api/activities" : null);
  const today = format(new Date(), "yyyy-MM-dd");
  const userId = session?.user?.id;

  return {
    requests: mates?.incoming?.length ?? 0,
    today: Array.isArray(activities)
      ? activities.filter(
          (activity) => activity.date === today && isParticipant(activity, userId)
        ).length
      : 0,
  };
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
