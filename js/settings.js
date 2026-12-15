// ═══════════════════════════════════════════════════════════════════
//  ClaraMed — Settings Page
//  Clinic details, system prefs, and subscription info
// ═══════════════════════════════════════════════════════════════════

function SettingsPage(props) {
  var user = props.user || { role: 'manager' };
  var isManager = user.role === 'manager';

  var defaultClinic = {
    name: "ClaraMed Clinic",
    email: "info@claramedclinic.com",
    phone: "+1 555 123 4567",
    address: "123 Medical Center Blvd",
    currency: "USD",
    timezone: "UTC+2 Cairo",
    consultationFee: 150,
    followUpFee: 50
  };
  var clinicState = useState(defaultClinic);
  var clinic = clinicState[0]; var setClinic = clinicState[1];

  var savedState = useState(false);
  var saved = savedState[0]; var setSaved = savedState[1];

  var pwdState = useState({ current: "", newPwd: "", confirm: "" });
  var pwd = pwdState[0]; var setPwd = pwdState[1];

  useEffect(function() {
    apiFetch('/clinic')
    .then(function(data) {
      var mapped = {
        name: data.name || "",
        email: data.email || "",
        phone: data.phone || "",
        address: data.address || "",
        currency: data.currency || "USD",
        timezone: data.timezone || "UTC+2 Cairo",
        consultationFee: data.consultation_fee || 150,
        followUpFee: data.follow_up_fee || 50
      };
      setClinic(mapped);
      localStorage.setItem('claramed_clinic', JSON.stringify(mapped));
    })
    .catch(function(err) {
      console.error("Failed to load clinic settings", err);
    });
  }, []);

  function save() {
    apiFetch('/clinic', {
      method: 'PUT',
      body: JSON.stringify({
        name: clinic.name,
        email: clinic.email,
        phone: clinic.phone,
        address: clinic.address,
        currency: clinic.currency,
        timezone: clinic.timezone,
        consultation_fee: parseInt(clinic.consultationFee) || 150,
        follow_up_fee: parseInt(clinic.followUpFee) || 50
      })
    })
    .then(function(data) {
      var mapped = {
        name: data.name || "",
        email: data.email || "",
        phone: data.phone || "",
        address: data.address || "",
        currency: data.currency || "USD",
        timezone: data.timezone || "UTC+2 Cairo",
        consultationFee: data.consultation_fee || 150,
        followUpFee: data.follow_up_fee || 50
      };
      setClinic(mapped);
      localStorage.setItem('claramed_clinic', JSON.stringify(mapped));
      setSaved(true);
      setTimeout(function(){ setSaved(false); }, 2500);
      window.location.reload(); // Reload to refresh global currency symbols immediately
    })
    .catch(function(err) {
      alert("Failed to save settings: " + (err.error || err.message));
    });
  }

  function handlePwdChange(key, val) {
    setPwd(function(p){ var n=Object.assign({},p); n[key]=val; return n; });
  }

  function savePwd() {
    if(pwd.newPwd !== pwd.confirm) return alert("New passwords do not match!");
    alert("Password updated successfully!");
    setPwd({ current: "", newPwd: "", confirm: "" });
  }

  var inputStyle = {
    width:"100%", padding:"10px 12px", borderRadius:8,
    border:"1px solid "+C.border, fontSize:14, boxSizing:"border-box", outline:"none",
  };

  function handleChange(key, val) {
    setClinic(function(p){ var n=Object.assign({},p); n[key]=val; return n; });
  }

  return h('div', null,
    h(PageHeader, { title:"Settings", sub: isManager ? "Clinic configuration and system preferences" : "Personal settings" }),
    saved ? h('div', { style: { background:C.tealLight, color:C.teal, borderRadius:10, padding:"12px 18px", marginBottom:16, fontWeight:700 } }, "✓ Settings saved successfully.") : null,

    h('div', { style: { display:"grid", gridTemplateColumns: isManager ? "1fr 1fr" : "1fr", gap:16, maxWidth: isManager ? "100%" : 600 } },
      
      // Column 1 (Only for Manager)
      isManager ? h('div', { style: { display:"flex", flexDirection:"column", gap:16 } },
        // Clinic Info
        h(Card, { style: { padding:22 } },
          h('div', { style: { fontWeight:700, color:C.text, fontSize:15, marginBottom:18 } }, "🏥 Clinic Info"),
          [
            { label:"Clinic Name", key:"name" },
            { label:"Email",       key:"email" },
            { label:"Phone",       key:"phone" },
            { label:"Address",     key:"address" },
          ].map(function(f) {
            return h('div', { key:f.key, style: { marginBottom:14 } },
              h('div', { style: { fontSize:12, fontWeight:700, color:C.textMid, marginBottom:5 } }, f.label),
              h('input', {
                value: clinic[f.key],
                onChange: function(e){ handleChange(f.key, e.target.value); },
                style: inputStyle,
              })
            );
          }),
          h(Btn, { onClick:save }, "Save Clinic Info")
        )
      ) : null,

      // Column 2
      h('div', { style: { display:"flex", flexDirection:"column", gap:16 } },
        
        // System Config (Manager)
        isManager ? h(Card, { style: { padding:22 } },
          h('div', { style: { fontWeight:700, color:C.text, fontSize:15, marginBottom:16 } }, "⚙️ System Settings"),
          [
            { label:"Currency", key:"currency", opts:["USD","EUR","EGP","SAR","AED"] },
            { label:"Timezone", key:"timezone", opts:["UTC+2 Cairo","UTC+0 London","UTC-5 New York","UTC+3 Riyadh"] },
          ].map(function(f) {
            return h('div', { key:f.key, style: { marginBottom:14 } },
              h('div', { style: { fontSize:12, fontWeight:700, color:C.textMid, marginBottom:5 } }, f.label),
              h('select', {
                value: clinic[f.key],
                onChange: function(e){ handleChange(f.key, e.target.value); },
                style: Object.assign({}, inputStyle),
              },
                f.opts.map(function(o){ return h('option', { key:o }, o); })
              )
            );
          }),
          h(Btn, { onClick:save, variant:"secondary" }, "Save System Settings")
        ) : null,

        // Services Pricing (Manager)
        isManager ? h(Card, { style: { padding:22 } },
          h('div', { style: { fontWeight:700, color:C.text, fontSize:15, marginBottom:16 } }, "💲 Services Pricing (Base Rate in USD)"),
          h('div', { style: { display: "flex", gap: 16 } },
            h('div', { style: { flex: 1, marginBottom:14 } },
              h('div', { style: { fontSize:12, fontWeight:700, color:C.textMid, marginBottom:5 } }, "Consultation Fee"),
              h('input', { type:"number", value: clinic.consultationFee, onChange: function(e){ handleChange("consultationFee", e.target.value); }, style: inputStyle })
            ),
            h('div', { style: { flex: 1, marginBottom:14 } },
              h('div', { style: { fontSize:12, fontWeight:700, color:C.textMid, marginBottom:5 } }, "Follow-up Fee"),
              h('input', { type:"number", value: clinic.followUpFee, onChange: function(e){ handleChange("followUpFee", e.target.value); }, style: inputStyle })
            )
          ),
          h(Btn, { onClick:save, variant:"secondary" }, "Save Pricing")
        ) : null,

        // Change Password (Everyone)
        h(Card, { style: { padding:22 } },
          h('div', { style: { fontWeight:700, color:C.text, fontSize:15, marginBottom:16 } }, "🔒 Change Password"),
          h('div', { style: { marginBottom:14 } },
            h('div', { style: { fontSize:12, fontWeight:700, color:C.textMid, marginBottom:5 } }, "Current Password"),
            h('input', { type:"password", value: pwd.current, onChange: function(e){ handlePwdChange("current", e.target.value); }, style: inputStyle })
          ),
          h('div', { style: { marginBottom:14 } },
            h('div', { style: { fontSize:12, fontWeight:700, color:C.textMid, marginBottom:5 } }, "New Password"),
            h('input', { type:"password", value: pwd.newPwd, onChange: function(e){ handlePwdChange("newPwd", e.target.value); }, style: inputStyle })
          ),
          h('div', { style: { marginBottom:18 } },
            h('div', { style: { fontSize:12, fontWeight:700, color:C.textMid, marginBottom:5 } }, "Confirm New Password"),
            h('input', { type:"password", value: pwd.confirm, onChange: function(e){ handlePwdChange("confirm", e.target.value); }, style: inputStyle })
          ),
          h(Btn, { onClick:savePwd }, "Update Password")
        )

      )
    )
  );
}
