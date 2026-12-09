import styled from "styled-components";
import Face from "@/Icons/Face";

/*
 * Avatar – profile picture, or a single X (one person) when there is none.
 *   size  "m" (default, list rows) | "l" (profile header)
 * Plain <img>: pictures come from our own API with the session cookie,
 * which the Next.js image optimizer would not send.
 */
export default function Avatar({ src, name, size = "m" }) {
  return (
    <StyledAvatar $size={size}>
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt={name ? `Profilbild von ${name}` : ""} loading="lazy" />
      ) : (
        <StyledFallback aria-hidden="true">
          <Face together={false} animated={false} />
        </StyledFallback>
      )}
    </StyledAvatar>
  );
}

const StyledAvatar = styled.span`
  display: flex;
  flex-shrink: 0;
  width: ${({ $size }) => ($size === "l" ? "var(--avatar-size-l)" : "var(--avatar-size)")};
  height: ${({ $size }) => ($size === "l" ? "var(--avatar-size-l)" : "var(--avatar-size)")};
  overflow: hidden;
  background-color: var(--color-highlight);
  border: var(--border-medium) solid var(--color-text);
  border-radius: var(--radius-m);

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
