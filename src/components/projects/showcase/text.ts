export { cx } from "@/lib/utils";

/** Up to and including the first full stop that ends a sentence. */
export const firstSentence = (text: string): string => /^.*?[.!?](?=\s|$)/.exec(text)?.[0] ?? text;
