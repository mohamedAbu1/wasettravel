// app/layout.tsx
import "./style/globals.css";
import Providers from "./providers";
import { headers } from "next/headers";
import PWARegistration from "@/components/pwa/PWARegistration";

export const metadata = {
  metadataBase: new URL("https://wasettravel.com"),
  applicationName: "WasetTravel",
  title: "WasetTravel | Explore Egypt's Best Tours & Trips",
  description:
    "Discover Egypt with WasetTravel: luxury Nile cruises, desert safaris, Red Sea diving, historical tours, and personalized travel experiences.",
  openGraph: {
    title: "WasetTravel | Explore Egypt's Best Tours & Trips",
    description:
      "Discover Egypt with WasetTravel through curated tours and personalized travel experiences.",
    type: "website",
    url: "https://wasettravel.com/en",
    siteName: "WasetTravel",
    locale: "en_US",
    images: [{ url: "/iamges/pexels-alexazabache-3185480.webp", width: 1200, height: 630, alt: "WasetTravel Egypt travel experiences" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "WasetTravel | Explore Egypt's Best Tours & Trips",
    description:
      "Discover Egypt with WasetTravel through curated tours and personalized travel experiences.",
    images: ["/iamges/pexels-alexazabache-3185480.webp"],
  },
  verification: { google: "google49366a773d42ea4a" },
  icons: {
    icon: [
      { url: "/icons/wasettravel-icon-3d-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/wasettravel-icon-3d-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/icons/wasettravel-icon-3d-180.png", sizes: "180x180", type: "image/png" }],
  },
  appleWebApp: {
    capable: true,
    title: "WasetTravel",
    statusBarStyle: "black-translucent",
  },
  formatDetection: { telephone: false },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
};

export default async function RootLayout({ children, params }) {
  const routeParams = params ? await params : {};
  const requestHeaders = await headers();
  const requestLocale = requestHeaders.get("x-waset-locale");
  const locale = ["en", "es", "fr", "de", "it", "zh"].includes(requestLocale)
    ? requestLocale
    : ["en", "es", "fr", "de", "it", "zh"].includes(routeParams.locale)
    ? routeParams.locale
    : "en";

  return (
    <html lang={locale} data-site-theme="stone" suppressHydrationWarning>
      <body>
        <a href="#main-content-root" className="skip-link">Skip to content</a>
        <Providers>
          <div id="main-content-root" tabIndex={-1}>{children}</div>
          <PWARegistration />
        </Providers>
      </body>
    </html>
  );
}
