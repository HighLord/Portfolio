# Lawrence Chinaka — Portfolio OS

Interactive portfolio website designed as a **macOS Desktop** on desktop screens and an **iPhone iOS** experience on mobile screens, with zero build step required.

## Features
- **Boot Preloader**: macOS / iPhone boot screen that preloads assets and styles before revealing the OS.
- **Desktop (macOS) & Mobile (iPhone) Shells**: Responsive UI with an optional `iPhone View` preview toggle directly from the desktop Menu Bar, Control Center, or Settings.
- **Portfolio Projects as Apps**: Each project has its own app icon, interactive live view (for local projects), tech stack overview, and external launch options.
- **Native Deep Links**:
  - **Phone** (`tel:+2349065861653`) — opens your device's dialer pre-filled with Lawrence's number.
  - **Mail** (`mailto:lawrencechinakaa@gmail.com`) — opens your email client addressed to Lawrence.
  - **WhatsApp** (`https://wa.me/2349065861653`) — opens a WhatsApp chat directly to Lawrence.
  - **LinkedIn**, **GitHub**, and **X / Twitter** — link directly to Lawrence's profiles.
- **Notes App**: Showcases Lawrence's bio, technical skills, project experience, and hiring availability, plus lets visitors create local notes.
- **Safari Web Browser**: Multi-tab browser with address bar, navigation history, and bookmarks for all projects and profiles.
- **Photos & Custom Wallpapers**: Curated wallpapers in `images/wallpapers/` plus in-app picture upload (stored locally via IndexedDB) to set as Desktop or iPhone background.
- **Settings & Light/Dark Mode**: Real appearance, accent color, wallpaper, display mode, and dock controls.

## Running Locally
```bash
npm start
```
Then open `http://localhost:3000`.

## Adding Your Own Pictures to the Repo
1. Drop your `.jpg`, `.png`, or `.webp` images into `images/wallpapers/`.
2. Add an entry to `CURATED_WALLPAPERS` inside `js/data.js`, **or** upload pictures directly inside the **Photos** app and set them as your wallpaper.

## Contact
- Email: <lawrencechinakaa@gmail.com>
- Portfolio: <https://lordlawrence.netlify.app>
