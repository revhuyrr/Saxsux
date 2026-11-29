import "./globals.css";
import ClientLayoutWrapper from "./components/client/ClientLayoutWrapper";

export const metadata = {
  title: { default: "Chutxani — Find your next anime", template: "%s · Chutxani" },
  description: "Discover anime, browse episodes, and keep your next favorite close with Chutxani.",
  applicationName: "Chutxani",
  manifest: "/manifest.json",
  icons: {
    icon: [
      { url: "/icons/icon-192x192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512x512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: "/icons/icon-192x192.png",
  },
  appleWebApp: { capable: true, statusBarStyle: "default", title: "Chutxani" },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#fff4f8",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <ClientLayoutWrapper>{children}</ClientLayoutWrapper>
      </body>
    </html>
  );
}
