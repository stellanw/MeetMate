import styled from "styled-components";
import Face from "./Face";

/*
 * MeetMate logo
 * -------------
 * The Face (XX + smile) on white, like the join badge – the brand mark.
 * Same size, border and radius as a button, but deliberately no shadow:
 * it is the brand, not a control (even though it links home).
 *   size      "m" (header) | "l" (login page)
 *   together  false → one X (the login page animates it to XX)
 */
export default function Logo({ size = "m", together = true }) {
  return (
    <StyledLogo aria-hidden="true" $size={size}>
      <Face together={together} />
    </StyledLogo>
  );
}

const StyledLogo = styled.span`
  display: inline-flex;
  flex-shrink: 0;
  width: ${({ $size }) => ($size === "l" ? "var(--hero-logo-size)" : "var(--logo-size)")};
  height: ${({ $size }) => ($size === "l" ? "var(--hero-logo-size)" : "var(--logo-size)")};
  color: var(--color-text);
  background-color: var(--color-highlight);
  border: var(--border-medium) solid currentColor;
  border-radius: var(--radius-m);
`;
