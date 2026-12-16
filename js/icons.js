/**
 * 魔法言語小天地 v3.3 — 日系繪本風雙色向量圖示庫 (Storybook Duotone SVG Icons)
 * 統一全站視覺風格，取代各作業系統原生 Emoji 圖示。
 */
window.FungIcons = (function () {
  const S = 'stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"';

  const ICONS = {
    home: `
      <path d="M4 11.5L12 4.5l8 7v8a1.5 1.5 0 0 1-1.5 1.5h-4v-5.5h-5V21h-4A1.5 1.5 0 0 1 4 19.5v-8z" fill="#FEF3C7" ${S}/>
      <path d="M2.5 12L12 3.8 21.5 12" fill="none" stroke="#F59E0B" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
      <rect x="9.5" y="14.5" width="5" height="6.5" rx="1" fill="#BAE6FD" stroke="#0284C7" stroke-width="1.5"/>
    `,
    speech: `
      <path d="M4 6.5A3.5 3.5 0 0 1 7.5 3h9A3.5 3.5 0 0 1 20 6.5v6A3.5 3.5 0 0 1 16.5 16H10l-4.5 3.8V16A3.5 3.5 0 0 1 4 12.5v-6z" fill="#E0F2FE" stroke="#0284C7" stroke-width="1.85" stroke-linejoin="round"/>
      <path d="M8.5 8.5c1.1 1.4 3.4 1.4 4.5 0" fill="none" stroke="#0369A1" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M15.8 7.5c.8 1 .8 2.8 0 3.8" fill="none" stroke="#F59E0B" stroke-width="1.85" stroke-linecap="round"/>
      <circle cx="9.2" cy="6.8" r=".7" fill="#0369A1"/>
      <circle cx="12.3" cy="6.8" r=".7" fill="#0369A1"/>
    `,
    'badge-talk': `
      <path d="M3.5 7A3.5 3.5 0 0 1 7 3.5h7.5A3.5 3.5 0 0 1 18 7v4.5a3.5 3.5 0 0 1-3.5 3.5H9.2L5 18.2V15A3.5 3.5 0 0 1 3.5 11.5V7z" fill="#E0F2FE" stroke="#0284C7" stroke-width="1.85" stroke-linejoin="round"/>
      <path d="M18 11.5h.5A2.5 2.5 0 0 1 21 14v3a2.5 2.5 0 0 1-2.5 2.5H17v2.2l-2.6-2.2H12a2.5 2.5 0 0 1-2.4-1.8" fill="#FEF3C7" stroke="#D97706" stroke-width="1.65" stroke-linejoin="round"/>
      <circle cx="8" cy="9.2" r=".9" fill="#0284C7"/>
      <circle cx="10.8" cy="9.2" r=".9" fill="#0284C7"/>
      <circle cx="13.6" cy="9.2" r=".9" fill="#0284C7"/>
    `,
    book: `
      <path d="M3.5 5.5C3.5 4.7 4.2 4 5 4h5.5A2.5 2.5 0 0 1 13 6.5v13a2 2 0 0 0-2-2H5a1.5 1.5 0 0 1-1.5-1.5V5.5z" fill="#FEF3C7" stroke="#D97706" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M20.5 5.5C20.5 4.7 19.8 4 19 4h-5.5A2.5 2.5 0 0 0 11 6.5v13a2 2 0 0 1 2-2h6a1.5 1.5 0 0 0 1.5-1.5V5.5z" fill="#FFFBEB" stroke="#D97706" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M6.5 8.2h3.2M6.5 11.2h3.2M14.3 8.2h3.2M14.3 11.2h2.4" stroke="#F59E0B" stroke-width="1.6" stroke-linecap="round"/>
    `,
    paw: `
      <ellipse cx="12" cy="15.2" rx="4.4" ry="3.8" fill="#FEF3C7" stroke="#D97706" stroke-width="1.8"/>
      <circle cx="6.2" cy="10.2" r="1.7" fill="#FDE68A" stroke="#D97706" stroke-width="1.6"/>
      <circle cx="9.8" cy="7.2" r="1.7" fill="#FDE68A" stroke="#D97706" stroke-width="1.6"/>
      <circle cx="14.2" cy="7.2" r="1.7" fill="#FDE68A" stroke="#D97706" stroke-width="1.6"/>
      <circle cx="17.8" cy="10.2" r="1.7" fill="#FDE68A" stroke="#D97706" stroke-width="1.6"/>
    `,
    map: `
      <path d="M3.5 6.2L9 4l6 2.2L20.5 4v13.8L15 20l-6-2.2L3.5 20V6.2z" fill="#DCFCE7" stroke="#059669" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M9 4v13.8M15 6.2V20" stroke="#10B981" stroke-width="1.5" stroke-dasharray="2 2"/>
      <circle cx="12" cy="10.5" r="1.8" fill="#F59E0B" stroke="#FFFFFF" stroke-width="1.2"/>
    `,
    train: `
      <rect x="5" y="3.5" width="14" height="14.5" rx="4" fill="#E0F2FE" stroke="#0284C7" stroke-width="1.85"/>
      <rect x="7.5" y="6.5" width="9" height="5" rx="1.5" fill="#FFFFFF" stroke="#38BDF8" stroke-width="1.5"/>
      <circle cx="8.5" cy="14.5" r="1.2" fill="#F59E0B"/>
      <circle cx="15.5" cy="14.5" r="1.2" fill="#F59E0B"/>
      <path d="M8 18l-2 2.8M16 18l2 2.8M6.5 20.5h11" stroke="#0369A1" stroke-width="1.75" stroke-linecap="round"/>
    `,
    library: `
      <rect x="4" y="4.5" width="4.5" height="15" rx="1.2" fill="#E0F2FE" stroke="#0284C7" stroke-width="1.7"/>
      <rect x="9.75" y="4.5" width="4.5" height="15" rx="1.2" fill="#FEF3C7" stroke="#D97706" stroke-width="1.7"/>
      <path d="M15.6 5.2l4.2-1 1.6 14.5-4.2 1-1.6-14.5z" fill="#DCFCE7" stroke="#059669" stroke-width="1.7" stroke-linejoin="round"/>
      <path d="M5.5 8h1.5M11.2 8h1.5" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>
    `,
    chat: `
      <path d="M4.5 6A3 3 0 0 1 7.5 3h9A3 3 0 0 1 19.5 6v7.5a3 3 0 0 1-3 3h-5.8L6 20.5V16.5A3 3 0 0 1 4.5 13.5V6z" fill="#DCFCE7" stroke="#059669" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M8.5 8.5h7M8.5 11.8h4.5" stroke="#047857" stroke-width="1.75" stroke-linecap="round"/>
    `,
    settings: `
      <circle cx="12" cy="12" r="3.2" fill="#FEF3C7" stroke="#475569" stroke-width="1.8"/>
      <path d="M19.4 13.5a7.7 7.7 0 0 0 .1-3l2-1.4-1.8-3.1-2.3.8a7.8 7.8 0 0 0-2.6-1.5L14.2 3h-4.4l-.6 2.3a7.8 7.8 0 0 0-2.6 1.5l-2.3-.8L2.5 9.1l2 1.4a7.7 7.7 0 0 0 0 3l-2 1.4 1.8 3.1 2.3-.8a7.8 7.8 0 0 0 2.6 1.5l.6 2.3h4.4l.6-2.3a7.8 7.8 0 0 0 2.6-1.5l2.3.8 1.8-3.1-2-1.4z" fill="none" stroke="#475569" stroke-width="1.65" stroke-linejoin="round"/>
    `,
    logout: `
      <path d="M10 4.5H6a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h4" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>
      <path d="M14.5 8.2L19 12l-4.5 3.8M18.5 12H9" fill="none" stroke="#E11D48" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>
    `,
    star: `
      <path d="M12 3.2l2.6 5.4 5.9.8-4.3 4.2 1 5.9L12 16.7l-5.2 2.8 1-5.9-4.3-4.2 5.9-.8L12 3.2z" fill="#FDE047" stroke="#D97706" stroke-width="1.75" stroke-linejoin="round"/>
    `,
    calendar: `
      <rect x="3.5" y="5" width="17" height="15.5" rx="3" fill="#FFFFFF" stroke="#0284C7" stroke-width="1.8"/>
      <path d="M3.5 9.5h17" stroke="#0284C7" stroke-width="1.7"/>
      <path d="M8 3.2v3.2M16 3.2v3.2" stroke="#D97706" stroke-width="2" stroke-linecap="round"/>
      <circle cx="8.5" cy="13.8" r="1.1" fill="#10B981"/>
      <circle cx="12" cy="13.8" r="1.1" fill="#10B981"/>
      <circle cx="15.5" cy="13.8" r="1.1" fill="#F59E0B"/>
    `,
    backpack: `
      <path d="M6.5 10.5A5.5 5.5 0 0 1 17.5 10.5V19a2 2 0 0 1-2 2h-7a2 2 0 0 1-2-2v-8.5z" fill="#E0F2FE" stroke="#0284C7" stroke-width="1.8"/>
      <path d="M9.5 5a2.5 2.5 0 0 1 5 0" fill="none" stroke="#0369A1" stroke-width="1.8" stroke-linecap="round"/>
      <rect x="8.5" y="13" width="7" height="5" rx="1.4" fill="#FEF3C7" stroke="#D97706" stroke-width="1.5"/>
    `,
    sparkles: `
      <path d="M12 3l1.7 4.8L18.5 9.5l-4.8 1.7L12 16l-1.7-4.8L5.5 9.5l4.8-1.7L12 3z" fill="#FEF08A" stroke="#D97706" stroke-width="1.7" stroke-linejoin="round"/>
      <path d="M19 15.5l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8.8-2z" fill="#BAE6FD" stroke="#0284C7" stroke-width="1.3" stroke-linejoin="round"/>
    `,
    'arrow-right': `
      <path d="M5 12h14M13.5 6.5L19 12l-5.5 5.5" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>
    `,
    compass: `
      <circle cx="12" cy="12" r="8.5" fill="#E0F2FE" stroke="#0284C7" stroke-width="1.8"/>
      <polygon points="15.5,8.5 13.4,13.4 8.5,15.5 10.6,10.6" fill="#FDE047" stroke="#D97706" stroke-width="1.5" stroke-linejoin="round"/>
    `,
    puzzle: `
      <path d="M10.5 4.5a2 2 0 0 1 3.8 0H18a1.5 1.5 0 0 1 1.5 1.5v3.7a2 2 0 0 1 0 3.8V18a1.5 1.5 0 0 1-1.5 1.5h-4.2a2 2 0 0 0-3.6 0H6A1.5 1.5 0 0 1 4.5 18v-4.2a2 2 0 0 0 0-3.6V6A1.5 1.5 0 0 1 6 4.5h4.5z" fill="#EDE9FE" stroke="#7C3AED" stroke-width="1.75" stroke-linejoin="round"/>
    `,
    'shield-lock': `
      <path d="M12 3.2L19 6v5.5c0 4.5-3 8.1-7 9.5-4-1.4-7-5-7-9.5V6l7-2.8z" fill="#DCFCE7" stroke="#059669" stroke-width="1.8" stroke-linejoin="round"/>
      <rect x="9.5" y="10.8" width="5" height="4.2" rx="1" fill="#FFFFFF" stroke="#059669" stroke-width="1.5"/>
      <path d="M10.5 10.8V9.4a1.5 1.5 0 0 1 3 0v1.4" fill="none" stroke="#059669" stroke-width="1.5"/>
    `,
    volume: `
      <path d="M4.5 9.8H8l4.5-3.8v12L8 14.2H4.5a1 1 0 0 1-1-1v-2.4a1 1 0 0 1 1-1z" fill="#BAE6FD" stroke="#0284C7" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M15.8 8.8a4.5 4.5 0 0 1 0 6.4M18.5 6.4a7.8 7.8 0 0 1 0 11.2" fill="none" stroke="#F59E0B" stroke-width="1.85" stroke-linecap="round"/>
    `,
    turtle: `
      <path d="M5 14c0-3.8 3.2-6.5 7-6.5s6.5 2.7 6.5 6.5H5z" fill="#DCFCE7" stroke="#059669" stroke-width="1.8" stroke-linejoin="round"/>
      <circle cx="19" cy="12" r="2" fill="#A7F3D0" stroke="#059669" stroke-width="1.6"/>
      <path d="M6.5 14v2.5M10 14v2.5M14 14v2.5M17 14v2.5" stroke="#059669" stroke-width="1.75" stroke-linecap="round"/>
    `,
    mic: `
      <rect x="9" y="3.5" width="6" height="10" rx="3" fill="#FFE4E6" stroke="#E11D48" stroke-width="1.8"/>
      <path d="M6 11a6 6 0 0 0 12 0M12 17v3.5M9 20.5h6" fill="none" stroke="#E11D48" stroke-width="1.85" stroke-linecap="round"/>
    `,
    stop: `
      <rect x="6" y="6" width="12" height="12" rx="2.5" fill="#FFE4E6" stroke="#E11D48" stroke-width="1.9"/>
    `,
    play: `
      <polygon points="7,5 19,12 7,19" fill="#DCFCE7" stroke="#059669" stroke-width="1.85" stroke-linejoin="round"/>
    `,
    target: `
      <circle cx="12" cy="12" r="8.5" fill="#FEF3C7" stroke="#D97706" stroke-width="1.75"/>
      <circle cx="12" cy="12" r="4.8" fill="#FFFFFF" stroke="#0284C7" stroke-width="1.6"/>
      <circle cx="12" cy="12" r="1.8" fill="#E11D48"/>
    `,
    check: `
      <path d="M5.5 12.5l4.2 4.2L18.8 7.5" fill="none" stroke="#059669" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/>
    `,
    'check-circle': `
      <circle cx="12" cy="12" r="8.5" fill="#DCFCE7" stroke="#059669" stroke-width="1.8"/>
      <path d="M8.4 12.4l2.4 2.4 4.8-5" fill="none" stroke="#047857" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    `,
    refresh: `
      <path d="M19.5 10.5A7.5 7.5 0 0 0 6.2 7.2M4.5 13.5A7.5 7.5 0 0 0 17.8 16.8" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round"/>
      <polyline points="16.5,10.5 19.8,10.8 20,7.5" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"/>
      <polyline points="7.5,13.5 4.2,13.2 4,16.5" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"/>
    `,
    search: `
      <circle cx="10.8" cy="10.8" r="6" fill="#E0F2FE" stroke="#0284C7" stroke-width="1.85"/>
      <path d="M15.2 15.2l4.5 4.5" stroke="#0284C7" stroke-width="2" stroke-linecap="round"/>
    `,
    trophy: `
      <path d="M7.5 4.5h9v5.2a4.5 4.5 0 0 1-9 0V4.5z" fill="#FEF08A" stroke="#D97706" stroke-width="1.8"/>
      <path d="M7.5 6.2H5a1.5 1.5 0 0 0-1.5 1.5v1.1A2.7 2.7 0 0 0 6.2 11.5h1.3M16.5 6.2H19a1.5 1.5 0 0 1 1.5 1.5v1.1a2.7 2.7 0 0 1-2.7 2.7h-1.3" fill="none" stroke="#D97706" stroke-width="1.6"/>
      <path d="M12 14.2v4.3M8.5 19.5h7" stroke="#B45309" stroke-width="1.9" stroke-linecap="round"/>
    `,
    crown: `
      <path d="M4 17.5L5.5 7.5l4.2 3.8L12 6l2.3 5.3 4.2-3.8L20 17.5H4z" fill="#FDE047" stroke="#D97706" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M4.5 19.8h15" stroke="#B45309" stroke-width="1.9" stroke-linecap="round"/>
    `,
    medal: `
      <circle cx="12" cy="14" r="5.5" fill="#FEF08A" stroke="#D97706" stroke-width="1.8"/>
      <path d="M8.5 3.8l2 5.2M15.5 3.8l-2 5.2" stroke="#0284C7" stroke-width="1.85" stroke-linecap="round"/>
      <circle cx="12" cy="14" r="2" fill="#F59E0B"/>
    `,
    edit: `
      <path d="M4 20h4.2L18.8 9.4a1.8 1.8 0 0 0 0-2.6l-1.6-1.6a1.8 1.8 0 0 0-2.6 0L4 15.8V20z" fill="#FEF3C7" stroke="#D97706" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M13.2 6.8l4 4" stroke="#D97706" stroke-width="1.7"/>
    `,
    save: `
      <path d="M5 4h11l3 3v12a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 5 19V4z" fill="#E0F2FE" stroke="#0284C7" stroke-width="1.8" stroke-linejoin="round"/>
      <rect x="8" y="4" width="6.5" height="4.5" fill="#FFFFFF" stroke="#0284C7" stroke-width="1.4"/>
      <rect x="8" y="13" width="8" height="7" rx="1" fill="#FEF3C7" stroke="#D97706" stroke-width="1.4"/>
    `,
    lock: `
      <rect x="5.5" y="10.5" width="13" height="9.5" rx="2.5" fill="#FEF3C7" stroke="#D97706" stroke-width="1.8"/>
      <path d="M8.5 10.5V7.8a3.5 3.5 0 0 1 7 0v2.7" fill="none" stroke="#92400E" stroke-width="1.85"/>
      <circle cx="12" cy="15.2" r="1.3" fill="#B45309"/>
    `,
    unlock: `
      <rect x="5.5" y="10.5" width="13" height="9.5" rx="2.5" fill="#DCFCE7" stroke="#059669" stroke-width="1.8"/>
      <path d="M8.5 10.5V7.8a3.5 3.5 0 0 1 6.6-1.6" fill="none" stroke="#047857" stroke-width="1.85" stroke-linecap="round"/>
      <circle cx="12" cy="15.2" r="1.3" fill="#047857"/>
    `,
    pin: `
      <path d="M12 21s5.8-5.4 5.8-10A5.8 5.8 0 1 0 6.2 11c0 4.6 5.8 10 5.8 10z" fill="#FFE4E6" stroke="#E11D48" stroke-width="1.8" stroke-linejoin="round"/>
      <circle cx="12" cy="10.8" r="2.1" fill="#FFFFFF" stroke="#E11D48" stroke-width="1.6"/>
    `,
    send: `
      <path d="M3.5 11.5L20 4.2l-3.8 15.6-4.5-4.8-4.5 2.5.8-4.3 9-6-10.2 5.3-3.3-1z" fill="#E0F2FE" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round"/>
    `,
    inbox: `
      <path d="M4.5 13l2-7h11l2 7v5.5A1.5 1.5 0 0 1 18 20H6a1.5 1.5 0 0 1-1.5-1.5V13z" fill="#E0F2FE" stroke="#0284C7" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M4.5 13h4.2l1.6 2.5h3.4l1.6-2.5h4.2" fill="none" stroke="#0284C7" stroke-width="1.75" stroke-linejoin="round"/>
    `,
    qr: `
      <rect x="4" y="4" width="6.5" height="6.5" rx="1.2" fill="#E0F2FE" stroke="#0284C7" stroke-width="1.8"/>
      <rect x="13.5" y="4" width="6.5" height="6.5" rx="1.2" fill="#FEF3C7" stroke="#D97706" stroke-width="1.8"/>
      <rect x="4" y="13.5" width="6.5" height="6.5" rx="1.2" fill="#DCFCE7" stroke="#059669" stroke-width="1.8"/>
      <path d="M14 14h2.5v2.5H14zM17.5 17.5H20V20h-2.5zM17.5 14H20M14 17.5V20" stroke="#334155" stroke-width="1.8" stroke-linecap="round"/>
    `,
    plus: `
      <circle cx="12" cy="12" r="8.5" fill="#E0F2FE" stroke="#0284C7" stroke-width="1.8"/>
      <path d="M12 8.2v7.6M8.2 12h7.6" stroke="#0369A1" stroke-width="2" stroke-linecap="round"/>
    `,
    cloud: `
      <path d="M6.8 18.2h10.4a3.6 3.6 0 0 0 .5-7.1A5.2 5.2 0 0 0 7.6 9.5a4 4 0 0 0-.8 8.7z" fill="#DCFCE7" stroke="#059669" stroke-width="1.8" stroke-linejoin="round"/>
    `,
    gift: `
      <rect x="4.5" y="9.5" width="15" height="10.5" rx="1.8" fill="#FEF3C7" stroke="#D97706" stroke-width="1.8"/>
      <path d="M3.5 7h17v2.8h-17z" fill="#FFE4E6" stroke="#E11D48" stroke-width="1.6" stroke-linejoin="round"/>
      <path d="M12 7v13M12 7c-2.2 0-3.5-2.6-1.8-3.5C11.6 2.8 12 5 12 7zm0 0c2.2 0 3.5-2.6 1.8-3.5C12.4 2.8 12 5 12 7z" stroke="#E11D48" stroke-width="1.6" fill="none"/>
    `,
    flag: `
      <path d="M6 20.5V4.5M6 4.8h11.5l-2.2 3.8 2.2 3.8H6" fill="#FFE4E6" stroke="#E11D48" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
    `,
    heart: `
      <path d="M12 19.5s-6.8-4.3-7.6-8.7C3.8 7.7 6.1 5.5 8.6 5.5c1.6 0 2.8.8 3.4 2 .6-1.2 1.8-2 3.4-2 2.5 0 4.8 2.2 4.2 5.3-.8 4.4-7.6 8.7-7.6 8.7z" fill="#FFE4E6" stroke="#E11D48" stroke-width="1.75" stroke-linejoin="round"/>
    `,
    'sound-on': `
      <path d="M4.5 9.8H8l4.5-3.8v12L8 14.2H4.5a1 1 0 0 1-1-1v-2.4a1 1 0 0 1 1-1z" fill="#FEF3C7" stroke="#D97706" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M15.8 8.8a4.5 4.5 0 0 1 0 6.4M18.4 6.4a7.8 7.8 0 0 1 0 11.2" fill="none" stroke="#0284C7" stroke-width="1.85" stroke-linecap="round"/>
    `,
    'sound-off': `
      <path d="M4.5 9.8H8l4.5-3.8v12L8 14.2H4.5a1 1 0 0 1-1-1v-2.4a1 1 0 0 1 1-1z" fill="#F1F5F9" stroke="#64748B" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M16 9.5l4.5 5M20.5 9.5L16 14.5" fill="none" stroke="#E11D48" stroke-width="1.9" stroke-linecap="round"/>
    `,
    play: `
      <circle cx="12" cy="12" r="9" fill="#FEF3C7" stroke="#B45309" stroke-width="1.8"/>
      <polygon points="10,8.2 16.5,12 10,15.8" fill="#F59E0B" stroke="#78350F" stroke-width="1.5" stroke-linejoin="round"/>
    `,
    ticket: `
      <path d="M4 8.5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v1.8a1.7 1.7 0 0 0 0 3.4v1.8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-1.8a1.7 1.7 0 0 0 0-3.4V8.5z" fill="#FEF3C7" stroke="#D97706" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M10 6.8v10.4" stroke="#F59E0B" stroke-width="1.5" stroke-dasharray="2 2"/>
      <circle cx="15" cy="12" r="1.6" fill="#38BDF8" stroke="#0284C7" stroke-width="1.3"/>
    `,
    flame: `
      <path d="M12.3 3.5c.8 3.1-1.5 4.7-2.1 6.7-.4 1.3.1 2.6.9 3.3-.6-1.5.2-2.9 1.6-3.7 2.8 1.5 4.8 4.1 4.8 7a5.5 5.5 0 1 1-11 0c0-3.8 2.7-6.7 5.8-13.3z" fill="#FED7AA" stroke="#EA580C" stroke-width="1.75" stroke-linejoin="round"/>
    `,
    'arrow-left': `
      <path d="M19 12H5M10.5 6.5L5 12l5.5 5.5" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>
    `,
    trash: `
      <path d="M4.5 7h15M9.5 4.2h5M7.2 7l1 12.2a1.5 1.5 0 0 0 1.5 1.3h4.6a1.5 1.5 0 0 0 1.5-1.3L16.8 7" fill="#FFE4E6" stroke="#E11D48" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M10.2 10.5v6M13.8 10.5v6" stroke="#E11D48" stroke-width="1.65" stroke-linecap="round"/>
    `,
    utensils: `
      <path d="M4.5 12.5h15a7.5 7.5 0 0 1-15 0z" fill="#FEF3C7" stroke="#D97706" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M8 20h8M7.5 4.5v5M9.8 4.5v5M8.6 4.5v8M16.2 4.5c1.3 0 2 1.2 2 2.8 0 1.4-.7 2.4-2 2.4v2.8" fill="none" stroke="#D97706" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"/>
    `,
    chest: `
      <rect x="3.5" y="9" width="17" height="11" rx="2.2" fill="#FEF3C7" stroke="#D97706" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M3.5 10.5C3.5 6.8 6.8 4.8 12 4.8s8.5 2 8.5 5.7H3.5z" fill="#FDE68A" stroke="#D97706" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M3.5 12.5h17" stroke="#B45309" stroke-width="1.8"/>
      <rect x="10" y="10.5" width="4" height="4.5" rx="1" fill="#F59E0B" stroke="#78350F" stroke-width="1.3"/>
    `,
    hanger: `
      <path d="M10.2 7.2a2 2 0 1 1 3.6 1.2c-.3.6-1.8 1.2-1.8 2.1v1" fill="none" stroke="#7C3AED" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M12 11.5L3.8 16.8a1.4 1.4 0 0 0 .8 2.6h14.8a1.4 1.4 0 0 0 .8-2.6L12 11.5z" fill="#EDE9FE" stroke="#7C3AED" stroke-width="1.8" stroke-linejoin="round"/>
    `,
    bag: `
      <path d="M6.5 9.2h11l1.2 9.8a1.8 1.8 0 0 1-1.8 2H7.1a1.8 1.8 0 0 1-1.8-2L6.5 9.2z" fill="#DCFCE7" stroke="#059669" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M9.2 9.2V7a2.8 2.8 0 0 1 5.6 0v2.2" fill="none" stroke="#059669" stroke-width="1.8" stroke-linecap="round"/>
      <circle cx="12" cy="14.2" r="2" fill="#FEF08A" stroke="#D97706" stroke-width="1.4"/>
    `,
    moon: `
      <path d="M15.8 4.8A7.6 7.6 0 1 0 19.6 17a6.6 6.6 0 0 1-3.8-12.2z" fill="#FEF9C3" stroke="#D97706" stroke-width="1.8" stroke-linejoin="round"/>
    `
  };

  function svg(name, extraClass = '') {
    const inner = ICONS[name] || ICONS.sparkles;
    const cls = extraClass ? `ui-ico ${extraClass}` : 'ui-ico';
    return `<span class="${cls}" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false">${inner}</svg></span>`;
  }

  function hydrate(root = document) {
    if (!root || !root.querySelectorAll) return;
    root.querySelectorAll('[data-ico]').forEach((el) => {
      const name = el.getAttribute('data-ico');
      const inner = ICONS[name] || ICONS.sparkles;
      el.classList.add('ui-ico');
      el.setAttribute('aria-hidden', 'true');
      el.innerHTML = `<svg viewBox="0 0 24 24" focusable="false">${inner}</svg>`;
    });
  }

  return { svg, hydrate };
})();
