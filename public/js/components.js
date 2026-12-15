// ═══════════════════════════════════════════════════════════════════
//  ClaraMed — Reusable UI Components (Upgraded Modern Medical SaaS)
//  Badge, KPI, Card, PageHeader, Btn, Sidebar
// ═══════════════════════════════════════════════════════════════════

// ─── BADGE ───────────────────────────────────────────────────────
function Badge(props) {
  var s = STATUS[props.status] || STATUS.available;
  var isAr = (localStorage.getItem('claramed_lang') || 'en') === 'ar';
  var labelMap = {
    done:      isAr ? "مكتمل"       : "Completed",
    confirmed: isAr ? "مؤكد"        : "Confirmed",
    waiting:   isAr ? "في الانتظار" : "Waiting",
    noshow:    isAr ? "غياب"        : "No-show",
    available: isAr ? "متاح"        : "Available"
  };
  var statusLabel = labelMap[props.status] || s.label;

  return h('span', {
    style: {
      background: s.bg,
      color: s.color,
      border: "1px solid " + s.color + "33",
      borderRadius: 999,
      padding: "4px 11px",
      fontSize: 11.5,
      fontWeight: 700,
      display: "inline-flex",
      alignItems: "center",
      gap: 6,
      whiteSpace: "nowrap",
    }
  },
    h('span', {
      style: {
        width: 6, height: 6, borderRadius: "50%",
        background: s.color, display: "inline-block"
      }
    }),
    statusLabel
  );
}

// ─── KPI CARD ────────────────────────────────────────────────────
function KPI(props) {
  var label  = props.label;
  var value  = props.value;
  var sub    = props.sub;
  var icon   = props.icon;
  var accent = props.accent || C.teal;
  var trend  = props.trend;

  return h('div', {
    className: "kpi-card",
    style: {
      background: C.card,
      borderRadius: 16,
      padding: "20px 22px",
      border: "1px solid " + C.border,
      boxShadow: "0 1px 3px rgba(15,23,42,0.04), 0 6px 20px rgba(15,23,42,0.03)",
      flex: 1,
      minWidth: 195,
    }
  },
    // Top gradient accent bar
    h('div', {
      style: {
        position: "absolute", top: 0, left: 0, right: 0, height: 3,
        background: "linear-gradient(90deg, " + accent + ", " + C.tealMid + ")",
        opacity: 0.85
      }
    }),
    h('div', { style: { display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12 } },
      h('div', { style: { minWidth: 0 } },
        h('div', {
          style: {
            color: C.textLight, fontSize: 11, fontWeight: 700,
            textTransform: "uppercase", letterSpacing: "0.7px", marginBottom: 10
          }
        }, label),
        h('div', {
          className: "tabular",
          style: { color: C.text, fontSize: 30, fontWeight: 800, lineHeight: 1.05, letterSpacing: "-0.8px" }
        }, value),
        h('div', { style: { display: "flex", alignItems: "center", gap: 8, marginTop: 10, flexWrap: "wrap" } },
          trend ? h('span', {
            style: {
              background: C.tealLight, color: C.teal, fontSize: 11, fontWeight: 700,
              padding: "2px 8px", borderRadius: 999
            }
          }, trend) : null,
          sub ? h('span', { style: { color: C.textLight, fontSize: 12, fontWeight: 500 } }, sub) : null
        )
      ),
      h('div', {
        style: {
          width: 46, height: 46, borderRadius: 13, flexShrink: 0,
          background: accent + "14",
          border: "1px solid " + accent + "24",
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: 22
        }
      }, icon)
    )
  );
}

// ─── CARD ────────────────────────────────────────────────────────
function Card(props) {
  return h('div', {
    className: "hover-card",
    style: Object.assign({
      background: C.card,
      borderRadius: 16,
      border: "1px solid " + C.border,
      boxShadow: "0 1px 3px rgba(15,23,42,0.04), 0 8px 24px rgba(15,23,42,0.03)",
    }, props.style || {}),
  }, props.children);
}

// ─── PAGE HEADER ─────────────────────────────────────────────────
function PageHeader(props) {
  return h('div', {
    style: {
      display: "flex", justifyContent: "space-between", alignItems: "center",
      marginBottom: 24, flexWrap: "wrap", gap: 14
    }
  },
    h('div', null,
      h('div', {
        style: { fontSize: 26, fontWeight: 800, color: C.text, letterSpacing: "-0.6px" }
      }, props.title),
      props.sub ? h('div', {
        style: { color: C.textLight, fontSize: 13.5, marginTop: 4, fontWeight: 500 }
      }, props.sub) : null,
    ),
    props.action || null,
  );
}

// ─── BUTTON ──────────────────────────────────────────────────────
function Btn(props) {
  var variant  = props.variant  || "primary";
  var size     = props.size     || "md";
  var disabled = props.disabled || false;
  var pad      = size === "sm" ? "7px 14px" : "10px 20px";

  var variantStyles = {
    primary:   {
      background: "linear-gradient(135deg, " + C.teal + " 0%, " + C.tealMid + " 100%)",
      color: "#fff",
      border: "none",
      boxShadow: "0 4px 14px rgba(11, 122, 100, 0.25)"
    },
    secondary: {
      background: C.card,
      color: C.text,
      border: "1px solid " + C.border,
      boxShadow: "0 1px 2px rgba(15,23,42,0.04)"
    },
    danger:    {
      background: "linear-gradient(135deg, #dc2626, #ef4444)",
      color: "#fff",
      border: "none",
      boxShadow: "0 4px 12px rgba(239, 68, 68, 0.25)"
    },
    ghost:     {
      background: C.tealFaint,
      color: C.teal,
      border: "1px solid " + C.teal + "30"
    },
  };

  return h('button', {
    className: "btn-anim",
    type:     props.type || "button",
    onClick:  props.onClick,
    disabled: disabled,
    style: Object.assign({}, variantStyles[variant], {
      padding: pad, borderRadius: 10, fontWeight: 700,
      cursor: disabled ? "default" : "pointer",
      fontSize: size === "sm" ? 12.5 : 13.5,
      opacity: disabled ? 0.55 : 1,
      display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 6
    }, props.style || {}),
  }, props.children);
}

// ─── SIDEBAR ─────────────────────────────────────────────────────
function Sidebar(props) {
  var user       = props.user;
  var active     = props.active;
  var setActive  = props.setActive;
  var onLogout   = props.onLogout;

  var navKeys    = ROLE_NAV[user.role] || [];
  var roleColors = { manager: C.purple, reception: C.accent, doctor: C.tealMid };
  var isRtl      = (localStorage.getItem('claramed_lang') || 'en') === 'ar';

  var sidebarStyle = {
    width: 252,
    background: "linear-gradient(180deg, #061826 0%, #0b2638 55%, #071b29 100%)",
    height: "100vh",
    display: "flex",
    flexDirection: "column",
    position: "fixed",
    top: 0,
    zIndex: 100,
    boxShadow: isRtl ? "-6px 0 30px rgba(6, 24, 38, 0.16)" : "6px 0 30px rgba(6, 24, 38, 0.16)",
  };
  if (isRtl) sidebarStyle.right = 0;
  else sidebarStyle.left = 0;

  return h('div', { style: sidebarStyle },

    // ── Brand Header
    h('div', { style: { padding: "24px 20px 18px", borderBottom: "1px solid rgba(255,255,255,0.07)" } },
      h('div', { style: { display: "flex", alignItems: "center", gap: 12 } },
        h('div', {
          style: {
            width: 42, height: 42, borderRadius: 12,
            background: "linear-gradient(135deg, " + C.teal + ", " + C.tealMid + ")",
            boxShadow: "0 6px 18px rgba(20, 184, 154, 0.35)",
            display: "flex", alignItems: "center", justifyContent: "center", fontSize: 21,
          }
        }, "🏥"),
        h('div', null,
          h('div', { style: { color: "#fff", fontWeight: 800, fontSize: 18, letterSpacing: "-0.5px" } }, "ClaraMed"),
          h('div', { style: { display: "flex", alignItems: "center", gap: 6, marginTop: 3 } },
            h('span', {
              className: "pulse-dot",
              style: { width: 7, height: 7, borderRadius: "50%", background: "#34d399", display: "inline-block" }
            }),
            h('span', { style: { color: "rgba(255,255,255,0.5)", fontSize: 10.5, fontWeight: 600, letterSpacing: "0.4px" } },
              isRtl ? "سحابي مباشر · D1" : "CLOUD LIVE · D1"
            )
          )
        )
      )
    ),

    // ── Navigation
    h('nav', { style: { flex: 1, padding: "16px 12px", overflowY: "auto" } },
      h('div', {
        style: {
          color: "rgba(255,255,255,0.3)", fontSize: 10, fontWeight: 700,
          textTransform: "uppercase", letterSpacing: "1px", padding: "0 12px 10px"
        }
      }, isRtl ? "القائمة الرئيسية" : "Workspace"),
      navKeys.map(function(key) {
        var m        = NAV_META[key];
        var isActive = active === key;
        var labelStr = typeof m.label === 'function' ? m.label() : m.label;

        var navItemStyle = {
          width: "100%", display: "flex", alignItems: "center", gap: 12,
          padding: "11px 14px", borderRadius: 11, marginBottom: 4,
          border: isActive ? "1px solid rgba(20, 184, 154, 0.35)" : "1px solid transparent",
          cursor: "pointer",
          background: isActive
            ? "linear-gradient(90deg, rgba(20, 184, 154, 0.22), rgba(20, 184, 154, 0.06))"
            : "transparent",
          color:      isActive ? "#fff" : "rgba(255,255,255,0.6)",
          fontWeight: isActive ? 700 : 500,
          fontSize:   13.5,
          textAlign:  isRtl ? "right" : "left",
        };

        return h('button', {
          key: key,
          className: "nav-item",
          onClick: function() { setActive(key); },
          style: navItemStyle,
        },
          h('span', { style: { fontSize: 17, width: 22, textAlign: "center" } }, m.icon),
          h('span', { style: { flex: 1 } }, labelStr),
          isActive ? h('span', {
            style: { width: 6, height: 6, borderRadius: "50%", background: C.tealMid }
          }) : null
        );
      })
    ),

    // ── User Profile & Actions
    h('div', { style: { padding: "14px 14px 18px", borderTop: "1px solid rgba(255,255,255,0.07)" } },
      h('div', {
        style: {
          display: "flex", alignItems: "center", gap: 10, marginBottom: 12,
          background: "rgba(255,255,255,0.05)", padding: "10px 12px", borderRadius: 12,
          border: "1px solid rgba(255,255,255,0.06)"
        }
      },
        h('div', {
          style: {
            width: 38, height: 38, borderRadius: 10, flexShrink: 0,
            background: "linear-gradient(135deg, " + (roleColors[user.role] || C.teal) + ", " + C.navyMid + ")",
            display: "flex", alignItems: "center", justifyContent: "center",
            color: "#fff", fontWeight: 800, fontSize: 15,
          }
        }, user.avatar || (user.name ? user.name.charAt(0).toUpperCase() : "U")),
        h('div', { style: { minWidth: 0 } },
          h('div', { style: { color: "#fff", fontSize: 13, fontWeight: 700, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" } }, user.name),
          h('div', { style: { color: roleColors[user.role] || C.tealMid, fontSize: 11, fontWeight: 700 } }, t(user.role)),
        )
      ),
      h('div', { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 } },
        h('button', {
          onClick: function() { setLanguage((localStorage.getItem('claramed_lang') || 'en') === 'ar' ? 'en' : 'ar'); },
          style: {
            padding: "8px 10px", borderRadius: 9,
            background: "rgba(20, 184, 154, 0.12)",
            border: "1px solid rgba(20, 184, 154, 0.25)",
            color: "#5eead4", cursor: "pointer",
            fontSize: 12, fontWeight: 700, transition: "all 0.15s",
          }
        }, "🌐 " + t("changeLang")),
        h('button', {
          onClick: onLogout,
          style: {
            padding: "8px 10px", borderRadius: 9,
            background: "rgba(255,255,255,0.06)",
            border: "1px solid rgba(255,255,255,0.1)",
            color: "rgba(255,255,255,0.72)", cursor: "pointer",
            fontSize: 12, fontWeight: 600, transition: "all 0.15s",
          }
        }, "↩ " + t("signOut"))
      )
    )
  );
}
