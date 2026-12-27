/**
 * The jharokha shape, once per page. A cusped (multifoil) arch in
 * objectBoundingBox units, so it fits any element it clips.
 */
export const JHAROKHA =
  "M0 1V.36C0 .31 .03 .285 .075 .275C.07 .22 .11 .175 .175 .172C.18 .12 .235 .085 .3 .092C.33 .05 .4 .035 .445 .045C.475 .035 .49 .02 .5 0C.51 .02 .525 .035 .555 .045C.6 .035 .67 .05 .7 .092C.765 .085 .82 .12 .825 .172C.89 .175 .93 .22 .925 .275C.97 .285 1 .31 1 .36V1Z";
export const JHAROKHA_WIDE =
  "M0 1V.3C0 .25 .015 .225 .045 .22C.042 .165 .065 .13 .11 .13C.115 .085 .16 .055 .215 .062C.25 .03 .34 .022 .42 .03C.46 .03 .485 .018 .5 0C.515 .018 .54 .03 .58 .03C.66 .022 .75 .03 .785 .062C.84 .055 .885 .085 .89 .13C.935 .13 .958 .165 .955 .22C.985 .225 1 .25 1 .3V1Z";

export function ArchDefs() {
  return (
    <svg width="0" height="0" aria-hidden="true" focusable="false" style={{ position: "absolute" }}>
      <defs>
        <clipPath id="jharokha" clipPathUnits="objectBoundingBox">
          <path d={JHAROKHA} />
        </clipPath>
        <clipPath id="jharokha-wide" clipPathUnits="objectBoundingBox">
          <path d={JHAROKHA_WIDE} />
        </clipPath>
      </defs>
    </svg>
  );
}
