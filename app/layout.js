// app/layout.js
import { Geist, Sora } from "next/font/google";
import localFont from "next/font/local";
import { Suspense } from "react";
import { InstallPopup, InstallProvider } from "@/components/InstallApp";
import Navbar from "@/components/Navbar";
import PwaRegister from "@/components/PwaRegister";
import TitleModalProvider from "@/components/TitleModalProvider";
import "./globals.css";

const geist = Geist({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-geist",
});

const sora = Sora({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-sora",
});

// The wordmark face. Files live in /klaxon at the project root.
const klaxon = localFont({
  src: "../klaxon/Klaxon-Smooth.otf",
  display: "swap",
  variable: "--font-klaxon",
});

// Edge to edge under the notch (safe-area insets pad content back in), dark
// browser chrome to match the page, and a keyboard that resizes the layout.
export const viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  interactiveWidget: "resizes-content",
  themeColor: "#1c1c1e",
  colorScheme: "dark",
};

export const metadata = {
  title: "synox",
  description: "Discover and search movies",
  applicationName: "synox",
  // iOS: launch from the home screen without Safari's toolbars.
  appleWebApp: { capable: true, title: "synox", statusBarStyle: "black-translucent" },
  icons: { apple: "/icons/apple-touch-icon.png" },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${geist.variable} ${sora.variable} ${klaxon.variable} antialiased`}>
      <body>
        <PwaRegister />
        <InstallProvider>
        <TitleModalProvider>
          {/* usePathname() in the Navbar reads the URL, which prerendering cannot know. */}
          <Suspense fallback={null}>
            <Navbar />
          </Suspense>
          {children}
        </TitleModalProvider>
        <InstallPopup />
        </InstallProvider>
        <footer className="border-t border-white/10 px-6 pb-[calc(6rem+env(safe-area-inset-bottom))] pt-8 text-xs text-gray-500 md:px-12 lg:pb-8">
          <p>© synox. All rights reserved.</p>
        </footer>
      </body>
    </html>
  );
}
