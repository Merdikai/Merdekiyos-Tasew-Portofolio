<div align="center">

  <img src="public/merdi-cutout.png" alt="Merdekiyos Tasew" width="132" />

  # Merdekiyos Tasew — Full-Stack & Software Engineer

  **Architecting secure, scalable full-stack web applications, multi-tenant SaaS platforms, and SQL-backed REST APIs.**

  <br />

  [![React](https://img.shields.io/badge/React-19.2-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
  [![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
  [![Vite](https://img.shields.io/badge/Vite-8.0-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vite.dev/)
  [![Three.js](https://img.shields.io/badge/Three.js-R3F_WebGL-000000?style=for-the-badge&logo=three.js&logoColor=white)](https://threejs.org/)
  [![Framer Motion](https://img.shields.io/badge/Framer_Motion-15-0055FF?style=for-the-badge&logo=framer&logoColor=white)](https://www.framer.com/motion/)
  [![License](https://img.shields.io/badge/License-MIT-10B981?style=for-the-badge)](LICENSE)

  <br />

  [Live Portfolio](https://merdekiyos-tasew.vercel.app/) &nbsp;&bull;&nbsp;
  [LinkedIn](https://linkedin.com/in/merdekiyos-tasew) &nbsp;&bull;&nbsp;
  [GitHub](https://github.com/Merdikai) &nbsp;&bull;&nbsp;
  [Telegram](https://t.me/Merdi27) &nbsp;&bull;&nbsp;
  [Email](mailto:merdekiyostasew@gmail.com)

</div>

---

## Visual Showcase

<table>
  <tr>
    <td width="50%" align="center">
      <strong>Midnight Gold (Default Experience)</strong><br />
      <sub>Layered editorial wordmark, full-color portrait cutout, borderless header with live EAT clock, and Cosmic Nebula backdrop</sub><br /><br />
      <img src="public/images/previews/hero-midnight-gold.png" alt="Midnight Gold Hero Preview" width="100%" />
    </td>
    <td width="50%" align="center">
      <strong>Pure Black Mono</strong><br />
      <sub>High-contrast monochrome palette with grayscale portrait treatment and crisp white accents</sub><br /><br />
      <img src="public/images/previews/hero-pure-black.png" alt="Pure Black Mono Hero Preview" width="100%" />
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <strong>Technical Stack &amp; Theme-Synced Meters</strong><br />
      <sub>Proficiency percentages and animated bars integrated directly inside each stack card</sub><br /><br />
      <img src="public/images/previews/technical-stack.png" alt="Technical Stack Preview" width="100%" />
    </td>
    <td width="50%" align="center">
      <strong>Selected Projects Showcase</strong><br />
      <sub>Filterable 3&times;2 production project grid with live demos, GitHub links, and architecture specs</sub><br /><br />
      <img src="public/images/previews/selected-projects.png" alt="Selected Projects Grid Preview" width="100%" />
    </td>
  </tr>
</table>

---

## Core Engineering Features

- **Editorial Hero & Portrait Integration:** Giant condensed `MERDEKIYOS / TASEW` display typography layered with an interactive 3D-tilting transparent portrait cutout (`HoloPortraitFrame`) and live `EAT` (`Africa/Addis_Ababa`) clock in the sticky borderless header.
- **Signature Themes + 5 Dynamic Accents:** Ships with **Midnight Gold** (default) and **Pure Black Mono** signature themes, **Light/Dark** mode switching, and 5 accent presets (*Electric Indigo*, *Ocean Azure*, *Royal Violet*, *Clean Emerald*, *Imperial Amber*) with automatic contrast calculation (`--accent-on`).
- **Interactive 3D Engine (`ThreeBackground` & `EarthGlobeCanvas`):** Scroll-choreographed WebGL backdrop supporting **Cosmic Nebula**, **Cyber Matrix**, and **Warp Drive** scenes, plus an interactive 3D wireframe Earth globe pinned to Addis Ababa, Ethiopia.
- **Live 3-Month GitHub Contribution Graph (`@Merdikai`):** Real-time 13-week heatmap with theme-synced intensity palettes, streak/peak-day stats, session caching, and keyboard-accessible day inspection.
- **Performance-First Architecture:**
  - `Low-Power Mode` enabled by default for smooth 60fps rendering across laptops and mobile GPUs.
  - Offscreen `IntersectionObserver` pause (`frameloop="never"`) on the 3D globe and `visibilitychange` pausing on the background canvas.
  - Cached scroll progress (eliminating per-frame layout reflows) and `requestAnimationFrame` DOM transforms in `TiltCard` (zero React re-renders on hover).
  - Route and modal code-splitting (`React.lazy` + `Suspense`) plus `content-visibility: auto` on below-the-fold sections.
- **Interactive Shell (`MERDI-OS`):** Embedded terminal drawer (`>_ CLI`) supporting `help`, `projects`, `skills`, `theme`, `contact`, and `clear`.

---

## Featured Production Projects

<table>
  <tr>
    <td width="50%" valign="top">
      <img src="public/images/projects/clinic-management-system/screenshot-1.png" alt="Clinic Management System" width="100%" />
      <h3>Clinic Management System</h3>
      <p>End-to-end healthcare operations suite featuring patient EHR, doctor scheduling, digital prescriptions, and role-based access control.</p>
      <strong>Stack:</strong> React &middot; TypeScript &middot; Supabase &middot; PostgreSQL &middot; RBAC
    </td>
    <td width="50%" valign="top">
      <img src="public/images/projects/church-management-system/screenshot-1.png" alt="Church Management System" width="100%" />
      <h3>Bethel Amba EECMY Church Management</h3>
      <p>Multi-module administrative platform managing member directories, ministry schedules, financial records, and SMS notifications.</p>
      <strong>Stack:</strong> React &middot; Node.js &middot; Express &middot; PostgreSQL &middot; Prisma
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <img src="public/images/projects/nail-booking-app/screenshot-1.png" alt="Luxe Nail Booking App" width="100%" />
      <h3>Luxe Nail Salon Booking App</h3>
      <p>Client appointment and technician calendar platform with real-time slot locking, service selection, and automated booking workflows.</p>
      <strong>Stack:</strong> React &middot; Vite &middot; Node.js &middot; REST APIs
    </td>
    <td width="50%" valign="top">
      <img src="public/images/projects/training-management-system/screenshot-1.png" alt="Training Management System" width="100%" />
      <h3>Training Management System (TMS)</h3>
      <p>Enterprise training platform organizing curriculum tracks, trainee progress metrics, instructor grading, and certificate generation.</p>
      <strong>Stack:</strong> React &middot; TypeScript &middot; REST APIs &middot; Analytics
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <img src="public/images/projects/civic-ai/screenshot-1.png" alt="CivicAI Platform" width="100%" />
      <h3>CivicAI — Civic Intelligence Platform</h3>
      <p>AI-assisted civic engagement platform connecting citizens with municipal data, policy summarization, and public service workflows.</p>
      <strong>Stack:</strong> React &middot; TypeScript &middot; FastAPI &middot; LLM Pipelines
    </td>
    <td width="50%" valign="top">
      <img src="public/images/projects/hids/screenshot-1.jpg" alt="Hospital Information Dissemination System" width="100%" />
      <h3>HIDS — Hospital Information Dissemination System</h3>
      <p>Real-time hospital communication and alert dissemination platform built for rapid clinical coordination.</p>
      <strong>Stack:</strong> C# &middot; .NET Core &middot; SQL &middot; WebSockets
    </td>
  </tr>
</table>

---

## Verified Certifications & Credentials

All technical and external credentials are showcased with verifiable links and full-page credential inspection (`/credentials`):

<table>
  <tr>
    <td width="33%" align="center" valign="top">
      <img src="public/images/certificates/cert-udacity-prog.png" alt="Udacity Programming Fundamentals" width="100%" /><br />
      <strong>Programming Fundamentals</strong><br />
      <sub>Udacity Nanodegree</sub>
    </td>
    <td width="33%" align="center" valign="top">
      <img src="public/images/certificates/cert-aws-devops.jpg" alt="DevOps on AWS" width="100%" /><br />
      <strong>Fundamentals of DevOps on AWS</strong><br />
      <sub>Simplilearn SkillUp</sub>
    </td>
    <td width="33%" align="center" valign="top">
      <img src="public/images/certificates/cert-ease-qiyas.jpg" alt="AAU Qiyas Full-Stack Engineering" width="100%" /><br />
      <strong>Full-Stack Engineering</strong><br />
      <sub>Addis Ababa University Qiyas</sub>
    </td>
  </tr>
  <tr>
    <td width="33%" align="center" valign="top">
      <img src="public/images/certificates/cert-udacity-data.png" alt="Udacity Data Fundamentals" width="100%" /><br />
      <strong>Data Fundamentals</strong><br />
      <sub>Udacity Global Chapters</sub>
    </td>
    <td width="33%" align="center" valign="top">
      <img src="public/images/certificates/cert-aau-hackathon.jpg" alt="AAU Digital Skills Hackathon" width="100%" /><br />
      <strong>Digital Skills Hackathon</strong><br />
      <sub>Addis Ababa University</sub>
    </td>
    <td width="33%" align="center" valign="top">
      <img src="public/images/certificates/cert-mulufiker.jpg" alt="Additional Credential" width="100%" /><br />
      <strong>External Credentials</strong><br />
      <sub>Dedicated /credentials View</sub>
    </td>
  </tr>
</table>

---

## Technology Stack

- **Frontend:** React 19, TypeScript 5.9, Vite 8, React Router 7, Framer Motion
- **3D & Graphics:** Three.js, `@react-three/fiber`, `@react-three/drei`, `@react-three/postprocessing`
- **Styling:** Modular CSS Custom Properties, Glassmorphism, `content-visibility: auto`, Responsive Grids
- **Quality & Tooling:** ESLint 9, TypeScript strict checking (`tsc -b`), Web Audio API sound engine

---

## Getting Started Locally

```bash
# 1. Clone the repository
git clone https://github.com/Merdikai/Merdekiyos-Tasew-Portofolio.git
cd Merdekiyos-Tasew-Portofolio

# 2. Install dependencies
npm install

# 3. Run the development server
npm run dev

# 4. Typecheck, lint, and build for production
npx tsc --noEmit && npm run lint && npm run build
```

---

## Project Structure

```
├── public/
│   ├── images/
│   │   ├── 3d/                # Studio 3D service & experience visuals
│   │   ├── certificates/      # Verified CS & external certificates
│   │   ├── logos/             # Organization & company logos
│   │   ├── previews/          # Portfolio UI & theme previews
│   │   └── projects/          # Multi-screen gallery shots for all 6 projects
│   ├── cv.pdf                 # Downloadable Curriculum Vitae
│   ├── merdi.jpg / .webp      # Full portrait asset
│   └── merdi-cutout.png/.webp # Transparent portrait cutout for editorial hero
├── src/
│   ├── components/
│   │   ├── Header.tsx         # Borderless nav, live EAT clock, ThemeSwitcher & dock
│   │   ├── HoloPortraitFrame.tsx # Mouse-tracked 3D portrait blend
│   │   ├── TechSphere3D.tsx   # 4-column stack cards with theme-synced progress bars
│   │   ├── ThreeBackground.tsx# Interactive WebGL backdrop (Nebula / Matrix / Warp)
│   │   ├── EarthGlobeCanvas.tsx # Lazy-paused 3D wireframe Earth globe
│   │   ├── TiltCard.tsx       # rAF-driven zero-rerender 3D tilt container
│   │   ├── ProjectModal.tsx   # Lazy-loaded architecture & gallery modal
│   │   ├── GitHubActivity.tsx # Live 3-month GitHub contribution graph
│   │   ├── ReviewModal.tsx    # Lazy-loaded client review submission modal
│   │   ├── TerminalDrawer.tsx # Lazy-loaded MERDI-OS interactive CLI
│   │   └── ContactForm.tsx    # Direct contact form
│   ├── data/
│   │   └── portfolioData.ts   # Projects, skills, experience, certs & testimonials
│   ├── pages/
│   │   ├── Portfolio.tsx      # Main portfolio page
│   │   └── CredentialsPage.tsx# Dedicated full credentials & external certs view
│   └── utils/
│       ├── theme.ts           # Signature themes, 5 accents & --accent-on tokens
│       └── soundEffects.ts    # Web Audio API feedback synthesizer
└── vite.config.ts
```

---

## Contact

- **Name:** Merdekiyos Tasew
- **Location:** Addis Ababa, Ethiopia (`UTC+3 / EAT`)
- **Email:** [merdekiyostasew@gmail.com](mailto:merdekiyostasew@gmail.com)
- **Phone / WhatsApp:** [+251 953 913 418](tel:+251953913418)
- **LinkedIn:** [linkedin.com/in/merdekiyos-tasew](https://linkedin.com/in/merdekiyos-tasew)
- **GitHub:** [@Merdikai](https://github.com/Merdikai)
- **Telegram:** [@Merdi27](https://t.me/Merdi27)
