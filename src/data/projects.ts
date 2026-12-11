/**
 * projects.ts - Data proyek unggulan (4 proyek).
 */

export type ProjectCategoryFilter = "Semua" | "Web" | "Mobile";
export type ProjectCategory = Exclude<ProjectCategoryFilter, "Semua">;

export interface ProjectEntry {
  id: string;
  title: string;
  category: ProjectCategory;
  /** Label ringkas, mis. "Web App • Laravel" */
  tag: string;
  description: string;
  techStack: string[];
  repoUrl?: string;
  downloadUrl?: string;
  liveUrl?: string;
  /** Jika diisi, "Buka di Layar HP" membuka app ini di smartphone hero. */
  mobileAppId?: string;
}

export const projectCategories: ProjectCategoryFilter[] = [
  "Semua",
  "Web",
  "Mobile",
];

export const projectsData: ProjectEntry[] = [
  {
    id: "solusi-web",
    title: "Solusi Web",
    category: "Web",
    tag: "Web App • Laravel",
    description:
      "Platform e-commerce dengan autentikasi dua peran serta CRUD katalog produk dan transaksi yang dinamis.",
    techStack: ["Laravel", "PHP", "MySQL", "Bootstrap"],
    repoUrl: "https://github.com/Rifqi-programer",
  },
  {
    id: "sistem-absensi-online",
    title: "Sistem Absensi Online",
    category: "Web",
    tag: "Web App • Laravel",
    description:
      "Aplikasi presensi siswa dan karyawan dengan hak akses terpisah, upload surat izin, dan validasi jam absen otomatis.",
    techStack: ["Laravel", "MySQL", "JavaScript", "MVC"],
    repoUrl: "https://github.com/Rifqi-programer",
  },
  {
    id: "sistem-parkir-digital",
    title: "Sistem Parkir Digital",
    category: "Web",
    tag: "Web App • Laravel",
    description:
      "Manajemen parkir dengan dashboard admin, pencatatan keluar-masuk kendaraan, dan penghitungan tarif otomatis.",
    techStack: ["Laravel", "MySQL", "Bootstrap", "CRUD"],
    repoUrl: "https://github.com/Rifqi-programer",
  },
  {
    id: "sonara-android",
    title: "Sonara: Android Music Player",
    category: "Mobile",
    tag: "Android Native • Kotlin",
    description:
      "Pemutar musik Android native dengan tema OLED, lirik tersinkron, Dynamic Island, dan pustaka audio lokal yang cepat.",
    techStack: ["Kotlin", "Jetpack Compose", "Media3"],
    // Ganti URL ini dengan link website download APK Sonara
    downloadUrl: "https://sonara-website-blush.vercel.app/",
    mobileAppId: "sonara",
  },
];
