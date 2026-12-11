/**
 * mobileApps.ts - Registry aplikasi yang tampil di iPhone interaktif.
 *
 * Ikon Sonara diambil langsung dari resource launcher aplikasi asli:
 * `C:\laragon\www\Sonara\app\src\main\res\mipmap-xxxhdpi\ic_launcher.png`
 * lalu disalin ke `/public/apps/sonara-icon.png`.
 */

export type MobileAppId = "sonara";

export interface MobileAppEntry {
  id: MobileAppId;
  name: string;
  shortName: string;
  version: string;
  tagline: string;
  iconSrc?: string;
  repoUrl: string;
}

export const mobileApps: MobileAppEntry[] = [
  {
    id: "sonara",
    name: "Sonara",
    shortName: "Sonara",
    version: "v2.5.5",
    tagline:
      "Pemutar musik Android lokal dengan tema OLED, lirik tersinkron, dan Dynamic Island.",
    iconSrc: "/apps/sonara-icon.png",
    repoUrl: "https://github.com/Rifqi-programer",
  },
];

export function getMobileApp(id: string | null) {
  return mobileApps.find((app) => app.id === id);
}
