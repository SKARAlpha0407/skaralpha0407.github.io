import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { MotionProvider } from "@/components/layout/motion-provider";
import { ArchDefs } from "@/components/ui/arch-defs";
import { site } from "@/data/site";
import { mukta, rajdhani, rozha } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: site.title, template: `%s | ${site.name}` },
  description: site.description,
};
export const viewport: Viewport = { themeColor: "#12081c", colorScheme: "dark" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-IN" className={`${rozha.variable} ${mukta.variable} ${rajdhani.variable}`} suppressHydrationWarning>
      <body>
        <ArchDefs />
        <MotionProvider>{children}</MotionProvider>
      </body>
    </html>
  );
}
