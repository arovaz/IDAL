import type { Metadata } from "next";
import { Fraunces, Space_Grotesk } from "next/font/google";

import "./globals.css";
import { Providers } from "./providers";

interface FontConfig {
  className: string;
  variable: string;
}

interface RootLayoutProps {
  children: React.ReactNode;
}

const spaceGrotesk: FontConfig = Space_Grotesk({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-sans"
});
const fraunces: FontConfig = Fraunces({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-serif"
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
    <html lang="pt-BR" className={`${spaceGrotesk.variable} ${fraunces.variable}`}>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
