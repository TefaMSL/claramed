// ═══════════════════════════════════════════════════════════════════
//  ClaraMed — Login Page
//  Features: Standard SaaS Email & Password login
// ═══════════════════════════════════════════════════════════════════

function Login(props) {
  var onLogin = props.onLogin;

  var emailState  = useState("");      var email   = emailState[0];   var setEmail   = emailState[1];
  var passState   = useState("");      var pass    = passState[0];    var setPass    = passState[1];
  var errorState  = useState("");      var error   = errorState[0];   var setError   = errorState[1];
  var showPwState = useState(false);   var showPw  = showPwState[0];  var setShowPw  = showPwState[1];

  var loadingState = useState(false); var loading = loadingState[0]; var setLoading = loadingState[1];

  function handleLogin(optEmail, optPass) {
    var finalEmail = typeof optEmail === "string" ? optEmail : email;
    var finalPass = typeof optPass === "string" ? optPass : pass;
    if (!finalEmail || !finalPass) { setError("Please enter both email and password."); return; }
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
      setError(err.error || "Login failed. Please check your credentials.");
    });
  }

  function handleKeyDown(e) {
    if (e.key === "Enter") handleLogin();
  }

  // ── Outer wrapper (gradient background)
  return h('div', {
    style: {
      minHeight: "100vh",
      background: "linear-gradient(135deg, #0b2a3d 0%, #0d6e5a 100%)",
      display: "flex", alignItems: "center", justifyContent: "center",
      flexDirection: "column", padding: "20px"
    }
  },

    // ── Login card
    h('div', {
      style: {
        background: "#fff", borderRadius: 16, padding: "26px 30px",
        width: 420, boxShadow: "0 20px 60px rgba(0,0,0,0.25)",
      }
    },

      // Language Switcher
      h('div', { style: { display: "flex", justifyContent: "flex-end", marginBottom: -6 } },
        h('button', {
          type: "button",
          onClick: function() { setLanguage((localStorage.getItem('claramed_lang') || 'en') === 'ar' ? 'en' : 'ar'); },
          style: {
            background: "none", border: "none", color: C.teal, cursor: "pointer",
            fontSize: 12, fontWeight: 700, fontFamily: "inherit"
          }
        }, "🌐 " + t("changeLang"))
      ),

      // Header
      h('div', { style: { textAlign:"center", marginBottom:18 } },
        h('div', { style: { fontSize:34, marginBottom:6 } }, "🏥"),
        h('div', { style: { fontSize:22, fontWeight:800, color:C.text, letterSpacing:"-0.5px" } }, "ClaraMed"),
        h('div', { style: { color:C.textLight, fontSize:12, marginTop:2 } }, t("practiceManagement")),
      ),

      // ── Email Field
      h('div', { style: { marginBottom:12 } },
        h('div', {
          style: { fontSize:10, fontWeight:700, color:C.textMid, textTransform:"uppercase", letterSpacing:"0.6px", marginBottom:4 }
        }, t("email")),
        h('input', {
          type:        "email",
          value:       email,
          autoFocus:   true,
          placeholder: "e.g. admin@claramedclinic.com",
          onChange:    function(e) { setEmail(e.target.value); setError(""); },
          onKeyDown:   handleKeyDown,
          style: {
            width:"100%", padding:"9px 12px",
            borderRadius:8, fontSize:14, boxSizing:"border-box",
            border: "2px solid " + (error && !email ? C.red : C.border),
            outline:"none", transition:"border-color 0.15s",
          },
          onFocus: function(e) { e.target.style.borderColor = C.teal; },
          onBlur:  function(e) { if (!error) e.target.style.borderColor = C.border; },
        })
      ),

      // ── Password Field
      h('div', { style: { marginBottom:12 } },
        h('div', {
          style: { fontSize:10, fontWeight:700, color:C.textMid, textTransform:"uppercase", letterSpacing:"0.6px", marginBottom:4 }
        }, t("password")),
        h('div', { style: { position:"relative" } },
          h('input', {
            type:        showPw ? "text" : "password",
            value:       pass,
            placeholder: t("enterPassword"),
            onChange:    function(e) { setPass(e.target.value); setError(""); },
            onKeyDown:   handleKeyDown,
            style: {
              width:"100%", padding:"9px 36px 9px 12px",
              borderRadius:8, fontSize:14, boxSizing:"border-box",
              border: "2px solid " + (error && email ? C.red : C.border),
              outline:"none", transition:"border-color 0.15s",
            },
            onFocus: function(e) { e.target.style.borderColor = C.teal; },
            onBlur:  function(e) { if (!error) e.target.style.borderColor = C.border; },
          }),
          h('button', {
            type: "button",
            onClick: function() { setShowPw(!showPw); },
            style: {
              position:"absolute", right:10, top:"50%", transform:"translateY(-50%)",
              background:"none", border:"none", cursor:"pointer", fontSize:14,
              color:C.textLight, padding:"2px",
            },
          }, showPw ? "🙈" : "👁️"),
        ),
        error ? h('div', { style: { color:C.red, fontSize:12, marginTop:6, fontWeight:600 } }, "⚠ " + error) : null,
      ),

      // ── Sign In button
      h('button', {
        onClick:  handleLogin,
        disabled: loading,
        style: {
          width:"100%", padding:"11px", borderRadius:9,
          background: loading ? C.textLight : C.teal, color: "#fff",
          border:"none", fontWeight:800, fontSize:14,
          cursor: loading ? "default" : "pointer", transition:"all 0.2s", marginTop: 4,
        },
        onMouseOver: function(e) { if(!loading) e.currentTarget.style.background = C.tealMid; },
        onMouseOut:  function(e) { if(!loading) e.currentTarget.style.background = C.teal;    },
      }, loading ? t("loading") : (localStorage.getItem('claramed_lang') === 'ar' ? "تسجيل الدخول ←" : "Sign In →"))
    ),

    // ── Demo Hint with Multi-clinic Autofill (Outside Card)
    h('div', {
      style: {
        marginTop:12, padding:"12px 16px",
        background: "rgba(255, 255, 255, 0.08)",
        backdropFilter: "blur(12px)",
        borderRadius: 12, width: 420,
        boxSizing: "border-box",
        fontSize:12, color: "#e2e8f0", textAlign:"left",
        border:"1px solid rgba(255, 255, 255, 0.15)",
        boxShadow: "0 10px 30px rgba(0,0,0,0.1)"
      }
    }, 
      h('div', {style:{fontWeight:800, marginBottom:8, color:"#fff", display:"flex", alignItems:"center", gap:6, fontSize: 12}}, "💡 " + t("demoAccounts")),
      [
        {
          clinic: "🦷 Dental Center",
          users: [
            { label: "Admin", email: "dental_admin@clara.com", pass: "admin123", color: "#e9d5ff" },
            { label: "Doctor", email: "dental_doc@clara.com", pass: "doctor123", color: "#ccfbf1" },
            { label: "Reception", email: "dental_rec@clara.com", pass: "reception123", color: "#ffedd5" }
          ]
        },
        {
          clinic: "👶 Pediatric Clinic",
          users: [
            { label: "Admin", email: "peds_admin@clara.com", pass: "admin123", color: "#e9d5ff" },
            { label: "Doctor", email: "peds_doc@clara.com", pass: "doctor123", color: "#ccfbf1" },
            { label: "Reception", email: "peds_rec@clara.com", pass: "reception123", color: "#ffedd5" }
          ]
        },
        {
          clinic: "🫀 Cardiology Clinic",
          users: [
            { label: "Admin", email: "cardio_admin@clara.com", pass: "admin123", color: "#e9d5ff" },
            { label: "Doctor", email: "cardio_doc@clara.com", pass: "doctor123", color: "#ccfbf1" },
            { label: "Reception", email: "cardio_rec@clara.com", pass: "reception123", color: "#ffedd5" }
          ]
        }
      ].map(function(group, gIdx) {
        var isRtl = (localStorage.getItem('claramed_lang') || 'en') === 'ar';
        return h('div', { key: gIdx, style: { display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 6 } },
          h('div', { style: { fontWeight: 700, fontSize: 11, color: "rgba(255, 255, 255, 0.7)", width: 140 } }, group.clinic),
          h('div', { style: { display: "flex", gap: 6, flex: 1 } },
            group.users.map(function(u, uIdx) {
              return h('button', {
                key: uIdx,
                type: "button",
                onClick: function() {
                  setEmail(u.email);
                  setPass(u.pass);
                  setError("");
                  handleLogin(u.email, u.pass);
                },
                style: {
                  flex: 1, padding: "5px 2px", borderRadius: 6,
                  border: "1px solid rgba(255, 255, 255, 0.1)", 
                  background: "rgba(255, 255, 255, 0.1)",
                  fontSize: 10, fontWeight: 700, cursor: "pointer",
                  color: u.color, transition: "all 0.15s",
                  textAlign: "center"
                },
                onMouseOver: function(e) { e.currentTarget.style.background = "rgba(255, 255, 255, 0.2)"; },
                onMouseOut: function(e) { e.currentTarget.style.background = "rgba(255, 255, 255, 0.1)"; }
              }, u.label);
            })
          )
        );
      })
    )
  );
}
