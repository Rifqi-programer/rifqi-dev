/**
 * skills.ts - Identitas, kontak, navigasi, statistik, dan perjalanan.
 */

export interface JourneyRow {
  period: string;
  title: string;
  subtitle?: string;
  summary: string;
  techList?: string[];
}

export const portfolioIdentity = {
  monogram: "<Rifqi/>",
  fullName: "Rifqi Aditya Febrian",
  school: "SMK Negeri 17 Jakarta",
  major: "Rekayasa Perangkat Lunak",
  location: "Jakarta, Indonesia",
  shortBio:
    "Rifqi Aditya Febrian, Siswa RPL SMKN 17 Jakarta. Membangun aplikasi web full-stack & aplikasi Android native yang cepat dan fungsional.",
  /**
   * FOTO PROFIL:
   * Taruh foto portrait di `public/images/profile.jpg`.
   * Selama file belum ada, HeroSection otomatis menampilkan monogram editorial.
   */
  profileImage: "/images/profile.jpg",
  email: "rifqijubelas@gmail.com",
  githubUrl: "https://github.com/Rifqi-programer",
  githubLabel: "github.com/Rifqi-programer",
  instagramUrl: "https://instagram.com/im.rifqii",
  instagramLabel: "@im.rifqii",
  gmailComposeUrl:
    "https://mail.google.com/mail/?view=cm&fs=1&to=rifqijubelas@gmail.com&su=Diskusi%20Proyek",
  gmailLabel: "Kirim Pesan Langsung",
} as const;

export const heroCoreStack = [
  "Next.js",
  "TypeScript",
  "Laravel",
  "Kotlin",
  "Jetpack Compose",
];

export const navLinks = [
  { label: "Proyek", href: "#proyek" },
  { label: "Perjalanan", href: "#perjalanan" },
  { label: "Kontak", href: "#kontak" },
];

export const telemetryStats = [
  { value: "2+ Thn", label: "Belajar RPL" },
  { value: "15+", label: "Proyek" },
  { value: "12+", label: "Stack" },
];

export const marqueeText =
  "SMKN 17 JAKARTA  •  NEXT.JS & TYPESCRIPT  •  LARAVEL & MYSQL  •  KOTLIN & JETPACK COMPOSE  •  FULL-STACK WEB & MOBILE  •  ";

export const journeyRows: JourneyRow[] = [
  {
    period: "2024 - Sekarang",
    title: "Siswa Rekayasa Perangkat Lunak",
    subtitle: "SMKN 17 Jakarta",
    summary:
      "Fokus pada rekayasa perangkat lunak, struktur data, dan pengembangan sistem berbasis web & database.",
  },
  {
    period: "2025 - Sekarang",
    title: "Full-Stack Web Development",
    subtitle: "Proyek & Praktik",
    summary:
      "Membangun aplikasi web responsif dan REST API menggunakan Next.js, TypeScript, Laravel, PHP, dan MySQL.",
  },
  {
    period: "2025 - Sekarang",
    title: "Native Android Development",
    subtitle: "Eksplorasi Mobile",
    summary:
      "Mengembangkan aplikasi Android native dengan Kotlin, Jetpack Compose, dan Media3.",
  },
  {
    period: "Tech Stack",
    title: "Teknologi Utama",
    summary:
      "Next.js • TypeScript • React • Tailwind CSS • Laravel • PHP • MySQL • Kotlin • Jetpack Compose • Git",
    techList: [
      "Next.js",
      "TypeScript",
      "React",
      "Tailwind CSS",
      "Laravel",
      "PHP",
      "MySQL",
      "Kotlin",
      "Jetpack Compose",
      "Git",
    ],
  },
];
