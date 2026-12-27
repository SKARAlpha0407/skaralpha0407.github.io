/** An invented catalogue. None of these are real products. */
export const TASKS = ["Writing", "Audio", "Images", "Documents", "Data", "Support"] as const;
export const PRICES = ["Free", "Freemium", "Paid"] as const;
export type Task = (typeof TASKS)[number];
export type Price = (typeof PRICES)[number];

export interface Tool {
  name: string;
  task: Task;
  price: Price;
  text: string;
}

export const CATALOGUE: readonly Tool[] = [
  { name: "Minute Keeper", task: "Audio", price: "Freemium", text: "Joins a meeting, transcribes the recording and writes notes with decisions and owners." },
  { name: "Plain Transcript", task: "Audio", price: "Free", text: "Transcribes an audio recording to text with a time stamp on every line." },
  { name: "Subtitle Desk", task: "Audio", price: "Paid", text: "Writes subtitles for video and translates them into forty languages." },
  { name: "Quiet Room", task: "Audio", price: "Freemium", text: "Removes background noise and echo from a voice recording." },
  { name: "Second Voice", task: "Audio", price: "Paid", text: "Reads a script aloud in a natural voice for narration and training video." },
  { name: "Total Finder", task: "Documents", price: "Paid", text: "Scans invoices and receipts, then extracts the total, tax and supplier." },
  { name: "Clause Lamp", task: "Documents", price: "Paid", text: "Reviews a contract and highlights each clause that carries risk." },
  { name: "Long Read", task: "Documents", price: "Freemium", text: "Summarises long PDF reports and answers questions about each page." },
  { name: "Form Reader", task: "Documents", price: "Free", text: "Extracts handwritten fields from scanned forms into a spreadsheet." },
  { name: "Folder Sorter", task: "Documents", price: "Free", text: "Sorts scanned documents into folders by type and date." },
  { name: "First Draft", task: "Writing", price: "Freemium", text: "Drafts blog posts from an outline and keeps the tone of earlier posts." },
  { name: "Red Pencil", task: "Writing", price: "Free", text: "Corrects grammar and spelling and explains every correction." },
  { name: "Shelf Copy", task: "Writing", price: "Paid", text: "Writes product descriptions for an online shop from a list of features." },
  { name: "Reply Starter", task: "Writing", price: "Freemium", text: "Drafts a polite email reply from three bullet points." },
  { name: "Cut Clean", task: "Images", price: "Free", text: "Removes the background from product photos and leaves a clean edge." },
  { name: "Wide Frame", task: "Images", price: "Paid", text: "Extends a photo beyond its frame to fit a banner." },
  { name: "Sketch Up Close", task: "Images", price: "Freemium", text: "Generates illustrations from a text prompt in a chosen style." },
  { name: "Old Album", task: "Images", price: "Freemium", text: "Restores faded family photos and repairs scratches." },
  { name: "Ask the Table", task: "Data", price: "Freemium", text: "Answers questions about a spreadsheet and draws the chart." },
  { name: "Odd One Out", task: "Data", price: "Paid", text: "Finds anomalies in sales data and sends an alert." },
  { name: "Row Repair", task: "Data", price: "Free", text: "Cleans duplicate rows and missing values in a spreadsheet." },
  { name: "Next Month", task: "Data", price: "Paid", text: "Forecasts demand for each product from past sales." },
  { name: "Front Desk", task: "Support", price: "Paid", text: "Answers customer questions in chat from your help pages." },
  { name: "Ticket Tide", task: "Support", price: "Freemium", text: "Sorts support tickets by urgency and drafts a reply to the customer." },
];

/** The last one finds nothing on purpose. */
export const EXAMPLES = ["Turn a meeting recording into notes", "Pull the totals out of scanned invoices", "Book a cheap flight to Goa"] as const;
