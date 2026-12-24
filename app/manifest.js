export default function manifest() {
  return {
    name: "WasetTravel",
    short_name: "WasetTravel",
    description: "Curated Egypt journeys with local expertise.",
    id: "/en",
    start_url: "/en",
    scope: "/",
    display: "standalone",
    orientation: "portrait-primary",
    lang: "en",
    dir: "ltr",
    background_color: "#11100e",
    theme_color: "#1b1713",
    categories: ["travel", "lifestyle"],
    icons: [
      { src: "/icons/wasettravel-icon-3d-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/wasettravel-icon-3d-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/wasettravel-icon-3d-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
