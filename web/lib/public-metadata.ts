import type { Metadata } from "next";

const origin = "https://vpn.crs-projects.com";
export function publicMetadata(path: string, title: string, description: string): Metadata {
  const url = origin + path;
  return {
    title, description,
    alternates: { canonical: url },
    robots: { index: true, follow: true },
    openGraph: { type: "website", url, title, description, siteName: "CRS VPN", locale: "ru_RU" },
  };
}
