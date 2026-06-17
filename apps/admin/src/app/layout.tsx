import type { Metadata } from "next";
import { PwaRegistration } from "./pwa-registration";
import "./styles.css";

export const metadata: Metadata = {
  applicationName: "Companion Admin",
  title: "Companion Admin",
  description: "Admin console for Companion Marketplace MVP",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: "/admin-icon.svg",
    apple: "/admin-icon-192.png",
  },
  appleWebApp: {
    capable: true,
    title: "Companion Admin",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ko">
      <body>
        <PwaRegistration />
        {children}
      </body>
    </html>
  );
}
