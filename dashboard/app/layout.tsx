import type { Metadata } from "next";
import "./globals.css";
import Link from "next/link";
import Auth from "@/components/Auth";

export const metadata: Metadata = {
  title: "AI Support Dashboard",
  description: "Multi-agent customer support",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <nav className="nav">
          <Link href="/chat">Chat</Link>
          <Link href="/tickets">Tickets</Link>
          <Link href="/admin">Admin</Link>
          <Auth />
        </nav>
        <main className="main">{children}</main>
      </body>
    </html>
  );
}
