# RIFQI.DEV

Personal developer portfolio of **Rifqi Aditya Febrian**, built with Next.js 15, TypeScript, Tailwind CSS, and Framer Motion.

## Highlights

- **Interactive 3D Hero & Identity Card:** Two-sided 3D profile card, kinetic text roll, and tactile button feedback running on GPU-composited transforms.
- **Live Android Device Preview (Sonara):** Embedded interactive phone mockup showcasing the **Sonara** music player UI directly on the page, linked to its release site at [sonara-website-blush.vercel.app](https://sonara-website-blush.vercel.app/).
- **Project Showcase & Filtering:** Web and mobile project catalog with layered card depth and category filters.
- **Experience & Tech Stack:** Education and software engineering internship timeline alongside core frontend, backend, and mobile tools.
- **Lightweight & Responsive:** Built for mobile (`360px+`), tablet, and desktop viewports without heavy WebGL libraries.

## Tech Stack

- **Framework:** [Next.js 15](https://nextjs.org/) (App Router)
- **Language:** [TypeScript](https://www.typescriptlang.org/)
- **Styling:** [Tailwind CSS](https://tailwindcss.com/)
- **Motion:** [Framer Motion](https://www.framer.com/motion/)
- **Deployment:** [Vercel](https://vercel.com/)

## Project Structure

```text
rifqi-dev/
├── public/                 # Static assets, icons, and track artwork
├── src/
│   ├── app/                # Next.js App Router pages, layout, and API routes
│   ├── components/
│   │   └── portfolio/      # Hero, 3D scroll stages, project cards, mobile stage, footer
│   ├── data/               # Project entries, skills, and Sonara track data
│   └── lib/                # Shared motion configurations and utilities
├── next.config.ts
├── tailwind.config.ts
└── tsconfig.json
```

## Local Setup

```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

Open `http://localhost:3000` in your browser.

```bash
# Create production build
npm run build
npm run start
```

## Contact

- **Email:** `rifqijubelas@gmail.com`
- **GitHub:** [github.com/Rifqi-programer](https://github.com/Rifqi-programer)
- **Instagram:** [@im.rifqii](https://instagram.com/im.rifqii)