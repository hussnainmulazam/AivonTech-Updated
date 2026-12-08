import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "AIvontech | Advanced AI Technology Company",
    short_name: "AIvontech",
    description: "Building the Future of Business with Advanced AI & Scalable Architecture.",
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#1A365D",
    icons: [
      {
        src: "/companylogo/aivontech-favicon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
      {
        src: "/companylogo/favicon-180.png",
        sizes: "180x180",
        type: "image/png",
      },
      {
        src: "/companylogo/favicon-512.png",
        sizes: "512x512",
        type: "image/png",
      },
      {
        src: "/companylogo/aivontech-icon-512.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}
