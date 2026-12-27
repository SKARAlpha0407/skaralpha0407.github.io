/**
 * An invented meeting about an imaginary shop website, and the arithmetic of
 * cutting it into overlapping chunks. Double brackets mark the words the
 * pretend speech model was unsure of.
 */
const MEETING = `
Thanks for joining. Let's go through what the new shop website has to do.
The old site is hard to update. We want a new home page, product pages and a checkout.
How many products will be there on the first day?
About [[fifteen]] to begin with, and more once the season starts.
Who writes the descriptions and takes the photos?
We take the photos. The descriptions should come from you, in English and Hindi.
How should people be able to pay?
By card, by UPI, and cash on [[the livery]] for nearby orders.
Do customers need accounts?
Not at first. Let them order as a guest. We can add accounts later.
What happens on your side when an order comes in?
We get an email, somebody packs it, and the customer gets a message when it leaves.
Should stock go down by itself when something sells?
Yes. Last year we sold things we did not have, and that was a bad week.
When does it need to be live?
Before the festival sale, so the [[ninth]] of October at the latest.
Then the design has to be agreed by the end of August, with two rounds of changes.
Two rounds is fine. My brother will want to see it as well.
After launch, who keeps it running?
We can change prices and text ourselves. For anything else we would like three months of support.
Good. I will write this up and send you a draft to check.`;

export interface Range {
  start: number;
  /** One past the last word. */
  end: number;
}

export const WORDS: readonly string[] = [];
export const UNSURE: ReadonlySet<number> = new Set();
/** Sentences as ranges of words. */
export const SENTENCES: readonly Range[] = [];
{
  const words = WORDS as string[];
  let unsure = false;
  let start = 0;
  for (const raw of MEETING.trim().split(/\s+/)) {
    if (raw.startsWith("[[")) unsure = true;
    if (unsure) (UNSURE as Set<number>).add(words.length);
    if (raw.includes("]]")) unsure = false;
    const word = raw.replace(/\[\[|\]\]/g, "");
    words.push(word);
    if (/[.?!]$/.test(word)) {
      (SENTENCES as Range[]).push({ start, end: words.length });
      start = words.length;
    }
  }
}

export function chunk(total: number, size: number, overlap: number): Range[] {
  const chunks: Range[] = [];
  for (let start = 0; ; start += size - overlap) {
    const end = Math.min(start + size, total);
    chunks.push({ start, end });
    if (end === total) return chunks;
  }
}

/** Sentences that no single chunk holds from beginning to end. */
export const cutSentences = (chunks: readonly Range[]): Range[] =>
  SENTENCES.filter((s) => !chunks.some((c) => c.start <= s.start && c.end >= s.end));

export const textOf = ({ start, end }: Range): string => WORDS.slice(Math.max(0, start), end).join(" ");

export interface DraftLine {
  id: string;
  label: string;
  text: string;
  /** Present when the speech model was unsure: what to ask yourself before accepting it. */
  doubt?: string;
}

export const DRAFT: readonly DraftLine[] = [
  { id: "pages", label: "Pages", text: "A new home page, product pages and a checkout." },
  { id: "products", label: "Products", text: "About fifteen products at launch, with more to follow.", doubt: "Was that fifteen, or fifty?" },
  { id: "content", label: "Content", text: "Product descriptions in English and Hindi. The client supplies the photos." },
  { id: "payment", label: "Payment", text: "Card, UPI, and cash on the livery for nearby orders.", doubt: "“Cash on the livery” may be a mishearing." },
  { id: "orders", label: "Orders", text: "Guest checkout. Stock goes down with each sale. Customers get a message when an order leaves." },
  { id: "deadline", label: "Deadline", text: "Live by the ninth of October, before the festival sale.", doubt: "Was that the ninth, or the nineteenth?" },
  { id: "design", label: "Design", text: "Agreed by the end of August, with two rounds of changes." },
  { id: "support", label: "Support", text: "Three months of support after launch." },
];
