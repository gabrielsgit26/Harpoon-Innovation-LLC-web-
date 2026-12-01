import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://harpooninnovation.com"),
  title: { default: "Harpoon Innovation | AI Training & Technical Talent", template: "%s | Harpoon Innovation" },
  description: "Connect with skilled AI training specialists and technical collaborators. Harpoon Innovation helps teams find the right people, build better workflows, and move forward with confidence.",
  keywords: ["AI training", "AI data annotation", "technical support", "AI evaluation", "software development", "Harpoon Innovation"],
  openGraph: { title: "Harpoon Innovation", description: "People, skills, and technical support for the AI era.", url: "https://harpooninnovation.com", siteName: "Harpoon Innovation", type: "website" },
  robots: { index: true, follow: true }
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
