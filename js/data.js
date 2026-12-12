window.PortfolioData = (() => {
  const PROFILE = {
    name: 'Lawrence Chinaka',
    role: 'Designer & Full-Stack Developer',
    shortBio:
      'I am a Full-Stack web developer and designer; intent on building beautiful applications with excellent user experiences. I believe web design can be more diverse and inspiring. I am on a mission to present the possibilities of web design while pursuing new expressions from the backend to the frontend.',
    availability: 'Open to remote, contract, part-time, and full-time opportunities',
    email: 'lawrencechinakaa@gmail.com',
    phone: '+2349065861653',
    phoneDisplay: '+234 906 586 1653',
    whatsappUrl: 'https://wa.me/2349065861653',
    linkedinUrl: 'https://www.linkedin.com/in/lawrence-designer',
    githubUrl: 'https://github.com/HighLord',
    portfolioRepoUrl: 'https://github.com/HighLord/Portfolio',
    twitterUrl: 'https://twitter.com/bankofempire'
  };

  /**
   * Curated wallpapers from /images/wallpapers/.
   * To add your own static images, drop them into /images/wallpapers/
   * and add an entry to this array, or upload directly in the Photos app.
   */
  const CURATED_WALLPAPERS = [
    {
      id: 'sequoia-dusk',
      name: 'Sequoia Dusk',
      src: '/images/wallpapers/sequoia-dusk.svg',
      category: 'Wallpaper',
      mode: 'dark'
    },
    {
      id: 'sonoma-horizon',
      name: 'Sonoma Horizon',
      src: '/images/wallpapers/sonoma-horizon.svg',
      category: 'Wallpaper',
      mode: 'dark'
    },
    {
      id: 'midnight-aurora',
      name: 'Midnight Aurora',
      src: '/images/wallpapers/midnight-aurora.svg',
      category: 'Wallpaper',
      mode: 'dark'
    },
    {
      id: 'ios-bloom',
      name: 'iOS Bloom',
      src: '/images/wallpapers/ios-bloom.svg',
      category: 'Wallpaper',
      mode: 'dark'
    },
    {
      id: 'warm-sand',
      name: 'Warm Sand',
      src: '/images/wallpapers/warm-sand.svg',
      category: 'Wallpaper',
      mode: 'light'
    }
  ];

  const APPS = [
    // --- Core OS Apps ---
    {
      id: 'notes',
      name: 'Notes',
      shortName: 'Notes',
      kind: 'system',
      gradient: 'linear-gradient(145deg, #facc15, #f59e0b)',
      iconColor: '#1f2937',
      inDockDesktop: true,
      inDesktopGrid: true,
      iosPage: 0,
      iconSvg: `<svg viewBox="0 0 48 48" fill="none">
        <rect x="9" y="7" width="30" height="34" rx="6" fill="#fff"/>
        <rect x="9" y="7" width="30" height="9" rx="4" fill="#f59e0b"/>
        <path d="M15 22h18M15 28h18M15 34h12" stroke="#64748b" stroke-width="2.4" stroke-linecap="round"/>
      </svg>`
    },
    {
      id: 'safari',
      name: 'Safari',
      shortName: 'Safari',
      kind: 'system',
      gradient: 'linear-gradient(145deg, #38bdf8, #2563eb)',
      inDockDesktop: true,
      inDockMobile: true,
      inDesktopGrid: true,
      iosPage: 0,
      iconSvg: `<svg viewBox="0 0 48 48" fill="none">
        <circle cx="24" cy="24" r="16" stroke="#fff" stroke-width="2.4" fill="rgba(255,255,255,0.14)"/>
        <polygon points="29.5,18.5 26,26 18.5,29.5 22,22" fill="#ef4444"/>
        <polygon points="29.5,18.5 26,26 22,22" fill="#fff"/>
        <circle cx="24" cy="24" r="2" fill="#1e293b"/>
      </svg>`
    },
    {
      id: 'photos',
      name: 'Photos',
      shortName: 'Photos',
      kind: 'system',
      gradient: 'linear-gradient(145deg, #ffffff, #e2e8f0)',
      inDockDesktop: true,
      inDesktopGrid: true,
      iosPage: 0,
      iconSvg: `<svg viewBox="0 0 48 48" fill="none">
        <ellipse cx="24" cy="14" rx="4.5" ry="8" fill="#fb923c" opacity="0.9"/>
        <ellipse cx="32" cy="18" rx="4.5" ry="8" transform="rotate(45 32 18)" fill="#facc15" opacity="0.9"/>
        <ellipse cx="34" cy="26" rx="4.5" ry="8" transform="rotate(90 34 26)" fill="#4ade80" opacity="0.9"/>
        <ellipse cx="30" cy="33" rx="4.5" ry="8" transform="rotate(135 30 33)" fill="#2dd4bf" opacity="0.9"/>
        <ellipse cx="24" cy="34" rx="4.5" ry="8" fill="#38bdf8" opacity="0.9"/>
        <ellipse cx="16" cy="30" rx="4.5" ry="8" transform="rotate(45 16 30)" fill="#818cf8" opacity="0.9"/>
        <ellipse cx="14" cy="22" rx="4.5" ry="8" transform="rotate(90 14 22)" fill="#e879f9" opacity="0.9"/>
        <ellipse cx="18" cy="16" rx="4.5" ry="8" transform="rotate(135 18 16)" fill="#f43f5e" opacity="0.9"/>
      </svg>`
    },
    {
      id: 'settings',
      name: 'Settings',
      shortName: 'Settings',
      kind: 'system',
      gradient: 'linear-gradient(145deg, #64748b, #334155)',
      inDockDesktop: true,
      inDesktopGrid: false,
      iosPage: 1,
      iconSvg: `<svg viewBox="0 0 48 48" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="24" cy="24" r="6"/>
        <path d="M24 9v4M24 35v4M9 24h4M35 24h4M13.4 13.4l2.8 2.8M31.8 31.8l2.8 2.8M34.6 13.4l-2.8 2.8M16.2 31.8l-2.8 2.8"/>
        <circle cx="24" cy="24" r="12" stroke-opacity="0.45"/>
      </svg>`
    },

    // --- Native Contact & Social Apps ---
    {
      id: 'phone',
      name: 'Phone',
      shortName: 'Phone',
      kind: 'native',
      href: `tel:${PROFILE.phone}`,
      displayValue: PROFILE.phoneDisplay,
      actionLabel: 'Call Now',
      subtitle: 'Opens your phone dialer',
      gradient: 'linear-gradient(145deg, #4ade80, #16a34a)',
      inDockDesktop: true,
      inDockMobile: true,
      iosPage: 0,
      iconSvg: `<svg viewBox="0 0 48 48" fill="none">
        <path d="M15.5 11.5c1.1-1.1 2.8-1 3.8.2l2.9 3.4c.9 1 .8 2.6-.2 3.5l-1.9 1.7a15.5 15.5 0 0 0 7.6 7.6l1.7-1.9c.9-1 2.5-1.1 3.5-.2l3.4 2.9c1.2 1 1.3 2.7.2 3.8l-2.1 2.1c-1.8 1.8-4.5 2.4-7 1.4-6.9-2.8-12.6-8.5-15.4-15.4-1-2.5-.4-5.2 1.4-7l2.1-2.1z" fill="#fff"/>
      </svg>`
    },
    {
      id: 'mail',
      name: 'Mail',
      shortName: 'Mail',
      kind: 'native',
      href: `mailto:${PROFILE.email}?subject=${encodeURIComponent('Hello Lawrence — Portfolio Inquiry')}`,
      displayValue: PROFILE.email,
      actionLabel: 'Open Mail App',
      subtitle: 'Opens your email client to Lawrence',
      gradient: 'linear-gradient(145deg, #38bdf8, #0284c7)',
      inDockDesktop: true,
      inDockMobile: true,
      iosPage: 0,
      iconSvg: `<svg viewBox="0 0 48 48" fill="none">
        <rect x="8" y="13" width="32" height="22" rx="4" fill="#fff"/>
        <path d="M9 15l15 11 15-11" stroke="#0284c7" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>`
    },
    {
      id: 'whatsapp',
      name: 'WhatsApp',
      shortName: 'WhatsApp',
      kind: 'native',
      href: PROFILE.whatsappUrl,
      external: true,
      displayValue: PROFILE.phoneDisplay,
      actionLabel: 'Chat on WhatsApp',
      subtitle: 'Starts a WhatsApp chat with Lawrence',
      gradient: 'linear-gradient(145deg, #25d366, #128c7e)',
      inDockDesktop: true,
      inDockMobile: true,
      iosPage: 0,
      iconSvg: `<svg viewBox="0 0 48 48" fill="none">
        <path d="M24 9a14.5 14.5 0 0 0-12.5 21.8L9.5 38l7.5-1.9A14.5 14.5 0 1 0 24 9z" stroke="#fff" stroke-width="2.8" stroke-linejoin="round"/>
        <path d="M18.6 18.4c.4-.8.8-.8 1.2-.8h.9c.3 0 .7.1.9.6l1.1 2.6c.2.4.1.7-.1 1l-.7.8c-.2.2-.2.5 0 .8a8.8 8.8 0 0 0 3.7 3.7c.3.2.6.2.8 0l.9-.8c.3-.2.6-.3 1-.1l2.5 1.2c.4.2.6.6.5 1-.2 1-.9 2-2.2 2.2-1.8.3-4.6-.5-7.4-3.3s-3.6-5.6-3.3-7.4c.1-.5.4-1 .8-1.3z" fill="#fff"/>
      </svg>`
    },
    {
      id: 'linkedin',
      name: 'LinkedIn',
      shortName: 'LinkedIn',
      kind: 'native',
      href: PROFILE.linkedinUrl,
      external: true,
      displayValue: 'in/lawrence-designer',
      actionLabel: 'Open LinkedIn',
      subtitle: 'Connect with Lawrence on LinkedIn',
      gradient: 'linear-gradient(145deg, #0ea5e9, #0a66c2)',
      inDockDesktop: true,
      iosPage: 0,
      iconSvg: `<svg viewBox="0 0 48 48" fill="none">
        <rect x="11" y="19" width="5.5" height="17" rx="1.5" fill="#fff"/>
        <circle cx="13.75" cy="13.75" r="3" fill="#fff"/>
        <path d="M21 19h5.2v2.4c.9-1.5 2.7-2.8 5.2-2.8 4.4 0 6.6 2.8 6.6 7.4V36h-5.5v-8.8c0-2.4-.9-3.9-2.9-3.9-1.9 0-3.1 1.4-3.1 3.9V36H21V19z" fill="#fff"/>
      </svg>`
    },
    {
      id: 'github',
      name: 'GitHub',
      shortName: 'GitHub',
      kind: 'native',
      href: PROFILE.githubUrl,
      external: true,
      displayValue: 'github.com/HighLord',
      actionLabel: 'Open GitHub',
      subtitle: 'Explore repositories by Lawrence',
      gradient: 'linear-gradient(145deg, #334155, #0f172a)',
      inDockDesktop: true,
      iosPage: 0,
      iconSvg: `<svg viewBox="0 0 48 48" fill="#fff">
        <path fill-rule="evenodd" clip-rule="evenodd" d="M24 9.5C15.99 9.5 9.5 16 9.5 24.02c0 6.42 4.16 11.86 9.93 13.78.73.14.99-.32.99-.7v-2.48c-4.04.88-4.89-1.95-4.89-1.95-.66-1.68-1.61-2.13-1.61-2.13-1.32-.9.1-.88.1-.88 1.46.1 2.22 1.5 2.22 1.5 1.3 2.22 3.4 1.58 4.23 1.2.13-.94.51-1.58.92-1.95-3.22-.37-6.61-1.61-6.61-7.18 0-1.59.57-2.88 1.5-3.9-.15-.37-.65-1.85.14-3.85 0 0 1.22-.39 4 1.49a13.9 13.9 0 0 1 7.28 0c2.77-1.88 3.99-1.49 3.99-1.49.79 2 .29 3.48.14 3.85.94 1.02 1.5 2.31 1.5 3.9 0 5.58-3.4 6.81-6.63 7.17.52.45.99 1.33.99 2.68v3.98c0 .39.26.85 1 .7 5.76-1.92 9.91-7.36 9.91-13.78C38.5 16 32.01 9.5 24 9.5z"/>
      </svg>`
    },
    {
      id: 'twitter',
      name: 'X / Twitter',
      shortName: 'X',
      kind: 'native',
      href: PROFILE.twitterUrl,
      external: true,
      displayValue: '@bankofempire',
      actionLabel: 'Open X Profile',
      subtitle: 'Follow Lawrence on X / Twitter',
      gradient: 'linear-gradient(145deg, #1e293b, #020617)',
      inDockDesktop: true,
      iosPage: 1,
      iconSvg: `<svg viewBox="0 0 48 48" fill="#fff">
        <path d="M27.3 21.8 37.5 10h-2.4l-8.8 10.2L19.2 10H11l10.7 15.6L11 38h2.4l9.3-10.8L30.2 38H38.4L27.3 21.8zm-3.3 3.8-1.1-1.5-8.6-12.3h3.7l6.9 9.9 1.1 1.5 9 12.9h-3.7l-7.3-10.5z"/>
      </svg>`
    },

    // --- Portfolio Project Apps ---
    {
      id: 'proj-pdf-editor',
      name: 'PDF Studio',
      shortName: 'PDF Studio',
      kind: 'project',
      year: '2026',
      category: 'Development',
      url: '/project/pdf-editor/index.html',
      isLocal: true,
      tech: ['React', 'PDF.js', 'Tailwind CSS', 'Canvas'],
      description: 'Full-featured browser PDF Editor & Studio supporting annotation, page inspection, custom fonts, and document manipulation right inside the browser.',
      gradient: 'linear-gradient(145deg, #f43f5e, #be123c)',
      inDesktopGrid: true,
      iosPage: 0,
      iconSvg: `<svg viewBox="0 0 48 48" fill="none">
        <path d="M14 9h14l8 8v22a3 3 0 0 1-3 3H14a3 3 0 0 1-3-3V12a3 3 0 0 1 3-3z" fill="#fff"/>
        <path d="M28 9v8h8" fill="#fecdd3"/>
        <rect x="14" y="25" width="16" height="8" rx="2" fill="#e11d48"/>
        <text x="22" y="31" text-anchor="middle" fill="#fff" font-size="6.5" font-weight="800" font-family="system-ui">PDF</text>
      </svg>`
    },
    {
      id: 'proj-apk-toolkit',
      name: 'APK Patcher',
      shortName: 'APK Patcher',
      kind: 'project',
      year: '2025',
      category: 'Development',
      url: 'https://github.com/HighLord/Apk-Patch-Toolkit',
      isLocal: false,
      tech: ['Android', 'Smali / APKTool', 'Shell', 'Reverse Engineering'],
      description: 'Android APK Patch Toolkit built for inspecting, decompiling, patching, signing, and repackaging Android application packages efficiently.',
      gradient: 'linear-gradient(145deg, #34d399, #059669)',
      inDesktopGrid: true,
      iosPage: 0,
      iconSvg: `<svg viewBox="0 0 48 48" fill="none">
        <path d="M15 22c0-5 4-9 9-9s9 4 9 9v1H15v-1z" fill="#fff"/>
        <path d="M18 14l-2.5-3.5M30 14l2.5-3.5" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/>
        <circle cx="20.5" cy="18.5" r="1.2" fill="#059669"/>
        <circle cx="27.5" cy="18.5" r="1.2" fill="#059669"/>
        <rect x="15" y="25" width="18" height="12" rx="3" fill="#fff" fill-opacity="0.92"/>
        <path d="M21 31l2 2 4-4" stroke="#059669" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>`
    },
    {
      id: 'proj-crypto-trading',
      name: 'Crypto Trader',
      shortName: 'CryptoBot',
      kind: 'project',
      year: '2025 - 2026',
      category: 'Development',
      url: 'https://webapps.com.ng/login',
      isLocal: false,
      tech: ['Automated Strategies', 'Exchange APIs', 'Web Dashboard', 'Backend'],
      description: 'Cryptocurrency Auto Trading platform featuring automated strategy execution, real-time market monitoring, and authenticated portfolio control.',
      gradient: 'linear-gradient(145deg, #f59e0b, #b45309)',
      inDesktopGrid: true,
      iosPage: 0,
      iconSvg: `<svg viewBox="0 0 48 48" fill="none">
        <path d="M11 32l8-8 6 5 11-12" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M31 17h5v5" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
        <circle cx="19" cy="24" r="2.5" fill="#fef3c7"/>
        <circle cx="25" cy="29" r="2.5" fill="#fef3c7"/>
      </svg>`
    },
    {
      id: 'proj-card',
      name: 'Debit Card UI',
      shortName: 'Card UI',
      kind: 'project',
      year: '2024',
      category: 'Playground',
      url: '/project/card.html',
      isLocal: true,
      tech: ['HTML5', 'CSS 3D', 'JavaScript', 'UI Design'],
      description: 'Interactive 3D flippable Debit Card design concept for WebApps Empire with metallic chip detailing, contactless emblem, and front/back inspection.',
      gradient: 'linear-gradient(145deg, #8b5cf6, #4c1d95)',
      inDesktopGrid: true,
      iosPage: 1,
      iconSvg: `<svg viewBox="0 0 48 48" fill="none">
        <rect x="8" y="14" width="32" height="20" rx="4" fill="#fff" fill-opacity="0.95"/>
        <rect x="8" y="19" width="32" height="4" fill="#4c1d95" fill-opacity="0.85"/>
        <rect x="13" y="26" width="7" height="5" rx="1" fill="#f59e0b"/>
        <circle cx="33" cy="28.5" r="2.6" fill="#ef4444" fill-opacity="0.85"/>
        <circle cx="36" cy="28.5" r="2.6" fill="#f59e0b" fill-opacity="0.85"/>
      </svg>`
    },
    {
      id: 'proj-sports',
      name: 'Sports Calc',
      shortName: 'SportsCalc',
      kind: 'project',
      year: '2023',
      category: 'Playground',
      url: '/project/sports.html',
      isLocal: true,
      tech: ['JavaScript', 'jQuery', 'Multi-Sport Odds', 'Search'],
      description: 'Sports Predictions Calculator supporting Football, Basketball, Tennis, MMA, and more with strictness filters and live fixture search.',
      gradient: 'linear-gradient(145deg, #10b981, #047857)',
      inDesktopGrid: true,
      iosPage: 1,
      iconSvg: `<svg viewBox="0 0 48 48" fill="none">
        <circle cx="24" cy="24" r="14" stroke="#fff" stroke-width="2.6"/>
        <polygon points="24,15 30,20 28,28 20,28 18,20" fill="#fff" fill-opacity="0.9"/>
        <path d="M24 10v5M37 20l-7 0M33 34l-5-6M15 34l5-6M11 20l7 0" stroke="#fff" stroke-width="2"/>
      </svg>`
    },
    {
      id: 'proj-webapps-api',
      name: 'WebApps API',
      shortName: 'WebAppsAPI',
      kind: 'project',
      year: '2022',
      category: 'Development',
      url: 'https://api.webapps.com.ng',
      isLocal: false,
      tech: ['REST API', 'Backend Architecture', 'JSON', 'Endpoints'],
      description: 'Backend API service powering WebApps utilities, data feeds, and frontend integrations with clean structured endpoints.',
      gradient: 'linear-gradient(145deg, #06b6d4, #0e7490)',
      inDesktopGrid: true,
      iosPage: 1,
      iconSvg: `<svg viewBox="0 0 48 48" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
        <path d="M17 16l-7 8 7 8M31 16l7 8-7 8M26 13l-4 22"/>
      </svg>`
    },
    {
      id: 'proj-cryptography',
      name: 'Cryptography',
      shortName: 'CryptoLock',
      kind: 'project',
      year: '2022',
      category: 'Development',
      url: '/project/cryptography.html',
      isLocal: true,
      tech: ['JavaScript', 'Encryption', 'Time-Lock', 'Security'],
      description: 'Interactive Cryptography GUI demonstrating private-key data encryption and decryption with configurable expiration windows.',
      gradient: 'linear-gradient(145deg, #6366f1, #312e81)',
      inDesktopGrid: true,
      iosPage: 1,
      iconSvg: `<svg viewBox="0 0 48 48" fill="none">
        <rect x="13" y="21" width="22" height="16" rx="4" fill="#fff"/>
        <path d="M18 21v-4a6 6 0 0 1 12 0v4" stroke="#fff" stroke-width="3" stroke-linecap="round"/>
        <circle cx="24" cy="28" r="2.5" fill="#4338ca"/>
        <path d="M24 30v3" stroke="#4338ca" stroke-width="2.2" stroke-linecap="round"/>
      </svg>`
    },
    {
      id: 'proj-password',
      name: 'Password Gen',
      shortName: 'PassGen',
      kind: 'project',
      year: '2022',
      category: 'Development',
      url: '/project/password-generator.html',
      isLocal: true,
      tech: ['Deterministic Hashing', 'JavaScript', 'Clipboard', 'CSS'],
      description: 'Deterministic Password Generator creating strong site-specific passwords from a website URL and master password with one-click copy.',
      gradient: 'linear-gradient(145deg, #ec4899, #9d174d)',
      inDesktopGrid: true,
      iosPage: 1,
      iconSvg: `<svg viewBox="0 0 48 48" fill="none">
        <circle cx="18" cy="24" r="6.5" stroke="#fff" stroke-width="3"/>
        <path d="M24.5 24H38v5M33 24v4" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>`
    },
    {
      id: 'proj-alx',
      name: 'ALX DevOps C',
      shortName: 'ALX C Lab',
      kind: 'project',
      year: '2022',
      category: 'Internship',
      url: 'https://github.com/HighLord/alx-low_level_programming',
      isLocal: false,
      tech: ['C Programming', 'Memory & Pointers', 'Linux', 'DevOps'],
      description: 'Low-level systems programming and DevOps internship repository covering C algorithms, memory management, data structures, and shell scripting.',
      gradient: 'linear-gradient(145deg, #475569, #1e293b)',
      inDesktopGrid: true,
      iosPage: 1,
      iconSvg: `<svg viewBox="0 0 48 48" fill="none">
        <rect x="9" y="12" width="30" height="24" rx="4" stroke="#fff" stroke-width="2.6"/>
        <path d="M15 20l5 4-5 4M23 28h9" stroke="#38bdf8" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>`
    },
    {
      id: 'proj-diary',
      name: 'My Diary',
      shortName: 'My Diary',
      kind: 'project',
      year: '2022',
      category: 'Playground',
      url: '/project/diary.html',
      isLocal: true,
      tech: ['HTML5', 'CSS', 'JavaScript', 'Interactive UI'],
      description: 'Personal notebook-styled digital diary web application with ruled-paper aesthetic, authentication flow, and interactive entry pages.',
      gradient: 'linear-gradient(145deg, #fb7185, #e11d48)',
      inDesktopGrid: false,
      iosPage: 1,
      iconSvg: `<svg viewBox="0 0 48 48" fill="none">
        <rect x="13" y="9" width="24" height="30" rx="3" fill="#fff"/>
        <rect x="11" y="14" width="4" height="3" rx="1" fill="#be123c"/>
        <rect x="11" y="22" width="4" height="3" rx="1" fill="#be123c"/>
        <rect x="11" y="30" width="4" height="3" rx="1" fill="#be123c"/>
        <path d="M19 18h12M19 24h12M19 30h8" stroke="#fb7185" stroke-width="2.2" stroke-linecap="round"/>
      </svg>`
    }
  ];

  const DEFAULT_NOTES = [
    {
      id: 'about-me',
      title: 'About Lawrence Chinaka',
      folder: 'Portfolio',
      updated: 'Pinned',
      pinned: true,
      body: `Full-Stack Web Developer & Designer\n\n${PROFILE.shortBio}\n\nMission:\n• Blend tactile interface design with dependable backend engineering.\n• Build fast, expressive web tools and automation systems.\n• Deliver thoughtful user experiences across desktop and mobile.`
    },
    {
      id: 'skills-stack',
      title: 'Skills & Technical Stack',
      folder: 'Portfolio',
      updated: 'Updated 2026',
      pinned: true,
      body: `Frontend & UI/UX Design\n• HTML5, CSS3, Modern Responsive Layouts, Animations & 3D CSS\n• JavaScript (ES6+), jQuery, Interactive Canvas & Browser APIs\n• Design Systems, Prototyping, Mobile-first & Desktop OS Interfaces\n\nBackend & APIs\n• RESTful API Design & Integration (WebApps API)\n• Authentication Flows, Trading Automation & Data Pipelines\n• Server Deployment (Netlify, cPanel, Node.js)\n\nSystems, Security & Tooling\n• C Low-Level Programming, Memory Management & Linux/DevOps (ALX)\n• Applied Cryptography, Key-Based Expiration & Password Generation\n• Android APK Patching & Reverse Engineering Toolkits\n• Git & GitHub Workflow`
    },
    {
      id: 'experience-timeline',
      title: 'Experience & Milestones',
      folder: 'Portfolio',
      updated: '2022 – 2026',
      pinned: false,
      body: `2026 — PDF Studio (Development)\nBuilt a client-side PDF editing studio supporting document inspection, typography, and interactive canvas editing.\n\n2025 – 2026 — Cryptocurrency Auto Trading (Development)\nDesigned and engineered automated crypto trading dashboards and execution workflows at webapps.com.ng.\n\n2025 — Android APK Patch Toolkit (Development)\nCreated an open-source toolkit for inspecting, patching, and rebuilding Android APK packages.\n\n2023 – 2024 — Interactive UI & Calculators (Playground)\nCrafted 3D Debit Card UI concepts and multi-sport prediction calculators.\n\n2022 — WebApps API, Cryptography & ALX Internship\nCompleted ALX low-level C programming & DevOps track while launching WebApps API, Cryptography, and Password Generator tools.`
    },
    {
      id: 'contact-hire',
      title: 'Availability & Direct Contact',
      folder: 'Portfolio',
      updated: 'Open to Work',
      pinned: false,
      body: `Status: ${PROFILE.availability}\n\nDirect Channels:\n• Phone: ${PROFILE.phoneDisplay}\n• Email: ${PROFILE.email}\n• WhatsApp: ${PROFILE.whatsappUrl}\n• LinkedIn: ${PROFILE.linkedinUrl}\n• GitHub: ${PROFILE.githubUrl}\n• X / Twitter: ${PROFILE.twitterUrl}\n\nTip: Tap Phone, Mail, WhatsApp, LinkedIn, GitHub, or X from the Dock or Home Screen to connect directly.`
    }
  ];

  const SAFARI_BOOKMARKS = [
    { name: 'PDF Studio', url: '/project/pdf-editor/index.html', icon: '📄', local: true },
    { name: 'Debit Card UI', url: '/project/card.html', icon: '💳', local: true },
    { name: 'Sports Calc', url: '/project/sports.html', icon: '⚽', local: true },
    { name: 'Cryptography', url: '/project/cryptography.html', icon: '🔐', local: true },
    { name: 'Password Gen', url: '/project/password-generator.html', icon: '🔑', local: true },
    { name: 'My Diary', url: '/project/diary.html', icon: '📓', local: true },
    { name: 'GitHub', url: PROFILE.githubUrl, icon: '🐙', local: false },
    { name: 'LinkedIn', url: PROFILE.linkedinUrl, icon: '💼', local: false },
    { name: 'Crypto Trader', url: 'https://webapps.com.ng/login', icon: '📈', local: false },
    { name: 'WebApps API', url: 'https://api.webapps.com.ng', icon: '⚡', local: false },
    { name: 'APK Toolkit', url: 'https://github.com/HighLord/Apk-Patch-Toolkit', icon: '🤖', local: false },
    { name: 'X / Twitter', url: PROFILE.twitterUrl, icon: '𝕏', local: false }
  ];

  function getApp(id) {
    return APPS.find((a) => a.id === id);
  }

  return {
    PROFILE,
    CURATED_WALLPAPERS,
    APPS,
    DEFAULT_NOTES,
    SAFARI_BOOKMARKS,
    getApp
  };
})();
