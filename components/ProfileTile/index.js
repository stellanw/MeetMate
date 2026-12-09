import styled from "styled-components";
import { Card } from "@/components/ui/Card";

/*
 * ProfileTile – one function on the profile page (picture, name, …).
 * Clickable card: icon + label, below it what is set right now
 * (value as text, or children for anything else).
 *   $variant  "alert" → red tile (delete account)
 *   $wide     spans both columns of the TileGrid
 */
export default function ProfileTile({ icon, label, value, onClick, $variant, $wide, children }) {
  return (
    <StyledTile
      as="button"
      type="button"
      onClick={onClick}
      $interactive
      $variant={$variant}
      $wide={$wide}
    >
      <StyledLabel>
        {icon}
        {label}
      </StyledLabel>
      {children ?? (value && <StyledValue>{value}</StyledValue>)}
    </StyledTile>
  );
}

export const TileGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--space-m);
`;

const StyledTile = styled(Card)`
  grid-column: ${({ $wide }) => ($wide ? "1 / -1" : "auto")};
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--space-s);
  min-height: var(--card-height);
  padding: var(--space-m);
  font: inherit;
  color: var(--color-text);
  text-align: left;
  background-color: ${({ $variant }) =>
    $variant === "alert" ? "var(--color-alert)" : "var(--color-bg)"};
  cursor: pointer;
`;

const StyledLabel = styled.span`
  display: flex;
  align-items: center;
  gap: var(--space-s);
  font-family: var(--font-label);
  font-weight: var(--font-weight-title);

  svg {
    width: var(--icon-m);
    height: var(--icon-m);
    flex-shrink: 0;
  }
`;

/* current value, at most two lines */
const StyledValue = styled.span`
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  overflow: hidden;
  font-size: var(--font-size-xs);
  color: var(--color-text-muted);
  overflow-wrap: anywhere;
`;
