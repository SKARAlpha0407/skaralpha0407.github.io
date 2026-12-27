"use client";
import { useSyncExternalStore } from "react";
import { motionAllowed, subscribeMotion } from "@/lib/motion-preference";

/** False on the server and for the first client render, so content is never hidden waiting for motion. */
export const useMotionAllowed = (): boolean => useSyncExternalStore(subscribeMotion, motionAllowed, () => false);
