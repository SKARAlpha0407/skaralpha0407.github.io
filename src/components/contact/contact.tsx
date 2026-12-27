"use client";
import { useRef } from "react";
import { gsap, SplitText, useGSAP } from "@/animations/gsap-config";
import { useSectionReveals } from "@/animations/scroll-animations";
import { ActionLink } from "@/components/ui/action-link";
import { site } from "@/data/site";
import { useMotionAllowed } from "@/hooks/use-motion-allowed";
import { cx } from "@/lib/utils";
import styles from "./contact.module.css";
import { CopyEmail } from "./copy-email";

const [mailbox = "", host = ""] = site.email.split("@");
const ADDRESS_ID = "email-address";

export function Contact() {
  const ref = useRef<HTMLElement>(null);
  const address = useRef<HTMLAnchorElement>(null);
  const motion = useMotionAllowed();
  useSectionReveals(ref);

  // Signature: each letter of the address comes up over its own horizon line.
  useGSAP(
    () => {
      const el = address.current;
      if (!el || !motion) return;
      const split = SplitText.create(el.querySelectorAll("[data-letters]"), { type: "chars", aria: "none" });
      const rules = el.querySelectorAll("[data-horizon]");
      const tl = gsap.timeline({
        scrollTrigger: { trigger: el, start: "top 82%", once: true },
        onComplete: () => split.revert(),
      });
      tl.from(rules, { clipPath: "inset(0 100% 0 0)", duration: 0.9, stagger: 0.12, clearProps: "clipPath" }, 0).from(
        split.chars,
        { yPercent: 118, duration: 1.05, stagger: { amount: 0.55 } },
        0.12,
      );
      return () => split.revert();
    },
    { scope: ref, dependencies: [motion], revertOnUpdate: true },
  );

  return (
    <section ref={ref} id="contact" data-hour="29.8" data-scene-window aria-labelledby="contact-title" className={cx("on-wall", styles.contact)}>
      <div className={styles.haze}>
        <div className="shell">
          <h2 id="contact-title" data-split className="display text-headline">
            The sun’s up. Let’s talk.
          </h2>

          <div className={styles.stage}>
            <a ref={address} href={`mailto:${site.email}`} aria-label={`Email ${site.email}`} className={cx("display", styles.email)}>
              <span id={ADDRESS_ID}>
                <span className={styles.line}>
                  <span className={styles.horizon} data-horizon />
                  <span className={styles.letters} data-letters>
                    {mailbox}
                  </span>
                </span>
                <span className={styles.line}>
                  <span className={styles.horizon} data-horizon />
                  <span className={styles.letters} data-letters>
                    <span className={styles.at}>@</span>
                    {host}
                  </span>
                </span>
              </span>
            </a>
            <div className={styles.copySlot} data-reveal>
              <CopyEmail email={site.email} addressId={ADDRESS_ID} />
            </div>
          </div>

          <div className={styles.foot}>
            <p className="text-lead max-w-[30ch] font-semibold" data-reveal>
              I live in {site.city}. {site.availability}
            </p>
            <ul className="flex flex-wrap gap-3" data-reveal>
              <li>
                <ActionLink href={site.linkedin} tone="ink">
                  Message me on LinkedIn
                </ActionLink>
              </li>
              <li>
                <ActionLink href={site.github} tone="ink">
                  See my code on GitHub
                </ActionLink>
              </li>
              {site.resume !== null && (
                <li>
                  <ActionLink href={site.resume} tone="ink" download prefetch={false}>
                    Download my resume
                  </ActionLink>
                </li>
              )}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
