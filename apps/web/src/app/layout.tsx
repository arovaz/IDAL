import type { Metadata } from "next";
import { Barlow_Semi_Condensed } from "next/font/google";

import "./globals.css";
import { Providers } from "./providers";

interface FontConfig {
  className: string;
  variable: string;
}

interface RootLayoutProps {
  children: React.ReactNode;
}

const barlowSemiCondensed: FontConfig = Barlow_Semi_Condensed({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-sans",
  weight: ["300", "400", "600", "800"]
});

const metadataTitle: string = "IDAL";
const metadataDescription: string = "Gestão de condicionantes ambientais";

export const metadata: Metadata = {
  title: metadataTitle,
  description: metadataDescription,
  icons: {
    icon: "/favicon.svg"
  }
};

export default function RootLayout({ children }: RootLayoutProps): JSX.Element {
  return (
    <html lang="pt-BR" className={`${barlowSemiCondensed.variable}`}>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
