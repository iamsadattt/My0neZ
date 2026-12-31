/* =========================================================================
   MyOneZ Web Application — Zero-build SPA matching the Mobile v2 App
   Backend: Django REST API (/api/v1/) with HttpOnly Cookie JWT + CSRF
   ========================================================================= */

(() => {
  "use strict";

  const API = "/api/v1";
  const SETTINGS_KEY = "myonez.web.settings.v1";
  const WRITE_OWN_PREFIX = "myonez.web.writeown.";
  const DEFAULT_SETTINGS = {
    defaultChannel: "whatsapp",
    defaultTone: "warm",
    defaultFrequency: { mode: "randomized", days: 30, jitter: 5 },
    notifyDraftReady: true,
    notifyDaily: true,
    dailyTime: "08:00",
  };

  /* -----------------------------------------------------------------------
     1. SVG Icons (2px stroke line icons matching BottomTabBar / Lucide / Ionicons)
     ----------------------------------------------------------------------- */
  const I = {
    back: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>`,
    chevronRight: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>`,
    arrowRight: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>`,
    bell: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>`,
    plus: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>`,
    search: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>`,
    x: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`,
    check: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`,
    checkSm: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`,
    sparkles: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.9 5.8a2 2 0 0 0 1.3 1.3L21 12l-5.8 1.9a2 2 0 0 0-1.3 1.3L12 21l-1.9-5.8a2 2 0 0 0-1.3-1.3L3 12l5.8-1.9a2 2 0 0 0 1.3-1.3L12 3z"/></svg>`,
    users: `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6"/><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8"/><path d="M18 14.2c2.1.7 3.5 2.8 3.5 5.8"/></svg>`,
    message: `<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>`,
    chatSquare: `<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5h16v11H9l-5 4z"/><path d="M8 9h8M8 12h5"/></svg>`,
    gift: `<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 12 20 22 4 22 4 12"/><rect x="2" y="7" width="20" height="5"/><line x1="12" y1="22" x2="12" y2="7"/><path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z"/><path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z"/></svg>`,
    heart: `<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>`,
    pencil: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3a2.83 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"/></svg>`,
    refresh: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M3 21v-5h5"/><path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/></svg>`,
    moreVert: `<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="5" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="12" cy="19" r="1.8"/></svg>`,
    copy: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>`,
    trash: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>`,
    swap: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 3l4 4-4 4"/><path d="M20 7H4"/><path d="M8 21l-4-4 4-4"/><path d="M4 17h16"/></svg>`,
    info: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>`,
    clock: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`,
    calendar: `<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>`,
    shield: `<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>`,
    link: `<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>`,
    lock: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>`,
    mailCheck: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 13V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v12c0 1.1.9 2 2 2h8"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/><path d="m16 19 2 2 4-4"/></svg>`,
    mail: `<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>`,
    at: `<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M16 8v5a3 3 0 0 0 6 0v-1a10 10 0 1 0-3.92 7.94"/></svg>`,
    send: `<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>`,
    phone: `<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/></svg>`,
    chatBubble: `<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>`,
    camera: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>`,
    eye: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>`,
    eyeOff: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>`,
    tag: `<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/></svg>`,
    external: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>`,
    warning: `<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`,
    sliders: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/></svg>`,
    note: `<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>`,
    compass: `<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>`,
    video: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="23 7 16 12 23 17 23 7"/><rect x="1" y="5" width="15" height="14" rx="2"/></svg>`,
    whatsapp: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/><path d="M9.5 9.5c.3 1.4 1.6 3.1 3.4 4.1.6.3 1.2.4 1.6.1l.7-.6"/><path d="M9.5 9.5l.6-.7"/></svg>`,
  };

  function logoSVG(size = 40, idSuffix = "logo") {
    return `<svg class="logo-mark" width="${size}" height="${size}" viewBox="0 0 64 64" aria-hidden="true">
      <defs>
        <linearGradient id="mz_${idSuffix}" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#2563EB"></stop>
          <stop offset="1" stop-color="#1E3A8A"></stop>
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="18" fill="url(#mz_${idSuffix})"></rect>
      <path d="M19 21 H44 L20 43 H45" stroke="#FFFFFF" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" fill="none"></path>
      <circle cx="19" cy="21" r="6.5" fill="#60A5FA" stroke="#FFFFFF" stroke-width="3"></circle>
      <circle cx="45" cy="43" r="6.5" fill="#60A5FA" stroke="#FFFFFF" stroke-width="3"></circle>
    </svg>`;
  }

  /* -----------------------------------------------------------------------
     2. Labels, Constants & Helpers
     ----------------------------------------------------------------------- */
  const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const DAY_MS = 86400000;

  const CHANNEL_LABEL = {
    whatsapp: "WhatsApp",
    telegram: "Telegram",
    sms: "SMS",
    email: "Gmail",
    messenger: "Messenger",
  };
  const CHANNEL_META = {
    whatsapp: { label: "WhatsApp", sub: "Opens your WhatsApp", bg: "#DCFCE7", fg: "#15803D", icon: I.whatsapp, max: 4096 },
    telegram: { label: "Telegram", sub: "Opens Telegram with your message ready", bg: "#DBEAFE", fg: "#1D4ED8", icon: I.send, max: 4096 },
    sms: { label: "SMS", sub: "Opens your SMS app", bg: "#E2E8F0", fg: "#475569", icon: I.chatSquare, max: 160 },
    email: { label: "Gmail", sub: "Opens your mail app with the message ready", bg: "#FEE2E2", fg: "#B91C1C", icon: I.mail, max: 10000 },
    messenger: { label: "Messenger", sub: "Copies the message, then opens the chat", bg: "#E0E7FF", fg: "#4338CA", icon: I.chatBubble, max: 10000 },
  };
  const RELATIONSHIP_LABEL = {
    friend: "Friend",
    family: "Family",
    colleague: "Colleague",
    mentor: "Mentor",
    other: "Other",
  };
  const RELATIONSHIP_PLURAL = {
    all: "All",
    mentor: "Mentors",
    friend: "Friends",
    family: "Family",
    colleague: "Colleagues",
    other: "Other",
  };
  const PURPOSE_LABEL = {
    check_in: "Check-in",
    reconnect: "Reconnect",
    birthday: "Birthday",
    congratulations: "Congratulations",
    gratitude: "Gratitude",
    custom: "Message",
  };
  const PURPOSE_NOUN = {
    check_in: "check-in",
    reconnect: "reconnect message",
    birthday: "birthday message",
    congratulations: "congratulations message",
    gratitude: "thank-you",
    custom: "message",
  };
  const SCHEDULE_KIND = {
    birthday: "Birthday",
    gratitude: "Thank-you",
    reconnect: "Follow-up",
    congratulations: "Congrats",
    check_in: "Check-in",
    custom: "Check-in",
  };
  const TONE_OPTIONS = [
    { value: "warm", label: "Warm" },
    { value: "friendly", label: "Friendly" },
    { value: "casual", label: "Casual" },
    { value: "professional", label: "Professional" },
  ];
  const LENGTH_OPTIONS = [
    { value: "short", label: "Short" },
    { value: "medium", label: "Medium" },
    { value: "long", label: "Long" },
  ];
  const MEMORY_CAT_META = {
    preference: { title: "Values", bg: "#E0E7FF", color: "#3730A3", icon: I.shield },
    interest: { title: "Shared interests", bg: "#CFFAFE", color: "#155E75", icon: I.link },
    shared_experience: { title: "Gratitude", bg: "#FEF3C7", color: "#92400E", icon: I.heart },
    life_event: { title: "Life events", bg: "#FCE7F3", color: "#9D174D", icon: I.calendar },
    discussion: { title: "Discussion", bg: "#DBEAFE", color: "#1E3A8A", icon: I.message },
    plan: { title: "Plans", bg: "#DCFCE7", color: "#166534", icon: I.compass },
    other: { title: "Note", bg: "#F1F5F9", color: "#475569", icon: I.note },
  };
  const INTERACTION_META = {
    call: { label: "Phone call", bg: "#DCFCE7", color: "#15803D", icon: I.phone },
    message: { label: "Message", bg: "#DBEAFE", color: "#1D4ED8", icon: I.message },
    in_person: { label: "In person", bg: "#FEF3C7", color: "#92400E", icon: I.users },
    video: { label: "Video call", bg: "#EDE9FE", color: "#5B21B6", icon: I.video },
    occasion: { label: "Special occasion", bg: "#FCE7F3", color: "#9D174D", icon: I.gift },
    custom: { label: "Talk", bg: "#F1F5F9", color: "#475569", icon: I.note },
  };
  const COMMON_TIMEZONES = [
    "UTC",
    "Asia/Dhaka",
    "Asia/Kolkata",
    "Asia/Dubai",
    "Asia/Singapore",
    "Asia/Tokyo",
    "Europe/London",
    "Europe/Paris",
    "Europe/Berlin",
    "America/New_York",
    "America/Chicago",
    "America/Denver",
    "America/Los_Angeles",
    "Australia/Sydney",
  ];

  const channelFromApi = (c) => {
    if (c === "phone" || c === "sms") return "sms";
    if (c === "telegram" || c === "email" || c === "messenger" || c === "whatsapp") return c;
    return "whatsapp";
  };
  const channelToApi = (c) => (c === "sms" ? "phone" : c || "");
  const whereFromLine = (ch) => {
    if (ch === "whatsapp") return "Opens your WhatsApp · sends from your own number";
    if (ch === "sms") return "Opens your SMS app · sends from your own number";
    if (ch === "telegram") return "Opens your Telegram · sends from your own account";
    if (ch === "email") return "Opens your mail app · sends from your own email";
    if (ch === "messenger") return "Copies the message, then paste it in your own Messenger chat";
    return "";
  };

  function esc(val = "") {
    return String(val).replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch]);
  }
  function cap(s = "") { return s ? s.charAt(0).toUpperCase() + s.slice(1) : ""; }
  function firstNameOf(name = "") { return String(name).trim().split(/\s+/)[0] || ""; }
  function initialsOf(name = "?") {
    const parts = String(name).trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return "?";
    return parts.slice(0, 2).map((p) => p[0]).join("").toUpperCase();
  }
  function avatarTintIndex(name = "") {
    let h = 0;
    for (let i = 0; i < name.length; i += 1) h = (h * 31 + name.charCodeAt(i)) >>> 0;
    return h % 7;
  }
  function isValidEmail(email) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email).trim()); }

  function passwordStrength(pw) {
    let score = 0;
    if (pw.length >= 10) score += 1;
    if (pw.length >= 14) score += 1;
    if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) score += 1;
    if (/\d/.test(pw) || /[^A-Za-z0-9]/.test(pw)) score += 1;
    if (!pw) return { score: 0, label: "", color: "var(--border)" };
    if (score <= 1) return { score: 1, label: "Weak", color: "var(--low)" };
    if (score === 2) return { score: 2, label: "Fair", color: "var(--fair)" };
    if (score === 3) return { score: 3, label: "Good", color: "var(--primary)" };
    return { score: 4, label: "Strong", color: "var(--healthy)" };
  }

  /* ---- Health helpers (exact match to Frontend/src/utils/health.ts) ---- */
  function daysSince(iso, now = Date.now()) {
    if (!iso) return null;
    const t = new Date(iso).getTime();
    if (Number.isNaN(t)) return null;
    return Math.max(0, Math.floor((now - t) / DAY_MS));
  }
  function intervalOfContact(c) {
    const s = c?.schedule;
    return s ? (s.interval_min_days + s.interval_max_days) / 2 : 30;
  }
  function computeHealth(days, intervalDays) {
    if (days === null || days === undefined) return 0;
    const interval = intervalDays && intervalDays > 0 ? intervalDays : 30;
    return Math.max(0, Math.min(100, Math.round(100 * (1 - days / (interval * 2)))));
  }
  function contactHealth(c) {
    const d = daysSince(c?.last_contacted_at) ?? daysSince(c?.created_at) ?? 0;
    return computeHealth(d, intervalOfContact(c));
  }
  function healthLevel(score) {
    if (score >= 70) return "healthy";
    if (score >= 40) return "fair";
    return "low";
  }
  function healthWord(score) {
    const lv = healthLevel(score);
    return lv === "healthy" ? "Healthy" : lv === "fair" ? "Fair" : "Low";
  }
  function healthDescriptor(score) {
    const lv = healthLevel(score);
    return lv === "healthy" ? "Good · thriving" : lv === "fair" ? "Fair · cooling" : "Needs attention";
  }
  function healthColor(score) {
    const lv = healthLevel(score);
    return lv === "healthy" ? "#15803D" : lv === "fair" ? "#D97706" : "#DC2626";
  }

  /* ---- Date / Time helpers ---- */
  function startOfDay(d) { return new Date(d.getFullYear(), d.getMonth(), d.getDate()); }
  function addDays(d, n) { return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n); }
  function isSameDay(a, b) {
    return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
  }
  function dateKey(d) { return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; }
  function formatTime(d) {
    return new Date(d).toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
  }
  function shortDate(d) {
    const x = new Date(d);
    return `${x.getDate()} ${MONTHS[x.getMonth()]}`;
  }
  function fullDate(d) {
    const x = new Date(d);
    return `${WEEKDAYS[x.getDay()]} ${x.getDate()} ${MONTHS[x.getMonth()]} ${x.getFullYear()}`;
  }
  function formatFullDate(iso) {
    if (!iso) return "";
    return new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
  }
  function zoneLabel(tz) {
    try {
      const parts = new Intl.DateTimeFormat("en-US", { timeZone: tz || Intl.DateTimeFormat().resolvedOptions().timeZone, timeZoneName: "shortOffset" }).formatToParts(new Date());
      return parts.find((p) => p.type === "timeZoneName")?.value || tz || "Local";
    } catch {
      return tz || "Local";
    }
  }
  function describeWhen(iso) {
    if (!iso) return "";
    const d = new Date(iso);
    const today = startOfDay(new Date());
    const t = formatTime(d);
    if (isSameDay(d, today)) return `Today, ${t}`;
    if (isSameDay(d, addDays(today, 1))) return `Tomorrow, ${t}`;
    return `${WEEKDAYS[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]}, ${t}`;
  }
  function nextCheckInLabel(iso) {
    if (!iso) return "Not scheduled";
    const due = new Date(iso);
    const today = startOfDay(new Date());
    const days = Math.round((startOfDay(due) - today) / DAY_MS);
    const when = shortDate(due);
    if (days === 0) return `${when} · today`;
    return days > 0 ? `${when} · in ${days} day${days === 1 ? "" : "s"}` : `${when} · ${-days} day${days === -1 ? "" : "s"} late`;
  }
  function relDaysLabel(iso) {
    const d = daysSince(iso);
    if (d === null) return "Not yet";
    if (d === 0) return "Today";
    if (d === 1) return "1 day ago";
    return `${d} days ago`;
  }
  function notifTimeLabel(iso) {
    const d = new Date(iso);
    const now = new Date();
    if (isSameDay(d, now)) {
      const mins = (now - d) / 60000;
      return mins < 1 ? "now" : formatTime(d);
    }
    if (isSameDay(d, addDays(startOfDay(now), -1))) return "Yesterday";
    return WEEKDAYS[d.getDay()];
  }
  function localDateInputValue(d) {
    const x = new Date(d);
    const p = (n) => String(n).padStart(2, "0");
    return `${x.getFullYear()}-${p(x.getMonth() + 1)}-${p(x.getDate())}`;
  }
  function localTimeInputValue(d) {
    const x = new Date(d);
    const p = (n) => String(n).padStart(2, "0");
    return `${p(x.getHours())}:${p(x.getMinutes())}`;
  }
  function isLockedSchedule(iso) {
    if (!iso) return false;
    const left = new Date(iso).getTime() - Date.now();
    return left >= 0 && left < 60000;
  }
  function greetingText() {
    const h = new Date().getHours();
    const hello = h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
    const first = firstNameOf(state.user?.name);
    return first ? `${hello}, ${first}` : hello;
  }
  function todayLongText() {
    return new Date().toLocaleDateString("en-US", { weekday: "long", day: "numeric", month: "long" });
  }

  /* ---- Draft status mapping (same buckets as mobile Drafts.tsx) ---- */
  function draftTabOf(m) {
    if (m.status === "failed" || m.status === "cancelled") return "failed";
    if (m.status === "sent" || m.status === "delivered") return "sent";
    if (m.status === "approved" && m.scheduled_for && new Date(m.scheduled_for).getTime() > Date.now()) return "scheduled";
    return "review";
  }
  function daysLateOf(m) {
    if (m.status === "queued" && m.scheduled_for) {
      return Math.max(0, Math.floor((Date.now() - new Date(m.scheduled_for).getTime()) / DAY_MS));
    }
    if (m.touchpoint_due_at) {
      return Math.max(0, Math.floor((Date.now() - new Date(m.touchpoint_due_at).getTime()) / DAY_MS));
    }
    return 0;
  }
  function contactChannels(c) {
    if (!c) return ["whatsapp"];
    const list = [];
    if (c.whatsapp) list.push("whatsapp");
    if (c.telegram) list.push("telegram");
    if (c.phone) list.push("sms");
    if (c.email) list.push("email");
    if (c.messenger) list.push("messenger");
    return list.length ? list : ["whatsapp"];
  }
  function defaultChannelFor(c) {
    const available = contactChannels(c);
    const pref = channelFromApi(c?.preferred_channel);
    if (c?.preferred_channel && available.includes(pref)) return pref;
    return available[0] || "whatsapp";
  }
  function recipientForChannel(c, ch) {
    if (!c) return "";
    if (ch === "email") return c.email || "";
    if (ch === "telegram") return c.telegram || "";
    if (ch === "whatsapp") return c.whatsapp || c.phone || "";
    if (ch === "sms") return c.phone || "";
    if (ch === "messenger") return parseMessengerHandle(c.messenger) || c.messenger || "";
    return "";
  }
  function parseMessengerHandle(val) {
    let h = String(val || "").trim();
    if (!h) return "";
    const idMatch = h.match(/profile\.php\?(?:.*&)?id=(\d{5,20})/i);
    if (idMatch) return idMatch[1];
    h = h.replace(/^(?:https?:\/\/)?(?:www\.|m\.|web\.|mobile\.)?(?:m\.me|messenger\.com\/t|messenger\.com|facebook\.com\/messages\/t|facebook\.com|fb\.com|fb\.me)\//i, "");
    h = h.split(/[?#]/)[0].replace(/^\/+|\/+$/g, "").replace(/^@/, "");
    if (!/^[A-Za-z0-9.]{3,50}$/.test(h) || h.toLowerCase() === "profile.php") return "";
    return h;
  }
  function buildHandoffUrl(ch, contact, body, subject = "Catching up!") {
    if (!contact) return null;
    if (ch === "whatsapp") {
      const digits = String(contact.whatsapp || contact.phone || "").replace(/\D/g, "");
      if (!digits) return null;
      return `https://wa.me/${digits}?text=${encodeURIComponent(body)}`;
    }
    if (ch === "telegram") {
      const raw = String(contact.telegram || "").trim();
      if (!raw) return null;
      if (/^@?[A-Za-z][A-Za-z0-9_]{4,31}$/.test(raw)) {
        return `https://t.me/${raw.replace(/^@/, "")}?text=${encodeURIComponent(body)}`;
      }
      const digits = raw.replace(/\D/g, "");
      if (!digits) return null;
      return `https://t.me/+${digits}?text=${encodeURIComponent(body)}`;
    }
    if (ch === "email") {
      const email = String(contact.email || "").trim();
      if (!email) return null;
      return `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    }
    if (ch === "sms") {
      const phone = String(contact.phone || "").replace(/[^\d+]/g, "");
      if (!phone) return null;
      return `sms:${phone}?body=${encodeURIComponent(body)}`;
    }
    if (ch === "messenger") {
      const handle = parseMessengerHandle(contact.messenger);
      if (!handle) return null;
      return `https://m.me/${handle}`;
    }
    return null;
  }

  /* ---- Local Preferences ---- */
  function loadSettings() {
    try {
      const raw = JSON.parse(localStorage.getItem(SETTINGS_KEY) || "null");
      if (!raw || typeof raw !== "object") return { ...DEFAULT_SETTINGS, defaultFrequency: { ...DEFAULT_SETTINGS.defaultFrequency } };
      return {
        ...DEFAULT_SETTINGS,
        ...raw,
        defaultFrequency: { ...DEFAULT_SETTINGS.defaultFrequency, ...(raw.defaultFrequency || {}) },
      };
    } catch {
      return { ...DEFAULT_SETTINGS, defaultFrequency: { ...DEFAULT_SETTINGS.defaultFrequency } };
    }
  }
  function saveSettings() {
    try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(state.settings)); } catch { /* ignore quota */ }
  }
  function getWriteOwnCache(contactId) {
    try { return localStorage.getItem(WRITE_OWN_PREFIX + contactId) || ""; } catch { return ""; }
  }
  function setWriteOwnCache(contactId, val) {
    try {
      if (val) localStorage.setItem(WRITE_OWN_PREFIX + contactId, val);
      else localStorage.removeItem(WRITE_OWN_PREFIX + contactId);
    } catch { /* ignore */ }
  }

  /* ---- Search helper ---- */
  function contactHaystack(c) {
    const tags = (c.tags || []).map((t) => t.name).join(" ");
    return [c.name, c.email, c.phone, c.whatsapp, c.telegram, c.messenger, c.relationship, RELATIONSHIP_LABEL[c.relationship], tags]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();
  }
  function matchesQuery(text, q) {
    const clean = q.trim().toLowerCase();
    if (!clean) return true;
    if (text.includes(clean)) return true;
    const digits = clean.replace(/\D/g, "").replace(/^0+/, "");
    return digits.length >= 3 && text.replace(/\D/g, "").includes(digits);
  }

  /* ---- Clipboard helper ---- */
  async function copyText(text, successMsg = "Copied") {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        toast(successMsg, "success");
        return true;
      }
    } catch { /* fallback below */ }
    try {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.left = "-9999px";
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand("copy");
      ta.remove();
      if (ok) toast(successMsg, "success");
      else toast("Select the text to copy it.", "warning");
      return ok;
    } catch {
      toast("Select the text to copy it.", "warning");
      return false;
    }
  }

  /* ---- Delay calculation for backend send_in / send_unit ---- */
  function delayPayload(date) {
    const mins = Math.max(1, Math.ceil((new Date(date).getTime() - Date.now()) / 60000));
    if (mins <= 36500) return { send_in: mins, send_unit: "minutes" };
    const hrs = Math.ceil(mins / 60);
    if (hrs <= 36500) return { send_in: hrs, send_unit: "hours" };
    return { send_in: Math.min(36500, Math.ceil(hrs / 24)), send_unit: "days" };
  }

  /* -----------------------------------------------------------------------
     3. API Client (Cookie JWT + CSRF + Silent Refresh Queue)
     ----------------------------------------------------------------------- */
  let sessionExpired = false;
  let refreshPromise = null;
  let pollTimer = null;

  function readCookie(name) {
    const prefix = `${name}=`;
    const row = document.cookie.split("; ").find((item) => item.startsWith(prefix));
    return row ? decodeURIComponent(row.slice(prefix.length)) : "";
  }

  function extractError(data) {
    const detail = data?.error?.detail ?? data?.detail ?? data;
    if (typeof detail === "string") return detail;
    if (Array.isArray(detail)) return detail.map((x) => (typeof x === "string" ? x : x?.message || "")).filter(Boolean).join(" ");
    if (detail && typeof detail === "object") {
      if (typeof detail.detail === "string") {
        const extra = Array.isArray(detail.messages) ? detail.messages.map((m) => m?.message).filter(Boolean).join(" ") : "";
        return extra ? `${detail.detail} ${extra}` : detail.detail;
      }
      return Object.values(detail).flat().map((x) => (typeof x === "string" ? x : x?.message || "")).filter(Boolean).join(" ");
    }
    return "";
  }

  function refreshSession() {
    if (!refreshPromise) {
      refreshPromise = fetch(`${API}/auth/refresh/`, {
        method: "POST",
        credentials: "same-origin",
        headers: { "X-CSRFToken": readCookie("csrftoken") },
      }).finally(() => { refreshPromise = null; });
    }
    return refreshPromise;
  }

  function endSession() {
    sessionExpired = true;
    stopPolling();
    clearAutoSave();
    closeModal();
    state.user = null;
    state.authMode = "login";
    state.otpPending = null;
    showAuthScreen();
  }

  async function api(path, options = {}, retry = true) {
    if (sessionExpired && retry) throw new Error("Your session expired. Sign in again.");
    const method = (options.method || "GET").toUpperCase();
    const headers = { ...(options.headers || {}) };
    if (options.body && !(options.body instanceof FormData) && !headers["Content-Type"]) {
      headers["Content-Type"] = "application/json";
    }
    if (!["GET", "HEAD"].includes(method)) {
      headers["X-CSRFToken"] = readCookie("csrftoken");
    }
    const res = await fetch(`${API}${path}`, { credentials: "same-origin", ...options, headers });
    if (res.status === 401 && retry) {
      const refreshed = await refreshSession();
      if (refreshed.ok) return api(path, options, false);
      endSession();
      throw new Error("Your session expired. Sign in again.");
    }
    const data = res.status === 204 ? null : await res.json().catch(() => ({}));
    if (!res.ok) {
      const err = new Error(extractError(data) || `Request failed (${res.status})`);
      err.status = res.status;
      err.data = data;
      throw err;
    }
    return data;
  }

  async function listAll(path) {
    const items = [];
    let next = path;
    while (next) {
      const page = await api(next);
      if (Array.isArray(page)) return page;
      items.push(...(page?.results || []));
      if (!page?.next) break;
      const url = new URL(page.next, location.origin);
      next = `${url.pathname.replace(/^\/api\/v1/, "")}${url.search}`;
    }
    return items;
  }

  /* -----------------------------------------------------------------------
     4. Application State & Router
     ----------------------------------------------------------------------- */
  const state = {
    user: null,
    settings: loadSettings(),

    // Data
    contacts: [],
    tags: [],
    touchpoints: [],
    drafts: [],
    notifications: [],
    emailAccount: null,
    loadingData: false,
    dataError: null,

    // Auth flow
    authMode: "login", // login | signup | forgot | otp
    otpPending: null, // { challengeId, detail, debugCode, purpose, payload }
    forgotStep: "email", // email | code | done
    forgotEmail: "",
    forgotChallenge: null,
    authBusy: false,

    // Current view & params
    view: "home", // home | contacts | contactDetail | drafts | reviewDraft | writeOwn | sent | schedule | notifications | settings | emailSettings
    routeParams: {},
    backView: { view: "home", params: {} },

    // Contacts view state
    contactQuery: "",
    contactFilter: "all",
    contactSort: "health-asc", // health-asc | health-desc | name

    // Contact detail state
    detailTab: "memories", // memories | history | info
    detailData: null, // { contact, memories, interactions, schedule, timeline }
    detailLoading: false,
    detailError: null,

    // Drafts view state (separate from contact filters — fixes old bug!)
    draftTab: "review", // review | scheduled | sent | failed
    draftQuery: "",

    // Review draft state
    activeDraft: null,
    draftBody: "",
    draftTone: "warm",
    draftLength: "medium",
    draftInstruction: "",
    draftChannel: "whatsapp",
    draftSaveStatus: "", // "" | "saving" | "saved" | "error"
    draftWriting: false,
    draftReturnTo: null,

    // Write own state
    writeOwnContact: null,
    writeOwnMemories: [],
    writeOwnText: "",
    writeOwnChannel: "whatsapp",
    writeOwnDraftId: null,
    writeOwnBusy: false,

    // Sent confirmation state
    sentResult: null,

    // Schedule view state
    scheduleRange: 7, // 7 | 14 | 30 | "later"
    scheduleSelected: startOfDay(new Date()),

    // Modal state
    modalOnClose: null,
  };

  let autoSaveTimer = null;
  let toastSeq = 0;

  function clearAutoSave() {
    if (autoSaveTimer) {
      clearTimeout(autoSaveTimer);
      autoSaveTimer = null;
    }
  }

  function toast(message, tone = "default") {
    const host = document.getElementById("toast-container");
    if (!host) return;
    const id = `t-${++toastSeq}`;
    const el = document.createElement("div");
    el.id = id;
    el.className = `toast ${tone}`;
    el.setAttribute("role", "status");
    el.textContent = message;
    host.appendChild(el);
    setTimeout(() => {
      el.style.opacity = "0";
      el.style.transform = "translateY(8px)";
      el.style.transition = "opacity 0.18s, transform 0.18s";
      setTimeout(() => el.remove(), 200);
    }, 3200);
  }

  function contactById(id) { return state.contacts.find((c) => c.id === id) || null; }
  function draftById(id) { return state.drafts.find((m) => m.id === id) || null; }
  function waitingDraftCount() { return state.drafts.filter((m) => draftTabOf(m) === "review").length; }
  function unreadNotifCount() { return state.notifications.filter((n) => !n.opened_at).length; }

  /* ---- Hash Routing ---- */
  function hashFor(view, params = {}) {
    if (view === "contactDetail" && params.id) return `#contact/${params.id}`;
    if (view === "reviewDraft" && params.id) return `#review/${params.id}`;
    if (view === "writeOwn" && params.contactId) return `#write/${params.contactId}`;
    if (view === "emailSettings") return "#email";
    return `#${view}`;
  }

  function parseHash() {
    const raw = (location.hash || "#home").replace(/^#/, "");
    const [head, rest] = raw.split("/");
    if (head === "contact" && rest) return { view: "contactDetail", params: { id: rest } };
    if (head === "review" && rest) return { view: "reviewDraft", params: { id: rest } };
    if (head === "write" && rest) return { view: "writeOwn", params: { contactId: rest } };
    if (head === "email") return { view: "emailSettings", params: {} };
    if (["home", "contacts", "drafts", "schedule", "notifications", "settings"].includes(head)) {
      return { view: head, params: {} };
    }
    return { view: "home", params: {} };
  }

  function navigate(view, params = {}, { replace = false, fromHash = false } = {}) {
    if (state.view === "reviewDraft" && view !== "reviewDraft") {
      void flushDraftSave();
    }
    clearAutoSave();
    if (!["contactDetail", "reviewDraft", "writeOwn", "sent", "notifications", "emailSettings"].includes(view)) {
      state.backView = { view, params: {} };
    }
    state.view = view;
    state.routeParams = params;
    if (!fromHash) {
      const h = hashFor(view, params);
      if (replace) history.replaceState(null, "", h);
      else if (location.hash !== h) history.pushState(null, "", h);
    }
    syncNavChrome();
    renderCurrentView();
    const root = document.getElementById("view-root");
    if (root) root.scrollTop = 0;
    window.scrollTo({ top: 0, behavior: "instant" });

    if (view === "contactDetail" && params.id) void loadContactDetail(params.id);
    if (view === "reviewDraft" && params.id) void loadDraftForReview(params.id, params);
    if (view === "writeOwn" && params.contactId) void loadWriteOwn(params.contactId);
    if (view === "emailSettings" && !state.emailAccount) void loadEmailAccount();
    if (view === "notifications") void loadNotifications();
  }

  function navTabForView(view) {
    if (view === "contactDetail") return "contacts";
    if (view === "reviewDraft" || view === "writeOwn" || view === "sent") return "drafts";
    if (view === "emailSettings") return "settings";
    return view;
  }

  function syncNavChrome() {
    const active = navTabForView(state.view);
    document.querySelectorAll(".side-item").forEach((el) => {
      el.classList.toggle("active", el.dataset.view === active);
    });
    document.querySelectorAll(".tab-item").forEach((el) => {
      el.classList.toggle("active", el.dataset.view === active);
    });
    const fab = document.getElementById("home-fab");
    if (fab) fab.classList.toggle("hidden", state.view !== "home" || state.contacts.length === 0);

    const waiting = waitingDraftCount();
    ["sidebar-drafts-badge", "tab-drafts-badge"].forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.textContent = waiting > 99 ? "99+" : String(waiting);
      el.classList.toggle("hidden", waiting === 0);
    });
    const unread = unreadNotifCount();
    const nb = document.getElementById("sidebar-notif-badge");
    if (nb) {
      nb.textContent = unread > 99 ? "99+" : String(unread);
      nb.classList.toggle("hidden", unread === 0);
    }

    if (state.user) {
      const av = document.getElementById("sidebar-avatar");
      if (av) {
        if (state.user.photo) av.innerHTML = `<img src="${esc(state.user.photo)}" alt="">`;
        else {
          av.className = `avatar avatar-sm av-tint-${avatarTintIndex(state.user.name)}`;
          av.textContent = initialsOf(state.user.name);
        }
      }
      const un = document.getElementById("sidebar-user-name");
      const ue = document.getElementById("sidebar-user-email");
      if (un) un.textContent = state.user.name || "Account";
      if (ue) ue.textContent = state.user.email || "";
    }
  }

  /* -----------------------------------------------------------------------
     5. Data Loading & Polling
     ----------------------------------------------------------------------- */
  async function loadAllData({ silent = false } = {}) {
    if (!silent) {
      state.loadingData = true;
      state.dataError = null;
      renderCurrentView();
    }
    try {
      // Trigger due message/touchpoint handoff first so badges & tabs are fresh
      const dueRes = await api("/messages/dispatch-due/", { method: "POST", body: "{}" }).catch(() => null);
      const [contacts, touchpoints, drafts, tags, emailAccount] = await Promise.all([
        listAll("/contacts/?status=active&ordering=-created_at").catch(() => listAll("/contacts/")),
        listAll("/touchpoints/upcoming/?ordering=due_at"),
        listAll("/messages/?ordering=-created_at"),
        listAll("/tags/?ordering=name").catch(() => []),
        api("/users/me/email/").catch(() => state.emailAccount),
      ]);
      state.contacts = contacts.filter((c) => c.status !== "archived");
      state.touchpoints = touchpoints;
      state.drafts = drafts;
      state.tags = tags;
      state.emailAccount = emailAccount;
      if (dueRes?.results) state.notifications = dueRes.results;
      else {
        const notifRes = await api("/notifications/").catch(() => null);
        if (notifRes?.results) state.notifications = notifRes.results;
      }
      state.dataError = null;
    } catch (err) {
      if (!silent) state.dataError = err.message || "Could not load your data.";
    } finally {
      state.loadingData = false;
      syncNavChrome();
      if (!silent || !["reviewDraft", "writeOwn", "emailSettings"].includes(state.view)) {
        renderCurrentView();
      }
    }
  }

  async function loadNotifications() {
    try {
      await api("/messages/dispatch-due/", { method: "POST", body: "{}" }).catch(() => null);
      const res = await api("/notifications/");
      state.notifications = res.results || [];
      syncNavChrome();
      if (state.view === "notifications") renderCurrentView();
    } catch { /* keep existing list */ }
  }

  async function loadEmailAccount() {
    try {
      state.emailAccount = await api("/users/me/email/");
      if (state.view === "emailSettings") renderCurrentView();
    } catch (err) {
      toast(err.message, "error");
    }
  }

  function startPolling() {
    stopPolling();
    pollTimer = setInterval(async () => {
      if (!state.user || document.hidden || !navigator.onLine) return;
      try {
        const res = await api("/messages/dispatch-due/", { method: "POST", body: "{}" });
        if (Array.isArray(res?.results)) {
          const prevUnread = unreadNotifCount();
          state.notifications = res.results;
          syncNavChrome();
          if (res.results.length !== prevUnread && (state.view === "notifications" || state.view === "home")) {
            renderCurrentView();
          }
        }
      } catch { /* retry next tick */ }
    }, 20000);
  }

  function stopPolling() {
    if (pollTimer) { clearInterval(pollTimer); pollTimer = null; }
  }

  /* -----------------------------------------------------------------------
     6. Reusable UI Components
     ----------------------------------------------------------------------- */
  function avatarHTML(name, photo, size = "md") {
    const cls = `avatar avatar-${size}`;
    if (photo) return `<span class="${cls}"><img src="${esc(photo)}" alt=""></span>`;
    return `<span class="${cls} av-tint-${avatarTintIndex(name)}">${esc(initialsOf(name))}</span>`;
  }

  function healthRingHTML(score, size = 40, strokeWidth = 4, suffix = "") {
    const safe = Number.isFinite(score) ? Math.min(100, Math.max(0, Math.round(score))) : 0;
    const r = (size - strokeWidth) / 2;
    const circ = 2 * Math.PI * r;
    const offset = circ * (1 - safe / 100);
    const label = `${safe}${suffix}`;
    const fs = Math.round(size * (label.length >= 4 ? 0.22 : label.length === 3 ? 0.27 : 0.3));
    return `<div class="health-ring" style="width:${size}px;height:${size}px" role="progressbar" aria-valuenow="${safe}" aria-valuemin="0" aria-valuemax="100" aria-label="Relationship health ${safe} percent">
      <svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
        <circle cx="${size / 2}" cy="${size / 2}" r="${r}" stroke="#E2E8F0" stroke-width="${strokeWidth}" fill="none"></circle>
        <circle cx="${size / 2}" cy="${size / 2}" r="${r}" stroke="${healthColor(safe)}" stroke-width="${strokeWidth}" fill="none" stroke-linecap="round" stroke-dasharray="${circ} ${circ}" stroke-dashoffset="${offset}"></circle>
      </svg>
      <span class="health-ring-label" style="font-size:${fs}px">${esc(label)}</span>
    </div>`;
  }

  function heroRingHTML(score) {
    const safe = Math.min(100, Math.max(0, Math.round(score || 0)));
    const r = 27;
    const circ = 2 * Math.PI * r;
    const offset = circ * (1 - safe / 100);
    return `<div class="health-ring" style="width:68px;height:68px" role="progressbar" aria-valuenow="${safe}" aria-valuemin="0" aria-valuemax="100" aria-label="Network health ${safe} percent">
      <svg width="68" height="68" viewBox="0 0 68 68">
        <circle cx="34" cy="34" r="${r}" stroke="#1E3A66" stroke-width="7" fill="none"></circle>
        <circle cx="34" cy="34" r="${r}" stroke="#60A5FA" stroke-width="7" fill="none" stroke-linecap="round" stroke-dasharray="${circ} ${circ}" stroke-dashoffset="${offset}"></circle>
      </svg>
      <span class="health-ring-label hero-ring-label">
        <span class="ring-val${safe === 100 ? " small" : ""}">${safe}%</span>
        <span class="ring-cap">health</span>
      </span>
    </div>`;
  }

  function skeletonHTML(rows = 3) {
    return `<div class="card card-padded stack-md" aria-busy="true" aria-label="Loading">
      ${Array.from({ length: rows }).map(() => `<div style="display:flex;align-items:center;gap:14px">
        <div class="skeleton-line" style="width:44px;height:44px;border-radius:50%;flex-shrink:0"></div>
        <div class="flex-1 stack-sm">
          <div class="skeleton-line" style="width:45%"></div>
          <div class="skeleton-line" style="width:72%;height:11px"></div>
        </div>
      </div>`).join("")}
    </div>`;
  }

  function emptyStateHTML({ icon = I.users, title, text, actionLabel = "", actionAttr = "" }) {
    return `<div class="card state-card">
      <div class="state-icon">${icon}</div>
      <h3>${esc(title)}</h3>
      <p>${esc(text)}</p>
      ${actionLabel ? `<button class="btn btn-primary btn-sm" type="button" ${actionAttr} style="margin-top:6px">${esc(actionLabel)}</button>` : ""}
    </div>`;
  }

  function errorStateHTML(message, retryAction = "reload-all") {
    return `<div class="card state-card">
      <div class="state-icon error">${I.warning}</div>
      <h3>Something went wrong</h3>
      <p>${esc(message)}</p>
      <button class="btn btn-secondary btn-sm" type="button" data-action="${retryAction}" style="margin-top:6px">Try again</button>
    </div>`;
  }

  function computeUpNext() {
    const today = startOfDay(new Date());
    const tomorrow = addDays(today, 1);
    const weekEnd = addDays(today, 7);
    const items = [];
    const seenContacts = new Set();

    // Active touchpoints
    state.touchpoints.forEach((tp) => {
      const c = contactById(tp.contact_id);
      if (!c) return;
      const due = new Date(tp.due_at);
      const isOverdue = tp.status === "overdue" || due < new Date();
      const draft = state.drafts.find((m) => m.contact === c.id && ["draft", "queued"].includes(m.status));
      const days = daysSince(c.last_contacted_at) ?? daysSince(c.created_at) ?? 0;
      const health = computeHealth(days, intervalOfContact(c));
      let bucket = "later";
      if (isOverdue) bucket = "overdue";
      else if (due < tomorrow) bucket = "today";
      else if (due < weekEnd) bucket = "week";
      items.push({
        key: `tp-${tp.id}`,
        contact: c,
        due,
        isOverdue,
        bucket,
        draftId: draft?.id || null,
        health,
        label: draft ? "Draft ready" : tp.reasons?.length ? `Why: ${tp.reasons[0]}` : (RELATIONSHIP_LABEL[c.relationship] || "Check-in"),
      });
      seenContacts.add(c.id);
    });

    // Scheduled / queued messages not already covered by a touchpoint
    state.drafts.forEach((m) => {
      if (!["approved", "queued"].includes(m.status) || !m.scheduled_for) return;
      const c = contactById(m.contact);
      if (!c || seenContacts.has(c.id)) return;
      const due = new Date(m.scheduled_for);
      const isOverdue = m.status === "queued" || due < new Date();
      let bucket = "later";
      if (isOverdue) bucket = "overdue";
      else if (due < tomorrow) bucket = "today";
      else if (due < weekEnd) bucket = "week";
      items.push({
        key: `msg-${m.id}`,
        contact: c,
        due,
        isOverdue,
        bucket,
        draftId: m.id,
        health: contactHealth(c),
        label: `${PURPOSE_LABEL[m.purpose] || "Message"} · ${CHANNEL_LABEL[channelFromApi(m.channel || c.preferred_channel)]}`,
      });
    });

    items.sort((a, b) => a.due - b.due);
    return items;
  }

  /* -----------------------------------------------------------------------
     7. Auth Screen (Login / Signup / Forgot Password / Verify OTP)
     ----------------------------------------------------------------------- */
  function showAuthScreen() {
    document.getElementById("boot-splash")?.classList.add("hidden");
    document.getElementById("app-shell")?.classList.add("hidden");
    document.getElementById("auth-screen")?.classList.remove("hidden");
    renderAuthCard();
  }

  function showAppShell() {
    document.getElementById("boot-splash")?.classList.add("hidden");
    document.getElementById("auth-screen")?.classList.add("hidden");
    document.getElementById("app-shell")?.classList.remove("hidden");
    syncNavChrome();
  }

  function renderAuthCard(errorMsg = "", infoMsg = "") {
    const card = document.getElementById("auth-card");
    if (!card) return;
    const mobileLogo = `<div class="auth-mobile-logo brand brand-on-light">${logoSVG(36, "mob")}<span class="brand-wordmark">MyOne<span class="brand-z-light">Z</span></span></div>`;
    const errBox = errorMsg ? `<div class="banner banner-error" role="alert">${I.warning}<span>${esc(errorMsg)}</span></div>` : "";
    const infoBox = infoMsg ? `<div class="banner banner-success" role="status">${I.checkSm}<span>${esc(infoMsg)}</span></div>` : "";

    if (state.authMode === "otp" && state.otpPending) {
      const p = state.otpPending;
      card.innerHTML = `${mobileLogo}
        <button class="auth-back-btn" type="button" data-auth-action="back-login">${I.back}<span>Back</span></button>
        <div class="auth-icon-tile">${I.mailCheck}</div>
        <div>
          <h2 class="auth-title">Check your email</h2>
          <p class="auth-subtitle">${esc(p.detail || "Enter the 6-digit code we emailed you.")}</p>
        </div>
        ${p.debugCode ? `<div class="banner banner-warn"><span><strong>Dev code:</strong> ${esc(p.debugCode)}</span></div>` : ""}
        ${errBox}${infoBox}
        <form id="otp-form" class="auth-form" novalidate>
          <div class="field">
            <label class="field-label" for="otp-code">6-digit code</label>
            <input id="otp-code" name="code" class="input otp-input" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="000000" required autofocus>
          </div>
          <button class="btn btn-primary btn-full" type="submit" ${state.authBusy ? "disabled" : ""}>
            ${state.authBusy ? `<span class="spinner spinner-sm spinner-light"></span>` : "Verify code"}
          </button>
          <div class="otp-actions">
            <button class="auth-link" type="button" data-auth-action="resend-otp">Send a new code</button>
            <button class="muted" style="font-size:14px;font-weight:600" type="button" data-auth-action="back-login">Start over</button>
          </div>
        </form>`;
      document.getElementById("otp-code")?.focus();
      return;
    }

    if (state.authMode === "signup") {
      card.innerHTML = `${mobileLogo}
        <button class="auth-back-btn" type="button" data-auth-action="go-login">${I.back}<span>Back to log in</span></button>
        <div>
          <h2 class="auth-title">Create your account</h2>
          <p class="auth-subtitle">It takes less than a minute.</p>
        </div>
        ${errBox}
        <form id="signup-form" class="auth-form" novalidate>
          <div class="auth-name-row">
            <div class="field">
              <label class="field-label" for="su-first">First name</label>
              <input id="su-first" name="first_name" class="input" autocomplete="given-name" placeholder="Maya" required>
            </div>
            <div class="field">
              <label class="field-label" for="su-last">Last name</label>
              <input id="su-last" name="last_name" class="input" autocomplete="family-name" placeholder="Rahman">
            </div>
          </div>
          <div class="field">
            <label class="field-label" for="su-email">Email</label>
            <input id="su-email" name="email" type="email" class="input" autocomplete="email" placeholder="you@example.com" required>
          </div>
          <div class="field">
            <label class="field-label" for="su-password">Password</label>
            <div class="input-password-wrap">
              <input id="su-password" name="password" type="password" class="input" autocomplete="new-password" placeholder="At least 10 characters" required>
              <button class="password-toggle" type="button" data-toggle-pw="su-password" aria-label="Show password">${I.eye}</button>
            </div>
            <div class="strength-wrap" id="su-strength">
              <div class="strength-bars"><span class="strength-bar"></span><span class="strength-bar"></span><span class="strength-bar"></span><span class="strength-bar"></span></div>
              <span class="strength-label"></span>
            </div>
          </div>
          <div class="field">
            <label class="field-label" for="su-confirm">Confirm password</label>
            <div class="input-password-wrap">
              <input id="su-confirm" name="confirm" type="password" class="input" autocomplete="new-password" placeholder="Type it again" required>
              <button class="password-toggle" type="button" data-toggle-pw="su-confirm" aria-label="Show password">${I.eye}</button>
            </div>
          </div>
          <label class="check-row">
            <input id="su-terms" name="terms" type="checkbox">
            <span class="check-box">${I.checkSm}</span>
            <span>I agree to the <strong style="color:var(--primary)">Terms</strong> and <strong style="color:var(--primary)">Privacy Policy</strong></span>
          </label>
          <button class="btn btn-primary btn-full" type="submit" ${state.authBusy ? "disabled" : ""}>
            ${state.authBusy ? `<span class="spinner spinner-sm spinner-light"></span>` : "Create account"}
          </button>
          <div class="auth-footer-row">
            <span>Already have an account?</span>
            <button class="auth-link" type="button" data-auth-action="go-login">Log in</button>
          </div>
        </form>`;
      return;
    }

    if (state.authMode === "forgot") {
      if (state.forgotStep === "done") {
        card.innerHTML = `${mobileLogo}
          <div class="auth-icon-tile success">${I.mailCheck}</div>
          <div>
            <h2 class="auth-title">Password changed</h2>
            <p class="auth-subtitle">You can now log in with your new password. Other sessions signed in to this account were signed out.</p>
          </div>
          <button class="btn btn-primary btn-full" type="button" data-auth-action="go-login">Back to log in</button>`;
        return;
      }
      if (state.forgotStep === "code") {
        card.innerHTML = `${mobileLogo}
          <button class="auth-back-btn" type="button" data-auth-action="forgot-back-email">${I.back}<span>Back</span></button>
          <div class="auth-icon-tile">${I.mailCheck}</div>
          <div>
            <h2 class="auth-title">Check your email</h2>
            <p class="auth-subtitle">If an account exists for <strong>${esc(state.forgotEmail)}</strong>, we sent a 6-digit code. It expires in 10 minutes.</p>
          </div>
          ${state.forgotChallenge?.debug_code ? `<div class="banner banner-warn"><span><strong>Dev code:</strong> ${esc(state.forgotChallenge.debug_code)}</span></div>` : ""}
          ${errBox}${infoBox}
          <form id="forgot-confirm-form" class="auth-form" novalidate>
            <div class="field">
              <label class="field-label" for="fp-code">6-digit code</label>
              <input id="fp-code" name="code" class="input otp-input" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="000000" required autofocus>
            </div>
            <div class="field">
              <label class="field-label" for="fp-password">New password</label>
              <div class="input-password-wrap">
                <input id="fp-password" name="new_password" type="password" class="input" autocomplete="new-password" placeholder="At least 10 characters" required>
                <button class="password-toggle" type="button" data-toggle-pw="fp-password" aria-label="Show password">${I.eye}</button>
              </div>
              <div class="strength-wrap" id="fp-strength">
                <div class="strength-bars"><span class="strength-bar"></span><span class="strength-bar"></span><span class="strength-bar"></span><span class="strength-bar"></span></div>
                <span class="strength-label"></span>
              </div>
            </div>
            <div class="field">
              <label class="field-label" for="fp-confirm">Confirm new password</label>
              <div class="input-password-wrap">
                <input id="fp-confirm" name="confirm" type="password" class="input" autocomplete="new-password" placeholder="Type it again" required>
                <button class="password-toggle" type="button" data-toggle-pw="fp-confirm" aria-label="Show password">${I.eye}</button>
              </div>
            </div>
            <button class="btn btn-primary btn-full" type="submit" ${state.authBusy ? "disabled" : ""}>
              ${state.authBusy ? `<span class="spinner spinner-sm spinner-light"></span>` : "Set new password"}
            </button>
            <button class="btn btn-ghost btn-full" type="button" data-auth-action="forgot-resend">Send a new code</button>
          </form>`;
        return;
      }
      card.innerHTML = `${mobileLogo}
        <button class="auth-back-btn" type="button" data-auth-action="go-login">${I.back}<span>Back to log in</span></button>
        <div class="auth-icon-tile">${I.lock}</div>
        <div>
          <h2 class="auth-title">Forgot your password?</h2>
          <p class="auth-subtitle">Enter the email you signed up with. We'll send you a 6-digit code to set a new password.</p>
        </div>
        ${errBox}
        <form id="forgot-email-form" class="auth-form" novalidate>
          <div class="field">
            <label class="field-label" for="fp-email">Email</label>
            <input id="fp-email" name="email" type="email" class="input" autocomplete="email" placeholder="you@example.com" value="${esc(state.forgotEmail)}" required autofocus>
          </div>
          <button class="btn btn-primary btn-full" type="submit" ${state.authBusy ? "disabled" : ""}>
            ${state.authBusy ? `<span class="spinner spinner-sm spinner-light"></span>` : "Send code"}
          </button>
          <button class="btn btn-ghost btn-full" type="button" data-auth-action="go-login">Back to log in</button>
        </form>`;
      return;
    }

    // Default: Log in
    card.innerHTML = `${mobileLogo}
      <div>
        <h2 class="auth-title">Log in</h2>
        <p class="auth-subtitle">Your relationships are private and always yours.</p>
      </div>
      ${errBox}${infoBox}
      <form id="login-form" class="auth-form" novalidate>
        <div class="field">
          <label class="field-label" for="li-email">Email</label>
          <input id="li-email" name="email" type="email" class="input" autocomplete="email" placeholder="you@example.com" required>
        </div>
        <div class="field">
          <label class="field-label" for="li-password">Password</label>
          <div class="input-password-wrap">
            <input id="li-password" name="password" type="password" class="input" autocomplete="current-password" placeholder="Your password" required>
            <button class="password-toggle" type="button" data-toggle-pw="li-password" aria-label="Show password">${I.eye}</button>
          </div>
        </div>
        <div class="auth-forgot-row">
          <button class="btn btn-ghost" style="min-height:34px;font-size:13.5px" type="button" data-auth-action="go-forgot">Forgot password?</button>
        </div>
        <button class="btn btn-primary btn-full" type="submit" ${state.authBusy ? "disabled" : ""}>
          ${state.authBusy ? `<span class="spinner spinner-sm spinner-light"></span>` : "Log in"}
        </button>
        <div class="auth-footer-row">
          <span>New here?</span>
          <button class="auth-link" type="button" data-auth-action="go-signup">Sign up</button>
        </div>
      </form>`;
  }

  function updateStrengthBar(inputEl, barContainerId) {
    const wrap = document.getElementById(barContainerId);
    if (!wrap || !inputEl) return;
    const { score, label, color } = passwordStrength(inputEl.value);
    wrap.querySelectorAll(".strength-bar").forEach((bar, i) => {
      bar.style.background = i < score ? color : "var(--border)";
    });
    const lbl = wrap.querySelector(".strength-label");
    if (lbl) { lbl.textContent = label; lbl.style.color = color; }
  }

  /* -----------------------------------------------------------------------
     8. View Renderers
     ----------------------------------------------------------------------- */
  function renderCurrentView() {
    const root = document.getElementById("view-root");
    if (!root || !state.user) return;
    switch (state.view) {
      case "home": root.innerHTML = renderHomeView(); break;
      case "contacts": root.innerHTML = renderContactsView(); break;
      case "contactDetail": root.innerHTML = renderContactDetailView(); break;
      case "drafts": root.innerHTML = renderDraftsView(); break;
      case "reviewDraft": root.innerHTML = renderReviewDraftView(); break;
      case "writeOwn": root.innerHTML = renderWriteOwnView(); break;
      case "sent": root.innerHTML = renderSentView(); break;
      case "schedule": root.innerHTML = renderScheduleView(); break;
      case "notifications": root.innerHTML = renderNotificationsView(); break;
      case "settings": root.innerHTML = renderSettingsView(); break;
      case "emailSettings": root.innerHTML = renderEmailSettingsView(); break;
      default: root.innerHTML = renderHomeView(); break;
    }
    syncNavChrome();
  }

  /* ---- 8A. Home View ---- */
  function renderHomeView() {
    const unread = unreadNotifCount();
    const header = `<header class="page-header">
      <div class="flex-1">
        <p class="page-date">${esc(todayLongText())}</p>
        <h1 class="page-title">${esc(greetingText())}</h1>
      </div>
      <button class="icon-btn icon-btn-surface" type="button" data-view="notifications" aria-label="${unread ? `Notifications, ${unread} unread` : "Notifications"}">
        ${I.bell}
        ${unread ? `<span class="bell-dot" aria-hidden="true"></span>` : ""}
      </button>
    </header>`;

    if (state.loadingData) return header + skeletonHTML(4);
    if (state.dataError) return header + errorStateHTML(state.dataError);

    if (state.contacts.length === 0) {
      return header + emptyStateHTML({
        icon: I.users,
        title: "Add your first contact",
        text: "Add the people you want to stay in touch with. We'll remind you and write the first message.",
        actionLabel: "Add contact",
        actionAttr: `data-action="add-contact"`,
      });
    }

    const upNext = computeUpNext();
    const dueToday = upNext.filter((x) => x.bucket === "today").length;
    const overdueList = upNext.filter((x) => x.bucket === "overdue");
    const overdue = overdueList.length;
    const laterThisWeek = upNext.filter((x) => x.bucket === "week").length;
    const waiting = waitingDraftCount();

    const avgHealth = Math.round(state.contacts.reduce((sum, c) => sum + contactHealth(c), 0) / state.contacts.length);
    const draftsTitle = waiting === 0 ? "No drafts waiting" : waiting === 1 ? "1 draft is waiting" : `${waiting} drafts are waiting`;
    let heroSub = `Nothing overdue. Network health: ${healthWord(avgHealth)}.`;
    if (overdue > 0) {
      const names = overdueList.slice(0, 2).map((x) => firstNameOf(x.contact.name));
      const lead = overdue === 1 ? "1 is overdue" : `${overdue} are overdue`;
      heroSub = names.length ? `${lead} — start with ${names.join(" and ")}.` : `${lead}.`;
    }

    const rowsHTML = upNext.slice(0, 5).map((item, idx) => {
      const badgeClass = item.isOverdue ? "badge-red" : item.bucket === "today" ? "badge-blue" : "badge-gray";
      const badgeText = item.isOverdue
        ? `${Math.max(1, Math.round((Date.now() - item.due) / DAY_MS))}d late`
        : item.bucket === "today"
          ? "Today"
          : shortDate(item.due);
      const targetAttr = item.draftId
        ? `data-action="open-review" data-id="${esc(item.draftId)}"`
        : `data-action="open-contact" data-id="${esc(item.contact.id)}"`;
      return `${idx > 0 ? `<div class="list-divider"></div>` : ""}
        <button class="row-item interactive" type="button" ${targetAttr}>
          ${avatarHTML(item.contact.name, item.contact.photo, "md")}
          <span class="row-main">
            <span class="row-title">${esc(item.contact.name)}</span>
            <span class="row-sub">${esc(item.label)}</span>
          </span>
          <span class="row-trailing">
            <span class="badge ${badgeClass}">${esc(badgeText)}</span>
            ${healthRingHTML(item.health, 38, 3.5)}
          </span>
        </button>`;
    }).join("");

    return `${header}
      <section class="navy-hero" aria-label="Overview summary">
        <div class="navy-hero-top">
          <div class="flex-1">
            <h2>${esc(draftsTitle)}</h2>
            <p>${esc(heroSub)}</p>
          </div>
          ${heroRingHTML(avgHealth)}
        </div>
        ${waiting > 0 ? `<button class="hero-btn" type="button" data-action="go-drafts-review"><span>Review drafts</span>${I.arrowRight}</button>` : ""}
      </section>

      <div class="stats-grid">
        <button class="stat-card" type="button" data-view="schedule">
          <span class="stat-value">${dueToday}</span>
          <span class="stat-label">Due today</span>
        </button>
        <button class="stat-card ${overdue > 0 ? "danger" : ""}" type="button" data-view="schedule">
          <span class="stat-value">${overdue}</span>
          <span class="stat-label">Overdue</span>
        </button>
        <button class="stat-card" type="button" data-view="schedule">
          <span class="stat-value">${laterThisWeek}</span>
          <span class="stat-label">Later this week</span>
        </button>
      </div>

      <div class="section-header">
        <h2>Up next</h2>
        <button class="see-all-link" type="button" data-view="schedule"><span>See schedule</span>${I.chevronRight}</button>
      </div>

      ${upNext.length === 0
        ? emptyStateHTML({ icon: I.check, title: "All caught up", text: "Nobody needs a message right now. We'll let you know when someone does." })
        : `<div class="card">${rowsHTML}</div>`}`;
  }

  /* ---- 8B. Contacts View ---- */
  function renderContactsView() {
    const header = `<header class="page-header">
      <div>
        <h1 class="page-title">Contacts</h1>
        <p class="page-subtitle">${state.contacts.length} ${state.contacts.length === 1 ? "person" : "people"}</p>
      </div>
      <button class="btn btn-primary btn-sm" type="button" data-action="add-contact">${I.plus}<span>Add contact</span></button>
    </header>`;

    if (state.loadingData) return header + skeletonHTML(5);
    if (state.dataError) return header + errorStateHTML(state.dataError);

    const counts = { all: state.contacts.length, mentor: 0, friend: 0, family: 0, colleague: 0, other: 0 };
    state.contacts.forEach((c) => { counts[c.relationship] = (counts[c.relationship] || 0) + 1; });

    const filters = ["all", "mentor", "friend", "family", "colleague", "other"];
    const sortLabels = {
      "health-asc": "Lowest health first",
      "health-desc": "Highest health first",
      name: "Name A–Z",
    };

    const visible = state.contacts
      .filter((c) => state.contactFilter === "all" || c.relationship === state.contactFilter)
      .filter((c) => matchesQuery(contactHaystack(c), state.contactQuery))
      .sort((a, b) => {
        if (state.contactSort === "health-asc") return contactHealth(a) - contactHealth(b);
        if (state.contactSort === "health-desc") return contactHealth(b) - contactHealth(a);
        return a.name.localeCompare(b.name);
      });

    const listHTML = visible.length === 0
      ? emptyStateHTML({
          icon: I.users,
          title: state.contacts.length === 0 ? "No contacts yet" : "No matches",
          text: state.contacts.length === 0 ? "Add your first contact to get started." : "Try a different search or filter.",
          actionLabel: state.contacts.length === 0 ? "Add contact" : "",
          actionAttr: `data-action="add-contact"`,
        })
      : `<div class="card">${visible.map((c, idx) => {
          const h = contactHealth(c);
          const days = daysSince(c.last_contacted_at) ?? daysSince(c.created_at) ?? 0;
          const rel = RELATIONSHIP_LABEL[c.relationship] || cap(c.relationship);
          const tagNote = (c.tags || []).slice(0, 2).map((t) => t.name).join(" · ");
          return `${idx > 0 ? `<div class="list-divider"></div>` : ""}
            <div class="row-item interactive" role="button" tabindex="0" data-action="open-contact" data-id="${esc(c.id)}">
              ${avatarHTML(c.name, c.photo, "md")}
              <span class="row-main">
                <span class="row-title">${esc(c.name)}</span>
                <span class="row-sub">${esc(rel)} · ${days === 0 ? "today" : `${days}d ago`}${tagNote ? ` · ${esc(tagNote)}` : ""}</span>
              </span>
              <span class="row-trailing">
                <button class="row-action-btn" type="button" data-action="open-topic" data-id="${esc(c.id)}" aria-label="Message ${esc(c.name)}" title="Message ${esc(c.name)}">${I.sparkles}</button>
                ${healthRingHTML(h, 40, 4)}
              </span>
            </div>`;
        }).join("")}</div>`;

    return `${header}
      <div class="stack-md">
        <div class="search-bar">
          ${I.search}
          <input id="contact-search-input" type="search" placeholder="Search name, email, number or tag" value="${esc(state.contactQuery)}" aria-label="Search contacts">
          ${state.contactQuery ? `<button class="search-clear" type="button" data-action="clear-contact-search" aria-label="Clear search">${I.x}</button>` : ""}
        </div>
        <div class="chips-scroll" role="tablist" aria-label="Filter contacts">
          ${filters.map((key) => `<button class="chip ${state.contactFilter === key ? "selected" : ""}" type="button" role="tab" aria-selected="${state.contactFilter === key}" data-contact-filter="${key}">
            <span>${RELATIONSHIP_PLURAL[key]}</span><span class="chip-count">${counts[key] || 0}</span>
          </button>`).join("")}
        </div>
      </div>
      <div class="sort-row">
        <span class="sort-label">${sortLabels[state.contactSort]}</span>
        <button class="sort-btn" type="button" data-action="cycle-contact-sort">Sort</button>
      </div>
      ${listHTML}`;
  }

  /* ---- 8C. Contact Details View ---- */
  async function loadContactDetail(contactId) {
    state.detailLoading = true;
    state.detailError = null;
    renderCurrentView();
    try {
      const [contact, memories, interactions, schedules, timeline] = await Promise.all([
        api(`/contacts/${contactId}/`),
        listAll(`/contacts/${contactId}/memories/`),
        listAll(`/contacts/${contactId}/interactions/`),
        listAll(`/contacts/${contactId}/schedules/`),
        api(`/contacts/${contactId}/timeline/`).catch(() => []),
      ]);
      // Keep cached contact list in sync
      const idx = state.contacts.findIndex((c) => c.id === contact.id);
      if (idx >= 0) state.contacts[idx] = contact;
      else state.contacts.push(contact);
      state.detailData = {
        contact,
        memories,
        interactions,
        schedule: schedules[0] || null,
        timeline: Array.isArray(timeline) ? timeline : [],
      };
    } catch (err) {
      state.detailError = err.message || "Could not load this contact.";
    } finally {
      state.detailLoading = false;
      if (state.view === "contactDetail") renderCurrentView();
    }
  }

  function renderContactDetailView() {
    const d = state.detailData;
    const c = d?.contact?.id === state.routeParams.id ? d.contact : contactById(state.routeParams.id);
    const bar = `<header class="page-header-bar">
      <button class="header-back" type="button" data-view="contacts">${I.back}<span>Contacts</span></button>
      <h1>${esc(c ? "" : "Contact")}</h1>
      ${c ? `<button class="header-right-btn" type="button" data-action="edit-contact" data-id="${esc(c.id)}">Edit</button>` : `<span></span>`}
    </header>`;

    if (state.detailLoading && !d) return bar + skeletonHTML(4);
    if (state.detailError && !c) return bar + errorStateHTML(state.detailError, "reload-detail");
    if (!c) return bar + emptyStateHTML({ title: "Contact not found", text: "This contact may have been removed.", actionLabel: "Back to Contacts", actionAttr: `data-view="contacts"` });

    const memories = d?.contact?.id === c.id ? d.memories : [];
    const interactions = d?.contact?.id === c.id ? d.interactions : [];
    const schedule = d?.contact?.id === c.id ? d.schedule : c.schedule;
    const timeline = d?.contact?.id === c.id ? d.timeline : [];

    const health = contactHealth(c);
    const nextTp = state.touchpoints.find((tp) => tp.contact_id === c.id);
    const intervalText = schedule
      ? schedule.mode === "randomized"
        ? `Every ${Math.round((schedule.interval_min_days + schedule.interval_max_days) / 2)} ± ${Math.round((schedule.interval_max_days - schedule.interval_min_days) / 2)} days`
        : `Every ${schedule.interval_min_days} days`
      : "No rhythm yet";
    const prefChannel = c.preferred_channel ? CHANNEL_LABEL[channelFromApi(c.preferred_channel)] : "Not set";

    let tabBody = "";
    if (state.detailTab === "memories") {
      tabBody = memories.length === 0
        ? emptyStateHTML({
            icon: I.note,
            title: "No memories yet",
            text: "Add something worth remembering to personalize future drafts.",
            actionLabel: "Add memory",
            actionAttr: `data-action="add-memory" data-id="${esc(c.id)}"`,
          })
        : `<p class="field-hint" style="margin-bottom:10px">Select any memories to include when drafting messages. More than one can be selected.</p>
           <div class="card">${memories.map((m, idx) => {
             const cfg = MEMORY_CAT_META[m.category] || MEMORY_CAT_META.other;
             return `${idx > 0 ? `<div class="list-divider"></div>` : ""}
               <div class="memory-row">
                 <div class="cat-tile" style="background:${cfg.bg};color:${cfg.color}">${cfg.icon}</div>
                 <div class="memory-body">
                   <div class="memory-cat" style="color:${cfg.color}">${esc(cfg.title)}</div>
                   <p class="memory-text">${esc(m.content)}</p>
                 </div>
                 <div class="memory-actions">
                   <label class="check-row" style="min-height:auto;gap:0" title="Include in AI drafts">
                     <input type="checkbox" data-memory-toggle="${esc(m.id)}" data-contact-id="${esc(c.id)}" ${m.allow_drafting ? "checked" : ""}>
                     <span class="check-box">${I.checkSm}</span>
                   </label>
                   <button class="icon-btn" style="width:32px;height:32px" type="button" data-action="delete-memory" data-id="${esc(m.id)}" data-contact-id="${esc(c.id)}" aria-label="Delete memory">${I.trash}</button>
                 </div>
               </div>`;
           }).join("")}</div>`;
    } else if (state.detailTab === "history") {
      const historyItems = interactions.length
        ? interactions.map((it) => ({
            id: it.id,
            kind: "interaction",
            sub: it.kind,
            at: it.occurred_at,
            title: (INTERACTION_META[it.kind] || INTERACTION_META.custom).label + (it.channel ? ` · ${CHANNEL_LABEL[channelFromApi(it.channel)] || cap(it.channel)}` : ""),
            note: it.notes,
          }))
        : timeline.filter((t) => t.kind === "interaction").map((t) => ({
            id: t.id, kind: "interaction", sub: "message", at: t.at, title: "Talk", note: t.summary,
          }));
      tabBody = historyItems.length === 0
        ? emptyStateHTML({
            icon: I.clock,
            title: "No history yet",
            text: "Logged talks and messages you send show up here.",
            actionLabel: "Log a talk",
            actionAttr: `data-action="log-talk" data-id="${esc(c.id)}"`,
          })
        : `<div class="card">${historyItems.map((h, idx) => {
            const meta = INTERACTION_META[h.sub] || INTERACTION_META.custom;
            const isLast = idx === historyItems.length - 1;
            return `<div class="timeline-row">
              <div class="timeline-rail">
                <div class="timeline-dot" style="background:${meta.bg};color:${meta.color}">${meta.icon}</div>
                ${isLast ? "" : `<div class="timeline-line"></div>`}
              </div>
              <div class="timeline-body">
                <div class="timeline-head">
                  <span class="timeline-title">${esc(h.title)}</span>
                  <span class="timeline-date">${esc(formatFullDate(h.at))}</span>
                </div>
                ${h.note ? `<p class="timeline-note">${esc(h.note)}</p>` : ""}
              </div>
            </div>`;
          }).join("")}</div>`;
    } else {
      const rows = [
        ["Phone (SMS)", c.phone],
        ["WhatsApp", c.whatsapp],
        ["Telegram", c.telegram],
        ["Messenger", c.messenger],
        ["Email", c.email],
        ["Birthday", c.birthday ? formatFullDate(c.birthday + "T00:00:00") : ""],
        ["Timezone", c.timezone],
        ["Preferred channel", prefChannel],
        ["Status", cap(c.status)],
      ].filter(([, v]) => Boolean(v));
      tabBody = `<div class="stack-md">
        <div class="card">${rows.map(([lbl, val], idx) => `${idx > 0 ? `<div class="list-divider"></div>` : ""}
          <div class="info-row"><span class="info-label">${esc(lbl)}</span><span class="info-value">${esc(val)}</span></div>`).join("")}
        </div>
        <div style="display:flex;justify-content:flex-end;gap:10px">
          <button class="btn btn-secondary btn-sm" type="button" data-action="edit-contact" data-id="${esc(c.id)}">Edit details</button>
          <button class="btn btn-danger-outline btn-sm" type="button" data-action="delete-contact" data-id="${esc(c.id)}">${I.trash}<span>Delete contact</span></button>
        </div>
      </div>`;
    }

    return `${bar}
      <div class="stack-lg">
        <div class="profile-hero">
          <label class="avatar-upload-btn" title="${c.photo ? "Change photo" : "Add photo"}">
            ${avatarHTML(c.name, c.photo, "xl")}
            <span class="avatar-upload-badge">${I.camera}</span>
            <input type="file" accept="image/jpeg,image/png,image/webp" data-upload-contact-photo="${esc(c.id)}">
          </label>
          <h1 class="profile-name">${esc(c.name)}</h1>
          <div class="pills-row">
            <span class="badge badge-indigo">${esc(RELATIONSHIP_LABEL[c.relationship] || cap(c.relationship))}</span>
            ${(c.tags || []).map((t) => `<span class="badge badge-gray">${esc(t.name)}</span>`).join("")}
          </div>
        </div>

        <div class="card health-card">
          ${healthRingHTML(health, 64, 6, "%")}
          <div class="health-info">
            <span class="health-title" style="color:${healthColor(health)}">${esc(healthDescriptor(health))}</span>
            <span class="health-sub">Next check-in: ${esc(nextCheckInLabel(nextTp?.due_at || schedule?.next_due_at))}</span>
            <span class="health-sub">${esc(intervalText)} · ${esc(prefChannel)}</span>
            <div class="health-links">
              <button class="inline-link" type="button" data-action="edit-rhythm" data-id="${esc(c.id)}">${schedule ? "Edit rhythm" : "Set rhythm"}</button>
              ${nextTp ? `<button class="inline-link" type="button" data-action="edit-touchpoint-time" data-id="${esc(nextTp.id)}">Edit next time</button>` : ""}
            </div>
          </div>
        </div>

        <div class="action-tiles">
          <button class="action-tile primary" type="button" data-action="open-topic" data-id="${esc(c.id)}">${I.sparkles}<span>Message</span></button>
          <button class="action-tile" type="button" data-action="log-talk" data-id="${esc(c.id)}">${I.check}<span>Log a talk</span></button>
          <button class="action-tile" type="button" data-action="add-memory" data-id="${esc(c.id)}">${I.plus}<span>Add memory</span></button>
        </div>

        <div class="segment" role="tablist" aria-label="Contact sections">
          ${[["memories", "Memories"], ["history", "History"], ["info", "Contact info"]].map(([key, label]) => `
            <button class="seg-btn ${state.detailTab === key ? "active" : ""}" type="button" role="tab" aria-selected="${state.detailTab === key}" data-detail-tab="${key}">${label}</button>`).join("")}
        </div>

        ${tabBody}
      </div>`;
  }

  /* ---- 8D. Drafts View ---- */
  function renderDraftsView() {
    const header = `<header class="page-header">
      <div>
        <h1 class="page-title">Drafts</h1>
        <p class="page-subtitle">Nothing is sent until you approve it.</p>
      </div>
      <button class="btn btn-primary btn-sm" type="button" data-action="quick-draft">${I.plus}<span>New message</span></button>
    </header>`;

    if (state.loadingData) return header + skeletonHTML(4);
    if (state.dataError) return header + errorStateHTML(state.dataError);

    const counts = { review: 0, scheduled: 0, sent: 0, failed: 0 };
    state.drafts.forEach((m) => { counts[draftTabOf(m)] += 1; });

    const tabs = [
      ["review", "To review"],
      ["scheduled", "Scheduled"],
      ["sent", "Sent"],
      ["failed", "Failed"],
    ];
    const emptyCopy = {
      review: ["All caught up — nothing to review", "New drafts for your contacts will show up here."],
      scheduled: ["Nothing scheduled", "Schedule a draft from the review screen and it will wait here."],
      sent: ["No sent messages yet", "Messages you confirm as sent will be listed here."],
      failed: ["No failed messages", "Messages that could not be prepared will show up here with Retry."],
    };

    const visible = state.drafts
      .filter((m) => draftTabOf(m) === state.draftTab)
      .filter((m) => {
        if (!state.draftQuery.trim()) return true;
        const c = contactById(m.contact);
        const hay = `${c ? contactHaystack(c) : (m.contact_info?.name || "")} ${m.body || ""}`.toLowerCase();
        return matchesQuery(hay, state.draftQuery);
      })
      .sort((a, b) => {
        if (state.draftTab === "scheduled") {
          return new Date(a.scheduled_for || 0) - new Date(b.scheduled_for || 0);
        }
        return daysLateOf(b) - daysLateOf(a) || new Date(b.updated_at || b.created_at) - new Date(a.updated_at || a.created_at);
      });

    const cardsHTML = visible.length === 0
      ? emptyStateHTML({
          icon: I.chatSquare,
          title: state.draftQuery.trim() ? "No matches" : emptyCopy[state.draftTab][0],
          text: state.draftQuery.trim() ? "Try a different name, email, or number." : emptyCopy[state.draftTab][1],
        })
      : `<div class="stack-md">
          ${state.draftTab === "scheduled" ? `<div class="banner banner-info">${I.info}<span>At the set time you get a <strong>reminder</strong>, then one tap opens your own app with the message ready to send.</span></div>` : ""}
          ${visible.map((m, idx) => renderMessageCard(m, state.draftTab === "scheduled" && idx === 0)).join("")}
        </div>`;

    return `${header}
      <div class="stack-md" style="margin-bottom:16px">
        <div class="search-bar">
          ${I.search}
          <input id="draft-search-input" type="search" placeholder="Search name, email, or number" value="${esc(state.draftQuery)}" aria-label="Search drafts">
          ${state.draftQuery ? `<button class="search-clear" type="button" data-action="clear-draft-search" aria-label="Clear search">${I.x}</button>` : ""}
        </div>
        <div class="chips-scroll" role="tablist" aria-label="Draft status">
          ${tabs.map(([key, label]) => {
            const count = counts[key];
            const cls = ["chip", key === "failed" ? "chip-failed" : "", state.draftTab === key ? "selected" : ""].filter(Boolean).join(" ");
            return `<button class="${cls}" type="button" role="tab" aria-selected="${state.draftTab === key}" data-draft-tab="${key}">
              <span>${label}</span>${count > 0 ? `<span class="chip-count">${count}</span>` : ""}
            </button>`;
          }).join("")}
        </div>
      </div>
      ${cardsHTML}`;
  }

  function renderMessageCard(m, highlighted = false) {
    const c = contactById(m.contact);
    const name = c?.name || m.contact_info?.name || "Contact";
    const photo = c?.photo || m.contact_info?.photo || null;
    const health = c ? contactHealth(c) : 50;
    const ch = channelFromApi(m.channel || c?.preferred_channel || m.contact_info?.preferred_channel);
    const purpose = PURPOSE_LABEL[m.purpose] || "Message";
    const tab = draftTabOf(m);
    const locked = tab === "scheduled" && isLockedSchedule(m.scheduled_for);

    let badge = `<span class="badge badge-blue">Draft</span>`;
    if (m.status === "queued") badge = `<span class="badge badge-amber">Ready to send</span>`;
    else if (tab === "scheduled") badge = `<span class="badge badge-gray">${esc(describeWhen(m.scheduled_for))}</span>`;
    else if (tab === "sent") badge = `<span class="badge badge-green">Sent</span>`;
    else if (tab === "failed") badge = `<span class="badge badge-red">${m.status === "cancelled" ? "Cancelled" : "Failed"}</span>`;

    let actions = "";
    if (tab === "scheduled") {
      actions = `<button class="btn btn-secondary btn-xs" type="button" data-action="change-draft-time" data-id="${esc(m.id)}" ${locked ? "disabled" : ""}>Change time</button>
        <button class="btn btn-primary btn-xs" type="button" data-action="open-review" data-id="${esc(m.id)}" ${locked ? "disabled" : ""}>Send now</button>
        <button class="btn btn-danger-outline btn-xs" type="button" data-action="cancel-draft-schedule" data-id="${esc(m.id)}" ${locked ? "disabled" : ""}>Cancel</button>`;
    } else if (tab === "sent") {
      actions = `<button class="btn btn-secondary btn-xs" type="button" data-action="reschedule-sent" data-id="${esc(m.id)}">Reschedule</button>`;
    } else if (tab === "failed") {
      actions = `<button class="btn btn-primary btn-xs" type="button" data-action="open-review" data-id="${esc(m.id)}">Retry</button>
        <button class="btn btn-danger-outline btn-xs" type="button" data-action="delete-draft" data-id="${esc(m.id)}">Delete</button>`;
    } else {
      actions = `<button class="btn btn-primary btn-xs" type="button" data-action="open-review" data-id="${esc(m.id)}">${m.status === "queued" ? "Open & send" : "Review"}</button>
        <button class="btn btn-danger-outline btn-xs" type="button" data-action="delete-draft" data-id="${esc(m.id)}">Delete</button>`;
    }

    const openAttr = tab === "sent"
      ? `data-action="open-sent-sheet" data-id="${esc(m.id)}"`
      : `data-action="open-review" data-id="${esc(m.id)}"`;

    return `<article class="msg-card ${highlighted ? "highlighted" : ""}">
      <button class="msg-card-main" type="button" ${openAttr}>
        ${avatarHTML(name, photo, "md")}
        <span class="flex-1">
          <span style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap">
            <strong style="font-size:15.5px;color:var(--text)">${esc(name)}</strong>
            ${badge}
          </span>
          <span class="msg-meta">
            <span>${esc(purpose)}</span><span>·</span><span>${esc(CHANNEL_LABEL[ch])}</span>
            ${tab === "sent" ? `<span>·</span><span>${esc(formatFullDate(m.updated_at || m.created_at))}</span>` : ""}
          </span>
          <p class="msg-preview">${esc(m.body || "(Empty draft)")}</p>
        </span>
        ${healthRingHTML(health, 38, 3.5)}
      </button>
      <div class="msg-card-footer">
        <span class="msg-note">${locked ? "Sends in under a minute — locked." : esc(m.generator === "template" || m.generator === "template-fallback" ? "Template draft" : m.generator ? `Generated · ${m.generator}` : "")}</span>
        <div class="msg-actions">${actions}</div>
      </div>
    </article>`;
  }

  /* ---- 8E. Review Draft View (M08 / M16) ---- */
  async function loadDraftForReview(draftId, params = {}) {
    clearAutoSave();
    state.draftWriting = false;
    state.draftSaveStatus = "";
    state.activeDraft = null;
    renderCurrentView();
    try {
      const m = await api(`/messages/${draftId}/`);
      const c = contactById(m.contact) || await api(`/contacts/${m.contact}/`).catch(() => null);
      if (c && !contactById(c.id)) state.contacts.push(c);
      state.activeDraft = m;
      state.draftBody = m.body || "";
      state.draftTone = m.tone === "custom" ? "warm" : (m.tone || "warm");
      state.draftLength = m.length || "medium";
      state.draftInstruction = m.custom_instruction === "manual" ? "" : (m.custom_instruction || "");
      state.draftChannel = m.channel ? channelFromApi(m.channel) : defaultChannelFor(c);
      if (state.view === "reviewDraft") {
        renderCurrentView();
        if (params.openSchedule) openScheduleSheet(m);
      }
    } catch (err) {
      toast(err.message, "error");
      navigate("drafts", {}, { replace: true });
    }
  }

  function queueDraftAutoSave() {
    clearAutoSave();
    if (!state.activeDraft || !["draft", "approved", "failed"].includes(state.activeDraft.status)) return;
    state.draftSaveStatus = "saving";
    updateDraftSaveIndicator();
    autoSaveTimer = setTimeout(() => { void flushDraftSave(); }, 800);
  }

  async function flushDraftSave() {
    clearAutoSave();
    const m = state.activeDraft;
    if (!m || !["draft", "approved", "failed"].includes(m.status)) return null;
    try {
      const updated = await api(`/messages/${m.id}/`, {
        method: "PATCH",
        body: JSON.stringify({
          body: state.draftBody,
          tone: state.draftTone,
          length: state.draftLength,
          custom_instruction: state.draftInstruction,
          channel: channelToApi(state.draftChannel),
        }),
      });
      state.activeDraft = updated;
      const idx = state.drafts.findIndex((x) => x.id === updated.id);
      if (idx >= 0) state.drafts[idx] = updated;
      state.draftSaveStatus = "saved";
      updateDraftSaveIndicator();
      return updated;
    } catch {
      state.draftSaveStatus = "error";
      updateDraftSaveIndicator();
      return null;
    }
  }

  function updateDraftSaveIndicator() {
    const el = document.getElementById("draft-save-status");
    if (!el) return;
    if (state.draftSaveStatus === "saving") el.textContent = "Saving…";
    else if (state.draftSaveStatus === "saved") el.textContent = "Saved";
    else if (state.draftSaveStatus === "error") el.textContent = "Could not save — will retry";
    else el.textContent = "";
  }

  function updateCharCounter(text, channel, id) {
    const el = document.getElementById(id);
    if (!el) return;
    const max = CHANNEL_META[channel]?.max || 4096;
    const len = text.length;
    el.textContent = `${len} / ${max}`;
    el.className = `char-counter ${len > max ? "over" : len > max * 0.85 ? "warn" : ""}`;
  }

  function renderReviewDraftView() {
    const m = state.activeDraft;
    const title = state.routeParams.mode === "new" ? "New message" : "Review draft";
    const bar = `<header class="page-header-bar">
      <button class="header-back" type="button" data-action="leave-review">${I.back}<span>Back</span></button>
      <h1>${esc(title)}</h1>
      ${m ? `<button class="icon-btn" type="button" data-action="draft-menu" aria-label="More options">${I.moreVert}</button>` : `<span></span>`}
    </header>`;

    if (!m) return bar + skeletonHTML(4);

    const c = contactById(m.contact);
    const name = c?.name || m.contact_info?.name || "Contact";
    const photo = c?.photo || m.contact_info?.photo || null;
    const health = c ? contactHealth(c) : 50;
    const channels = contactChannels(c);
    if (!channels.includes(state.draftChannel)) state.draftChannel = channels[0];
    const maxLen = CHANNEL_META[state.draftChannel]?.max || 4096;
    const memoriesUsed = (m.context_snapshot?.memories || []).map((x) => typeof x === "string" ? x : x?.content).filter(Boolean);
    const canEdit = ["draft", "approved", "failed"].includes(m.status);
    const locked = m.status === "approved" && isLockedSchedule(m.scheduled_for);
    const scheduleNote = m.scheduled_for && m.status === "approved" ? `Scheduled for ${describeWhen(m.scheduled_for)}.` : "";

    return `${bar}
      <div class="stack-lg">
        <button class="person-bar" type="button" data-action="open-contact" data-id="${esc(m.contact)}">
          ${avatarHTML(name, photo, "md")}
          <span class="row-main">
            <span class="row-title">${esc(name)}</span>
            <span class="row-sub">${health} · ${esc(healthWord(health))}</span>
          </span>
          ${healthRingHTML(health, 40, 4)}
        </button>

        <div class="reason-row">
          <span class="badge badge-navy">${esc(PURPOSE_LABEL[m.purpose] || "Message")}</span>
          <button class="chip" style="min-height:32px;padding:0 12px;font-size:12.5px" type="button" data-action="open-topic" data-id="${esc(m.contact)}" data-replace-draft="${esc(m.id)}">
            ${I.swap}<span>Change</span>
          </button>
        </div>

        ${canEdit ? `
        <div>
          <p class="field-label" style="margin:0 0 8px">Tone</p>
          <div class="chips-wrap">
            ${TONE_OPTIONS.map((t) => `<button class="chip ${state.draftTone === t.value ? "selected" : ""}" type="button" data-draft-tone="${t.value}" ${state.draftWriting ? "disabled" : ""}>${t.label}</button>`).join("")}
          </div>
        </div>

        <div>
          <p class="field-label" style="margin:0 0 8px">Length</p>
          <div class="chips-wrap">
            ${LENGTH_OPTIONS.map((l) => `<button class="chip ${state.draftLength === l.value ? "selected" : ""}" type="button" data-draft-length="${l.value}" ${state.draftWriting ? "disabled" : ""}>${l.label}</button>`).join("")}
          </div>
        </div>

        <div class="field">
          <label class="field-label" for="review-instruction">Direction / Custom instruction</label>
          <textarea id="review-instruction" class="textarea" style="min-height:74px" maxlength="1000" placeholder="e.g. Mention their new job, keep it light" ${state.draftWriting ? "disabled" : ""}>${esc(state.draftInstruction)}</textarea>
          <p class="field-hint">Pick tone, length and direction, then click Regenerate.</p>
        </div>` : `<div class="banner banner-info">${I.info}<span>This message is <strong>${esc(m.status)}</strong>. You can still send or delete it.</span></div>`}

        <div>
          <div class="label-row">
            <label class="field-label" for="review-body">Message</label>
            ${canEdit ? `<button class="btn btn-secondary btn-xs" type="button" data-action="regenerate-draft" ${state.draftWriting ? "disabled" : ""}>${I.refresh}<span>Regenerate</span></button>` : ""}
          </div>
          <div class="editor-wrap">
            <textarea id="review-body" class="textarea draft-editor" placeholder="Write your message" ${!canEdit || state.draftWriting ? "disabled" : ""}>${esc(state.draftBody)}</textarea>
            ${state.draftWriting ? `<div class="editor-overlay"><span class="spinner"></span><span>Writing your draft…</span></div>` : ""}
          </div>
          <div class="editor-meta">
            <span id="draft-save-status">${state.draftSaveStatus === "saved" ? "Saved" : state.draftSaveStatus === "saving" ? "Saving…" : ""}</span>
            <span id="review-char-count" class="char-counter">${state.draftBody.length} / ${maxLen}</span>
          </div>
        </div>

        ${memoriesUsed.length ? `<div>
          <p class="field-label" style="margin:0 0 8px">Written from</p>
          <div class="chips-wrap">${memoriesUsed.map((mem) => `<span class="badge badge-blue">${esc(mem)}</span>`).join("")}</div>
        </div>` : ""}

        <div>
          <p class="field-label" style="margin:0 0 8px">Send via</p>
          <div class="chips-wrap">
            ${channels.map((ch) => `<button class="chip ${state.draftChannel === ch ? "selected-blue" : ""}" type="button" data-draft-channel="${ch}">${esc(CHANNEL_LABEL[ch])}</button>`).join("")}
          </div>
          <button class="inline-link" style="margin-top:8px" type="button" data-action="edit-contact" data-id="${esc(m.contact)}">Use another medium (add phone, email, or handle)</button>
        </div>

        <div class="sticky-footer">
          <p class="from-line">${esc(whereFromLine(state.draftChannel))}</p>
          ${scheduleNote ? `<p class="from-line"><strong>${esc(scheduleNote)}</strong></p>` : ""}
          <div class="footer-btn-row">
            <button class="btn btn-secondary flex-1" type="button" data-action="open-draft-schedule" ${state.draftWriting || locked || !state.draftBody.trim() ? "disabled" : ""}>Schedule</button>
            <button class="btn btn-primary flex-wide" type="button" data-action="send-draft" ${state.draftWriting || !state.draftBody.trim() ? "disabled" : ""}>Send via ${esc(CHANNEL_LABEL[state.draftChannel])}</button>
          </div>
        </div>
      </div>`;
  }

  /* ---- 8F. Write My Own View (M17) ---- */
  async function loadWriteOwn(contactId) {
    state.writeOwnBusy = true;
    state.writeOwnDraftId = null;
    state.writeOwnText = getWriteOwnCache(contactId);
    renderCurrentView();
    try {
      const [c, memories] = await Promise.all([
        contactById(contactId) ? Promise.resolve(contactById(contactId)) : api(`/contacts/${contactId}/`),
        listAll(`/contacts/${contactId}/memories/`),
      ]);
      if (c && !contactById(c.id)) state.contacts.push(c);
      state.writeOwnContact = c;
      state.writeOwnMemories = memories;
      state.writeOwnChannel = defaultChannelFor(c);
    } catch (err) {
      toast(err.message, "error");
      navigate("contacts", {}, { replace: true });
    } finally {
      state.writeOwnBusy = false;
      if (state.view === "writeOwn") renderCurrentView();
    }
  }

  function renderWriteOwnView() {
    const c = state.writeOwnContact;
    const first = firstNameOf(c?.name || "");
    const bar = `<header class="page-header-bar">
      <button class="header-back" type="button" data-view="contacts">${I.back}<span>Back</span></button>
      <h1>${esc(first ? `Write to ${first}` : "Write message")}</h1>
      <span></span>
    </header>`;

    if (state.writeOwnBusy || !c) return bar + skeletonHTML(3);

    const channels = contactChannels(c);
    if (!channels.includes(state.writeOwnChannel)) state.writeOwnChannel = channels[0];
    const ideas = state.writeOwnMemories.slice(0, 4).map((m) => m.content);
    const maxLen = CHANNEL_META[state.writeOwnChannel]?.max || 4096;

    return `${bar}
      <div class="stack-lg">
        <div class="person-bar">
          ${avatarHTML(c.name, c.photo, "sm")}
          <span class="row-main">
            <span class="row-title">${esc(c.name)}</span>
            <span class="row-sub">Your own words · no AI</span>
          </span>
        </div>

        <div class="field">
          <label class="field-label" for="write-own-body">Your message</label>
          <textarea id="write-own-body" class="textarea draft-editor" placeholder="Write to ${esc(first)}…" autofocus>${esc(state.writeOwnText)}</textarea>
          <div class="editor-meta">
            <span>Saved locally while you type</span>
            <span id="write-own-char-count" class="char-counter">${state.writeOwnText.length} / ${maxLen}</span>
          </div>
        </div>

        ${ideas.length ? `<div class="idea-box">
          <span class="field-label">Need an idea? From what you remember</span>
          <div class="chips-wrap">
            ${ideas.map((idea, idx) => `<button class="idea-chip idea-tint-${idx % 4}" type="button" data-add-idea="${esc(idea)}">${esc(idea)}</button>`).join("")}
          </div>
        </div>` : ""}

        <div style="text-align:center">
          <button class="btn btn-ghost" type="button" data-action="write-own-to-ai">${I.sparkles}<span>Write it for me instead</span></button>
        </div>

        <div>
          <p class="field-label" style="margin:0 0 8px">Send via</p>
          <div class="chips-wrap">
            ${channels.map((ch) => `<button class="chip ${state.writeOwnChannel === ch ? "selected-blue" : ""}" type="button" data-wo-channel="${ch}">${esc(CHANNEL_LABEL[ch])}</button>`).join("")}
          </div>
          <button class="inline-link" style="margin-top:8px" type="button" data-action="edit-contact" data-id="${esc(c.id)}">Use another medium</button>
        </div>

        <div class="sticky-footer">
          <p class="from-line">${esc(whereFromLine(state.writeOwnChannel))}</p>
          <div class="footer-btn-row">
            <button class="btn btn-secondary flex-1" type="button" id="wo-schedule-btn" data-action="wo-schedule" ${!state.writeOwnText.trim() ? "disabled" : ""}>Schedule</button>
            <button class="btn btn-primary flex-wide" type="button" id="wo-send-btn" data-action="wo-send" ${!state.writeOwnText.trim() ? "disabled" : ""}>Send via ${esc(CHANNEL_LABEL[state.writeOwnChannel])}</button>
          </div>
        </div>
      </div>`;
  }

  /* ---- 8G. Sent Confirmation View (M18) ---- */
  function renderSentView() {
    const r = state.sentResult;
    if (!r) return emptyStateHTML({ title: "Message sent", text: "Head back to Home to see what's next.", actionLabel: "Go home", actionAttr: `data-view="home"` });
    const first = firstNameOf(r.contactName);
    const sameDate = shortDate(r.nextCheckInFrom) === shortDate(r.nextCheckInTo);
    const nextRange = sameDate ? shortDate(r.nextCheckInFrom) : `${shortDate(r.nextCheckInFrom)} – ${shortDate(r.nextCheckInTo)}`;

    return `<div class="sent-hero">
      <div class="sent-check">${I.check}</div>
      <h1>Sent to ${esc(r.contactName)}</h1>
      <p>${esc(CHANNEL_LABEL[r.channel])} · ${esc(formatTime(r.sentAt))}</p>
    </div>

    <div class="sent-cards">
      <div class="sent-stat-card">
        <span class="label">Health</span>
        <div class="health-compare">
          <div class="health-compare-col">
            ${healthRingHTML(r.healthBefore, 44, 4)}
            <span class="muted">${esc(healthWord(r.healthBefore))}</span>
          </div>
          <span class="faint" style="font-size:18px;font-weight:700">→</span>
          <div class="health-compare-col">
            ${healthRingHTML(r.healthAfter, 44, 4)}
            <span style="color:${healthColor(r.healthAfter)}">${esc(healthWord(r.healthAfter))}</span>
          </div>
        </div>
        <span class="note">${r.healthBefore} to ${r.healthAfter}</span>
      </div>
      <div class="sent-stat-card">
        <span class="label">Next check-in</span>
        <span class="big">${esc(nextRange)}</span>
        <span class="note">Counted from today</span>
      </div>
    </div>

    ${r.conflict ? `<div class="banner banner-warn" style="margin-bottom:18px;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px">
      <span style="display:flex;gap:8px;align-items:center;flex:1;min-width:220px">${I.clock}<span>Another ${esc(PURPOSE_NOUN[r.conflict.purpose] || "message")} to ${esc(first)} is already scheduled for <strong>${esc(describeWhen(r.conflict.scheduled_for))}</strong>.</span></span>
      <span style="display:flex;gap:8px">
        <button class="btn btn-secondary btn-xs" type="button" data-action="dismiss-conflict">Keep it</button>
        <button class="btn btn-danger-outline btn-xs" type="button" data-action="cancel-conflict" data-id="${esc(r.conflict.id)}">Cancel it</button>
      </span>
    </div>` : ""}

    <div class="footer-btn-row" style="margin-top:8px">
      <button class="btn btn-secondary flex-1" type="button" data-action="open-contact" data-id="${esc(r.contactId)}">Back to ${esc(first)}</button>
      <button class="btn btn-primary flex-1" type="button" data-view="home">Done</button>
    </div>`;
  }

  /* ---- 8H. Schedule View ---- */
  function buildScheduleActions() {
    const actions = [];
    const waiting = state.drafts.filter((m) => m.status === "approved" && m.scheduled_for);
    waiting.forEach((m) => {
      const c = contactById(m.contact);
      const due = new Date(m.scheduled_for);
      actions.push({
        id: `m-${m.id}`,
        rawId: m.id,
        type: "message",
        contactId: m.contact,
        contactName: c?.name || m.contact_info?.name || "Contact",
        photo: c?.photo || m.contact_info?.photo || null,
        kind: SCHEDULE_KIND[m.purpose] || "Check-in",
        channel: CHANNEL_LABEL[channelFromApi(m.channel || c?.preferred_channel)],
        date: startOfDay(due),
        due,
        time: formatTime(due),
        status: due.getTime() < Date.now() ? "overdue" : "scheduled",
        draftId: m.id,
      });
    });

    state.drafts.filter((m) => m.status === "queued").forEach((m) => {
      const c = contactById(m.contact);
      const due = new Date(m.scheduled_for || m.updated_at);
      actions.push({
        id: `q-${m.id}`,
        rawId: m.id,
        type: "message",
        contactId: m.contact,
        contactName: c?.name || m.contact_info?.name || "Contact",
        photo: c?.photo || m.contact_info?.photo || null,
        kind: SCHEDULE_KIND[m.purpose] || "Check-in",
        channel: CHANNEL_LABEL[channelFromApi(m.channel || c?.preferred_channel)],
        date: startOfDay(due),
        due,
        time: formatTime(due),
        status: due.getTime() < Date.now() ? "overdue" : "ready",
        draftId: m.id,
      });
    });

    state.touchpoints.forEach((tp) => {
      const c = contactById(tp.contact_id);
      if (!c || waiting.some((m) => m.touchpoint === tp.id)) return;
      const draft = state.drafts.find((m) => m.contact === tp.contact_id && ["draft", "queued"].includes(m.status));
      const due = new Date(tp.due_at);
      const overdue = tp.status === "overdue" || due.getTime() < Date.now();
      actions.push({
        id: `t-${tp.id}`,
        rawId: tp.id,
        type: "touchpoint",
        contactId: c.id,
        contactName: c.name,
        photo: c.photo,
        kind: draft ? (SCHEDULE_KIND[draft.purpose] || "Check-in") : "Check-in",
        channel: CHANNEL_LABEL[channelFromApi(c.preferred_channel)],
        date: startOfDay(due),
        due,
        time: formatTime(due),
        reasons: tp.reasons || [],
        status: overdue ? "overdue" : draft ? "ready" : "scheduled",
        draftId: draft?.id || null,
      });
    });

    return actions.sort((a, b) => a.due - b.due);
  }

  function renderScheduleRow(a, leading, trailing, idx) {
    const clickAttr = a.draftId
      ? `data-action="open-review" data-id="${esc(a.draftId)}"`
      : `data-action="open-contact" data-id="${esc(a.contactId)}"`;
    const sub = `${a.kind} · ${a.channel}${a.reasons?.length ? ` · ${a.reasons[0]}` : ""}`;
    const tpBtns = a.type === "touchpoint" && !a.draftId
      ? `<button class="icon-btn" style="width:34px;height:34px" type="button" data-action="edit-touchpoint-time" data-id="${esc(a.rawId)}" title="Edit check-in time" aria-label="Edit time">${I.clock}</button>`
      : "";
    return `${idx > 0 ? `<div class="list-divider"></div>` : ""}
      <div class="row-item interactive" role="button" tabindex="0" ${clickAttr}>
        ${leading}
        <span class="row-main">
          <span class="row-title">${esc(a.contactName)}</span>
          <span class="row-sub">${esc(sub)}</span>
        </span>
        <span class="row-trailing">${tpBtns}${trailing}</span>
      </div>`;
  }

  function renderScheduleView() {
    const header = `<header class="page-header">
      <div>
        <h1 class="page-title">Schedule</h1>
        <p class="page-subtitle">Upcoming check-ins and scheduled messages.</p>
      </div>
    </header>`;

    if (state.loadingData) return header + skeletonHTML(4);
    if (state.dataError) return header + errorStateHTML(state.dataError);

    const ranges = [[7, "7 days"], [14, "14 days"], [30, "30 days"], ["later", "30+ days"]];
    const seg = `<div class="segment" style="margin-bottom:16px">
      ${ranges.map(([val, lbl]) => `<button class="seg-btn ${state.scheduleRange === val ? "active" : ""}" type="button" data-schedule-range="${val}">${lbl}</button>`).join("")}
    </div>`;

    const actions = buildScheduleActions();
    if (actions.length === 0) {
      return header + seg + emptyStateHTML({
        icon: I.calendar,
        title: "Nothing scheduled",
        text: "Check-ins and approved messages will show up here as they come due.",
      });
    }

    const today = startOfDay(new Date());
    if (state.scheduleRange === "later") {
      const from = addDays(today, 30);
      const beyond = actions.filter((a) => a.status !== "overdue" && a.date >= from);
      return `${header}${seg}
        <p class="section-label">After the next 30 days</p>
        ${beyond.length === 0
          ? `<div class="card card-padded muted">Nothing scheduled beyond 30 days.</div>`
          : `<div class="card">${beyond.map((a, i) => renderScheduleRow(
              a,
              avatarHTML(a.contactName, a.photo, "sm"),
              `<span class="badge badge-gray">${esc(shortDate(a.date))}</span>`,
              i,
            )).join("")}</div>`}`;
    }

    const days = Array.from({ length: state.scheduleRange }, (_, i) => addDays(today, i));
    const end = addDays(today, state.scheduleRange - 1);
    const overdue = actions.filter((a) => a.status === "overdue");
    const upcoming = actions.filter((a) => a.status !== "overdue" && a.date >= today && a.date <= end);
    const markers = {};
    upcoming.forEach((a) => { markers[dateKey(a.date)] = "due"; });
    if (overdue.length) markers[dateKey(today)] = "overdue";

    const sel = isSameDay(state.scheduleSelected, today) || (state.scheduleSelected >= today && state.scheduleSelected <= end)
      ? state.scheduleSelected : today;
    const selectedItems = upcoming.filter((a) => isSameDay(a.date, sel));
    const later = upcoming.filter((a) => a.date > sel);
    const laterTitle = state.scheduleRange === 7 ? "Later this week" : state.scheduleRange === 14 ? "Later in the next 2 weeks" : "Later this month";

    const strip = `<div class="calendar-strip" role="listbox" aria-label="Pick a day">
      ${days.map((d) => {
        const isSel = isSameDay(d, sel);
        const isToday = isSameDay(d, today);
        const mk = markers[dateKey(d)] || "";
        return `<button class="cal-cell ${isSel ? "selected" : ""} ${isToday ? "today" : ""}" type="button" role="option" aria-selected="${isSel}" data-schedule-day="${dateKey(d)}">
          <span class="cal-day">${WEEKDAYS[d.getDay()]}</span>
          <span class="cal-num">${d.getDate()}</span>
          <span class="cal-dot ${mk}"></span>
        </button>`;
      }).join("")}
    </div>`;

    const selLabel = `${isSameDay(sel, today) ? "Today · " : ""}${WEEKDAYS[sel.getDay()]} ${sel.getDate()} ${MONTHS[sel.getMonth()]}`;

    return `${header}${seg}${strip}
      ${overdue.length ? `<p class="section-label overdue">Overdue</p>
        <div class="card card-overdue">${overdue.map((a, i) => renderScheduleRow(
          a,
          avatarHTML(a.contactName, a.photo, "sm"),
          `<span class="badge badge-red">since ${esc(isSameDay(a.date, today) && a.time ? a.time : shortDate(a.date))}</span>`,
          i,
        )).join("")}</div>` : ""}

      <p class="section-label">${esc(selLabel)}</p>
      <div class="card">${selectedItems.length === 0
        ? `<div class="card-padded muted" style="font-size:14px">Nothing scheduled for this day.</div>`
        : selectedItems.map((a, i) => renderScheduleRow(
            a,
            `<span class="schedule-lead">${esc(a.type === "message" ? a.time : "Due")}</span>`,
            a.status === "ready"
              ? `<span class="badge ${a.kind === "Birthday" ? "badge-pink" : "badge-blue"}">Ready</span>`
              : `<span class="badge badge-gray">Scheduled</span>`,
            i,
          )).join("")}</div>

      ${later.length ? `<p class="section-label">${laterTitle}</p>
        <div class="card">${later.map((a, i) => renderScheduleRow(
          a,
          `<span class="schedule-lead">${WEEKDAYS[a.date.getDay()]} ${a.date.getDate()}</span>`,
          `<span class="faint">${I.chevronRight}</span>`,
          i,
        )).join("")}</div>` : ""}`;
  }

  /* ---- 8I. Notifications View ---- */
  function renderNotificationsView() {
    const unread = unreadNotifCount();
    const bar = `<header class="page-header-bar">
      <button class="header-back" type="button" data-view="home">${I.back}<span>Home</span></button>
      <h1>Notifications</h1>
      <button class="header-right-btn" type="button" data-action="mark-all-read" ${unread === 0 ? "disabled" : ""}>Mark all read</button>
    </header>`;

    if (state.notifications.length === 0) {
      return bar + emptyStateHTML({
        icon: I.bell,
        title: "You're all caught up",
        text: "New reminders and ready-to-send drafts will show up here.",
      });
    }

    const sorted = [...state.notifications].sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    const today = startOfDay(new Date());
    const todayList = sorted.filter((n) => isSameDay(new Date(n.created_at), today));
    const earlierList = sorted.filter((n) => !isSameDay(new Date(n.created_at), today));

    const section = (title, items) => {
      if (!items.length) return "";
      return `<p class="section-label">${title}</p>
        <div class="card">${items.map((n, i) => {
          const isMsg = n.kind === "message" || Boolean(n.message_id);
          const isUnread = !n.opened_at;
          return `${i > 0 ? `<div class="list-divider"></div>` : ""}
            <button class="notif-row ${isUnread ? "unread" : ""}" type="button" data-action="open-notif" data-id="${esc(n.id)}">
              <div class="cat-tile" style="background:${isMsg ? "#DBEAFE" : "#FEF3C7"};color:${isMsg ? "#1D4ED8" : "#92400E"}">${isMsg ? I.send : I.clock}</div>
              <span class="row-main">
                <span style="display:flex;justify-content:space-between;gap:8px;align-items:baseline">
                  <strong style="font-size:14.5px;color:var(--text)">${esc(n.title)}</strong>
                  <span class="faint" style="font-size:12px;white-space:nowrap">${esc(notifTimeLabel(n.created_at))}</span>
                </span>
                <span style="font-size:13.5px;color:var(--text-muted);line-height:1.4">${esc(n.body)}</span>
              </span>
              ${isUnread ? `<span class="notif-dot" aria-label="Unread"></span>` : ""}
            </button>`;
        }).join("")}</div>`;
    };

    return bar + section("Today", todayList) + section("Earlier", earlierList);
  }

  /* ---- 8J. Settings & Email Settings Views ---- */
  function renderSettingsView() {
    const s = state.settings;
    const freqText = s.defaultFrequency.mode === "randomized"
      ? `${s.defaultFrequency.days} ± ${s.defaultFrequency.jitter} days`
      : `Every ${s.defaultFrequency.days} days`;

    return `<header class="page-header">
      <div>
        <h1 class="page-title">Settings</h1>
        <p class="page-subtitle">Manage your profile, sending defaults, and preferences.</p>
      </div>
    </header>

    <div class="card settings-profile">
      <label class="avatar-upload-btn" title="Change profile photo">
        ${avatarHTML(state.user.name, state.user.photo, "lg")}
        <span class="avatar-upload-badge">${I.camera}</span>
        <input type="file" accept="image/jpeg,image/png,image/webp" data-upload-user-photo>
      </label>
      <div class="flex-1" style="min-width:0">
        <div style="font-size:18px;font-weight:800">${esc(state.user.name)}</div>
        <div class="muted" style="font-size:13.5px">${esc(state.user.email)}</div>
        <div class="faint" style="font-size:12px;margin-top:2px">Timezone: ${esc(state.user.timezone || "UTC")}</div>
      </div>
      <button class="btn btn-secondary btn-xs" type="button" data-action="edit-profile">Edit</button>
    </div>

    <p class="section-label">How messages are sent</p>
    <div class="card">
      ${["whatsapp", "telegram", "sms", "email", "messenger"].map((ch, idx) => {
        const meta = CHANNEL_META[ch];
        return `${idx > 0 ? `<div class="list-divider"></div>` : ""}
          <button class="settings-row" type="button" data-action="pick-default-channel">
            <span class="settings-tile" style="background:${meta.bg};color:${meta.fg}">${meta.icon}</span>
            <span class="row-main">
              <span class="settings-title">${meta.label}</span>
              <span class="settings-sub">${meta.sub}</span>
            </span>
            ${s.defaultChannel === ch ? `<span class="badge badge-blue">Default</span>` : ""}
            <span class="faint">${I.chevronRight}</span>
          </button>`;
      }).join("")}
    </div>

    <p class="section-label">Email</p>
    <div class="card">
      <button class="settings-row" type="button" data-view="emailSettings">
        <span class="settings-tile" style="background:#FEF3C7;color:#92400E">${I.at}</span>
        <span class="row-main">
          <span class="settings-title">Email server (SMTP)</span>
          <span class="settings-sub">${esc(state.emailAccount?.from_email ? `Configured: ${state.emailAccount.from_email}` : "Sending address and mail server for test emails")}</span>
        </span>
        <span class="faint">${I.chevronRight}</span>
      </button>
    </div>

    <p class="section-label">Defaults for new contacts</p>
    <div class="card">
      <button class="settings-row" type="button" data-action="pick-default-tone">
        <span class="row-main"><span class="settings-title">Default tone</span></span>
        <span class="settings-value">${esc(cap(s.defaultTone))}</span>
        <span class="faint">${I.chevronRight}</span>
      </button>
      <div class="list-divider"></div>
      <button class="settings-row" type="button" data-action="pick-default-rhythm">
        <span class="row-main"><span class="settings-title">Check-in rhythm</span></span>
        <span class="settings-value">${esc(freqText)}</span>
        <span class="faint">${I.chevronRight}</span>
      </button>
      <div class="list-divider"></div>
      <button class="settings-row" type="button" data-action="manage-tags">
        <span class="row-main">
          <span class="settings-title">Tags</span>
          <span class="settings-sub">${state.tags.length} ${state.tags.length === 1 ? "tag" : "tags"}</span>
        </span>
        <span class="faint">${I.chevronRight}</span>
      </button>
    </div>

    <p class="section-label">Notifications</p>
    <div class="card">
      <div class="toggle-row">
        <div>
          <div class="settings-title">When a draft is ready</div>
          <div class="settings-sub">Highlight due drafts in the workspace</div>
        </div>
        <button class="switch ${s.notifyDraftReady ? "on" : ""}" type="button" role="switch" aria-checked="${s.notifyDraftReady}" data-toggle-setting="notifyDraftReady"><span class="switch-knob"></span></button>
      </div>
      <div class="list-divider"></div>
      <div class="toggle-row">
        <div>
          <div class="settings-title">Daily summary</div>
          <div class="settings-sub">Morning check-in reminder preference</div>
        </div>
        <button class="switch ${s.notifyDaily ? "on" : ""}" type="button" role="switch" aria-checked="${s.notifyDaily}" data-toggle-setting="notifyDaily"><span class="switch-knob"></span></button>
      </div>
      ${s.notifyDaily ? `<div class="list-divider"></div>
        <div class="toggle-row">
          <label class="settings-title" for="pref-daily-time">Summary time</label>
          <input id="pref-daily-time" type="time" class="input" style="width:auto;height:40px" value="${esc(s.dailyTime || "08:00")}">
        </div>` : ""}
    </div>

    <button class="btn btn-danger-outline btn-full" style="margin-top:20px;min-height:52px" type="button" data-action="logout-confirm">Log out</button>`;
  }

  function renderEmailSettingsView() {
    const acc = state.emailAccount || { from_email: state.user?.email || "", host: "", port: 587, username: "", security: "tls", password_set: false };
    return `<header class="page-header-bar">
      <button class="header-back" type="button" data-view="settings">${I.back}<span>Settings</span></button>
      <h1>Email</h1>
      <span></span>
    </header>
    <p class="muted" style="margin:0 0 16px;font-size:14px;line-height:1.55">
      For Gmail, use <strong>smtp.gmail.com</strong>, port <strong>587</strong>, <strong>TLS</strong>, and an app password. Sending to a contact still opens your mail app with the message filled in.
    </p>
    <form id="email-settings-form" class="card card-padded stack-md">
      <div class="field">
        <label class="field-label" for="es-from">Sending address</label>
        <input id="es-from" name="from_email" type="email" class="input" placeholder="you@gmail.com" value="${esc(acc.from_email || "")}" required>
      </div>
      <div class="form-grid-2">
        <div class="field">
          <label class="field-label" for="es-host">Mail server</label>
          <input id="es-host" name="host" class="input" placeholder="smtp.gmail.com" value="${esc(acc.host || "")}" required>
        </div>
        <div class="field">
          <label class="field-label" for="es-port">Port</label>
          <input id="es-port" name="port" type="number" min="1" max="65535" class="input" value="${esc(String(acc.port || 587))}" required>
        </div>
      </div>
      <div class="field">
        <label class="field-label" for="es-username">Username</label>
        <input id="es-username" name="username" class="input" autocomplete="off" placeholder="you@gmail.com" value="${esc(acc.username || "")}">
      </div>
      <div class="field">
        <span class="field-label">Security</span>
        <div class="chips-wrap" id="es-security-chips">
          ${[["tls", "TLS"], ["ssl", "SSL"], ["none", "None"]].map(([val, lbl]) => `
            <button class="chip ${(acc.security || "tls") === val ? "selected" : ""}" type="button" data-email-sec="${val}">${lbl}</button>`).join("")}
        </div>
        <input type="hidden" id="es-security" name="security" value="${esc(acc.security || "tls")}">
      </div>
      <div class="field">
        <label class="field-label" for="es-password">Password</label>
        <div class="input-password-wrap">
          <input id="es-password" name="password" type="password" class="input" autocomplete="new-password" placeholder="${acc.password_set ? "Saved — leave blank to keep it" : "App password"}">
          <button class="password-toggle" type="button" data-toggle-pw="es-password" aria-label="Show password">${I.eye}</button>
        </div>
      </div>
      <div class="footer-btn-row" style="margin-top:6px">
        <button class="btn btn-secondary flex-1" type="button" data-action="test-email">Send test</button>
        <button class="btn btn-primary flex-1" type="submit">Save email</button>
      </div>
    </form>`;
  }

  /* -----------------------------------------------------------------------
     9. Modals & Sheets
     ----------------------------------------------------------------------- */
  function openModal(html, { size = "", onClose = null } = {}) {
    const root = document.getElementById("modal-root");
    const panel = document.getElementById("modal-panel");
    if (!root || !panel) return;
    panel.className = `modal-panel ${size ? `modal-${size}` : ""}`;
    panel.innerHTML = html;
    root.classList.remove("hidden");
    state.modalOnClose = onClose;
    document.body.style.overflow = "hidden";
    const autoFocusEl = panel.querySelector("[autofocus]");
    if (autoFocusEl) setTimeout(() => autoFocusEl.focus(), 40);
  }

  function closeModal({ triggerCallback = true } = {}) {
    const root = document.getElementById("modal-root");
    if (!root || root.classList.contains("hidden")) return;
    root.classList.add("hidden");
    document.body.style.overflow = "";
    const cb = state.modalOnClose;
    state.modalOnClose = null;
    if (triggerCallback && cb) cb();
  }

  function modalHeader(title, subtitle = "") {
    return `<div class="modal-header">
      <div>
        <h2 class="modal-title">${esc(title)}</h2>
        ${subtitle ? `<p class="modal-subtitle">${esc(subtitle)}</p>` : ""}
      </div>
      <button class="modal-close-btn" type="button" data-modal-close aria-label="Close">${I.x}</button>
    </div>`;
  }

  function confirmDialog({ title, message, confirmLabel = "Confirm", cancelLabel = "Cancel", destructive = false, onConfirm }) {
    openModal(`
      ${modalHeader(title, message)}
      <div class="modal-actions">
        <button class="btn btn-secondary btn-sm" type="button" data-modal-close>${esc(cancelLabel)}</button>
        <button class="btn ${destructive ? "btn-danger" : "btn-primary"} btn-sm" type="button" id="confirm-yes-btn">${esc(confirmLabel)}</button>
      </div>`, { size: "sm" });
    document.getElementById("confirm-yes-btn")?.addEventListener("click", async () => {
      closeModal({ triggerCallback: false });
      await onConfirm();
    });
  }

  /* ---- Quick Draft Picker Sheet ---- */
  function openQuickDraftSheet() {
    if (!state.contacts.length) {
      openContactModal();
      return;
    }
    const sorted = [...state.contacts].sort((a, b) => a.name.localeCompare(b.name));
    const renderRows = (q = "") => {
      const list = sorted.filter((c) => matchesQuery(contactHaystack(c), q));
      if (!list.length) return `<p class="muted" style="text-align:center;padding:24px 0">No one matches your search.</p>`;
      return list.map((c) => `<button class="row-item interactive" style="border-radius:12px" type="button" data-qd-pick="${esc(c.id)}">
        ${avatarHTML(c.name, c.photo, "sm")}
        <span class="row-main">
          <span class="row-title">${esc(c.name)}</span>
          <span class="row-sub">${esc(RELATIONSHIP_LABEL[c.relationship] || cap(c.relationship))}</span>
        </span>
        <span class="faint">${I.chevronRight}</span>
      </button>`).join("");
    };
    openModal(`
      ${modalHeader("Write a message", "Choose a person. We'll help write a draft for them.")}
      <div class="search-bar">${I.search}<input id="qd-search" type="search" placeholder="Search name, tag or number" autofocus></div>
      <div class="picker-list" id="qd-list">${renderRows()}</div>
    `);
    document.getElementById("qd-search")?.addEventListener("input", (e) => {
      const el = document.getElementById("qd-list");
      if (el) el.innerHTML = renderRows(e.target.value);
    });
    document.getElementById("qd-list")?.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-qd-pick]");
      if (!btn) return;
      const cid = btn.dataset.qdPick;
      closeModal({ triggerCallback: false });
      void openTopicSheet(cid);
    });
  }

  /* ---- Topic Sheet (M15) ---- */
  async function openTopicSheet(contactId, replaceDraftId = null) {
    const c = contactById(contactId);
    if (!c) return;
    const first = firstNameOf(c.name);
    openModal(`${modalHeader(`Message ${first}`, `What's it about? We'll write a draft from what you know about ${first}.`)}
      <div style="display:flex;justify-content:center;padding:28px 0"><span class="spinner"></span></div>`);

    let memories = [];
    try {
      memories = await listAll(`/contacts/${contactId}/memories/`);
    } catch { memories = []; }

    const existing = state.drafts.find((m) => m.contact === contactId && m.id !== replaceDraftId && ["draft", "approved", "queued"].includes(m.status));
    const latestEvent = memories.find((m) => m.category === "life_event")?.content;
    const gratitudeMem = memories.find((m) => m.category === "shared_experience")?.content;
    const pickedMem = Object.fromEntries(memories.map((m) => [m.id, Boolean(m.allow_drafting)]));
    const anyPicked = () => Object.values(pickedMem).some(Boolean);

    const topics = [
      { key: "check_in", title: "Check in", sub: `A light hello, built from what you know about ${first}`, bg: "#DBEAFE", fg: "#1D4ED8", icon: I.chatSquare },
      { key: "reconnect", title: "Reconnect", sub: "It has been a while, pick things up again", bg: "#DCFCE7", fg: "#15803D", icon: I.users },
      { key: "birthday", title: "Birthday", sub: `Wish ${first} a happy birthday`, bg: "#FEE2E2", fg: "#B91C1C", icon: I.gift },
      { key: "congratulations", title: "Congratulations", sub: latestEvent ? `On: ${latestEvent}` : "Celebrate good news", bg: "#FCE7F3", fg: "#9D174D", icon: I.sparkles },
      { key: "gratitude", title: "Gratitude", sub: gratitudeMem ? `For: ${gratitudeMem}` : "Say thanks for something they did", bg: "#FEF3C7", fg: "#92400E", icon: I.heart },
    ];

    openModal(`
      ${modalHeader(`Message ${first}`, `What's it about? We'll write a draft from what you know about ${first}.`)}
      ${existing ? `<div class="banner banner-warn" style="align-items:center;justify-content:space-between;gap:10px">
        <span style="display:flex;gap:8px;align-items:center;flex:1">${I.clock}<span>A ${esc(PURPOSE_NOUN[existing.purpose] || "message")} to ${esc(first)} is already ${existing.status === "approved" && existing.scheduled_for ? `scheduled for <strong>${esc(describeWhen(existing.scheduled_for))}</strong>` : "waiting for review"}.</span></span>
        <button class="inline-link" style="color:var(--fair-text);white-space:nowrap" type="button" id="ts-open-existing">Open it</button>
      </div>` : ""}

      ${memories.length ? `<div class="stack-sm">
        <div>
          <strong style="font-size:13.5px">Memories to include</strong>
          <p class="field-hint">Select any, then generate the message. More than one can be selected.</p>
        </div>
        <div class="chips-wrap" id="ts-mem-chips">
          ${memories.map((m) => {
            const on = Boolean(pickedMem[m.id]);
            return `<button class="chip ${on ? "selected-blue" : ""}" type="button" data-ts-mem="${esc(m.id)}" aria-pressed="${on ? "true" : "false"}">${esc(m.content)}</button>`;
          }).join("")}
        </div>
        <button class="btn btn-primary btn-sm" type="button" id="ts-gen-mem" ${anyPicked() ? "" : "disabled"}>Generate message</button>
      </div>` : ""}

      <div class="topic-group">
        ${topics.map((t) => `<button class="topic-row" type="button" data-ts-purpose="${t.key}">
          <span class="topic-row-main">
            <span class="cat-tile" style="width:38px;height:38px;background:${t.bg};color:${t.fg}">${t.icon}</span>
            <span class="row-main">
              <strong style="font-size:14.5px;color:var(--text)">${t.title}</strong>
              <span class="row-sub" style="white-space:normal">${esc(t.sub)}</span>
            </span>
            <span class="faint">${I.chevronRight}</span>
          </span>
        </button>`).join("")}
        <div class="topic-row">
          <div class="topic-row-main">
            <span class="cat-tile" style="width:38px;height:38px;background:#F1F5F9;color:#334155">${I.pencil}</span>
            <span class="row-main">
              <strong style="font-size:14.5px;color:var(--text)">Something else</strong>
              <span class="row-sub">Tell us in a few words</span>
            </span>
          </div>
          <div class="topic-other-row">
            <input id="ts-other" class="input" maxlength="140" placeholder="e.g. ask how the new job is going">
            <button class="topic-other-go" type="button" id="ts-other-go" disabled aria-label="Write a draft">${I.arrowRight}</button>
          </div>
        </div>
      </div>

      <button class="btn btn-secondary btn-full" type="button" id="ts-write-own">${I.pencil}<span>Write my own, no AI</span></button>
    `);

    const panel = document.getElementById("modal-panel");
    const generate = async (purpose, customInstruction = "", triggerBtn = null) => {
      if (triggerBtn) {
        panel.querySelectorAll("button").forEach((b) => { b.disabled = true; });
        toast("Writing your draft…");
      }
      try {
        // Sync selected memory opt-ins before generating
        const updates = memories.filter((m) => Boolean(pickedMem[m.id]) !== Boolean(m.allow_drafting));
        await Promise.all(updates.map((m) => api(`/contacts/${contactId}/memories/${m.id}/`, {
          method: "PATCH",
          body: JSON.stringify({ allow_drafting: Boolean(pickedMem[m.id]) }),
        })));
        const created = await api("/messages/generate/", {
          method: "POST",
          body: JSON.stringify({
            contact: contactId,
            purpose,
            tone: state.settings.defaultTone || "warm",
            length: "medium",
            custom_instruction: customInstruction,
            include_history: true,
          }),
        });
        state.drafts.unshift(created);
        closeModal({ triggerCallback: false });
        navigate("reviewDraft", { id: created.id, mode: "new" }, { replace: Boolean(replaceDraftId) });
      } catch (err) {
        toast(err.message, "error");
        panel.querySelectorAll("button").forEach((b) => { b.disabled = false; });
      }
    };

    document.getElementById("ts-open-existing")?.addEventListener("click", () => {
      closeModal({ triggerCallback: false });
      navigate("reviewDraft", { id: existing.id });
    });
    document.getElementById("ts-write-own")?.addEventListener("click", () => {
      closeModal({ triggerCallback: false });
      navigate("writeOwn", { contactId });
    });
    document.getElementById("ts-mem-chips")?.addEventListener("click", (e) => {
      const chip = e.target.closest("[data-ts-mem]");
      if (!chip) return;
      const id = chip.dataset.tsMem;
      pickedMem[id] = !pickedMem[id];
      chip.classList.toggle("selected-blue", pickedMem[id]);
      chip.setAttribute("aria-pressed", pickedMem[id] ? "true" : "false");
      const btn = document.getElementById("ts-gen-mem");
      if (btn) btn.disabled = !Object.values(pickedMem).some(Boolean);
    });
    document.getElementById("ts-gen-mem")?.addEventListener("click", (e) => {
      const texts = memories.filter((m) => pickedMem[m.id]).map((m) => m.content);
      if (!texts.length) return;
      const lowered = texts.join(" ").toLowerCase();
      const purpose = lowered.includes("birthday") ? "birthday" : lowered.includes("anniver") ? "congratulations" : "check_in";
      void generate(purpose, `Mention ${texts.join(", ")}.`, e.currentTarget);
    });
    panel.querySelectorAll("[data-ts-purpose]").forEach((btn) => {
      btn.addEventListener("click", () => void generate(btn.dataset.tsPurpose, "", btn));
    });
    const otherInput = document.getElementById("ts-other");
    const otherGo = document.getElementById("ts-other-go");
    otherInput?.addEventListener("input", () => { if (otherGo) otherGo.disabled = !otherInput.value.trim(); });
    otherInput?.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && otherInput.value.trim()) {
        e.preventDefault();
        void generate("custom", otherInput.value.trim(), otherGo);
      }
    });
    otherGo?.addEventListener("click", () => {
      if (otherInput?.value.trim()) void generate("custom", otherInput.value.trim(), otherGo);
    });
  }

  /* ---- Schedule Sheet Modal (for messages) ---- */
  function openScheduleSheet(message, { onCancel = null, onScheduled = null } = {}) {
    const c = contactById(message.contact);
    const channels = contactChannels(c);
    let selectedCh = message.channel ? channelFromApi(message.channel) : defaultChannelFor(c);
    if (!channels.includes(selectedCh)) selectedCh = channels[0];

    const baseDate = message.scheduled_for && new Date(message.scheduled_for) > new Date()
      ? new Date(message.scheduled_for)
      : new Date(Date.now() + 3600000);
    const tz = c?.timezone || state.user?.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone;

    openModal(`
      ${modalHeader("Schedule reminder", `We'll remind you at this time so you can send to ${c?.name || "them"}.`)}
      <div class="chips-wrap" id="ss-presets">
        <button class="chip" type="button" data-preset="15m">In 15 min</button>
        <button class="chip" type="button" data-preset="1h">In 1 hour</button>
        <button class="chip" type="button" data-preset="tmrw">Tomorrow 9 AM</button>
        <button class="chip" type="button" data-preset="3d">In 3 days</button>
      </div>
      <div class="form-grid-2">
        <div class="field">
          <label class="field-label" for="ss-date">Date</label>
          <input id="ss-date" type="date" class="input" min="${localDateInputValue(new Date())}" value="${localDateInputValue(baseDate)}">
        </div>
        <div class="field">
          <label class="field-label" for="ss-time">Time</label>
          <input id="ss-time" type="time" class="input" value="${localTimeInputValue(baseDate)}">
        </div>
      </div>
      <div class="field">
        <span class="field-label">Send via</span>
        <div class="chips-wrap" id="ss-channels">
          ${channels.map((ch) => `<button class="chip ${selectedCh === ch ? "selected-blue" : ""}" type="button" data-ss-ch="${ch}">${esc(CHANNEL_LABEL[ch])}</button>`).join("")}
        </div>
        <p class="field-hint" id="ss-hint">${esc(whereFromLine(selectedCh))} · ${esc(zoneLabel(tz))}</p>
      </div>
      <div class="modal-actions">
        <button class="btn btn-secondary btn-sm" type="button" data-modal-close>Cancel</button>
        <button class="btn btn-primary btn-sm" type="button" id="ss-confirm">Confirm schedule</button>
      </div>`, { onClose: onCancel });

    const setPreset = (key) => {
      const now = new Date();
      let target = new Date(now.getTime() + 3600000);
      if (key === "15m") target = new Date(now.getTime() + 15 * 60000);
      if (key === "1h") target = new Date(now.getTime() + 60 * 60000);
      if (key === "tmrw") { target = addDays(startOfDay(now), 1); target.setHours(9, 0, 0, 0); }
      if (key === "3d") { target = addDays(startOfDay(now), 3); target.setHours(9, 0, 0, 0); }
      document.getElementById("ss-date").value = localDateInputValue(target);
      document.getElementById("ss-time").value = localTimeInputValue(target);
    };

    document.getElementById("ss-presets")?.addEventListener("click", (e) => {
      const b = e.target.closest("[data-preset]");
      if (b) setPreset(b.dataset.preset);
    });
    document.getElementById("ss-channels")?.addEventListener("click", (e) => {
      const b = e.target.closest("[data-ss-ch]");
      if (!b) return;
      selectedCh = b.dataset.ssCh;
      document.querySelectorAll("[data-ss-ch]").forEach((el) => el.classList.toggle("selected-blue", el === b));
      const hint = document.getElementById("ss-hint");
      if (hint) hint.textContent = `${whereFromLine(selectedCh)} · ${zoneLabel(tz)}`;
    });
    document.getElementById("ss-confirm")?.addEventListener("click", async () => {
      const dStr = document.getElementById("ss-date").value;
      const tStr = document.getElementById("ss-time").value || "09:00";
      const when = new Date(`${dStr}T${tStr}:00`);
      if (Number.isNaN(when.getTime()) || when.getTime() <= Date.now() - 1000) {
        toast("Choose a future date and time.", "warning");
        return;
      }
      const btn = document.getElementById("ss-confirm");
      btn.disabled = true;
      try {
        const updated = await api(`/messages/${message.id}/`, {
          method: "PATCH",
          body: JSON.stringify({
            status: "approved",
            channel: channelToApi(selectedCh),
            ...delayPayload(when),
          }),
        });
        const idx = state.drafts.findIndex((x) => x.id === updated.id);
        if (idx >= 0) state.drafts[idx] = updated;
        else state.drafts.unshift(updated);
        if (state.activeDraft?.id === updated.id) state.activeDraft = updated;
        closeModal({ triggerCallback: false });
        toast(`Scheduled for ${describeWhen(updated.scheduled_for || when)}`, "success");
        syncNavChrome();
        if (onScheduled) onScheduled(updated);
        else renderCurrentView();
      } catch (err) {
        toast(err.message, "error");
        btn.disabled = false;
      }
    });
  }

  /* ---- Sent Check Sheet ("Did you send it?") ---- */
  function openSentCheckSheet({ draftId, contact, channel, body, subject, deepLink }) {
    const chLabel = CHANNEL_LABEL[channel] || "app";
    const recipient = recipientForChannel(contact, channel);
    openModal(`
      ${modalHeader(`Did you send it to ${firstNameOf(contact?.name || "")}?`, `We opened ${chLabel} for you. Confirm only after you hit Send.`)}
      <div class="copy-block">
        <div class="copy-block-head">
          <span>${esc(chLabel)} · ${esc(recipient || "No handle")}</span>
          <button class="inline-link" type="button" id="sc-copy-msg">Copy message</button>
        </div>
        <pre>${esc(body)}</pre>
      </div>
      <div class="stack-sm">
        <button class="btn btn-primary btn-full" type="button" id="sc-yes">${I.checkSm}<span>Yes, I sent it</span></button>
        <button class="btn btn-secondary btn-full" type="button" id="sc-again">${I.external}<span>Open ${esc(chLabel)} again</span></button>
        <button class="btn btn-ghost btn-full" type="button" id="sc-not-yet">Not yet — keep the draft</button>
      </div>`);

    document.getElementById("sc-copy-msg")?.addEventListener("click", () => void copyText(body, "Message copied"));
    document.getElementById("sc-again")?.addEventListener("click", () => {
      if (channel === "messenger") void copyText(body, "Message copied — paste it in the chat.");
      if (deepLink) {
        if (channel === "email" || channel === "sms") location.href = deepLink;
        else window.open(deepLink, "_blank", "noopener");
      }
    });
    document.getElementById("sc-not-yet")?.addEventListener("click", () => {
      closeModal({ triggerCallback: false });
      toast("Draft kept. You can send it any time.", "warning");
    });
    document.getElementById("sc-yes")?.addEventListener("click", async (e) => {
      e.currentTarget.disabled = true;
      try {
        await finalizeMarkSent(draftId, channel, body);
      } catch (err) {
        toast(err.message, "error");
        e.currentTarget.disabled = false;
      }
    });
  }

  async function finalizeMarkSent(draftId, channel, body) {
    let msg = await api(`/messages/${draftId}/`);
    const contact = contactById(msg.contact) || await api(`/contacts/${msg.contact}/`);
    const healthBefore = contactHealth(contact);

    if (msg.status === "draft" || msg.status === "failed") {
      msg = await api(`/messages/${draftId}/`, {
        method: "PATCH",
        body: JSON.stringify({
          body,
          status: "approved",
          channel: channelToApi(channel),
          send_in: 1,
          send_unit: "minutes",
        }),
      });
    }
    await api(`/messages/${draftId}/mark-sent/`, { method: "POST", body: "{}" });

    const interactionPayload = {
      kind: "message",
      channel: channelToApi(channel),
      notes: (body || msg.body || "").slice(0, 4000),
      occurred_at: new Date().toISOString(),
    };
    try {
      await api(`/contacts/${msg.contact}/interactions/`, {
        method: "POST",
        body: JSON.stringify(msg.touchpoint ? { ...interactionPayload, touchpoint: msg.touchpoint } : interactionPayload),
      });
    } catch {
      await api(`/contacts/${msg.contact}/interactions/`, {
        method: "POST",
        body: JSON.stringify(interactionPayload),
      }).catch(() => null);
    }

    const [freshContact, messages] = await Promise.all([
      api(`/contacts/${msg.contact}/`),
      listAll("/messages/?ordering=-created_at"),
    ]);
    const ci = state.contacts.findIndex((c) => c.id === freshContact.id);
    if (ci >= 0) state.contacts[ci] = freshContact;
    state.drafts = messages;
    const min = freshContact.schedule?.interval_min_days ?? 30;
    const max = freshContact.schedule?.interval_max_days ?? 30;
    const now = Date.now();
    const conflict = messages
      .filter((m) => m.id !== draftId && m.contact === freshContact.id && m.status === "approved" && m.scheduled_for && new Date(m.scheduled_for).getTime() - now <= 7 * DAY_MS)
      .sort((a, b) => new Date(a.scheduled_for) - new Date(b.scheduled_for))[0] || null;

    state.sentResult = {
      draftId,
      contactId: freshContact.id,
      contactName: freshContact.name,
      channel,
      sentAt: new Date(now).toISOString(),
      healthBefore,
      healthAfter: computeHealth(0, intervalOfContact(freshContact)),
      nextCheckInFrom: new Date(now + min * DAY_MS).toISOString(),
      nextCheckInTo: new Date(now + max * DAY_MS).toISOString(),
      conflict,
    };

    closeModal({ triggerCallback: false });
    void loadAllData({ silent: true });
    navigate("sent", {}, { replace: true });
  }

  /* ---- Sent Sheet Modal (inspect a sent message) ---- */
  function openSentSheet(message) {
    const c = contactById(message.contact);
    const ch = channelFromApi(message.channel || c?.preferred_channel);
    openModal(`
      ${modalHeader(`Sent to ${c?.name || "Contact"}`, `${CHANNEL_LABEL[ch]} · ${formatFullDate(message.updated_at || message.created_at)}`)}
      <div class="copy-block">
        <div class="copy-block-head">
          <span>${esc(PURPOSE_LABEL[message.purpose] || "Message")}</span>
          <button class="inline-link" type="button" id="sentsh-copy">Copy</button>
        </div>
        <pre>${esc(message.body)}</pre>
      </div>
      <div class="modal-actions">
        <button class="btn btn-secondary btn-sm" type="button" data-modal-close>Close</button>
        <button class="btn btn-primary btn-sm" type="button" id="sentsh-resched">Reschedule</button>
      </div>`);
    document.getElementById("sentsh-copy")?.addEventListener("click", () => void copyText(message.body, "Message copied"));
    document.getElementById("sentsh-resched")?.addEventListener("click", () => {
      closeModal({ triggerCallback: false });
      void rescheduleSentMessage(message.id);
    });
  }

  async function rescheduleSentMessage(id) {
    try {
      const m = await api(`/messages/${id}/`);
      const copy = await api("/messages/", {
        method: "POST",
        body: JSON.stringify({
          contact: m.contact,
          purpose: m.purpose,
          tone: m.tone,
          length: m.length,
          body: m.body,
          channel: m.channel || "",
          custom_instruction: m.custom_instruction || "",
        }),
      });
      state.drafts.unshift(copy);
      openScheduleSheet(copy, {
        onCancel: async () => {
          await api(`/messages/${copy.id}/`, { method: "DELETE" }).catch(() => null);
          state.drafts = state.drafts.filter((x) => x.id !== copy.id);
          syncNavChrome();
        },
        onScheduled: () => {
          state.draftTab = "scheduled";
          renderCurrentView();
        },
      });
    } catch (err) {
      toast(err.message, "error");
    }
  }

  /* ---- Add / Edit Contact Modal ---- */
  function openContactModal(existing = null, { onSaved = null } = {}) {
    const isEdit = Boolean(existing);
    const chosenTagIds = new Set((existing?.tags || []).map((t) => String(t.id)));
    const browserTz = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
    const tzVal = existing?.timezone || browserTz;
    const defCh = existing ? (existing.preferred_channel ? channelFromApi(existing.preferred_channel) : "") : (state.settings.defaultChannel || "whatsapp");

    openModal(`
      ${modalHeader(isEdit ? "Edit contact" : "Add contact", isEdit ? "Keep their details up to date." : "Add someone you want to stay in touch with.")}
      <form id="contact-modal-form" class="stack-md">
        <div style="display:flex;align-items:center;gap:14px">
          <span id="cm-photo-preview">${avatarHTML(existing?.name || "+", existing?.photo || null, "lg")}</span>
          <div>
            <label class="btn btn-secondary btn-xs" style="position:relative;overflow:hidden;cursor:pointer">
              <span>${existing?.photo ? "Change photo" : "Add photo"}</span>
              <input id="cm-photo-input" type="file" accept="image/jpeg,image/png,image/webp" style="position:absolute;inset:0;opacity:0;cursor:pointer">
            </label>
            <p class="field-hint" style="margin-top:4px">JPEG, PNG, or WebP (max 5 MB)</p>
          </div>
        </div>

        <div class="field">
          <label class="field-label" for="cm-name">Name *</label>
          <input id="cm-name" name="name" class="input" placeholder="Full name" value="${esc(existing?.name || "")}" required autofocus>
        </div>

        <div class="form-grid-2">
          <div class="field">
            <label class="field-label" for="cm-rel">Relationship</label>
            <select id="cm-rel" name="relationship" class="select">
              ${Object.entries(RELATIONSHIP_LABEL).map(([v, l]) => `<option value="${v}" ${(existing?.relationship || "friend") === v ? "selected" : ""}>${l}</option>`).join("")}
            </select>
          </div>
          <div class="field">
            <label class="field-label" for="cm-ch">Preferred channel</label>
            <select id="cm-ch" name="preferred_channel" class="select">
              <option value="" ${defCh === "" ? "selected" : ""}>Not set</option>
              <option value="whatsapp" ${defCh === "whatsapp" ? "selected" : ""}>WhatsApp</option>
              <option value="telegram" ${defCh === "telegram" ? "selected" : ""}>Telegram</option>
              <option value="sms" ${defCh === "sms" ? "selected" : ""}>SMS (Phone)</option>
              <option value="email" ${defCh === "email" ? "selected" : ""}>Gmail (Email)</option>
              <option value="messenger" ${defCh === "messenger" ? "selected" : ""}>Messenger</option>
            </select>
          </div>
        </div>

        <div class="form-grid-2">
          <div class="field">
            <label class="field-label" for="cm-whatsapp">WhatsApp</label>
            <input id="cm-whatsapp" name="whatsapp" class="input" placeholder="+14155552671" value="${esc(existing?.whatsapp || "")}">
          </div>
          <div class="field">
            <label class="field-label" for="cm-phone">Phone / SMS</label>
            <input id="cm-phone" name="phone" class="input" placeholder="+14155552671" value="${esc(existing?.phone || "")}">
          </div>
          <div class="field">
            <label class="field-label" for="cm-telegram">Telegram</label>
            <input id="cm-telegram" name="telegram" class="input" placeholder="@username or +14155552671" value="${esc(existing?.telegram || "")}">
          </div>
          <div class="field">
            <label class="field-label" for="cm-email">Email</label>
            <input id="cm-email" name="email" type="email" class="input" placeholder="name@example.com" value="${esc(existing?.email || "")}">
          </div>
        </div>

        <div class="field">
          <label class="field-label" for="cm-messenger">Messenger username or link</label>
          <input id="cm-messenger" name="messenger" class="input" placeholder="rafiq.ahmed.10 or m.me/rafiq.ahmed.10" value="${esc(existing?.messenger || "")}">
        </div>

        <details class="tutorial-details">
          <summary>How to find a Messenger username</summary>
          <ol class="tutorial-grid">
            <li class="tutorial-step"><div class="phone-shot"><div class="shot-bar"></div><p class="shot-name">Rafiq Ahmed</p><p class="shot-line">Hey, are you free?</p></div><span>1. Open their chat in Messenger.</span></li>
            <li class="tutorial-step"><div class="phone-shot"><div class="shot-bar"></div><p class="shot-name shot-tap">Rafiq Ahmed</p><p class="shot-line">Tap the name at the top.</p></div><span>2. Tap their name to open the profile.</span></li>
            <li class="tutorial-step"><div class="phone-shot"><div class="shot-bar"></div><p class="shot-name">Rafiq Ahmed</p><p class="shot-user">rafiq.ahmed.10</p></div><span>3. Copy the username shown underneath.</span></li>
            <li class="tutorial-step"><div class="phone-shot"><div class="shot-bar"></div><p class="shot-line">m.me/rafiq.ahmed.10</p></div><span>4. Or paste their m.me / facebook.com link.</span></li>
          </ol>
        </details>

        <div class="form-grid-2">
          <div class="field">
            <label class="field-label" for="cm-birthday">Birthday</label>
            <input id="cm-birthday" name="birthday" type="date" class="input" value="${esc(existing?.birthday || "")}">
          </div>
          <div class="field">
            <label class="field-label" for="cm-tz">Timezone</label>
            <input id="cm-tz" name="timezone" list="tz-list" class="input" value="${esc(tzVal)}">
            <datalist id="tz-list">${COMMON_TIMEZONES.map((z) => `<option value="${z}"></option>`).join("")}</datalist>
          </div>
        </div>

        <div class="field">
          <span class="field-label">Tags</span>
          <div class="chips-wrap" id="cm-tags">
            ${state.tags.map((t) => `<button class="chip ${chosenTagIds.has(String(t.id)) ? "selected-blue" : ""}" style="min-height:34px;font-size:12.5px" type="button" data-cm-tag="${esc(t.id)}">${esc(t.name)}</button>`).join("")}
            <button class="chip" style="min-height:34px;font-size:12.5px;border-style:dashed" type="button" id="cm-new-tag-btn">+ New tag</button>
          </div>
          <div id="cm-new-tag-row" class="hidden" style="display:flex;gap:8px;margin-top:6px">
            <input id="cm-new-tag-input" class="input" style="height:40px" placeholder="Tag name">
            <button class="btn btn-secondary btn-xs" type="button" id="cm-new-tag-save">Add</button>
          </div>
        </div>

        <div class="modal-actions">
          <button class="btn btn-secondary btn-sm" type="button" data-modal-close>Cancel</button>
          <button class="btn btn-primary btn-sm" type="submit" id="cm-submit">${isEdit ? "Save changes" : "Save contact"}</button>
        </div>
      </form>`, { size: "lg" });

    let pickedFile = null;
    document.getElementById("cm-photo-input")?.addEventListener("change", (e) => {
      const f = e.target.files?.[0];
      if (!f) return;
      pickedFile = f;
      const url = URL.createObjectURL(f);
      const pv = document.getElementById("cm-photo-preview");
      if (pv) pv.innerHTML = avatarHTML("", url, "lg");
    });

    document.getElementById("cm-tags")?.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-cm-tag]");
      if (!btn) return;
      const id = btn.dataset.cmTag;
      if (chosenTagIds.has(id)) chosenTagIds.delete(id);
      else chosenTagIds.add(id);
      btn.classList.toggle("selected-blue", chosenTagIds.has(id));
    });

    document.getElementById("cm-new-tag-btn")?.addEventListener("click", () => {
      document.getElementById("cm-new-tag-row")?.classList.remove("hidden");
      document.getElementById("cm-new-tag-input")?.focus();
    });

    document.getElementById("cm-new-tag-save")?.addEventListener("click", async () => {
      const inp = document.getElementById("cm-new-tag-input");
      const name = inp?.value.trim();
      if (!name) return;
      try {
        const tag = await api("/tags/", { method: "POST", body: JSON.stringify({ name }) });
        state.tags.push(tag);
        chosenTagIds.add(String(tag.id));
        const chip = document.createElement("button");
        chip.type = "button";
        chip.className = "chip selected-blue";
        chip.style.cssText = "min-height:34px;font-size:12.5px";
        chip.dataset.cmTag = tag.id;
        chip.textContent = tag.name;
        document.getElementById("cm-new-tag-btn")?.before(chip);
        inp.value = "";
        document.getElementById("cm-new-tag-row")?.classList.add("hidden");
      } catch (err) { toast(err.message, "error"); }
    });

    document.getElementById("contact-modal-form")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      const fd = new FormData(e.currentTarget);
      const payload = {
        name: String(fd.get("name") || "").trim(),
        relationship: String(fd.get("relationship") || "friend"),
        preferred_channel: channelToApi(String(fd.get("preferred_channel") || "")),
        whatsapp: String(fd.get("whatsapp") || "").trim(),
        phone: String(fd.get("phone") || "").trim(),
        telegram: String(fd.get("telegram") || "").trim(),
        email: String(fd.get("email") || "").trim(),
        messenger: String(fd.get("messenger") || "").trim(),
        birthday: String(fd.get("birthday") || "").trim() || null,
        timezone: String(fd.get("timezone") || "").trim(),
        tag_ids: [...chosenTagIds],
      };
      if (!payload.name) { toast("Enter a name.", "warning"); return; }
      if (!payload.whatsapp && !payload.phone && !payload.telegram && !payload.email && !payload.messenger) {
        toast("Add at least one contact method (WhatsApp, Phone, Telegram, Email, or Messenger).", "warning");
        return;
      }
      const btn = document.getElementById("cm-submit");
      btn.disabled = true;
      try {
        let saved = await api(isEdit ? `/contacts/${existing.id}/` : "/contacts/", {
          method: isEdit ? "PATCH" : "POST",
          body: JSON.stringify(payload),
        });
        if (pickedFile) {
          const pfd = new FormData();
          pfd.append("photo", pickedFile);
          saved = await api(`/contacts/${saved.id}/`, { method: "PATCH", body: pfd });
        }
        // On new contact, create default check-in rhythm from Settings
        if (!isEdit) {
          const df = state.settings.defaultFrequency || DEFAULT_SETTINGS.defaultFrequency;
          const min = df.mode === "fixed" ? df.days : Math.max(1, df.days - (df.jitter || 0));
          const max = df.mode === "fixed" ? df.days : Math.max(min, df.days + (df.jitter || 0));
          await api(`/contacts/${saved.id}/schedules/`, {
            method: "POST",
            body: JSON.stringify({ mode: df.mode, interval_min_days: min, interval_max_days: max }),
          }).catch(() => null);
        }
        closeModal({ triggerCallback: false });
        toast(isEdit ? "Contact updated" : "Contact added", "success");
        await loadAllData({ silent: true });
        if (onSaved) onSaved(saved);
        else if (state.view === "contactDetail" && state.routeParams.id === saved.id) await loadContactDetail(saved.id);
        else renderCurrentView();
      } catch (err) {
        toast(err.message, "error");
        btn.disabled = false;
      }
    });
  }

  /* ---- Add Memory Modal ---- */
  function openMemoryModal(contactId) {
    let selectedCat = "preference";
    openModal(`
      ${modalHeader("Add memory", "Save something worth remembering for future messages.")}
      <div class="field">
        <span class="field-label">Category</span>
        <div class="chips-wrap" id="mm-cats">
          ${Object.entries(MEMORY_CAT_META).map(([key, meta]) => `<button class="chip ${selectedCat === key ? "selected-blue" : ""}" style="min-height:36px;font-size:13px" type="button" data-mm-cat="${key}">${esc(meta.title)}</button>`).join("")}
        </div>
      </div>
      <div class="field">
        <label class="field-label" for="mm-text">What do you want to remember?</label>
        <textarea id="mm-text" class="textarea" placeholder="e.g. Just moved to Berlin and started a new design role." autofocus></textarea>
      </div>
      <label class="check-row">
        <input id="mm-allow" type="checkbox" checked>
        <span class="check-box">${I.checkSm}</span>
        <span>Allow using this memory in AI message drafts</span>
      </label>
      <div class="modal-actions">
        <button class="btn btn-secondary btn-sm" type="button" data-modal-close>Cancel</button>
        <button class="btn btn-primary btn-sm" type="button" id="mm-save">Save memory</button>
      </div>`);

    document.getElementById("mm-cats")?.addEventListener("click", (e) => {
      const b = e.target.closest("[data-mm-cat]");
      if (!b) return;
      selectedCat = b.dataset.mmCat;
      document.querySelectorAll("[data-mm-cat]").forEach((el) => el.classList.toggle("selected-blue", el === b));
    });
    document.getElementById("mm-save")?.addEventListener("click", async (e) => {
      const content = document.getElementById("mm-text")?.value.trim();
      if (!content) { toast("Write something to remember.", "warning"); return; }
      e.currentTarget.disabled = true;
      try {
        await api(`/contacts/${contactId}/memories/`, {
          method: "POST",
          body: JSON.stringify({
            content,
            category: selectedCat,
            allow_drafting: Boolean(document.getElementById("mm-allow")?.checked),
          }),
        });
        closeModal({ triggerCallback: false });
        state.detailTab = "memories";
        toast("Memory saved", "success");
        await loadContactDetail(contactId);
      } catch (err) {
        toast(err.message, "error");
        e.currentTarget.disabled = false;
      }
    });
  }

  /* ---- Edit Touchpoint Time Modal ---- */
  function openTouchpointTimeModal(tpId) {
    const tp = state.touchpoints.find((x) => x.id === tpId);
    if (!tp) return;
    const c = contactById(tp.contact_id);
    const base = new Date(tp.due_at) > new Date() ? new Date(tp.due_at) : new Date(Date.now() + 86400000);
    openModal(`
      ${modalHeader(c ? `Next check-in: ${c.name}` : "Edit check-in time", "Pick any future date and time.")}
      <div class="form-grid-2">
        <div class="field">
          <label class="field-label" for="tp-date">Date</label>
          <input id="tp-date" type="date" class="input" min="${localDateInputValue(new Date())}" value="${localDateInputValue(base)}">
        </div>
        <div class="field">
          <label class="field-label" for="tp-time">Time</label>
          <input id="tp-time" type="time" class="input" value="${localTimeInputValue(base)}">
        </div>
      </div>
      <div class="modal-actions" style="justify-content:space-between">
        <button class="btn btn-danger-outline btn-sm" type="button" id="tp-delete">Delete schedule</button>
        <div style="display:flex;gap:8px">
          <button class="btn btn-secondary btn-sm" type="button" data-modal-close>Cancel</button>
          <button class="btn btn-primary btn-sm" type="button" id="tp-save">Save time</button>
        </div>
      </div>`, { size: "sm" });

    document.getElementById("tp-save")?.addEventListener("click", async (e) => {
      const when = new Date(`${document.getElementById("tp-date").value}T${document.getElementById("tp-time").value || "09:00"}:00`);
      if (Number.isNaN(when.getTime()) || when <= new Date()) {
        toast("Choose a future time.", "warning");
        return;
      }
      e.currentTarget.disabled = true;
      try {
        await api(`/touchpoints/${tpId}/reschedule/`, { method: "PATCH", body: JSON.stringify({ due_at: when.toISOString() }) });
        closeModal({ triggerCallback: false });
        toast("Check-in updated", "success");
        await loadAllData({ silent: true });
        if (state.view === "contactDetail") await loadContactDetail(tp.contact_id);
        else renderCurrentView();
      } catch (err) { toast(err.message, "error"); e.currentTarget.disabled = false; }
    });
    document.getElementById("tp-delete")?.addEventListener("click", () => {
      closeModal({ triggerCallback: false });
      confirmDialog({
        title: "Delete this check-in schedule?",
        message: "You can always set a new check-in rhythm on the contact page.",
        confirmLabel: "Delete",
        destructive: true,
        onConfirm: async () => {
          try {
            await api(`/touchpoints/${tpId}/`, { method: "DELETE" });
            toast("Check-in deleted", "success");
            await loadAllData({ silent: true });
            if (state.view === "contactDetail") await loadContactDetail(tp.contact_id);
            else renderCurrentView();
          } catch (err) { toast(err.message, "error"); }
        },
      });
    });
  }

  /* ---- Rhythm Modal (Fixed + Randomized, reused for Contact & Settings Defaults) ---- */
  function openRhythmModal({ title, initial, onSave }) {
    let mode = initial?.mode || "fixed";
    let days = initial?.days || 30;
    let jitter = initial?.jitter ?? 5;

    const renderBody = () => `
      ${modalHeader(title, "Choose how often you want to check in.")}
      <div class="segment" id="rm-mode">
        <button class="seg-btn ${mode === "fixed" ? "active" : ""}" type="button" data-rm-mode="fixed">Fixed</button>
        <button class="seg-btn ${mode === "randomized" ? "active" : ""}" type="button" data-rm-mode="randomized">Randomized</button>
      </div>
      <div class="form-grid-2">
        <div class="field ${mode === "fixed" ? "span-2" : ""}">
          <label class="field-label" for="rm-days">Every (days)</label>
          <input id="rm-days" type="number" min="1" max="3650" class="input" value="${days}">
        </div>
        ${mode === "randomized" ? `<div class="field">
          <label class="field-label" for="rm-jitter">± Variance (days)</label>
          <input id="rm-jitter" type="number" min="1" max="180" class="input" value="${jitter}">
        </div>` : ""}
      </div>
      <p class="field-hint" id="rm-hint">${mode === "randomized" ? `Check-ins will land between ${Math.max(1, days - jitter)} and ${days + jitter} days so outreach feels natural.` : `Check-ins repeat every ${days} days.`}</p>
      <div class="modal-actions">
        <button class="btn btn-secondary btn-sm" type="button" data-modal-close>Cancel</button>
        <button class="btn btn-primary btn-sm" type="button" id="rm-save">Save rhythm</button>
      </div>`;

    openModal(renderBody(), { size: "sm" });
    const wire = () => {
      document.getElementById("rm-mode")?.addEventListener("click", (e) => {
        const b = e.target.closest("[data-rm-mode]");
        if (!b) return;
        days = Math.max(1, parseInt(document.getElementById("rm-days")?.value || days, 10) || 30);
        jitter = Math.max(1, parseInt(document.getElementById("rm-jitter")?.value || jitter, 10) || 5);
        mode = b.dataset.rmMode;
        document.getElementById("modal-panel").innerHTML = renderBody();
        wire();
      });
      const updateHint = () => {
        const d = Math.max(1, parseInt(document.getElementById("rm-days")?.value || "30", 10) || 30);
        const j = Math.max(1, parseInt(document.getElementById("rm-jitter")?.value || "5", 10) || 5);
        const h = document.getElementById("rm-hint");
        if (h) h.textContent = mode === "randomized" ? `Check-ins will land between ${Math.max(1, d - j)} and ${d + j} days so outreach feels natural.` : `Check-ins repeat every ${d} days.`;
      };
      document.getElementById("rm-days")?.addEventListener("input", updateHint);
      document.getElementById("rm-jitter")?.addEventListener("input", updateHint);
      document.getElementById("rm-save")?.addEventListener("click", async (e) => {
        const d = parseInt(document.getElementById("rm-days")?.value || "", 10);
        const j = mode === "randomized" ? parseInt(document.getElementById("rm-jitter")?.value || "0", 10) : 0;
        if (!Number.isInteger(d) || d < 1) { toast("Enter at least 1 day.", "warning"); return; }
        if (mode === "randomized" && (!Number.isInteger(j) || j < 1)) { toast("Enter at least 1 day variance.", "warning"); return; }
        e.currentTarget.disabled = true;
        try {
          await onSave({ mode, days: d, jitter: j });
          closeModal({ triggerCallback: false });
        } catch (err) {
          toast(err.message, "error");
          e.currentTarget.disabled = false;
        }
      });
    };
    wire();
  }

  /* ---- Settings Helper Modals ---- */
  function openEditProfileModal() {
    openModal(`
      ${modalHeader("Edit profile", "Update how your name and timezone appear.")}
      <div class="field">
        <label class="field-label" for="ep-name">Full name</label>
        <input id="ep-name" class="input" value="${esc(state.user.name || "")}" autofocus>
      </div>
      <div class="field">
        <label class="field-label" for="ep-tz">Timezone</label>
        <input id="ep-tz" list="ep-tz-list" class="input" value="${esc(state.user.timezone || "UTC")}">
        <datalist id="ep-tz-list">${COMMON_TIMEZONES.map((z) => `<option value="${z}"></option>`).join("")}</datalist>
      </div>
      <div class="modal-actions">
        <button class="btn btn-secondary btn-sm" type="button" data-modal-close>Cancel</button>
        <button class="btn btn-primary btn-sm" type="button" id="ep-save">Save</button>
      </div>`, { size: "sm" });
    document.getElementById("ep-save")?.addEventListener("click", async (e) => {
      const name = document.getElementById("ep-name").value.trim();
      const timezone = document.getElementById("ep-tz").value.trim() || "UTC";
      if (!name) { toast("Enter your name.", "warning"); return; }
      e.currentTarget.disabled = true;
      try {
        state.user = await api("/users/me/", { method: "PATCH", body: JSON.stringify({ name, timezone }) });
        closeModal({ triggerCallback: false });
        toast("Profile updated", "success");
        renderCurrentView();
      } catch (err) { toast(err.message, "error"); e.currentTarget.disabled = false; }
    });
  }

  function openTagsManagerModal() {
    const draw = () => `
      ${modalHeader("Tags", "Organize contacts into circles like Close friends or Work.")}
      <form id="tm-add-form" style="display:flex;gap:8px">
        <input id="tm-name" class="input" style="height:44px" placeholder="New tag name" required>
        <button class="btn btn-primary btn-sm" type="submit">Add</button>
      </form>
      <div class="card" style="max-height:280px;overflow-y:auto">
        ${state.tags.length === 0
          ? `<div class="card-padded muted" style="text-align:center;font-size:14px">No tags yet.</div>`
          : state.tags.map((t) => `<div class="tag-row">
              <strong style="font-size:14.5px">${esc(t.name)}</strong>
              <button class="icon-btn" style="width:34px;height:34px;color:var(--low-text)" type="button" data-tm-del="${esc(t.id)}" aria-label="Delete ${esc(t.name)}">${I.trash}</button>
            </div>`).join("")}
      </div>`;
    openModal(draw(), { size: "sm" });
    const wire = () => {
      document.getElementById("tm-add-form")?.addEventListener("submit", async (e) => {
        e.preventDefault();
        const name = document.getElementById("tm-name").value.trim();
        if (!name) return;
        try {
          const tag = await api("/tags/", { method: "POST", body: JSON.stringify({ name }) });
          state.tags.push(tag);
          state.tags.sort((a, b) => a.name.localeCompare(b.name));
          document.getElementById("modal-panel").innerHTML = draw();
          wire();
          renderCurrentView();
        } catch (err) { toast(err.message, "error"); }
      });
      document.getElementById("modal-panel")?.querySelectorAll("[data-tm-del]").forEach((btn) => {
        btn.addEventListener("click", async () => {
          try {
            await api(`/tags/${btn.dataset.tmDel}/`, { method: "DELETE" });
            state.tags = state.tags.filter((t) => String(t.id) !== btn.dataset.tmDel);
            document.getElementById("modal-panel").innerHTML = draw();
            wire();
            await loadAllData({ silent: true });
            renderCurrentView();
          } catch (err) { toast(err.message, "error"); }
        });
      });
    };
    wire();
  }

  /* -----------------------------------------------------------------------
     10. Global Event Delegation & Actions
     ----------------------------------------------------------------------- */
  async function launchChannelSend({ draftId, contact, channel, body, subject }) {
    const deepLink = buildHandoffUrl(channel, contact, body, subject);
    if (!deepLink) {
      const missingMsg = channel === "email" ? "Add an email address in Edit contact."
        : channel === "messenger" ? "Add a valid Messenger username in Edit contact."
        : `Add a ${CHANNEL_LABEL[channel]} number in Edit contact.`;
      toast(missingMsg, "warning");
      return;
    }
    if (channel === "messenger") {
      await copyText(body, "Message copied — paste it in Messenger.");
    }
    // Launch external app immediately inside user gesture
    if (channel === "email" || channel === "sms") {
      location.href = deepLink;
    } else {
      window.open(deepLink, "_blank", "noopener");
    }
    // Ask, never assume delivery
    openSentCheckSheet({ draftId, contact, channel, body, subject, deepLink });
  }

  async function saveWriteOwnDraft() {
    const c = state.writeOwnContact;
    const text = state.writeOwnText.trim();
    if (!c || !text) return null;
    if (state.writeOwnDraftId) {
      const updated = await api(`/messages/${state.writeOwnDraftId}/`, {
        method: "PATCH",
        body: JSON.stringify({ body: text, channel: channelToApi(state.writeOwnChannel) }),
      });
      return updated;
    }
    const created = await api("/messages/", {
      method: "POST",
      body: JSON.stringify({
        contact: c.id,
        purpose: "custom",
        tone: "casual",
        length: "medium",
        body: text,
        channel: channelToApi(state.writeOwnChannel),
        custom_instruction: "manual",
      }),
    });
    state.writeOwnDraftId = created.id;
    state.drafts.unshift(created);
    setWriteOwnCache(c.id, "");
    syncNavChrome();
    return created;
  }

  async function handleAction(action, el) {
    const id = el.dataset.id;
    switch (action) {
      case "reload-all": await loadAllData(); break;
      case "reload-detail": if (state.routeParams.id) await loadContactDetail(state.routeParams.id); break;
      case "quick-draft": openQuickDraftSheet(); break;
      case "go-drafts-review": state.draftTab = "review"; navigate("drafts"); break;
      case "add-contact": openContactModal(); break;
      case "edit-contact": {
        const c = contactById(id) || state.detailData?.contact;
        if (c) openContactModal(c, { onSaved: () => { if (state.view === "reviewDraft" && state.activeDraft) void loadDraftForReview(state.activeDraft.id); } });
        break;
      }
      case "delete-contact": {
        const c = contactById(id) || state.detailData?.contact;
        if (!c) break;
        confirmDialog({
          title: `Delete ${c.name}?`,
          message: "This permanently removes this contact, their memories, history, and drafts.",
          confirmLabel: "Delete",
          destructive: true,
          onConfirm: async () => {
            try {
              await api(`/contacts/${c.id}/?permanent=true`, { method: "DELETE" });
              state.contacts = state.contacts.filter((x) => x.id !== c.id);
              state.drafts = state.drafts.filter((m) => m.contact !== c.id);
              toast(`${c.name} deleted`, "success");
              navigate("contacts", {}, { replace: true });
            } catch (err) { toast(err.message, "error"); }
          },
        });
        break;
      }
      case "open-contact":
        state.detailTab = "memories";
        navigate("contactDetail", { id });
        break;
      case "open-topic":
        await openTopicSheet(id, el.dataset.replaceDraft || null);
        break;
      case "add-memory":
        openMemoryModal(id);
        break;
      case "delete-memory": {
        const cid = el.dataset.contactId;
        confirmDialog({
          title: "Delete this memory?",
          message: "It will be removed from this contact and future drafts.",
          confirmLabel: "Delete",
          destructive: true,
          onConfirm: async () => {
            try {
              await api(`/contacts/${cid}/memories/${id}/`, { method: "DELETE" });
              toast("Memory deleted", "success");
              await loadContactDetail(cid);
            } catch (err) { toast(err.message, "error"); }
          },
        });
        break;
      }
      case "log-talk": {
        try {
          await api(`/contacts/${id}/interactions/`, {
            method: "POST",
            body: JSON.stringify({ kind: "message", occurred_at: new Date().toISOString() }),
          });
          toast("Talk logged · health reset to 100", "success");
          state.detailTab = "history";
          await loadAllData({ silent: true });
          await loadContactDetail(id);
        } catch (err) { toast(err.message, "error"); }
        break;
      }
      case "edit-touchpoint-time":
        openTouchpointTimeModal(id);
        break;
      case "edit-rhythm": {
        const d = state.detailData;
        const c = contactById(id) || d?.contact;
        if (!c) break;
        const sched = d?.contact?.id === id ? d.schedule : c.schedule;
        const initial = sched
          ? sched.mode === "randomized"
            ? { mode: "randomized", days: Math.round((sched.interval_min_days + sched.interval_max_days) / 2), jitter: Math.round((sched.interval_max_days - sched.interval_min_days) / 2) }
            : { mode: "fixed", days: sched.interval_min_days, jitter: 5 }
          : { ...state.settings.defaultFrequency };
        openRhythmModal({
          title: `Rhythm for ${c.name}`,
          initial,
          onSave: async ({ mode, days, jitter }) => {
            const body = mode === "fixed"
              ? { mode: "fixed", interval_min_days: days, interval_max_days: days }
              : { mode: "randomized", interval_min_days: Math.max(1, days - jitter), interval_max_days: days + jitter };
            if (sched) {
              await api(`/contacts/${c.id}/schedules/${sched.id}/`, { method: "PATCH", body: JSON.stringify(body) });
            } else {
              await api(`/contacts/${c.id}/schedules/`, { method: "POST", body: JSON.stringify(body) });
            }
            toast("Rhythm updated", "success");
            await loadAllData({ silent: true });
            await loadContactDetail(c.id);
          },
        });
        break;
      }
      case "clear-contact-search":
        state.contactQuery = "";
        renderCurrentView();
        document.getElementById("contact-search-input")?.focus();
        break;
      case "cycle-contact-sort": {
        const order = ["health-asc", "health-desc", "name"];
        state.contactSort = order[(order.indexOf(state.contactSort) + 1) % order.length];
        renderCurrentView();
        break;
      }
      case "clear-draft-search":
        state.draftQuery = "";
        renderCurrentView();
        document.getElementById("draft-search-input")?.focus();
        break;
      case "open-review":
        navigate("reviewDraft", { id });
        break;
      case "leave-review":
        await flushDraftSave();
        navigate(state.backView.view || "drafts", state.backView.params || {});
        break;
      case "open-sent-sheet": {
        const m = draftById(id);
        if (m) openSentSheet(m);
        break;
      }
      case "change-draft-time": {
        const m = draftById(id);
        if (m) openScheduleSheet(m);
        break;
      }
      case "reschedule-sent":
        await rescheduleSentMessage(id);
        break;
      case "cancel-draft-schedule": {
        const m = draftById(id);
        const c = m ? contactById(m.contact) : null;
        confirmDialog({
          title: "Cancel this scheduled message?",
          message: `The message to ${c?.name || "this contact"} won't be sent. It moves back to To review.`,
          confirmLabel: "Cancel schedule",
          cancelLabel: "Keep schedule",
          destructive: true,
          onConfirm: async () => {
            try {
              const updated = await api(`/messages/${id}/`, { method: "PATCH", body: JSON.stringify({ status: "draft" }) });
              const i = state.drafts.findIndex((x) => x.id === updated.id);
              if (i >= 0) state.drafts[i] = updated;
              toast("Schedule cancelled", "success");
              renderCurrentView();
            } catch (err) { toast(err.message, "error"); }
          },
        });
        break;
      }
      case "delete-draft": {
        confirmDialog({
          title: "Delete this draft?",
          message: "This draft will be permanently removed.",
          confirmLabel: "Delete",
          cancelLabel: "Keep draft",
          destructive: true,
          onConfirm: async () => {
            try {
              await api(`/messages/${id}/`, { method: "DELETE" });
              state.drafts = state.drafts.filter((m) => m.id !== id);
              toast("Draft deleted", "success");
              renderCurrentView();
            } catch (err) { toast(err.message, "error"); }
          },
        });
        break;
      }
      case "draft-menu": {
        const m = state.activeDraft;
        if (!m) break;
        openModal(`${modalHeader("Draft options")}
          <div class="menu-list">
            <button class="menu-row" type="button" id="dm-copy">${I.copy}<span>Copy message</span></button>
            <button class="menu-row danger" type="button" id="dm-delete">${I.trash}<span>Delete draft</span></button>
          </div>`, { size: "sm" });
        document.getElementById("dm-copy")?.addEventListener("click", () => {
          closeModal({ triggerCallback: false });
          void copyText(state.draftBody, "Message copied");
        });
        document.getElementById("dm-delete")?.addEventListener("click", () => {
          closeModal({ triggerCallback: false });
          confirmDialog({
            title: "Delete this draft?",
            message: "This draft will be permanently removed.",
            confirmLabel: "Delete",
            cancelLabel: "Keep draft",
            destructive: true,
            onConfirm: async () => {
              clearAutoSave();
              await api(`/messages/${m.id}/`, { method: "DELETE" });
              state.drafts = state.drafts.filter((x) => x.id !== m.id);
              state.activeDraft = null;
              toast("Draft deleted", "success");
              navigate("drafts", {}, { replace: true });
            },
          });
        });
        break;
      }
      case "regenerate-draft": {
        const m = state.activeDraft;
        if (!m) break;
        const run = async () => {
          state.draftWriting = true;
          renderCurrentView();
          try {
            await api(`/messages/${m.id}/`, {
              method: "PATCH",
              body: JSON.stringify({
                tone: state.draftTone,
                length: state.draftLength,
                custom_instruction: state.draftInstruction,
                channel: channelToApi(state.draftChannel),
              }),
            });
            const updated = await api(`/messages/${m.id}/regenerate/`, { method: "POST", body: JSON.stringify({ include_history: true }) });
            state.activeDraft = updated;
            state.draftBody = updated.body;
            const i = state.drafts.findIndex((x) => x.id === updated.id);
            if (i >= 0) state.drafts[i] = updated;
            state.draftSaveStatus = "saved";
            toast("Draft updated", "success");
          } catch (err) { toast(err.message, "error"); }
          finally {
            state.draftWriting = false;
            if (state.view === "reviewDraft") renderCurrentView();
          }
        };
        if (state.draftBody.trim() !== (m.body || "").trim()) {
          confirmDialog({
            title: "Replace your edits?",
            message: "Regenerating writes a new message and removes the changes you made.",
            confirmLabel: "Regenerate",
            cancelLabel: "Keep my text",
            onConfirm: run,
          });
        } else {
          await run();
        }
        break;
      }
      case "open-draft-schedule": {
        const saved = await flushDraftSave();
        if (saved || state.activeDraft) {
          openScheduleSheet(saved || state.activeDraft, {
            onScheduled: () => {
              state.draftTab = "scheduled";
              navigate("drafts");
            },
          });
        }
        break;
      }
      case "send-draft": {
        if (!state.activeDraft || !state.draftBody.trim()) break;
        const saved = await flushDraftSave();
        const m = saved || state.activeDraft;
        const c = contactById(m.contact);
        await launchChannelSend({
          draftId: m.id,
          contact: c,
          channel: state.draftChannel,
          body: state.draftBody,
          subject: PURPOSE_LABEL[m.purpose] || "Catching up!",
        });
        break;
      }
      case "write-own-to-ai": {
        if (!state.writeOwnContact) break;
        el.disabled = true;
        try {
          const created = await api("/messages/generate/", {
            method: "POST",
            body: JSON.stringify({
              contact: state.writeOwnContact.id,
              purpose: "check_in",
              tone: state.settings.defaultTone || "warm",
              length: "medium",
              custom_instruction: "",
              include_history: true,
            }),
          });
          state.drafts.unshift(created);
          navigate("reviewDraft", { id: created.id, mode: "new" }, { replace: true });
        } catch (err) { toast(err.message, "error"); el.disabled = false; }
        break;
      }
      case "wo-send": {
        el.disabled = true;
        try {
          const m = await saveWriteOwnDraft();
          if (!m) break;
          await launchChannelSend({
            draftId: m.id,
            contact: state.writeOwnContact,
            channel: state.writeOwnChannel,
            body: state.writeOwnText.trim(),
            subject: "Catching up!",
          });
        } catch (err) { toast(err.message, "error"); }
        finally { el.disabled = false; }
        break;
      }
      case "wo-schedule": {
        el.disabled = true;
        try {
          const m = await saveWriteOwnDraft();
          if (!m) break;
          openScheduleSheet(m, {
            onScheduled: () => {
              state.draftTab = "scheduled";
              navigate("drafts");
            },
          });
        } catch (err) { toast(err.message, "error"); }
        finally { el.disabled = false; }
        break;
      }
      case "dismiss-conflict":
        if (state.sentResult) { state.sentResult.conflict = null; renderCurrentView(); }
        break;
      case "cancel-conflict": {
        try {
          await api(`/messages/${id}/`, { method: "PATCH", body: JSON.stringify({ status: "draft" }) });
          if (state.sentResult) state.sentResult.conflict = null;
          toast("Scheduled message cancelled", "success");
          await loadAllData({ silent: true });
          renderCurrentView();
        } catch (err) { toast(err.message, "error"); }
        break;
      }
      case "mark-all-read": {
        const unread = state.notifications.filter((n) => !n.opened_at);
        try {
          await Promise.all(unread.map((n) => api(`/notifications/${n.id}/open/`, { method: "POST", body: "{}" })));
          state.notifications = state.notifications.map((n) => ({ ...n, opened_at: n.opened_at || new Date().toISOString() }));
          toast("All marked read", "success");
          renderCurrentView();
        } catch (err) { toast(err.message, "error"); }
        break;
      }
      case "open-notif": {
        const n = state.notifications.find((x) => x.id === id);
        if (!n) break;
        if (!n.opened_at) {
          n.opened_at = new Date().toISOString();
          void api(`/notifications/${n.id}/open/`, { method: "POST", body: "{}" }).catch(() => null);
        }
        syncNavChrome();
        if (n.message_id) navigate("reviewDraft", { id: n.message_id });
        else if (n.contact_id) navigate("contactDetail", { id: n.contact_id });
        else navigate("home");
        break;
      }
      case "edit-profile": openEditProfileModal(); break;
      case "manage-tags": openTagsManagerModal(); break;
      case "pick-default-channel":
        openModal(`${modalHeader("Default channel", "Used for new contacts. You can still change it per contact.")}
          <div class="chips-wrap">
            ${["whatsapp", "telegram", "sms", "email", "messenger"].map((ch) => `<button class="chip ${state.settings.defaultChannel === ch ? "selected-blue" : ""}" type="button" data-pick-def-ch="${ch}">${esc(CHANNEL_LABEL[ch])}</button>`).join("")}
          </div>`, { size: "sm" });
        document.getElementById("modal-panel")?.querySelectorAll("[data-pick-def-ch]").forEach((b) => {
          b.addEventListener("click", () => {
            state.settings.defaultChannel = b.dataset.pickDefCh;
            saveSettings();
            closeModal({ triggerCallback: false });
            toast(`Default channel: ${CHANNEL_LABEL[b.dataset.pickDefCh]}`, "success");
            renderCurrentView();
          });
        });
        break;
      case "pick-default-tone":
        openModal(`${modalHeader("Default tone", "Starting tone when generating drafts.")}
          <div class="chips-wrap">
            ${TONE_OPTIONS.map((t) => `<button class="chip ${state.settings.defaultTone === t.value ? "selected-blue" : ""}" type="button" data-pick-def-tone="${t.value}">${t.label}</button>`).join("")}
          </div>`, { size: "sm" });
        document.getElementById("modal-panel")?.querySelectorAll("[data-pick-def-tone]").forEach((b) => {
          b.addEventListener("click", () => {
            state.settings.defaultTone = b.dataset.pickDefTone;
            saveSettings();
            closeModal({ triggerCallback: false });
            toast(`Default tone: ${cap(b.dataset.pickDefTone)}`, "success");
            renderCurrentView();
          });
        });
        break;
      case "pick-default-rhythm":
        openRhythmModal({
          title: "Default check-in rhythm",
          initial: state.settings.defaultFrequency,
          onSave: async (freq) => {
            state.settings.defaultFrequency = freq;
            saveSettings();
            toast("Default rhythm saved", "success");
            renderCurrentView();
          },
        });
        break;
      case "test-email": {
        const form = document.getElementById("email-settings-form");
        if (!form) break;
        const ok = await saveEmailSettingsForm(form, false);
        if (!ok) break;
        el.disabled = true;
        try {
          await api("/users/me/email/", { method: "POST", body: "{}" });
          toast("Test email sent to your sending address", "success");
        } catch (err) { toast(err.message, "error"); }
        finally { el.disabled = false; }
        break;
      }
      case "logout-confirm":
        confirmDialog({
          title: "Log out?",
          message: "You'll need to sign in again to use MyOneZ.",
          confirmLabel: "Log out",
          destructive: true,
          onConfirm: async () => {
            try { await api("/auth/logout/", { method: "POST" }, false); } catch { /* clear UI anyway */ }
            stopPolling();
            clearAutoSave();
            state.user = null;
            state.contacts = [];
            state.drafts = [];
            state.touchpoints = [];
            state.notifications = [];
            state.authMode = "login";
            state.otpPending = null;
            sessionExpired = false;
            showAuthScreen();
          },
        });
        break;
    }
  }

  async function saveEmailSettingsForm(form, showToast = true) {
    const fd = new FormData(form);
    const body = {
      from_email: String(fd.get("from_email") || "").trim(),
      host: String(fd.get("host") || "").trim(),
      port: Number(fd.get("port") || 587),
      username: String(fd.get("username") || "").trim(),
      security: String(fd.get("security") || "tls"),
    };
    const pw = String(fd.get("password") || "");
    if (pw) body.password = pw;
    try {
      state.emailAccount = await api("/users/me/email/", { method: "PATCH", body: JSON.stringify(body) });
      if (showToast) {
        toast("Email settings saved", "success");
        renderCurrentView();
      }
      return true;
    } catch (err) {
      toast(err.message, "error");
      return false;
    }
  }

  /* ---- Wire Click / Input / Change / Submit Listeners ---- */
  document.addEventListener("click", (e) => {
    // Password toggle anywhere
    const pwToggle = e.target.closest("[data-toggle-pw]");
    if (pwToggle) {
      const inp = document.getElementById(pwToggle.dataset.togglePw);
      if (inp) {
        const show = inp.type === "password";
        inp.type = show ? "text" : "password";
        pwToggle.innerHTML = show ? I.eyeOff : I.eye;
        pwToggle.setAttribute("aria-label", show ? "Hide password" : "Show password");
      }
      return;
    }

    // Modal close
    if (e.target.closest("[data-modal-close]")) {
      closeModal();
      return;
    }

    // Auth actions
    const authAct = e.target.closest("[data-auth-action]");
    if (authAct) {
      const act = authAct.dataset.authAction;
      if (act === "go-signup") { state.authMode = "signup"; renderAuthCard(); }
      else if (act === "go-login" || act === "back-login") {
        state.authMode = "login";
        state.otpPending = null;
        state.forgotStep = "email";
        renderAuthCard();
      } else if (act === "go-forgot") {
        state.authMode = "forgot";
        state.forgotStep = "email";
        renderAuthCard();
      } else if (act === "forgot-back-email") {
        state.forgotStep = "email";
        renderAuthCard();
      } else if (act === "forgot-resend" && state.forgotEmail) {
        void (async () => {
          try {
            state.forgotChallenge = await api("/auth/password-reset/", { method: "POST", body: JSON.stringify({ email: state.forgotEmail }) }, false);
            renderAuthCard("", "We sent a new code.");
          } catch (err) { renderAuthCard(err.message); }
        })();
      } else if (act === "resend-otp" && state.otpPending) {
        void (async () => {
          try {
            const p = state.otpPending;
            const res = await api(p.purpose === "register" ? "/auth/register/" : "/auth/login/", {
              method: "POST",
              body: JSON.stringify(p.payload),
            }, false);
            state.otpPending = { ...p, challengeId: res.challenge_id, detail: res.detail, debugCode: res.debug_code };
            renderAuthCard("", "A new code was sent.");
          } catch (err) { renderAuthCard(err.message); }
        })();
      }
      return;
    }

    // Explicit actions (before generic [data-view] / row clicks)
    const actEl = e.target.closest("[data-action]");
    if (actEl) {
      e.preventDefault();
      e.stopPropagation();
      void handleAction(actEl.dataset.action, actEl);
      return;
    }

    // Nav view switches
    const viewEl = e.target.closest("[data-view]");
    if (viewEl) {
      e.preventDefault();
      navigate(viewEl.dataset.view);
      return;
    }

    // Contacts filter chip
    const cf = e.target.closest("[data-contact-filter]");
    if (cf) {
      state.contactFilter = cf.dataset.contactFilter;
      renderCurrentView();
      return;
    }

    // Contact detail tab
    const dt = e.target.closest("[data-detail-tab]");
    if (dt) {
      state.detailTab = dt.dataset.detailTab;
      renderCurrentView();
      return;
    }

    // Drafts tab
    const drt = e.target.closest("[data-draft-tab]");
    if (drt) {
      state.draftTab = drt.dataset.draftTab;
      renderCurrentView();
      return;
    }

    // Review draft selectors
    const toneEl = e.target.closest("[data-draft-tone]");
    if (toneEl) {
      state.draftTone = toneEl.dataset.draftTone;
      document.querySelectorAll("[data-draft-tone]").forEach((b) => b.classList.toggle("selected", b === toneEl));
      queueDraftAutoSave();
      return;
    }
    const lenEl = e.target.closest("[data-draft-length]");
    if (lenEl) {
      state.draftLength = lenEl.dataset.draftLength;
      document.querySelectorAll("[data-draft-length]").forEach((b) => b.classList.toggle("selected", b === lenEl));
      queueDraftAutoSave();
      return;
    }
    const chEl = e.target.closest("[data-draft-channel]");
    if (chEl) {
      state.draftChannel = chEl.dataset.draftChannel;
      renderCurrentView();
      queueDraftAutoSave();
      return;
    }

    // Write own selectors & idea chips
    const woCh = e.target.closest("[data-wo-channel]");
    if (woCh) {
      state.writeOwnChannel = woCh.dataset.woChannel;
      renderCurrentView();
      return;
    }
    const ideaEl = e.target.closest("[data-add-idea]");
    if (ideaEl) {
      const idea = ideaEl.dataset.addIdea;
      state.writeOwnText = state.writeOwnText.trim() ? `${state.writeOwnText.trimEnd()} ${idea}` : idea;
      if (state.writeOwnContact) setWriteOwnCache(state.writeOwnContact.id, state.writeOwnText);
      const ta = document.getElementById("write-own-body");
      if (ta) {
        ta.value = state.writeOwnText;
        ta.focus();
        updateCharCounter(state.writeOwnText, state.writeOwnChannel, "write-own-char-count");
      }
      const sb = document.getElementById("wo-schedule-btn");
      const xb = document.getElementById("wo-send-btn");
      if (sb) sb.disabled = !state.writeOwnText.trim();
      if (xb) xb.disabled = !state.writeOwnText.trim();
      return;
    }

    // Schedule range & calendar day
    const sr = e.target.closest("[data-schedule-range]");
    if (sr) {
      const val = sr.dataset.scheduleRange;
      state.scheduleRange = val === "later" ? "later" : Number(val);
      renderCurrentView();
      return;
    }
    const sd = e.target.closest("[data-schedule-day]");
    if (sd) {
      const [y, m, d] = sd.dataset.scheduleDay.split("-").map(Number);
      state.scheduleSelected = new Date(y, m - 1, d);
      renderCurrentView();
      return;
    }

    // Settings toggles
    const tgl = e.target.closest("[data-toggle-setting]");
    if (tgl) {
      const key = tgl.dataset.toggleSetting;
      state.settings[key] = !state.settings[key];
      saveSettings();
      renderCurrentView();
      return;
    }

    // Email security chips
    const esec = e.target.closest("[data-email-sec]");
    if (esec) {
      const val = esec.dataset.emailSec;
      const hidden = document.getElementById("es-security");
      const port = document.getElementById("es-port");
      if (hidden) hidden.value = val;
      if (port) {
        if (val === "ssl" && port.value === "587") port.value = "465";
        if (val === "tls" && port.value === "465") port.value = "587";
      }
      document.querySelectorAll("[data-email-sec]").forEach((b) => b.classList.toggle("selected", b === esec));
    }
  });

  // Keyboard support for clickable divs (role="button") and Escape closes modal
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeModal();
      return;
    }
    if ((e.key === "Enter" || e.key === " ") && e.target.getAttribute?.("role") === "button" && e.target.tagName !== "BUTTON") {
      e.preventDefault();
      e.target.click();
    }
  });

  // Input handlers
  document.addEventListener("input", (e) => {
    const t = e.target;
    if (t.id === "su-password") updateStrengthBar(t, "su-strength");
    else if (t.id === "fp-password") updateStrengthBar(t, "fp-strength");
    else if (t.id === "otp-code" || t.id === "fp-code") t.value = t.value.replace(/\D/g, "").slice(0, 6);
    else if (t.id === "contact-search-input") {
      state.contactQuery = t.value;
      const pos = t.selectionStart;
      renderCurrentView();
      const n = document.getElementById("contact-search-input");
      if (n) { n.focus(); try { n.setSelectionRange(pos, pos); } catch { /* ignore */ } }
    } else if (t.id === "draft-search-input") {
      state.draftQuery = t.value;
      const pos = t.selectionStart;
      renderCurrentView();
      const n = document.getElementById("draft-search-input");
      if (n) { n.focus(); try { n.setSelectionRange(pos, pos); } catch { /* ignore */ } }
    } else if (t.id === "review-body") {
      state.draftBody = t.value;
      updateCharCounter(state.draftBody, state.draftChannel, "review-char-count");
      queueDraftAutoSave();
      const schedBtn = document.querySelector('[data-action="open-draft-schedule"]');
      const sendBtn = document.querySelector('[data-action="send-draft"]');
      if (schedBtn) schedBtn.disabled = state.draftWriting || !state.draftBody.trim();
      if (sendBtn) sendBtn.disabled = state.draftWriting || !state.draftBody.trim();
    } else if (t.id === "review-instruction") {
      state.draftInstruction = t.value;
      queueDraftAutoSave();
    } else if (t.id === "write-own-body") {
      state.writeOwnText = t.value;
      if (state.writeOwnContact) setWriteOwnCache(state.writeOwnContact.id, t.value);
      updateCharCounter(state.writeOwnText, state.writeOwnChannel, "write-own-char-count");
      const sb = document.getElementById("wo-schedule-btn");
      const xb = document.getElementById("wo-send-btn");
      if (sb) sb.disabled = !state.writeOwnText.trim();
      if (xb) xb.disabled = !state.writeOwnText.trim();
    } else if (t.id === "pref-daily-time") {
      state.settings.dailyTime = t.value || "08:00";
      saveSettings();
    }
  });

  // Change handlers (checkboxes & file uploads)
  document.addEventListener("change", async (e) => {
    const memTgl = e.target.closest("[data-memory-toggle]");
    if (memTgl) {
      const mid = memTgl.dataset.memoryToggle;
      const cid = memTgl.dataset.contactId;
      try {
        await api(`/contacts/${cid}/memories/${mid}/`, {
          method: "PATCH",
          body: JSON.stringify({ allow_drafting: memTgl.checked }),
        });
        const mem = state.detailData?.memories?.find((m) => m.id === mid);
        if (mem) mem.allow_drafting = memTgl.checked;
        toast(memTgl.checked ? "Memory included in drafts" : "Memory excluded from drafts");
      } catch (err) {
        memTgl.checked = !memTgl.checked;
        toast(err.message, "error");
      }
      return;
    }

    const userPhoto = e.target.closest("[data-upload-user-photo]");
    if (userPhoto && userPhoto.files?.[0]) {
      const fd = new FormData();
      fd.append("photo", userPhoto.files[0]);
      try {
        state.user = await api("/users/me/", { method: "PATCH", body: fd });
        toast("Photo updated", "success");
        syncNavChrome();
        renderCurrentView();
      } catch (err) { toast(err.message, "error"); }
      userPhoto.value = "";
      return;
    }

    const contactPhoto = e.target.closest("[data-upload-contact-photo]");
    if (contactPhoto && contactPhoto.files?.[0]) {
      const cid = contactPhoto.dataset.uploadContactPhoto;
      const fd = new FormData();
      fd.append("photo", contactPhoto.files[0]);
      try {
        const saved = await api(`/contacts/${cid}/`, { method: "PATCH", body: fd });
        const idx = state.contacts.findIndex((c) => c.id === saved.id);
        if (idx >= 0) state.contacts[idx] = saved;
        if (state.detailData?.contact?.id === saved.id) state.detailData.contact = saved;
        toast("Photo updated", "success");
        renderCurrentView();
      } catch (err) { toast(err.message, "error"); }
      contactPhoto.value = "";
    }
  });

  // Form submit delegation (Auth + Email settings)
  document.addEventListener("submit", async (e) => {
    const form = e.target;
    if (form.id === "login-form") {
      e.preventDefault();
      const fd = new FormData(form);
      const email = String(fd.get("email") || "").trim().toLowerCase();
      const password = String(fd.get("password") || "");
      if (!isValidEmail(email)) { renderAuthCard("Enter a valid email address."); return; }
      if (!password) { renderAuthCard("Enter your password."); return; }
      state.authBusy = true;
      renderAuthCard();
      try {
        const res = await api("/auth/login/", { method: "POST", body: JSON.stringify({ email, password }) }, false);
        state.authBusy = false;
        if (res.otp_required) {
          state.otpPending = { challengeId: res.challenge_id, detail: res.detail, debugCode: res.debug_code, purpose: "login", payload: { email, password } };
          state.authMode = "otp";
          renderAuthCard();
        } else {
          state.user = res;
          onAuthenticated();
        }
      } catch (err) {
        state.authBusy = false;
        renderAuthCard(err.status === 401 ? "Email or password is wrong." : err.message);
      }
      return;
    }

    if (form.id === "signup-form") {
      e.preventDefault();
      const fd = new FormData(form);
      const first = String(fd.get("first_name") || "").trim();
      const last = String(fd.get("last_name") || "").trim();
      const email = String(fd.get("email") || "").trim().toLowerCase();
      const password = String(fd.get("password") || "");
      const confirm = String(fd.get("confirm") || "");
      const terms = Boolean(fd.get("terms"));
      if (!first) { renderAuthCard("Enter your first name."); return; }
      if (!isValidEmail(email)) { renderAuthCard("Enter a valid email address."); return; }
      if (password.length < 10) { renderAuthCard("Use at least 10 characters for your password."); return; }
      if (password !== confirm) { renderAuthCard("Passwords do not match."); return; }
      if (!terms) { renderAuthCard("Please agree to the Terms and Privacy Policy."); return; }

      const name = [first, last].filter(Boolean).join(" ");
      const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
      const payload = { name, email, password, timezone };
      state.authBusy = true;
      renderAuthCard();
      try {
        const res = await api("/auth/register/", { method: "POST", body: JSON.stringify(payload) }, false);
        state.authBusy = false;
        if (res.otp_required) {
          state.otpPending = { challengeId: res.challenge_id, detail: res.detail, debugCode: res.debug_code, purpose: "register", payload };
          state.authMode = "otp";
          renderAuthCard();
        } else {
          state.user = res;
          onAuthenticated();
        }
      } catch (err) {
        state.authBusy = false;
        renderAuthCard(err.message);
      }
      return;
    }

    if (form.id === "otp-form") {
      e.preventDefault();
      const code = String(new FormData(form).get("code") || "").trim();
      if (!/^\d{6}$/.test(code)) { renderAuthCard("Enter the 6-digit code from your email."); return; }
      state.authBusy = true;
      renderAuthCard();
      try {
        state.user = await api("/auth/verify-otp/", {
          method: "POST",
          body: JSON.stringify({ challenge_id: state.otpPending.challengeId, code }),
        }, false);
        state.authBusy = false;
        state.otpPending = null;
        onAuthenticated();
      } catch (err) {
        state.authBusy = false;
        renderAuthCard(err.message);
      }
      return;
    }

    if (form.id === "forgot-email-form") {
      e.preventDefault();
      const email = String(new FormData(form).get("email") || "").trim().toLowerCase();
      if (!isValidEmail(email)) { renderAuthCard("Enter a valid email address."); return; }
      state.authBusy = true;
      renderAuthCard();
      try {
        state.forgotEmail = email;
        state.forgotChallenge = await api("/auth/password-reset/", { method: "POST", body: JSON.stringify({ email }) }, false);
        state.authBusy = false;
        state.forgotStep = "code";
        renderAuthCard();
      } catch (err) {
        state.authBusy = false;
        renderAuthCard(err.message);
      }
      return;
    }

    if (form.id === "forgot-confirm-form") {
      e.preventDefault();
      const fd = new FormData(form);
      const code = String(fd.get("code") || "").trim();
      const newPassword = String(fd.get("new_password") || "");
      const confirm = String(fd.get("confirm") || "");
      if (!/^\d{6}$/.test(code)) { renderAuthCard("Enter the 6-digit code from your email."); return; }
      if (newPassword.length < 10) { renderAuthCard("Use at least 10 characters for your new password."); return; }
      if (newPassword !== confirm) { renderAuthCard("Passwords do not match."); return; }
      state.authBusy = true;
      renderAuthCard();
      try {
        await api("/auth/password-reset/confirm/", {
          method: "POST",
          body: JSON.stringify({ challenge_id: state.forgotChallenge.challenge_id, code, new_password: newPassword }),
        }, false);
        state.authBusy = false;
        state.forgotStep = "done";
        renderAuthCard();
      } catch (err) {
        state.authBusy = false;
        renderAuthCard(err.message);
      }
      return;
    }

    if (form.id === "email-settings-form") {
      e.preventDefault();
      await saveEmailSettingsForm(form, true);
    }
  });

  // Online / Offline indicator
  function syncOnlineBanner() {
    document.getElementById("offline-banner")?.classList.toggle("hidden", navigator.onLine);
  }
  window.addEventListener("online", () => {
    syncOnlineBanner();
    if (state.user) void loadAllData({ silent: true });
  });
  window.addEventListener("offline", syncOnlineBanner);
  syncOnlineBanner();

  // Browser back/forward hash sync
  window.addEventListener("popstate", () => {
    if (!state.user) return;
    const { view, params } = parseHash();
    navigate(view, params, { fromHash: true });
  });

  function onAuthenticated() {
    sessionExpired = false;
    showAppShell();
    const initial = parseHash();
    navigate(initial.view, initial.params, { replace: true });
    void loadAllData();
    startPolling();
  }

  /* -----------------------------------------------------------------------
     11. Boot
     ----------------------------------------------------------------------- */
  (async function boot() {
    try {
      state.user = await api("/users/me/");
      onAuthenticated();
    } catch {
      showAuthScreen();
    }
  })();
})();
