// ═══════════════════════════════════════════════════════════════════
//  ClaraMed — Users Page
//  User list and Role permissions table with Add/Edit functionality
// ═══════════════════════════════════════════════════════════════════

function UsersPage(props) {
  var usersState = useState(USERS);
  var users      = usersState[0]; var setUsers = usersState[1];

  useEffect(function() {
    setUsers(USERS);
  }, [USERS]);

  var modalState = useState(false);
  var showModal  = modalState[0]; var setShowModal = modalState[1];

  var editUserState = useState(null);
  var editingUser   = editUserState[0]; var setEditingUser = editUserState[1];

  var formState = useState({ name: "", email: "", role: "doctor", specialty: "", password: "" });
  var form      = formState[0]; var setForm = formState[1];

  var toastState = useState("");
  var toast      = toastState[0]; var setToast = toastState[1];

  var roleColors = { manager:C.purple, reception:C.accent, doctor:C.teal };
  var roleLabels = { manager:"Manager", reception:"Reception", doctor:"Doctor" };

  function showToast(msg) {
    setToast(msg);
    setTimeout(function(){ setToast(""); }, 2500);
  }

  function openAdd() {
    setEditingUser(null);
    setForm({ name: "", email: "", role: "doctor", specialty: "", password: "" });
    setShowModal(true);
  }

  function openEdit(u) {
    setEditingUser(u);
    setForm({ name: u.name, email: u.email, role: u.role, specialty: u.specialty || "", password: "" });
    setShowModal(true);
  }

  function saveUser() {
    if (!form.name || !form.email) { showToast("Name and email are required!"); return; }
    
    if (editingUser) {
      // Edit existing
      apiFetch('/users/' + editingUser.id, {
        method: 'PUT',
        body: JSON.stringify(form)
      })
      .then(function() {
        showToast("✓ User updated successfully.");
        setShowModal(false);
        if (props.onReload) props.onReload();
      })
      .catch(function(err) {
        showToast("⚠ " + (err.error || "Failed to update user."));
      });
    } else {
      // Add new
      apiFetch('/users', {
        method: 'POST',
        body: JSON.stringify(form)
      })
      .then(function() {
        showToast("✓ New user added.");
        setShowModal(false);
        if (props.onReload) props.onReload();
      })
      .catch(function(err) {
        showToast("⚠ " + (err.error || "Failed to add user."));
      });
    }
  }

  var inputStyle = {
    width:"100%", padding:"10px 12px", borderRadius:8,
    border:"1px solid "+C.border, fontSize:14, boxSizing:"border-box", outline:"none",
  };

  return h('div', null,
    toast ? h('div', {
      style: {
        background: toast.startsWith("✓") ? C.tealLight : C.redLight,
        color:      toast.startsWith("✓") ? C.teal      : C.red,
        borderRadius:10, padding:"12px 18px", marginBottom:16, fontWeight:600,
      }
    }, toast) : null,

    h(PageHeader, {
      title:  "Users & Access",
      sub:    users.length + " users in system",
      action: h(Btn, { onClick: openAdd }, "+ Add User"),
    }),

    // Users Table
    h(Card, null,
      h('div', { style: { padding:"12px 20px", background:C.bg, borderRadius:"14px 14px 0 0", display:"grid", gridTemplateColumns:"2fr 2fr 1fr 1fr 80px", gap:12 } },
        ["Name","Email","Role","Status",""].map(function(hd, i) {
          return h('div', { key:i, style: { fontSize:11, fontWeight:700, color:C.textLight, textTransform:"uppercase" } }, hd);
        })
      ),
      users.map(function(u) {
        return h('div', { key:u.id, style: { display:"grid", gridTemplateColumns:"2fr 2fr 1fr 1fr 80px", gap:12, padding:"14px 20px", borderBottom:"1px solid "+C.bg, alignItems:"center" } },
          h('div', { style: { display:"flex", alignItems:"center", gap:10 } },
            h('div', { style: { width:36, height:36, borderRadius:"50%", background:(roleColors[u.role]||C.teal)+"22", color:roleColors[u.role]||C.teal, display:"flex", alignItems:"center", justifyContent:"center", fontWeight:800, fontSize:15 } }, u.avatar),
            h('div', null,
              h('div', { style: { fontWeight:700, color:C.text, fontSize:14 } }, u.name),
              h('div', { style: { color:C.textLight, fontSize:12 } }, u.specialty),
            )
          ),
          h('div', { style: { color:C.textMid, fontSize:13 } }, u.email),
          h('div', null,
            h('span', { style: { background:(roleColors[u.role]||C.teal)+"22", color:roleColors[u.role]||C.teal, borderRadius:6, padding:"4px 10px", fontSize:12, fontWeight:700, display:"inline-block" } }, roleLabels[u.role]||u.role)
          ),
          h('div', null,
            h('span', { style: { background:C.tealLight, color:C.teal, borderRadius:6, padding:"4px 10px", fontSize:12, fontWeight:700, display:"inline-block" } }, "● Active")
          ),
          h(Btn, { size:"sm", variant:"secondary", onClick: function(){ openEdit(u); } }, "Edit"),
        );
      })
    ),

    // Permissions Table
    h(Card, { style: { padding:22, marginTop:16 } },
      h('div', { style: { fontWeight:700, color:C.text, fontSize:15, marginBottom:16 } }, "Role Permissions"),
      h('div', { style: { display:"grid", gridTemplateColumns:"2fr 1fr 1fr 1fr", gap:12 } },
        h('div', { style: { fontSize:12, fontWeight:700, color:C.textLight, textTransform:"uppercase" } }, "Permission"),
        ["Manager","Reception","Doctor"].map(function(r) {
          return h('div', { key:r, style: { fontSize:12, fontWeight:700, color:C.textLight, textTransform:"uppercase", textAlign:"center" } }, r);
        }),
        [
          ["View All Appointments", true,  true,  false],
          ["View Revenue & Reports",true,  false, false],
          ["Manage Users",          true,  false, false],
          ["Write Prescriptions",   false, false, true ],
          ["View Patient Files",    true,  true,  true ],
          ["Edit Patient Info",     true,  true,  false],
          ["Settings",              true,  false, false],
        ].map(function(row, i) {
          var perm = row[0], vals = row.slice(1);
          return h(Fragment, { key:"p"+i },
            h('div', { style: { padding:"10px 0", borderTop:"1px solid "+C.bg, color:C.textMid, fontSize:14, gridColumn:"1" } }, perm),
            vals.map(function(v, j) {
              return h('div', { key:i+"-"+j, style: { padding:"10px 0", borderTop:"1px solid "+C.bg, textAlign:"center", fontSize:18 } }, v ? "✅" : "—");
            })
          );
        })
      )
    ),

    // ── Add/Edit Modal
    showModal ? h('div', {
      style: { position:"fixed", inset:0, background:"rgba(0,0,0,0.45)", zIndex:200, display:"flex", alignItems:"center", justifyContent:"center" }
    },
      h(Card, { style: { padding:28, width:400, boxShadow:"0 24px 60px rgba(0,0,0,0.2)" } },
        h('div', { style: { fontWeight:800, fontSize:17, color:C.text, marginBottom:22 } }, editingUser ? "Edit User" : "+ Add New User"),

        [
          { label:"Full Name", key:"name",     ph:"e.g. Dr. Ahmed" },
          { label:"Email",     key:"email",    ph:"email@clinic.com" },
          { label:"Password",  key:"password", ph:"Set a password" },
          { label:"Specialty / Title", key:"specialty", ph:"e.g. Cardiology" },
        ].map(function(f) {
          return h('div', { key:f.key, style: { marginBottom:14 } },
            h('div', { style: { fontSize:12, fontWeight:700, color:C.textMid, marginBottom:5 } }, f.label),
            h('input', {
              type: f.key === "password" ? "text" : "text",
              value: form[f.key],
              placeholder: f.ph,
              onChange: function(e){ var val = e.target.value; setForm(function(p){ var n=Object.assign({},p); n[f.key]=val; return n; }); },
              style: inputStyle,
            })
          );
        }),

        h('div', { style: { marginBottom:18 } },
          h('div', { style: { fontSize:12, fontWeight:700, color:C.textMid, marginBottom:5 } }, "Role"),
          h('select', {
            value: form.role,
            onChange: function(e){ var val = e.target.value; setForm(function(p){ var n=Object.assign({},p); n.role=val; return n; }); },
            style: Object.assign({}, inputStyle, { boxSizing:"border-box" }),
          },
            [{v:"doctor",l:"Doctor"}, {v:"reception",l:"Reception"}, {v:"manager",l:"Manager"}].map(function(o){ 
              return h('option', { key:o.v, value:o.v }, o.l); 
            })
          )
        ),

        h('div', { style: { display:"flex", gap:10, marginTop:6 } },
          h(Btn, { variant:"secondary", onClick: function(){ setShowModal(false); } }, "Cancel"),
          h(Btn, { onClick: saveUser }, "✓ Save User"),
        )
      )
    ) : null
  );
}
