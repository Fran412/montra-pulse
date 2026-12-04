import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = { title: "Montra Pulse | Montra Market Intelligence", description: "Explore token markets and trading activity on Montra." };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="en"><body>{children}</body></html>; }
