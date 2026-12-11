# Portfolio Website Redesign - Rifqi Aditya Febrian

A warm, human-centered personal portfolio website built for the **Vocational High School (SMK) Practical Exam (Ujian Praktik)**.

Redesigned from an older portfolio into a modern, responsive, and visually engaging web application inspired by warm editorial illustration aesthetics.

---

## 🛠️ Tech Stack

- **Framework**: [Next.js 15](https://nextjs.org/) (App Router)
- **Language**: [TypeScript](https://www.typescriptlang.org/)
- **Styling**: [Tailwind CSS 3](https://tailwindcss.com/)
- **Typography**: Google Fonts via `next/font/google` ([Fraunces](https://fonts.google.com/specimen/Fraunces), [Inter](https://fonts.google.com/specimen/Inter), [Caveat](https://fonts.google.com/specimen/Caveat))
- **Icons**: [Lucide React](https://lucide.dev/) & custom SVG hand-drawn components
- **Deployment & Architecture**: 100% static, fast, and lightweight with zero external image dependencies

---

## 🎨 Color Palette & Visual Style

| Color Name | Hex Code | Purpose |
| :--- | :--- | :--- |
| **Warm Cream** | `#FBF6EE` | Canvas background, friendly and welcoming feel |
| **Forest Dark Green** | `#1F5A45` | Ticker background, Journey section, primary accents |
| **Warm Orange** | `#F26A21` | Hand-drawn underlines, callouts, hover states |
| **Pastel Pink** | `#F6C6C9` | Blob cards, badge accents, sticky note highlight |
| **Pastel Yellow** | `#F9E4A6` | Sticky note illustration, progress bar accents |
| **Pastel Mint** | `#BFE3D0` | Subtle tag chips, blob cards, badges |
| **Ink** | `#1A1A1A` | Crisp typography, outlines, footer background |
| **Soft Border** | `#EADFCF` | Delicate 1px border for cards and dividers |

---

## 📁 Project Structure

```text
uprak bing/
├── package.json               # Project dependencies and npm scripts
├── tsconfig.json              # TypeScript compiler configuration
├── tailwind.config.ts         # Tailwind CSS theme, colors, and keyframe animations
├── postcss.config.mjs         # PostCSS configuration for Tailwind
├── next.config.ts             # Next.js 15 configuration
├── README.md                  # Project overview, installation, and usage instructions
├── PRESENTATION_SCRIPT.md     # 5-7 min English presentation script + Q&A guide
└── src/
    ├── app/
    │   ├── globals.css        # Global CSS variables, soft cards, and marquee styling
    │   ├── layout.tsx         # Root layout with Fraunces, Inter, and Caveat fonts
    │   └── page.tsx           # Single-page layout assembling all 10 sections
    ├── components/
    │   ├── Navbar.tsx         # Sticky navigation with mobile menu
    │   ├── Hero.tsx           # Headline with marker underline, quote, stats, and expanded desk scene
    │   ├── Ticker.tsx         # Pure CSS infinite scrolling ribbon
    │   ├── Services.tsx       # "What I Do" 4 pastel-blob soft cards
    │   ├── Projects.tsx       # 3 text-first project cards with large Fraunces numbers in pastel blobs
    │   ├── TechStack.tsx      # Consistent grid for Frontend & Backend with readable progress bars
    │   ├── About.tsx          # Personal story, info row, values, and 240px monogram avatar
    │   ├── Journey.tsx        # Dark green timeline with brushed rough edges
    │   ├── Contact.tsx        # 3 interactive soft cards (Email, GitHub, Instagram)
    │   ├── Footer.tsx         # Dark footer with social links and #InRPLBoysWeTrust
    │   ├── Button.tsx         # Reusable pill-shaped button component
    │   ├── SectionTitle.tsx   # Reusable section heading with hand-drawn orange rays
    │   ├── DeskIllustration.tsx # Expanded faceless SVG desk scene (laptop, mug, plant, 4 books)
    │   ├── AboutIllustration.tsx# 240px monogram avatar surrounded by books, mug, and plant
    │   ├── DecorativeDoodles.tsx# Hand-drawn marker underlines, sticky notes, and brushed edges
    │   └── Icons.tsx          # Standalone SVG social icons (GitHub, Instagram)
    └── data/
        └── site.ts            # Single source of truth for all portfolio data and text
```

---

## 🚀 Getting Started

### 1. Prerequisites
- **Node.js** v18+ or v20+ (tested on v24)
- **npm** v10+

### 2. Installation
```bash
# In the project directory:
npm install
```

### 3. Development Server
Run the local development server:
```bash
npm run dev
```
Open your browser and navigate to: `http://localhost:3000`

### 4. Production Build
Verify that the project builds statically without errors:
```bash
npm run build
```
To run the production build locally:
```bash
npm run start
```

---

## 📧 Active Contact Information

- **Email**: `rifqijubelas@gmail.com`
- **GitHub**: `https://github.com/Rifqi-programer`
- **Instagram**: `https://instagram.com/im.rifqii`

*(When you deploy live demo links for your Laravel projects, simply set `liveUrl` inside `src/data/site.ts` to automatically display the "Live Demo" button on that project card).*
