import { Mukta, Rajdhani, Rozha_One } from "next/font/google";

/* Three families from Indian type foundries, all with Devanagari siblings. */
export const rozha = Rozha_One({ weight: "400", subsets: ["latin"], variable: "--font-rozha", display: "swap" });
export const mukta = Mukta({ weight: ["400", "600"], subsets: ["latin"], variable: "--font-mukta", display: "swap" });
export const rajdhani = Rajdhani({ weight: ["600", "700"], subsets: ["latin"], variable: "--font-rajdhani", display: "swap" });
