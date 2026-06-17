import type { Metadata } from "next";
import "./styles.css";

export const metadata: Metadata = {
  title: "Companion Admin",
  description: "Admin console for Companion Marketplace MVP",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
