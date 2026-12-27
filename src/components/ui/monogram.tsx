import { useId } from "react";

/**
 * The mark: an R for Roy, built as a two-storey Jaipur gatehouse.
 * The bowl is a jharokha, its counter is the window, the leg stands beside the gate.
 * Paths are exported so the intro can fly through the window.
 */
export const MONOGRAM_BODY =
  "M4 72V27.5C4 22.8 5.9 20 9.6 19.4C9.6 13.6 12.8 10.1 17.6 10.3C19.4 6.9 23.1 5.5 26.4 6.3C28 5.3 28.7 3.6 29 1.5C29.3 3.6 30 5.3 31.6 6.3C34.9 5.5 38.6 6.9 40.4 10.3C45.2 10.1 48.4 13.6 48.4 19.4C52.1 20 54 22.8 54 27.5C54 35 50.8 40.2 45 43C48.6 52.6 53.6 62.4 62 72H45.6C40.4 65.6 37 59.4 35 52.6C34.8 50 33.2 49 31.2 49.3C30 48.7 29.3 47.6 29 46C28.7 47.6 28 48.7 26.8 49.3C24.8 49 23.2 50 23 52.6C20.8 52.9 19.6 54.3 19.6 57V72Z";
export const MONOGRAM_WINDOW =
  "M20 36.5V25C20 22.8 21 21.7 22.5 21.4C22.7 19 24.4 17.9 26.4 18.2C27.9 17.6 28.7 16.6 29 15C29.3 16.6 30.1 17.6 31.6 18.2C33.6 17.9 35.3 19 35.5 21.4C37 21.7 38 22.8 38 25V36.5Z";
/** Carved line that follows the arch, for large sizes. */
export const MONOGRAM_MOULDING =
  "M9 67.5V28C9 24.4 10.6 22.6 13.4 22.2C13.4 17.4 15.9 14.8 19.9 15C21.4 12.3 24.2 11.3 26.9 11.9C28.1 11.2 28.7 10.2 29 8.6C29.3 10.2 29.9 11.2 31.1 11.9C33.8 11.3 36.6 12.3 38.1 15C42.1 14.8 44.6 17.4 44.6 22.2C47.4 22.6 49 24.4 49 28C49 33.6 46.6 37.4 41.6 39.4C44.6 49.4 48.6 58.8 54.6 67.5";
/** Balcony openings under the window, and the line of the plinth. */
export const MONOGRAM_CUTS =
  [21.1, 24.6, 28.1, 31.6, 35.1]
    .map((x) => `M${x} 43V40.9q0-1.2 .9-1.7q.9 .5 .9 1.7V43Z`)
    .join("") + "M4 69.6H20V70.3H4ZM40 69.6H62V70.3H40Z";

interface Props {
  className?: string;
  /** Adds the carved moulding, balcony and plinth. Use from about 60px up. */
  detail?: boolean;
}

/**
 * Decorative: name the link or heading around it. Colour comes from currentColor.
 * To draw it on, animate stroke-dashoffset 1 to 0 on [data-mark="line"] and fade in [data-mark="fill"].
 */
export function Monogram({ className, detail = false }: Props) {
  const id = useId();
  return (
    <svg viewBox="2.6 0 60.8 73" className={className} fill="none" aria-hidden="true" focusable="false">
      {detail && (
        <mask id={id} maskUnits="userSpaceOnUse" x="0" y="0" width="66" height="73">
          <path d="M0 0H66V73H0Z" fill="white" />
          <path d={MONOGRAM_MOULDING} stroke="black" strokeWidth="0.75" />
          <path d={MONOGRAM_CUTS} fill="black" />
        </mask>
      )}
      <g mask={detail ? `url(#${id})` : undefined}>
        <path data-mark="fill" d={MONOGRAM_BODY + MONOGRAM_WINDOW} fill="currentColor" fillRule="evenodd" />
        <path data-mark="line" d={MONOGRAM_BODY} pathLength={1} stroke="currentColor" strokeWidth="0.7" />
        <path data-mark="line" d={MONOGRAM_WINDOW} pathLength={1} stroke="currentColor" strokeWidth="0.7" />
      </g>
    </svg>
  );
}
