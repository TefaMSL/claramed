// ═══════════════════════════════════════════════════════════════════
//  ClaraMed — Reusable UI Components
//  Badge, KPI, Card, PageHeader, Btn, Sidebar
// ═══════════════════════════════════════════════════════════════════

// ─── BADGE ───────────────────────────────────────────────────────
function Badge(props) {
  var s = STATUS[props.status] || STATUS.available;
  var isAr = (localStorage.getItem('claramed_lang') || 'en') === 'ar';
  var labelMap = {
    done: isAr ? "مكتمل" : "Done",
    confirmed: isAr ? "مؤكد" : "Confirmed",
    waiting: isAr ? "في الانتظار" : "Waiting",
    noshow: isAr ? "غياب" : "No-show",
    available: isAr ? "متاح" : "Available"
  };
  var statusLabel = labelMap[props.status] || s.label;

  return h('span', {
    style: {
      background: s.bg, color: s.color, borderRadius: 6,
      padding: "3px 10px", fontSize: 12, fontWeight: 700,
      display: "inline-flex", alignItems: "center", gap: 4,
    }
  }, s.icon + " " + statusLabel);
}

// ─── KPI CARD ────────────────────────────────────────────────────
function KPI(props) {
  var label  = props.label;
  var value  = props.value;
  var sub    = props.sub;
  var icon   = props.icon;
  var accent = props.accent;

  return h('div', {
    style: {
      background: C.card, borderRadius: 14, padding: "20px 22px",
      border: "1px solid " + C.border, flex: 1, minWidth: 150,
    }
  },
    h('div', { style: { display:"flex", justifyContent:"space-between", alignItems:"flex-start" } },
      h('div', null,
        h('div', { style: { color:C.textLight, fontSize:11, fontWeight:600, textTransform:"uppercase", letterSpacing:"0.6px", marginBottom:8 } }, label),
        h('div', { style: { color: accent || C.text, fontSize:30, fontWeight:800, lineHeight:1 } }, value),
        sub ? h('div', { style: { color:C.textLight, fontSize:12, marginTop:6 } }, sub) : null,
      ),
      h('div', { style: { fontSize:26 } }, icon),
    )
  );
}

// ─── CARD ────────────────────────────────────────────────────────
function Card(props) {
  return h('div', {
    className: "hover-card",
    style: Object.assign({
      background: C.card, borderRadius: 14,
      border: "1px solid " + C.border,
    }, props.style || {}),
  }, props.children);
}

// ─── PAGE HEADER ─────────────────────────────────────────────────
function PageHeader(props) {
  return h('div', {
    style: { display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:26 }
  },
    h('div', null,
      h('div', { style: { fontSize:22, fontWeight:800, color:C.text } }, props.title),
      props.sub ? h('div', { style: { color:C.textLight, fontSize:13, marginTop:3 } }, props.sub) : null,
    ),
    props.action || null,
  );
}

// ─── BUTTON ──────────────────────────────────────────────────────
function Btn(props) {
  var variant  = props.variant  || "primary";
  var size     = props.size     || "md";
  var disabled = props.disabled || false;
  var pad      = size === "sm" ? "7px 14px" : "10px 22px";

  var variantStyles = {
    primary:   { background: C.teal,        color: "#fff",      border: "none"                          },
    secondary: { background: C.card,        color: C.textMid,   border: "1px solid " + C.border         },
    danger:    { background: C.red,         color: "#fff",      border: "none"                          },
    ghost:     { background: "transparent", color: C.teal,      border: "1px solid " + C.teal           },
  };

  return h('button', {
    className: "btn-anim",
    onClick:  props.onClick,
    disabled: disabled,
    style: Object.assign({}, variantStyles[variant], {
      padding: pad, borderRadius: 9, fontWeight: 700,
      cursor: disabled ? "default" : "pointer",
      fontSize: 14, transition: "all 0.15s",
      opacity: disabled ? 0.5 : 1,
    }),
    onMouseOver: function(e) { if (!disabled) e.currentTarget.style.opacity = "0.82"; },
    onMouseOut:  function(e) { e.currentTarget.style.opacity = "1"; },
  }, props.children);
}

// ─── SIDEBAR ─────────────────────────────────────────────────────
function Sidebar(props) {
  var user       = props.user;
  var active     = props.active;
  var setActive  = props.setActive;
  var onLogout   = props.onLogout;

  var navKeys    = ROLE_NAV[user.role] || [];
  var roleColors = { manager:C.purple, reception:C.accent, doctor:C.teal };
  
  var isRtl = (localStorage.getItem('claramed_lang') || 'en') === 'ar';
  var sidebarStyle = {
    width: 230, background: C.sidebar, height: "100vh",
    display: "flex", flexDirection: "column",
    position: "fixed", top: 0, zIndex: 100,
  };
  if (isRtl) {
    sidebarStyle.right = 0;
  } else {
    sidebarStyle.left = 0;
  }

  return h('div', {
    style: sidebarStyle
  },

    // ── Logo
    h('div', { style: { padding:"24px 20px 18px", borderBottom:"1px solid rgba(255,255,255,0.07)" } },
      h('div', { style: { display:"flex", alignItems:"center", gap:10 } },
        h('div', {
          style: {
            width:38, height:38, borderRadius:10, background:C.teal,
            display:"flex", alignItems:"center", justifyContent:"center", fontSize:20,
          }
        }, "🏥"),
        h('div', null,
          h('div', { style: { color:"#fff", fontWeight:800, fontSize:17, letterSpacing:"-0.5px" } }, "ClaraMed"),
          h('div', { style: { color:"rgba(255,255,255,0.35)", fontSize:10, letterSpacing:"0.5px" } }, t("practiceManagement")),
        ),
      )
    ),

    // ── Navigation
    h('nav', { style: { flex:1, padding:"14px 10px", overflowY:"auto" } },
      navKeys.map(function(key) {
        var m        = NAV_META[key];
        var isActive = active === key;
        var labelStr = typeof m.label === 'function' ? m.label() : m.label;
        
        var navItemStyle = {
          width: "100%", display: "flex", alignItems: "center", gap: 12,
          padding: "10px 14px", borderRadius: 9, marginBottom: 2,
          border: "none", cursor: "pointer", 
          background:  isActive ? "rgba(255,255,255,0.1)" : "transparent",
          color:       isActive ? "#fff" : "rgba(255,255,255,0.5)",
          fontWeight:  isActive ? 700 : 400,
          fontSize:    14,
          transition:  "all 0.15s",
        };
        
        navItemStyle.textAlign = isRtl ? "right" : "left";
        if (isActive) {
          if (isRtl) {
            navItemStyle.borderRight = "3px solid " + C.tealMid;
          } else {
            navItemStyle.borderLeft = "3px solid " + C.tealMid;
          }
        } else {
          if (isRtl) {
            navItemStyle.borderRight = "3px solid transparent";
          } else {
            navItemStyle.borderLeft = "3px solid transparent";
          }
        }

        return h('button', {
          key:     key,
          className: "nav-item",
          onClick: function() { setActive(key); },
          style: navItemStyle,
        },
          h('span', { style: { fontSize:16 } }, m.icon),
          " " + labelStr,
        );
      })
    ),

    // ── User Pill + Logout & Language Selector
    h('div', { style: { padding:"14px 16px 20px", borderTop:"1px solid rgba(255,255,255,0.07)" } },
      h('div', { style: { display:"flex", alignItems:"center", gap:10, marginBottom:12 } },
        h('div', {
          style: {
            width:36, height:36, borderRadius:"50%",
            background: roleColors[user.role],
            display:"flex", alignItems:"center", justifyContent:"center",
            color:"#fff", fontWeight:800, fontSize:15,
          }
        }, user.avatar),
        h('div', null,
          h('div', { style: { color:"#fff", fontSize:13, fontWeight:700, maxWidth:130, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" } }, user.name),
          h('div', { style: { color:roleColors[user.role], fontSize:11, fontWeight:600 } }, t(user.role)),
        ),
      ),
      h('button', {
        onClick: onLogout,
        style: {
          width:"100%", padding:"8px 12px", borderRadius:8,
          background: "rgba(255,255,255,0.07)",
          border: "1px solid rgba(255,255,255,0.1)",
          color: "rgba(255,255,255,0.55)", cursor:"pointer",
          fontSize:12, fontWeight:600, transition:"all 0.15s",
        },
        onMouseOver: function(e) { e.currentTarget.style.background="rgba(255,255,255,0.14)"; e.currentTarget.style.color="#fff"; },
        onMouseOut:  function(e) { e.currentTarget.style.background="rgba(255,255,255,0.07)"; e.currentTarget.style.color="rgba(255,255,255,0.55)"; },
      }, "↩  " + t("signOut")),
      h('button', {
        onClick: function() { setLanguage((localStorage.getItem('claramed_lang') || 'en') === 'ar' ? 'en' : 'ar'); },
        style: {
          width:"100%", padding:"8px 12px", borderRadius:8,
          background: "rgba(255,255,255,0.05)",
          border: "1px solid rgba(255,255,255,0.08)",
          color: C.tealMid, cursor:"pointer",
          fontSize:12, fontWeight:700, transition:"all 0.15s",
          marginTop: 8, textAlign: "center"
        },
        onMouseOver: function(e) { e.currentTarget.style.background="rgba(255,255,255,0.1)"; },
        onMouseOut:  function(e) { e.currentTarget.style.background="rgba(255,255,255,0.05)"; },
      }, "🌐 " + t("changeLang")),
    ),
  );
}
