import styled, { css } from "styled-components";
import { categoryColor } from "@/utils/categories";

/*
 * Chip – small labelled tag, colored by activity category (interests).
 *   Chip        static, part of a profile
 *   ChipButton  toggle in a form: pressed = category color, clickable = shadow
 *   PersonChip  picture + name (who is in); as="button" for your own, removable one
 */
const chipStyles = css`
  display: inline-flex;
  align-items: center;
  height: var(--field-height);
  padding: 0 var(--space-s);
  font-family: var(--font-label);
  font-size: var(--font-size-s);
  color: var(--color-text);
  border: var(--border-medium) solid var(--color-text);
  border-radius: var(--radius-s);
`;

export const Chip = styled.li`
  ${chipStyles}
  background-color: ${({ $category }) => categoryColor($category)};
`;

export const ChipButton = styled.button.attrs({ type: "button" })`
  ${chipStyles}
  background-color: ${({ $category, "aria-pressed": pressed }) =>
    pressed ? categoryColor($category) : "var(--color-bg)"};
  box-shadow: var(--shadow-s);
  cursor: pointer;
  transition: box-shadow var(--transition-fast);

  &:active {
    box-shadow: none;
  }
`;

export const ChipList = styled.ul`
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-s);
`;

export const PersonChip = styled.li`
  ${chipStyles}
  gap: var(--space-xs);
  padding-left: var(--space-xs);
  background-color: var(--color-highlight);

  svg {
    width: var(--icon-s);
    height: var(--icon-s);
  }
`;

/* your own chip: tap to leave – clickable, so it gets the shadow */
export const PersonChipButton = styled(PersonChip).attrs({ as: "button", type: "button" })`
  box-shadow: var(--shadow-s);
  cursor: pointer;
  transition: box-shadow var(--transition-fast);

  &:active {
    box-shadow: none;
  }
`;
