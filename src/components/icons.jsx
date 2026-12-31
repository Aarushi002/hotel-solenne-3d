const S = ({ children, size = 20, ...p }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden {...p}>
    {children}
  </svg>
)

export const IconPlus = (p) => <S {...p}><path d="M12 5v14M5 12h14" /></S>
export const IconMinus = (p) => <S {...p}><path d="M5 12h14" /></S>
export const IconReset = (p) => <S {...p}><path d="M3 12a9 9 0 1 0 3-6.7" /><path d="M3 4v5h5" /></S>
export const IconRotate = (p) => <S {...p}><path d="M21 12a9 9 0 1 1-3-6.7" /><path d="M21 4v5h-5" /><circle cx="12" cy="12" r="2" /></S>
export const IconPause = (p) => <S {...p}><path d="M9 6v12M15 6v12" /></S>
export const IconExpand = (p) => <S {...p}><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" /></S>
export const IconClose = (p) => <S {...p}><path d="M6 6l12 12M18 6L6 18" /></S>
export const IconArrowL = (p) => <S {...p}><path d="M15 6l-6 6 6 6" /></S>
export const IconArrowR = (p) => <S {...p}><path d="M9 6l6 6-6 6" /></S>
export const IconArrowDown = (p) => <S {...p}><path d="M12 5v14M6 13l6 6 6-6" /></S>
export const IconCube = (p) => <S {...p}><path d="M12 2l9 5v10l-9 5-9-5V7z" /><path d="M3 7l9 5 9-5M12 12v10" /></S>
export const IconSun = (p) => <S {...p}><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></S>
export const IconSunset = (p) => <S {...p}><path d="M17 18a5 5 0 0 0-10 0" /><path d="M12 9V3M4.2 10.2l1.4 1.4M1 18h2M21 18h2M18.4 11.6l1.4-1.4M23 22H1M16 5l-4-4-4 4" /></S>
export const IconMoon = (p) => <S {...p}><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" /></S>
export const IconBuilding = (p) => <S {...p}><path d="M4 21V5l8-3 8 3v16" /><path d="M9 21v-4h6v4M8 8h1M12 8h1M16 8h-1M8 12h1M12 12h1M15 12h1" /></S>
export const IconBed = (p) => <S {...p}><path d="M3 18v-7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v7M3 14h18M3 18v2M21 18v2" /><path d="M6 9V6h5v3M13 9V6h5v3" /></S>
export const IconSofa = (p) => <S {...p}><path d="M4 11V8a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v3" /><path d="M2 13a2 2 0 0 1 4 0v2h12v-2a2 2 0 0 1 4 0v5H2z" /><path d="M5 18v2M19 18v2" /></S>
export const IconKitchen = (p) => <S {...p}><rect x="4" y="3" width="16" height="18" rx="1" /><path d="M4 10h16M8 6h.01M8 14v3" /></S>
export const IconEye = (p) => <S {...p}><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" /></S>
export const IconCheck = (p) => <S {...p}><path d="M5 12l5 5L20 7" /></S>
export const IconCalendar = (p) => <S {...p}><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18" /></S>
export const IconUsers = (p) => <S {...p}><circle cx="9" cy="8" r="3.5" /><path d="M2 20c0-3.5 3-6 7-6s7 2.5 7 6M16 4.5a3.5 3.5 0 0 1 0 7M18 14c2.4.6 4 2.6 4 6" /></S>
export const IconPin = (p) => <S {...p}><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.5" /></S>
export const IconMail = (p) => <S {...p}><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 7l9 6 9-6" /></S>
export const IconPhone = (p) => <S {...p}><path d="M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2z" /></S>
export const IconPool = (p) => <S {...p}><path d="M2 18c2 0 2-1.5 4-1.5S8 18 10 18s2-1.5 4-1.5 2 1.5 4 1.5 2-1.5 4-1.5M2 22c2 0 2-1.5 4-1.5S8 22 10 22s2-1.5 4-1.5 2 1.5 4 1.5 2-1.5 4-1.5" /><path d="M8 15V5a2 2 0 0 1 4 0M16 15V5a2 2 0 0 0-4 0M8 9h8M8 13h8" /></S>
export const IconSpa = (p) => <S {...p}><path d="M12 21c-5 0-9-3-9-8 3 0 6 1.5 9 5 3-3.5 6-5 9-5 0 5-4 8-9 8z" /><path d="M12 18c-2-3-2-7 0-11 2 4 2 8 0 11z" /></S>
export const IconDine = (p) => <S {...p}><path d="M7 2v8a2 2 0 0 0 2 2v10M11 2v8a2 2 0 0 1-2 2M9 2v6M17 22V2c-2 1-3 4-3 7s1 4 3 4" /></S>
export const IconBell = (p) => <S {...p}><path d="M3 18h18M5 18a7 7 0 0 1 14 0M12 8V6M10 6h4" /></S>
export const IconGym = (p) => <S {...p}><path d="M6 7v10M18 7v10M3 9v6M21 9v6M6 12h12" /></S>
export const IconCar = (p) => <S {...p}><path d="M5 17h14M3 17v-4l2-5a2 2 0 0 1 2-1h10a2 2 0 0 1 2 1l2 5v4" /><circle cx="7" cy="17" r="2" /><circle cx="17" cy="17" r="2" /><path d="M3 12h18" /></S>
export const IconInfo = (p) => <S {...p}><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8h.01" /></S>
export const IconSparkle = (p) => <S {...p}><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z" /><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z" /></S>
export const IconHand = (p) => <S {...p}><path d="M8 13V5.5a1.5 1.5 0 0 1 3 0V12M11 11.5v-7a1.5 1.5 0 0 1 3 0V12M14 6.5a1.5 1.5 0 0 1 3 0V13M17 9.5a1.5 1.5 0 0 1 3 0V15a7 7 0 0 1-7 7h-1a7 7 0 0 1-5.6-2.8L3.3 15.4a1.6 1.6 0 0 1 2.4-2l2.3 2.1" /></S>

export const IconWhatsApp = ({ size = 24 }) => (
  <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden fill="currentColor">
    <path d="M16.04 3C9.4 3 4 8.33 4 14.9c0 2.3.67 4.53 1.93 6.45L4 29l7.86-1.88A12.2 12.2 0 0 0 16.04 27C22.67 27 28 21.67 28 15.1 28 8.33 22.67 3 16.04 3zm0 21.8c-1.9 0-3.76-.5-5.38-1.47l-.39-.23-4.66 1.12 1.15-4.4-.25-.4a9.6 9.6 0 0 1-1.49-5.12c0-5.37 4.45-9.74 9.98-9.74 5.43 0 9.85 4.47 9.85 10.04 0 5.4-4.42 10.2-8.81 10.2zm5.47-7.3c-.3-.15-1.77-.86-2.05-.96-.27-.1-.47-.15-.67.15-.2.29-.77.95-.94 1.15-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.47a9 9 0 0 1-1.66-2.04c-.17-.3-.02-.45.13-.6.13-.13.3-.35.45-.52.15-.17.2-.3.3-.49.1-.2.05-.37-.02-.52-.08-.15-.67-1.6-.92-2.2-.24-.57-.49-.5-.67-.5h-.57c-.2 0-.52.08-.79.37-.27.3-1.04 1.01-1.04 2.47s1.06 2.86 1.21 3.06c.15.2 2.09 3.18 5.06 4.46.71.3 1.26.49 1.69.62.71.23 1.36.2 1.87.12.57-.09 1.77-.72 2.02-1.42.25-.7.25-1.3.17-1.42-.07-.13-.27-.2-.57-.35z" />
  </svg>
)
