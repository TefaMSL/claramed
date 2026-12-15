// ═══════════════════════════════════════════════════════════════════
//  ClaraMed — UI Component System (Editorial Clinical SaaS)
//  Icon, BrandMark, Badge, KPI, Card, PageHeader, Btn, Sidebar, TopBar
// ═══════════════════════════════════════════════════════════════════

// ─── CRISP INLINE SVG ICON SYSTEM (Lucide-style, 1.75px stroke) ──
var ICON_PATHS = {
  dashboard:   '<rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/>',
  calendar:    '<rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>',
  users:       '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  chart:       '<line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/>',
  shield:      '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
  creditCard:  '<rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/>',
  stethoscope: '<path d="M4.8 2.3A.3.3 0 1 0 5 2H4a2 2 0 0 0-2 2v5a6 6 0 0 0 6 6 6 6 0 0 0 6-6V4a2 2 0 0 0-2-2h-1a.2.2 0 1 0 .3.3"/><path d="M8 15v1a6 6 0 0 0 6 6 6 6 0 0 0 6-6v-4"/><circle cx="20" cy="10" r="2"/>',
  pill:        '<path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z"/><path d="m8.5 8.5 7 7"/>',
  settings:    '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
  search:      '<circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>',
  plus:        '<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>',
  logout:      '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>',
  globe:       '<circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>',
  dollar:      '<line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>',
  checkCircle: '<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>',
  clock:       '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
  activity:    '<polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>',
  arrowRight:  '<line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>',
  chevronLeft: '<polyline points="15 18 9 12 15 6"/>',
  chevronRight:'<polyline points="9 18 15 12 9 6"/>',
  eye:         '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>',
  eyeOff:      '<path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/>',
  building:    '<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M9 22v-4h6v4"/><path d="M8 6h.01M16 6h.01M12 6h.01M12 10h.01M12 14h.01M16 10h.01M16 14h.01M8 10h.01M8 14h.01"/>',
  sun:         '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>',
  moon:        '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>',
  printer:     '<polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/>',
  trash:       '<polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>',
  edit:        '<path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>',
  fileText:    '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/>',
  message:     '<path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/>',
  menu:        '<line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/>',
  x:           '<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>',
  upload:      '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>',
  download:    '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>'
};

function Icon(props) {
  var name  = props.name || "activity";
  var size  = props.size || 16;
  var color = props.color || "currentColor";
  var path  = ICON_PATHS[name] || ICON_PATHS.activity;
  return h('svg', {
    width: size, height: size, viewBox: "0 0 24 24",
    fill: "none", stroke: color, strokeWidth: "1.8",
    strokeLinecap: "round", strokeLinejoin: "round",
    style: Object.assign({ flexShrink: 0, display: "inline-block", verticalAlign: "middle" }, props.style || {}),
    dangerouslySetInnerHTML: { __html: path }
  });
}

function BrandMark(props) {
  var size = props.size || 34;
  return h('svg', {
    width: size, height: size, viewBox: "0 0 40 40", fill: "none",
    style: { flexShrink: 0, display: "block" }
  },
    h('defs', null,
      h('linearGradient', { id: "cmBrandGrad", x1: "4", y1: "4", x2: "36", y2: "36", gradientUnits: "userSpaceOnUse" },
        h('stop', { offset: "0%",   stopColor: "#14b8a6" }),
        h('stop', { offset: "48%",  stopColor: "#0f766e" }),
        h('stop', { offset: "100%", stopColor: "#115e59" })
      )
    ),
    h('rect', { x: "2", y: "2", width: "36", height: "36", rx: "10", fill: "url(#cmBrandGrad)" }),
    h('rect', { x: "2.75", y: "2.75", width: "34.5", height: "34.5", rx: "9.25", stroke: "#ffffff", strokeOpacity: "0.18", strokeWidth: "1.5" }),
    h('path', { d: "M26.2 13.4A9.2 9.2 0 1 0 26.2 26.6", stroke: "#ffffff", strokeWidth: "3.2", strokeLinecap: "round" }),
    h('path', { d: "M23.2 16.4V23.6M19.6 20H26.8", stroke: "#5eead4", strokeWidth: "2.6", strokeLinecap: "round" }),
    h('circle', { cx: "29.4", cy: "11.2", r: "1.6", fill: "#99f6e4" })
  );
}

// ─── BADGE ───────────────────────────────────────────────────────
function Badge(props) {
  var isAr = (localStorage.getItem('claramed_lang') || 'en') === 'ar';
  var styles = {
    done:      { color: "#047857", bg: "#ecfdf5", dot: "#10b981", en: "Completed", ar: "مكتمل" },
    confirmed: { color: "#1d4ed8", bg: "#eff6ff", dot: "#3b82f6", en: "Confirmed", ar: "مؤكد" },
    waiting:   { color: "#b45309", bg: "#fffbeb", dot: "#f59e0b", en: "Waiting",   ar: "في الانتظار" },
    noshow:    { color: "#be123c", bg: "#fff1f2", dot: "#f43f5e", en: "No-show",   ar: "غياب" },
    available: { color: "#475569", bg: "#f1f5f9", dot: "#94a3b8", en: "Available", ar: "متاح" }
  };
  var s = styles[props.status] || styles.available;

  return h('span', {
    style: {
      background: s.bg,
      color: s.color,
      borderRadius: 6,
      padding: "3px 9px",
      fontSize: 12,
      fontWeight: 600,
      display: "inline-flex",
      alignItems: "center",
      gap: 6,
      whiteSpace: "nowrap",
    }
  },
    h('span', { style: { width: 6, height: 6, borderRadius: "50%", background: s.dot } }),
    isAr ? s.ar : s.en
  );
}

// ─── KPI CARD (Flat, High-Craft Stripe/Linear Metric Tile) ───────
function KPI(props) {
  var label = props.label;
  var value = props.value;
  var sub   = props.sub;
  var trend = props.trend;
  var icon  = props.icon;

  return h('div', {
    className: "surface-card",
    style: { padding: "18px 20px", flex: 1, minWidth: 195 }
  },
    h('div', { style: { display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 } },
      h('span', { style: { fontSize: 12.5, fontWeight: 500, color: C.textLight } }, label),
      icon ? (ICON_PATHS[icon]
        ? h(Icon, { name: icon, size: 16, color: "#94a3b8" })
        : h('span', { style: { fontSize: 14, color: "#94a3b8" } }, icon)
      ) : null
    ),
    h('div', {
      className: "tabular",
      style: { fontSize: 26, fontWeight: 700, color: C.text, letterSpacing: "-0.03em", lineHeight: 1.1 }
    }, value),
    (trend || sub) ? h('div', { style: { display: "flex", alignItems: "center", gap: 8, marginTop: 10, fontSize: 12 } },
      trend ? h('span', {
        style: {
          background: C.tealLight, color: C.teal, fontWeight: 600,
          padding: "2px 7px", borderRadius: 5, fontSize: 11.5
        }
      }, trend) : null,
      sub ? h('span', { style: { color: C.textLight } }, sub) : null
    ) : null
  );
}

// ─── CARD ────────────────────────────────────────────────────────
function Card(props) {
  return h('div', {
    className: "surface-card",
    style: Object.assign({}, props.style || {}),
  }, props.children);
}

// ─── PAGE HEADER ─────────────────────────────────────────────────
function PageHeader(props) {
  return h('div', {
    style: {
      display: "flex", justifyContent: "space-between", alignItems: "center",
      marginBottom: 20, flexWrap: "wrap", gap: 12
    }
  },
    h('div', null,
      h('h1', { style: { fontSize: 22, fontWeight: 700, color: C.text, letterSpacing: "-0.025em" } }, props.title),
      props.sub ? h('div', { style: { color: C.textLight, fontSize: 13, marginTop: 2 } }, props.sub) : null,
    ),
    props.action || null,
  );
}

// ─── BUTTON ──────────────────────────────────────────────────────
function Btn(props) {
  var variant  = props.variant  || "primary";
  var size     = props.size     || "md";
  var disabled = props.disabled || false;
  var pad      = size === "sm" ? "6px 12px" : "8px 16px";

  var variantStyles = {
    primary:   { background: C.teal,       color: "#ffffff", border: "1px solid " + C.teal },
    secondary: { background: C.card,       color: C.text,    border: "1px solid " + C.borderDark },
    danger:    { background: "#be123c",    color: "#ffffff", border: "1px solid #be123c" },
    ghost:     { background: "transparent",color: C.teal,    border: "1px solid transparent" },
  };

  return h('button', {
    className: "btn-clean",
    type:     props.type || "button",
    onClick:  props.onClick,
    disabled: disabled,
    style: Object.assign({}, variantStyles[variant], {
      padding: pad, borderRadius: 8, fontWeight: 600,
      cursor: disabled ? "default" : "pointer",
      fontSize: size === "sm" ? 12.5 : 13.5,
      opacity: disabled ? 0.55 : 1,
      display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 6,
      lineHeight: 1.25
    }, props.style || {}),
  }, props.children);
}

// ─── SIDEBAR (Crisp Light Editorial Navigation) ──────────────────
function Sidebar(props) {
  var user      = props.user;
  var active    = props.active;
  var setActive = props.setActive;
  var onLogout  = props.onLogout;

  var navKeys = ROLE_NAV[user.role] || [];
  var isRtl   = (localStorage.getItem('claramed_lang') || 'en') === 'ar';

  var clinicInfo = {};
  try { clinicInfo = JSON.parse(localStorage.getItem('claramed_clinic') || '{}'); } catch(e) {}

  var sidebarStyle = {
    width: 240,
    background: C.sidebar,
    height: "100vh",
    display: "flex",
    flexDirection: "column",
    position: "fixed",
    top: 0,
    zIndex: 100,
  };
  if (isRtl) {
    sidebarStyle.right = 0;
    sidebarStyle.borderLeft = "1px solid " + C.border;
  } else {
    sidebarStyle.left = 0;
    sidebarStyle.borderRight = "1px solid " + C.border;
  }

  return h(Fragment, null,
    h('div', {
      className: "mobile-backdrop" + (props.mobileOpen ? " open" : ""),
      onClick: props.onCloseMobile
    }),
    h('aside', {
      className: "app-sidebar" + (props.mobileOpen ? " open" : ""),
      style: sidebarStyle
    },

    // Brand Header
    h('div', {
      style: {
        height: 58, padding: "0 18px",
        display: "flex", alignItems: "center", gap: 10,
        borderBottom: "1px solid " + C.border
      }
    },
      h(BrandMark, { size: 30 }),
      h('div', { style: { minWidth: 0 } },
        h('div', { style: { fontWeight: 700, fontSize: 15.5, color: C.text, letterSpacing: "-0.02em", lineHeight: 1.1 } }, "ClaraMed"),
        h('div', { style: { fontSize: 11, color: C.textLight, fontWeight: 500 } }, isRtl ? "إدارة العيادات" : "Clinical OS")
      )
    ),

    // Active Clinic Context Pill
    clinicInfo.name ? h('div', { style: { padding: "12px 12px 4px" } },
      h('div', {
        style: {
          display: "flex", alignItems: "center", gap: 9,
          padding: "8px 10px", borderRadius: 8,
          background: C.surfaceAlt, border: "1px solid " + C.border
        }
      },
        h(Icon, { name: "building", size: 15, color: C.teal }),
        h('div', { style: { minWidth: 0, flex: 1 } },
          h('div', { style: { fontSize: 12, fontWeight: 600, color: C.text, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" } }, clinicInfo.name),
          h('div', { style: { fontSize: 10.5, color: C.textLight } }, getCurrency() + " · " + (clinicInfo.plan || "Pro"))
        )
      )
    ) : null,

    // Navigation
    h('nav', { style: { flex: 1, padding: "12px 10px", overflowY: "auto" } },
      h('div', {
        style: {
          color: "#94a3b8", fontSize: 11, fontWeight: 600,
          padding: "4px 10px 8px", letterSpacing: "0.02em"
        }
      }, isRtl ? "القائمة" : "Navigation"),
      navKeys.map(function(key) {
        var m        = NAV_META[key];
        var isActive = active === key;
        var labelStr = typeof m.label === 'function' ? m.label() : m.label;

        return h('button', {
          key: key,
          className: "nav-btn",
          onClick: function() { setActive(key); if (props.onCloseMobile) props.onCloseMobile(); },
          style: {
            width: "100%", display: "flex", alignItems: "center", gap: 10,
            padding: "8px 10px", borderRadius: 8, marginBottom: 2,
            border: "none", cursor: "pointer",
            background: isActive ? C.tealLight : "transparent",
            color:      isActive ? C.teal      : C.textMid,
            fontWeight: isActive ? 600       : 500,
            fontSize:   13.5,
            textAlign:  isRtl ? "right" : "left",
          },
        },
          h(Icon, { name: m.icon, size: 16, color: isActive ? C.teal : "#64748b" }),
          h('span', { style: { flex: 1 } }, labelStr)
        );
      })
    ),

    // Footer: User + Controls
    h('div', { style: { padding: "12px", borderTop: "1px solid " + C.border } },
      h('div', { style: { display: "flex", alignItems: "center", gap: 10, padding: "4px 4px 12px" } },
        h('div', {
          style: {
            width: 32, height: 32, borderRadius: "50%", flexShrink: 0,
            background: "#0f172a", color: "#fff",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontWeight: 600, fontSize: 13
          }
        }, user.avatar || (user.name ? user.name.charAt(0).toUpperCase() : "U")),
        h('div', { style: { minWidth: 0, flex: 1 } },
          h('div', { style: { color: C.text, fontSize: 13, fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" } }, user.name),
          h('div', { style: { color: C.textLight, fontSize: 11.5 } }, t(user.role))
        )
      ),
      // Controls Row: Language + Theme (Light/Dark) + Currency (Default USD)
      h('div', { style: { display: "flex", gap: 6, marginBottom: 6 } },
        h('button', {
          className: "nav-btn",
          title: isRtl ? "Switch to English" : "التبديل للعربية",
          onClick: function() { setLanguage(isRtl ? 'en' : 'ar'); },
          style: {
            flex: 1, height: 32, padding: "0 8px", borderRadius: 7,
            background: C.surfaceAlt, border: "1px solid " + C.border,
            color: C.textMid, cursor: "pointer", fontSize: 12, fontWeight: 600,
            display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 5
          }
        }, h(Icon, { name: "globe", size: 13, color: C.textLight }), t("changeLang")),

        h('button', {
          className: "nav-btn",
          title: getTheme() === 'dark' ? (isRtl ? "الوضع النهاري" : "Light mode") : (isRtl ? "الوضع الليلي" : "Dark mode"),
          onClick: function() { toggleTheme(); },
          style: {
            width: 34, height: 32, padding: 0, borderRadius: 7, flexShrink: 0,
            background: C.surfaceAlt, border: "1px solid " + C.border,
            color: C.textMid, cursor: "pointer",
            display: "inline-flex", alignItems: "center", justifyContent: "center"
          }
        }, h(Icon, { name: getTheme() === 'dark' ? "sun" : "moon", size: 14, color: C.teal })),

        h('select', {
          ariaLabel: "Currency",
          title: isRtl ? "تغيير العملة" : "Switch currency",
          value: getCurrency(),
          onChange: function(e) { setCurrency(e.target.value); },
          style: {
            height: 32, padding: "0 6px", borderRadius: 7,
            background: C.surfaceAlt, border: "1px solid " + C.border,
            color: C.text, cursor: "pointer", fontSize: 11.5, fontWeight: 700
          }
        },
          h('option', { value: "USD" }, "$ USD"),
          h('option', { value: "EGP" }, "EGP"),
          h('option', { value: "SAR" }, "SAR"),
          h('option', { value: "AED" }, "AED"),
          h('option', { value: "EUR" }, "€ EUR")
        )
      ),
      h('button', {
        className: "nav-btn",
        onClick: onLogout,
        style: {
          width: "100%", height: 32, padding: "0 8px", borderRadius: 7,
          background: C.surfaceAlt, border: "1px solid " + C.border,
          color: C.textMid, cursor: "pointer", fontSize: 12, fontWeight: 500,
          display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 6
        }
      }, h(Icon, { name: "logout", size: 13, color: C.textLight }), t("signOut"))
    )
  ));
}

// ─── TOP APPLICATION BAR (With Global Patient Search + Mobile Menu)
function TopBar(props) {
  var active          = props.active;
  var setActive       = props.setActive;
  var onSelectPatient = props.onSelectPatient;
  var onOpenMobile    = props.onOpenMobile;
  var isAr            = (localStorage.getItem('claramed_lang') || 'en') === 'ar';
  var meta            = NAV_META[active];
  var pageTitle       = meta ? (typeof meta.label === 'function' ? meta.label() : meta.label) : active;

  var qState = useState(""); var query = qState[0]; var setQuery = qState[1];
  var hits = query.trim().length > 0
    ? (PATIENTS || []).filter(function(p) {
        var q = query.toLowerCase().trim();
        return (p.name || "").toLowerCase().indexOf(q) !== -1 ||
               (p.phone || "").toLowerCase().indexOf(q) !== -1 ||
               (p.mrn || "").toLowerCase().indexOf(q) !== -1;
      }).slice(0, 6)
    : [];

  return h('header', {
    style: {
      height: 58,
      background: "var(--topbar-bg)",
      backdropFilter: "blur(8px)",
      borderBottom: "1px solid " + C.border,
      padding: "0 20px",
      display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12,
      position: "sticky", top: 0, zIndex: 50
    }
  },
    h('div', { style: { display: "flex", alignItems: "center", gap: 10, fontSize: 13.5 } },
      h('button', {
        type: "button",
        className: "nav-btn mobile-menu-btn",
        onClick: onOpenMobile,
        style: {
          width: 34, height: 34, borderRadius: 8, border: "1px solid " + C.border,
          background: C.surfaceAlt, color: C.text, cursor: "pointer",
          alignItems: "center", justifyContent: "center"
        }
      }, h(Icon, { name: "menu", size: 17 })),
      h('span', { className: "hide-sm", style: { color: C.textLight, fontWeight: 500 } }, "ClaraMed"),
      h('span', { className: "hide-sm", style: { color: C.borderDark } }, "/"),
      h('span', { style: { color: C.text, fontWeight: 600 } }, pageTitle)
    ),

    // Global Quick Patient Search
    h('div', { style: { position: "relative", flex: 1, maxWidth: 320 } },
      h(Icon, { name: "search", size: 14, color: C.textLight, style: { position: "absolute", top: "50%", transform: "translateY(-50%)", left: isAr ? "auto" : 11, right: isAr ? 11 : "auto", pointerEvents: "none" } }),
      h('input', {
        value: query,
        onChange: function(e){ setQuery(e.target.value); },
        placeholder: isAr ? "بحث سريع عن مريض..." : "Quick search patients...",
        style: {
          width: "100%", height: 34, borderRadius: 8,
          border: "1px solid " + C.border, background: C.surfaceAlt, color: C.text,
          fontSize: 12.5, paddingLeft: isAr ? 10 : 32, paddingRight: isAr ? 32 : 10
        }
      }),
      hits.length > 0 ? h('div', {
        style: {
          position: "absolute", top: 40, left: 0, right: 0, zIndex: 120,
          background: C.card, border: "1px solid " + C.border, borderRadius: 10,
          boxShadow: "0 14px 36px rgba(0,0,0,0.28)", overflow: "hidden"
        }
      },
        hits.map(function(p) {
          return h('div', {
            key: p.id,
            className: "row-hover",
            onClick: function() { setQuery(""); if (onSelectPatient) onSelectPatient(p); },
            style: { padding: "9px 12px", borderBottom: "1px solid " + C.divider, cursor: "pointer", display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 12.5 }
          },
            h('div', null,
              h('div', { style: { fontWeight: 600, color: C.text } }, p.name),
              h('div', { className: "tabular", style: { fontSize: 11, color: C.textLight } }, p.mrn + " · " + p.phone)
            ),
            h('span', { style: { fontSize: 11, color: C.teal, fontWeight: 600 } }, isAr ? "فتح" : "Open")
          );
        })
      ) : null
    ),

    h('div', { style: { display: "flex", alignItems: "center", gap: 10 } },
      h('div', {
        className: "hide-sm",
        style: {
          display: "inline-flex", alignItems: "center", gap: 6,
          fontSize: 12.5, color: C.textMid, background: C.surfaceAlt,
          border: "1px solid " + C.border, padding: "5px 10px", borderRadius: 7, fontWeight: 500
        }
      },
        h(Icon, { name: "calendar", size: 14, color: C.textLight }),
        h('span', { className: "tabular" }, fmt(TODAY_STR))
      ),
      h(Btn, {
        size: "sm",
        onClick: function() {
          window._openBookingOnMount = true;
          setActive("appointments");
          window.dispatchEvent(new Event('claramed:open-booking'));
        }
      },
        h(Icon, { name: "plus", size: 14, color: "#fff" }),
        h('span', { className: "hide-sm" }, isAr ? "موعد جديد" : "New booking")
      )
    )
  );
}
