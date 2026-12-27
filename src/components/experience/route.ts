/** The way through the painting: down from the sun, through one city gate for each month, to the lake. */
export const SHEET = { width: 800, height: 2140, border: 36 } as const;
export const VIEW_BOX = `${-SHEET.border} ${-SHEET.border} ${SHEET.width + SHEET.border * 2} ${SHEET.height + SHEET.border * 2}`;

/** y never goes back up, so every height on the sheet has exactly one point on the route. */
export const ROUTE =
  "M400 300C400 350 575 325 575 400V520C575 660 235 660 235 830V950C235 1110 575 1130 575 1350V1480C575 1590 225 1560 225 1690V1800C225 1920 548 1850 548 1978";

export const ROUTE_TOP = 300;
export const ROUTE_END = { x: 548, y: 1978 } as const;

/** Where each gate stands, in the order the route reaches them. */
export const GATES = [
  { x: 575, base: 510 },
  { x: 235, base: 945 },
  { x: 575, base: 1475 },
  { x: 225, base: 1795 },
] as const;
