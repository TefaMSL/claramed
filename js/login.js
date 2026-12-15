// ═══════════════════════════════════════════════════════════════════
//  ClaraMed — Login Page (Split-Screen Modern Medical SaaS)
// ═══════════════════════════════════════════════════════════════════

function Login(props) {
  var onLogin = props.onLogin;
  var isAr = (localStorage.getItem('claramed_lang') || 'en') === 'ar';

  var emailState   = useState("");    var email   = emailState[0];   var setEmail   = emailState[1];
  var passState    = useState("");    var pass    = passState[0];    var setPass    = passState[1];
  var errorState   = useState("");    var error   = errorState[0];   var setError   = errorState[1];
  var showPwState  = useState(false); var showPw  = showPwState[0];  var setShowPw  = showPwState[1];
  var loadingState = useState(false); var loading = loadingState[0]; var setLoading = loadingState[1];

  function handleLogin(optEmail, optPass) {
    var finalEmail = typeof optEmail === "string" ? optEmail : email;
    var finalPass  = typeof optPass  === "string" ? optPass  : pass;
    if (!finalEmail || !finalPass) {
      setError(isAr ? "من فضلك أدخل البريد الإلكتروني وكلمة المرور." : "Please enter both email and password.");
      return;
    }
    setLoading(true);
    setError("");

    apiFetch('/login', {
      method: 'POST',
      body: JSON.stringify({ email: finalEmail.toLowerCase().trim(), password: finalPass })
    })
    .then(function(data) {
      setLoading(false);
      localStorage.setItem('claramed_token', data.token);
      localStorage.setItem('claramed_user', JSON.stringify(data.user));
      onLogin(data.user);
    })
    .catch(function(err) {
      setLoading(false);
      setError(err.error || (isAr ? "فشل تسجيل الدخول. تأكد من البيانات." : "Login failed. Please check your credentials."));
    });
  }

  function handleKeyDown(e) {
    if (e.key === "Enter") handleLogin();
  }

  var demoClinics = [
    {
      name: isAr ? "مركز كلارا للأسنان" : "Dental Center",
      currency: "EGP",
      color: C.teal,
      accounts: [
        { role: isAr ? "مدير" : "Admin",     email: "dental_admin@clara.com", pass: "admin123",     bg: C.purpleLight, fg: C.purple },
        { role: isAr ? "طبيب" : "Doctor",    email: "dental_doc@clara.com",   pass: "doctor123",    bg: C.tealLight,   fg: C.teal },
        { role: isAr ? "استقبال" : "Desk",   email: "dental_rec@clara.com",   pass: "reception123", bg: C.accentLight, fg: "#b45309" },
      ]
    },
    {
      name: isAr ? "عيادة الأطفال" : "Pediatric Clinic",
      currency: "USD",
      color: C.blue,
      accounts: [
        { role: isAr ? "مدير" : "Admin",     email: "peds_admin@clara.com",   pass: "admin123",     bg: C.purpleLight, fg: C.purple },
        { role: isAr ? "طبيب" : "Doctor",    email: "peds_doc@clara.com",     pass: "doctor123",    bg: C.blueLight,   fg: C.blue },
        { role: isAr ? "استقبال" : "Desk",   email: "peds_rec@clara.com",     pass: "reception123", bg: C.accentLight, fg: "#b45309" },
      ]
    },
    {
      name: isAr ? "عيادة القلب" : "Cardiology Clinic",
      currency: "SAR",
      color: C.purple,
      accounts: [
        { role: isAr ? "مدير" : "Admin",     email: "cardio_admin@clara.com", pass: "admin123",     bg: C.purpleLight, fg: C.purple },
        { role: isAr ? "طبيب" : "Doctor",    email: "cardio_doc@clara.com",   pass: "doctor123",    bg: C.tealLight,   fg: C.teal },
        { role: isAr ? "استقبال" : "Desk",   email: "cardio_rec@clara.com",   pass: "reception123", bg: C.accentLight, fg: "#b45309" },
      ]
    }
  ];

  var highlights = [
    { icon: "⚡", title: isAr ? "سحابي فائق السرعة" : "Edge-Powered Speed", desc: isAr ? "مبني على Cloudflare Workers وقاعدة بيانات D1" : "Running live on Cloudflare Workers + D1 SQLite" },
    { icon: "📅", title: isAr ? "جدولة 4 شهور قادمة" : "4-Month Smart Scheduling", desc: isAr ? "إدارة المواعيد والإيرادات المتوقعة بوضوح تام" : "Forecast pipeline, appointments & doctor capacity" },
    { icon: "🔒", title: isAr ? "عزل كامل لكل عيادة" : "Multi-Clinic Isolation", desc: isAr ? "صلاحيات دقيقة للمدير والطبيب وموظف الاستقبال" : "Role-based access for Managers, Doctors & Front Desk" },
  ];

  return h('div', {
    className: "login-split",
    style: {
      minHeight: "100vh",
      display: "grid",
      gridTemplateColumns: "1.15fr 1fr",
      background: "#f8fafc",
    }
  },
    // ── LEFT HERO PANEL
    h('div', {
      className: "login-hero",
      style: {
        background:
          "radial-gradient(circle at 20% 20%, rgba(20, 184, 154, 0.28), transparent 45%)," +
          "radial-gradient(circle at 85% 80%, rgba(37, 99, 235, 0.24), transparent 45%)," +
          "linear-gradient(160deg, #061826 0%, #0a293d 55%, #071e2e 100%)",
        color: "#fff",
        padding: "48px 56px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        position: "relative",
        overflow: "hidden",
      }
    },
      // Top brand
      h('div', { style: { display: "flex", alignItems: "center", justifyContent: "space-between" } },
        h('div', { style: { display: "flex", alignItems: "center", gap: 12 } },
          h('div', {
            style: {
              width: 44, height: 44, borderRadius: 12,
              background: "linear-gradient(135deg, " + C.teal + ", " + C.tealMid + ")",
              boxShadow: "0 8px 24px rgba(20, 184, 154, 0.38)",
              display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22
            }
          }, "🏥"),
          h('div', null,
            h('div', { style: { fontWeight: 800, fontSize: 20, letterSpacing: "-0.5px" } }, "ClaraMed"),
            h('div', { style: { color: "rgba(255,255,255,0.5)", fontSize: 11, fontWeight: 600, letterSpacing: "0.8px" } }, "PRACTICE OS · V2")
          )
        ),
        h('div', {
          style: {
            display: "inline-flex", alignItems: "center", gap: 7,
            background: "rgba(52, 211, 153, 0.14)", border: "1px solid rgba(52, 211, 153, 0.3)",
            padding: "6px 12px", borderRadius: 999, fontSize: 11.5, fontWeight: 700, color: "#6ee7b7"
          }
        },
          h('span', { className: "pulse-dot", style: { width: 7, height: 7, borderRadius: "50%", background: "#34d399" } }),
          isAr ? "متصل بـ Cloudflare D1" : "Cloudflare D1 Connected"
        )
      ),

      // Main Hero Copy
      h('div', { style: { maxWidth: 520, margin: "32px 0" } },
        h('div', {
          style: {
            display: "inline-block", fontSize: 12, fontWeight: 700, color: "#5eead4",
            background: "rgba(20, 184, 154, 0.14)", border: "1px solid rgba(20, 184, 154, 0.25)",
            padding: "5px 12px", borderRadius: 999, marginBottom: 18
          }
        }, isAr ? "نظام إدارة العيادات الطبية الحديثة" : "Modern Clinical Practice Management"),
        h('h1', {
          style: { fontSize: 40, fontWeight: 800, lineHeight: 1.15, letterSpacing: "-1px", marginBottom: 16 }
        }, isAr ? "إدارة عيادتك بذكاء وسرعة من مكان واحد." : "Run your clinic with clarity, speed & live analytics."),
        h('p', {
          style: { color: "rgba(255,255,255,0.68)", fontSize: 15.5, lineHeight: 1.65, marginBottom: 30 }
        }, isAr
          ? "تحكم كامل في المواعيد، ملفات المرضى، أداء الأطباء، والتدفق المالي لمدة 4 شهور قادمة مع تقارير فورية."
          : "Unified scheduling, patient records, doctor performance, and 4-month revenue forecasting built for high-growth clinics."
        ),

        // Feature cards
        h('div', { style: { display: "flex", flexDirection: "column", gap: 12 } },
          highlights.map(function(item, idx) {
            return h('div', {
              key: idx,
              style: {
                display: "flex", alignItems: "center", gap: 14,
                background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)",
                padding: "13px 16px", borderRadius: 14, backdropFilter: "blur(8px)"
              }
            },
              h('div', {
                style: {
                  width: 38, height: 38, borderRadius: 10, flexShrink: 0,
                  background: "rgba(20, 184, 154, 0.16)",
                  display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18
                }
              }, item.icon),
              h('div', null,
                h('div', { style: { fontWeight: 700, fontSize: 14, color: "#fff" } }, item.title),
                h('div', { style: { fontSize: 12.5, color: "rgba(255,255,255,0.58)", marginTop: 2 } }, item.desc)
              )
            );
          })
        )
      ),

      // Footer stats
      h('div', {
        style: {
          display: "flex", gap: 28, paddingTop: 20,
          borderTop: "1px solid rgba(255,255,255,0.09)", fontSize: 12.5, color: "rgba(255,255,255,0.55)"
        }
      },
        h('div', null, h('strong', { style: { color: "#fff", fontSize: 16, display: "block" } }, "3 Clinics"), isAr ? "عيادات مفعّلة" : "Active Tenants"),
        h('div', null, h('strong', { style: { color: "#fff", fontSize: 16, display: "block" } }, "4 Months"), isAr ? "بيانات اختبارية" : "Live Forecast"),
        h('div', null, h('strong', { style: { color: "#fff", fontSize: 16, display: "block" } }, "99.9%"), isAr ? "استقرار سحابي" : "Edge Uptime")
      )
    ),

    // ── RIGHT AUTH PANEL
    h('div', {
      style: {
        display: "flex", alignItems: "center", justifyContent: "center",
        padding: "32px 24px", position: "relative"
      }
    },
      h('div', {
        className: "fade-in",
        style: {
          background: "#fff",
          borderRadius: 20,
          padding: "30px 32px",
          width: "100%",
          maxWidth: 440,
          border: "1px solid " + C.border,
          boxShadow: "0 20px 50px rgba(15, 23, 42, 0.08)",
        }
      },
        // Top row: Language toggle
        h('div', { style: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 } },
          h('div', null,
            h('div', { style: { fontSize: 22, fontWeight: 800, color: C.text, letterSpacing: "-0.5px" } },
              isAr ? "تسجيل الدخول" : "Welcome back"
            ),
            h('div', { style: { color: C.textLight, fontSize: 13, marginTop: 2 } },
              isAr ? "ادخل لمتابعة عيادتك مباشرة" : "Sign in to your clinic workspace"
            )
          ),
          h('button', {
            type: "button",
            onClick: function() { setLanguage(isAr ? 'en' : 'ar'); },
            style: {
              background: C.tealFaint, border: "1px solid " + C.teal + "28", color: C.teal,
              cursor: "pointer", fontSize: 12, fontWeight: 700, padding: "6px 12px", borderRadius: 999
            }
          }, "🌐 " + t("changeLang"))
        ),

        // Email
        h('div', { style: { marginBottom: 14 } },
          h('label', { style: { display: "block", fontSize: 11.5, fontWeight: 700, color: C.textMid, marginBottom: 6 } }, t("email")),
          h('input', {
            type: "email",
            value: email,
            autoFocus: true,
            placeholder: "dental_admin@clara.com",
            onChange: function(e) { setEmail(e.target.value); setError(""); },
            onKeyDown: handleKeyDown,
            style: {
              width: "100%", padding: "11px 14px", borderRadius: 11,
              border: "1.5px solid " + C.border, fontSize: 14, color: C.text, outline: "none",
              background: "#f8fafc"
            }
          })
        ),

        // Password
        h('div', { style: { marginBottom: 16 } },
          h('label', { style: { display: "block", fontSize: 11.5, fontWeight: 700, color: C.textMid, marginBottom: 6 } }, t("password")),
          h('div', { style: { position: "relative" } },
            h('input', {
              type: showPw ? "text" : "password",
              value: pass,
              placeholder: t("enterPassword"),
              onChange: function(e) { setPass(e.target.value); setError(""); },
              onKeyDown: handleKeyDown,
              style: {
                width: "100%", padding: "11px 42px 11px 14px", borderRadius: 11,
                border: "1.5px solid " + C.border, fontSize: 14, color: C.text, outline: "none",
                background: "#f8fafc"
              }
            }),
            h('button', {
              type: "button",
              onClick: function() { setShowPw(!showPw); },
              style: {
                position: "absolute", right: isAr ? "auto" : 12, left: isAr ? 12 : "auto",
                top: "50%", transform: "translateY(-50%)",
                background: "none", border: "none", cursor: "pointer", fontSize: 15, color: C.textLight
              }
            }, showPw ? "🙈" : "👁")
          )
        ),

        // Error box
        error ? h('div', {
          style: {
            background: C.redLight, color: C.red, border: "1px solid #fecaca",
            borderRadius: 10, padding: "10px 13px", fontSize: 12.5, fontWeight: 600, marginBottom: 14
          }
        }, "⚠ " + error) : null,

        // Submit button
        h(Btn, {
          onClick: function() { handleLogin(); },
          disabled: loading,
          style: { width: "100%", padding: "12px 18px", fontSize: 14.5, borderRadius: 11 }
        }, loading ? t("loading") : t("signIn") + " →"),

        // Demo accounts quick launch
        h('div', { style: { marginTop: 22, paddingTop: 18, borderTop: "1px solid " + C.border } },
          h('div', {
            style: { fontSize: 11, fontWeight: 700, color: C.textLight, textTransform: "uppercase", letterSpacing: "0.6px", marginBottom: 10 }
          }, t("demoAccounts")),
          h('div', { style: { display: "flex", flexDirection: "column", gap: 8 } },
            demoClinics.map(function(cl, cIdx) {
              return h('div', {
                key: cIdx,
                style: {
                  background: "#f8fafc", border: "1px solid " + C.border,
                  borderRadius: 12, padding: "9px 11px",
                  display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8
                }
              },
                h('div', { style: { minWidth: 0 } },
                  h('div', { style: { fontSize: 12.5, fontWeight: 700, color: C.text } }, cl.name),
                  h('div', { style: { fontSize: 10.5, fontWeight: 700, color: cl.color } }, cl.currency)
                ),
                h('div', { style: { display: "flex", gap: 5 } },
                  cl.accounts.map(function(acc, aIdx) {
                    return h('button', {
                      key: aIdx,
                      type: "button",
                      className: "demo-pill",
                      onClick: function() { setEmail(acc.email); setPass(acc.pass); handleLogin(acc.email, acc.pass); },
                      style: {
                        background: acc.bg, color: acc.fg, border: "none",
                        borderRadius: 8, padding: "5px 9px", fontSize: 11, fontWeight: 700, cursor: "pointer"
                      }
                    }, acc.role);
                  })
                )
              );
            })
          )
        )
      )
    )
  );
}
