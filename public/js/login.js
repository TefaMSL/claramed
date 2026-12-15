// ═══════════════════════════════════════════════════════════════════
//  ClaraMed — Login Page (Minimalist Architectural Clinical SaaS)
// ═══════════════════════════════════════════════════════════════════

function Login(props) {
  var onLogin = props.onLogin;
  var isAr = (localStorage.getItem('claramed_lang') || 'en') === 'ar';

  var modeState    = useState("login"); var mode    = modeState[0];    var setMode    = modeState[1];
  var clinicState  = useState("");      var clinicN = clinicState[0];  var setClinicN = clinicState[1];
  var fullNState   = useState("");      var fullN   = fullNState[0];   var setFullN   = fullNState[1];
  var emailState   = useState("");      var email   = emailState[0];   var setEmail   = emailState[1];
  var passState    = useState("");      var pass    = passState[0];    var setPass    = passState[1];
  var errorState   = useState("");      var error   = errorState[0];   var setError   = errorState[1];
  var showPwState  = useState(false);   var showPw  = showPwState[0];  var setShowPw  = showPwState[1];
  var loadingState = useState(false);   var loading = loadingState[0]; var setLoading = loadingState[1];

  function handleRegister() {
    if (!clinicN.trim() || !fullN.trim() || !email.trim() || pass.length < 6) {
      setError(isAr ? "من فضلك أدخل اسم العيادة والاسم والبريد وكلمة مرور (6 أحرف على الأقل)." : "Please fill clinic name, full name, email, and password (min 6 chars).");
      return;
    }
    setLoading(true);
    setError("");
    apiFetch('/register', {
      method: 'POST',
      body: JSON.stringify({
        clinicName: clinicN.trim(),
        name: fullN.trim(),
        email: email.trim().toLowerCase(),
        password: pass,
        currency: getCurrency()
      })
    })
    .then(function(data) {
      setLoading(false);
      localStorage.setItem('claramed_token', data.token);
      localStorage.setItem('claramed_user', JSON.stringify(data.user));
      if (data.clinic) localStorage.setItem('claramed_clinic', JSON.stringify(data.clinic));
      onLogin(data.user);
    })
    .catch(function(err) {
      setLoading(false);
      setError(err.error || (isAr ? "تعذر إنشاء العيادة." : "Could not create clinic account."));
    });
  }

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
      setError(err.error || (isAr ? "بيانات الدخول غير صحيحة." : "Invalid email or password."));
    });
  }

  function handleKeyDown(e) {
    if (e.key === "Enter") handleLogin();
  }

  var demoClinics = [
    {
      name: isAr ? "مركز الأسنان" : "Dental Center",
      code: "EGP",
      accounts: [
        { role: isAr ? "مدير" : "Admin",     email: "dental_admin@clara.com", pass: "admin123" },
        { role: isAr ? "طبيب" : "Doctor",    email: "dental_doc@clara.com",   pass: "doctor123" },
        { role: isAr ? "استقبال" : "Desk",   email: "dental_rec@clara.com",   pass: "reception123" }
      ]
    },
    {
      name: isAr ? "عيادة الأطفال" : "Pediatric Clinic",
      code: "USD",
      accounts: [
        { role: isAr ? "مدير" : "Admin",     email: "peds_admin@clara.com",   pass: "admin123" },
        { role: isAr ? "طبيب" : "Doctor",    email: "peds_doc@clara.com",     pass: "doctor123" },
        { role: isAr ? "استقبال" : "Desk",   email: "peds_rec@clara.com",     pass: "reception123" }
      ]
    },
    {
      name: isAr ? "عيادة القلب" : "Cardiology Clinic",
      code: "SAR",
      accounts: [
        { role: isAr ? "مدير" : "Admin",     email: "cardio_admin@clara.com", pass: "admin123" },
        { role: isAr ? "طبيب" : "Doctor",    email: "cardio_doc@clara.com",   pass: "doctor123" },
        { role: isAr ? "استقبال" : "Desk",   email: "cardio_rec@clara.com",   pass: "reception123" }
      ]
    }
  ];

  var inputStyle = {
    width: "100%", height: 42, padding: "0 13px", borderRadius: 8,
    border: "1px solid " + C.borderDark, fontSize: 14, color: C.text, background: C.surfaceAlt
  };

  return h('div', {
    className: "login-split",
    style: { minHeight: "100vh", display: "grid", gridTemplateColumns: "1fr 1.1fr", background: C.bg }
  },
    // ── LEFT: CLEAN AUTH COLUMN
    h('div', {
      style: {
        display: "flex", flexDirection: "column", justifyContent: "space-between",
        padding: "28px 48px", background: C.card
      }
    },
      // Top bar
      h('div', { style: { display: "flex", alignItems: "center", justifyContent: "space-between" } },
        h('div', { style: { display: "flex", alignItems: "center", gap: 10 } },
          h(BrandMark, { size: 30 }),
          h('span', { style: { fontWeight: 700, fontSize: 16, color: C.text, letterSpacing: "-0.02em" } }, "ClaraMed")
        ),
        h('button', {
          type: "button",
          className: "nav-btn",
          onClick: function() { setLanguage(isAr ? 'en' : 'ar'); },
          style: {
            display: "inline-flex", alignItems: "center", gap: 6,
            background: C.surfaceAlt, border: "1px solid " + C.border, color: C.textMid,
            cursor: "pointer", fontSize: 12.5, fontWeight: 500, padding: "5px 11px", borderRadius: 7
          }
        }, h(Icon, { name: "globe", size: 13, color: C.textLight }), t("changeLang"))
      ),

      // Centered Form
      h('div', { style: { width: "100%", maxWidth: 390, margin: "24px auto" } },
        // Segmented Sign In / Create Clinic Toggle
        h('div', {
          style: {
            display: "grid", gridTemplateColumns: "1fr 1fr", gap: 4, padding: 3,
            background: "var(--seg-bg)", borderRadius: 9, border: "1px solid " + C.border, marginBottom: 22
          }
        },
          h('button', {
            type: "button", onClick: function(){ setMode("login"); setError(""); },
            style: {
              padding: "7px 10px", borderRadius: 7, fontSize: 13, fontWeight: mode === "login" ? 600 : 500,
              border: "none", cursor: "pointer",
              background: mode === "login" ? C.card : "transparent",
              color: mode === "login" ? C.text : C.textMid
            }
          }, isAr ? "تسجيل الدخول" : "Sign In"),
          h('button', {
            type: "button", onClick: function(){ setMode("register"); setError(""); },
            style: {
              padding: "7px 10px", borderRadius: 7, fontSize: 13, fontWeight: mode === "register" ? 600 : 500,
              border: "none", cursor: "pointer",
              background: mode === "register" ? C.card : "transparent",
              color: mode === "register" ? C.text : C.textMid
            }
          }, isAr ? "إنشاء عيادة جديدة" : "Create Clinic")
        ),

        h('h1', { style: { fontSize: 24, fontWeight: 700, color: C.text, letterSpacing: "-0.03em", marginBottom: 6 } },
          mode === "register"
            ? (isAr ? "ابدأ عيادتك على ClaraMed" : "Create your clinic workspace")
            : (isAr ? "تسجيل الدخول للعيادة" : "Sign in to ClaraMed")
        ),
        h('p', { style: { fontSize: 13.5, color: C.textLight, marginBottom: 22 } },
          mode === "register"
            ? (isAr ? "مساحة معزولة بالكامل على قاعدة بيانات Cloudflare D1 خلال ثوانٍ." : "Launch an isolated clinic database on Cloudflare D1 in seconds.")
            : (isAr ? "أدخل بيانات حسابك للوصول إلى لوحة إدارة العيادة." : "Enter your credentials to access your clinical workspace.")
        ),

        mode === "register" ? h(Fragment, null,
          h('div', { style: { marginBottom: 12 } },
            h('label', { style: { display: "block", fontSize: 12.5, fontWeight: 600, color: C.text, marginBottom: 6 } }, isAr ? "اسم العيادة" : "Clinic Name"),
            h('input', { value: clinicN, placeholder: isAr ? "مثال: عيادة النور التخصصية" : "e.g. Al-Noor Medical Center", onChange: function(e){ setClinicN(e.target.value); setError(""); }, style: inputStyle })
          ),
          h('div', { style: { marginBottom: 12 } },
            h('label', { style: { display: "block", fontSize: 12.5, fontWeight: 600, color: C.text, marginBottom: 6 } }, isAr ? "اسم المدير / الطبيب" : "Your Full Name"),
            h('input', { value: fullN, placeholder: isAr ? "د. محمد السيد" : "Dr. Mohamed Elsayid", onChange: function(e){ setFullN(e.target.value); setError(""); }, style: inputStyle })
          )
        ) : null,

        h('div', { style: { marginBottom: 14 } },
          h('label', { style: { display: "block", fontSize: 12.5, fontWeight: 600, color: C.text, marginBottom: 6 } }, t("email")),
          h('input', {
            type: "email", value: email, autoFocus: true,
            placeholder: "dental_admin@clara.com",
            onChange: function(e) { setEmail(e.target.value); setError(""); },
            onKeyDown: handleKeyDown,
            style: inputStyle
          })
        ),

        h('div', { style: { marginBottom: 18 } },
          h('label', { style: { display: "block", fontSize: 12.5, fontWeight: 600, color: C.text, marginBottom: 6 } }, t("password")),
          h('div', { style: { position: "relative" } },
            h('input', {
              type: showPw ? "text" : "password", value: pass,
              placeholder: t("enterPassword"),
              onChange: function(e) { setPass(e.target.value); setError(""); },
              onKeyDown: handleKeyDown,
              style: Object.assign({}, inputStyle, { paddingRight: isAr ? 13 : 40, paddingLeft: isAr ? 40 : 13 })
            }),
            h('button', {
              type: "button",
              onClick: function() { setShowPw(!showPw); },
              style: {
                position: "absolute", right: isAr ? "auto" : 10, left: isAr ? 10 : "auto",
                top: "50%", transform: "translateY(-50%)",
                background: "none", border: "none", cursor: "pointer", color: C.textLight, padding: 4
              }
            }, h(Icon, { name: showPw ? "eyeOff" : "eye", size: 16, color: C.textLight }))
          )
        ),

        error ? h('div', {
          style: {
            background: "#fff1f2", color: "#be123c", border: "1px solid #fecdd3",
            borderRadius: 8, padding: "9px 12px", fontSize: 12.5, fontWeight: 500, marginBottom: 16
          }
        }, error) : null,

        h(Btn, {
          onClick: function() { if (mode === "register") handleRegister(); else handleLogin(); },
          disabled: loading,
          style: { width: "100%", height: 42, fontSize: 14 }
        }, loading ? t("loading") : (mode === "register" ? (isAr ? "إنشاء العيادة الآن" : "Create Clinic Workspace") : t("signIn"))),

        // Understated Demo Workspaces
        h('div', { style: { marginTop: 28, paddingTop: 20, borderTop: "1px solid " + C.border } },
          h('div', { style: { fontSize: 11.5, fontWeight: 600, color: C.textLight, marginBottom: 10 } },
            isAr ? "دخول سريع لحسابات التجربة" : "Quick access · Demo workspaces"
          ),
          h('div', { style: { display: "flex", flexDirection: "column", gap: 7 } },
            demoClinics.map(function(cl, idx) {
              return h('div', {
                key: idx,
                style: {
                  display: "flex", alignItems: "center", justifyContent: "space-between",
                  padding: "8px 10px", borderRadius: 8, border: "1px solid " + C.border, background: C.surfaceAlt
                }
              },
                h('div', { style: { display: "flex", alignItems: "center", gap: 8 } },
                  h('span', { style: { fontSize: 12.5, fontWeight: 600, color: C.text } }, cl.name),
                  h('span', { style: { fontSize: 10.5, color: C.textLight, fontWeight: 600 } }, cl.code)
                ),
                h('div', { style: { display: "flex", gap: 4 } },
                  cl.accounts.map(function(acc, aIdx) {
                    return h('button', {
                      key: aIdx,
                      type: "button",
                      className: "nav-btn",
                      onClick: function() { setEmail(acc.email); setPass(acc.pass); handleLogin(acc.email, acc.pass); },
                      style: {
                        background: C.card, color: C.textMid, border: "1px solid " + C.borderDark,
                        borderRadius: 6, padding: "4px 8px", fontSize: 11.5, fontWeight: 600, cursor: "pointer"
                      }
                    }, acc.role);
                  })
                )
              );
            })
          )
        )
      ),

      // Footer
      h('div', { style: { fontSize: 12, color: "#94a3b8" } }, "ClaraMed Clinical Practice OS · 2026")
    ),

    // ── RIGHT: ARCHITECTURAL PRODUCT PREVIEW PANEL
    h('div', {
      className: "login-preview dot-grid",
      style: {
        backgroundColor: "#0f172a",
        padding: "56px 52px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        color: "#ffffff",
        borderLeft: isAr ? "none" : "1px solid #1e293b",
        borderRight: isAr ? "1px solid #1e293b" : "none"
      }
    },
      h('div', { style: { maxWidth: 480, margin: "0 auto", width: "100%" } },
        h('div', { style: { fontSize: 12, fontWeight: 600, color: "#5eead4", letterSpacing: "0.06em", textTransform: "uppercase", marginBottom: 12 } },
          isAr ? "منصة إدارة العيادات" : "Clinical Operations"
        ),
        h('h2', { style: { fontSize: 30, fontWeight: 700, letterSpacing: "-0.03em", lineHeight: 1.2, marginBottom: 14 } },
          isAr ? "كل تفاصيل عيادتك في مكان واحد واضح وسريع." : "Built for clinics that value precision and calm workflows."
        ),
        h('p', { style: { fontSize: 14.5, color: "#94a3b8", lineHeight: 1.65, marginBottom: 32 } },
          isAr
            ? "إدارة المواعيد لـ 4 شهور قادمة، متابعة أداء الأطباء، وسجلات المرضى معزولة بالكامل لكل عيادة."
            : "Manage multi-month schedules, clinician utilization, and isolated tenant records from one unified workspace."
        ),

        // Realistic Minimalist UI Preview Card (No emojis, pure SVG chart)
        h('div', {
          style: {
            background: "#1e293b", border: "1px solid #334155", borderRadius: 14,
            padding: "20px 22px", boxShadow: "0 20px 50px rgba(0, 0, 0, 0.35)"
          }
        },
          h('div', { style: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 } },
            h('div', null,
              h('div', { style: { fontSize: 11.5, color: "#94a3b8", fontWeight: 500 } }, isAr ? "توقعات 4 شهور قادمة" : "4-Month Scheduled Pipeline"),
              h('div', { className: "tabular", style: { fontSize: 22, fontWeight: 700, color: "#ffffff", marginTop: 2 } }, "2,682,050 EGP")
            ),
            h('span', { style: { fontSize: 11.5, fontWeight: 600, color: "#5eead4", background: "rgba(15, 118, 110, 0.25)", padding: "4px 9px", borderRadius: 6 } },
              "248 " + (isAr ? "موعد" : "bookings")
            )
          ),
          // Clean SVG sparkline bars
          h('svg', { viewBox: "0 0 360 80", style: { width: "100%", height: "auto", display: "block" } },
            [52, 68, 60, 74, 42, 66, 72, 58, 70, 64, 78, 54].map(function(val, i) {
              return h('rect', {
                key: i, x: i * 30 + 4, y: 80 - val, width: 18, height: val, rx: 3,
                fill: i < 4 ? "#0d9488" : "#334155"
              });
            })
          ),
          h('div', { style: { display: "flex", justifyContent: "space-between", marginTop: 14, paddingTop: 12, borderTop: "1px solid #334155", fontSize: 12, color: "#94a3b8" } },
            h('span', null, "Dec 2026 – Apr 2027"),
            h('span', { style: { color: "#e2e8f0", fontWeight: 600 } }, "Cloudflare D1")
          )
        )
      )
    )
  );
}
