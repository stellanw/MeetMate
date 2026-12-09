import styled from "styled-components";
import Face from "@/Icons/Face";

/*
 * Avatar – profile picture, or a single X (one person) when there is none
 * (size "s": the first letter of the name instead).
 *   size  "s" (chips) | "m" (default, list rows) | "l" (profile header)
 * Plain <img>: pictures come from our own API with the session cookie,
 * which the Next.js image optimizer would not send.
 */
export default function Avatar({ src, name, size = "m" }) {
  return (
    <StyledAvatar $size={size}>
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt={name ? `Profilbild von ${name}` : ""} loading="lazy" />
      ) : size === "s" ? (
        /* too small for the X – the first letter reads better */
        <StyledInitial aria-hidden="true">{name?.trim()[0]?.toUpperCase()}</StyledInitial>
      ) : (
        <StyledFallback aria-hidden="true">
          <Face together={false} animated={false} />
        </StyledFallback>
      )}
    </StyledAvatar>
  );
}

const SIZES = {
  s: "var(--avatar-size-s)",
  m: "var(--avatar-size)",
  l: "var(--avatar-size-l)",
};

const StyledAvatar = styled.span`
  display: flex;
  flex-shrink: 0;
  width: ${({ $size }) => SIZES[$size]};
  height: ${({ $size }) => SIZES[$size]};
  overflow: hidden;
  background-color: var(--color-highlight);
  border: ${({ $size }) => ($size === "s" ? "var(--border-thin)" : "var(--border-medium)")} solid
    var(--color-text);
  border-radius: ${({ $size }) => ($size === "s" ? "var(--radius-s)" : "var(--radius-m)")};

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
`;

const StyledFallback = styled.span`
  display: flex;
  width: 100%;
  height: 100%;
  padding: var(--space-xs);
`;

const StyledInitial = styled.span`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  font-family: var(--font-label);
  font-size: var(--font-size-xs);
  line-height: 1;
`;
