import { useId } from "react";
import { Crown, Cupola, Ridge, Sprite } from "./art";
import { SkillPalace } from "./skill-palace";
import styles from "./arsenal.module.css";

/** Skills: the Hawa Mahal after dark, one window for each skill, with the projects trading on the street below. */
export function Arsenal() {
  const id = useId();
  return (
    <SkillPalace
      artId={id}
      crown={<Crown />}
      cupola={<Cupola className={styles.cupola} />}
      backdrop={
        <>
          <Sprite id={id} />
          <Ridge />
        </>
      }
    />
  );
}
