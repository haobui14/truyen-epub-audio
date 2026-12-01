import type { Metadata, Viewport } from "next";
// IBM Plex Sans (variable, weights 400 and 500 used) and IBM Plex Mono for
// counts and times. Both ship the Vietnamese subset, so stacked marks
// (ệ, ữ, ở) never fall back to another face mid-word.
import "@fontsource-variable/ibm-plex-sans";
import "@fontsource/ibm-plex-mono/400.css";
import "@fontsource/ibm-plex-mono/500.css";
import "./globals.css";
import { Providers } from "./providers";
import { BottomNav } from "@/components/ui/BottomNav";
import { MiniPlayer } from "@/components/player/MiniPlayer";
import { PlayerPadding } from "@/components/player/PlayerPadding";
import { AppHeader, AppMain, AppFooter } from "@/components/ui/AppChrome";

export const metadata: Metadata = {
  title: "Truyện Audio Việt Nam",
  description: "Nghe và đọc truyện tiếng Việt",
  icons: {
    icon: [
      { url: "/icons/favicon-32.png?v=story-flame-1", sizes: "32x32", type: "image/png" },
      { url: "/icons/favicon-16.png?v=story-flame-1", sizes: "16x16", type: "image/png" },
    ],
    apple: [
      { url: "/icons/apple-touch-icon-180.png?v=story-flame-1", sizes: "180x180", type: "image/png" },
    ],
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "TruyệnAudio",
  },
};

export const viewport: Viewport = {
  themeColor: "#121110",
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="vi" className="dark">
      <body className="font-sans antialiased bg-ink text-text min-h-screen flex flex-col">
        <Providers>
          <div
            className="fixed top-0 inset-x-0 bg-ink z-50"
            style={{ height: "var(--sat)" }}
          />
          <AppHeader />
          <AppMain>
            {children}
            <PlayerPadding />
          </AppMain>
          <AppFooter />
          <MiniPlayer />
          <BottomNav />
        </Providers>
      </body>
    </html>
  );
}
