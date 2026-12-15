// ═══════════════════════════════════════════════════════════════════
//  ClaraMed — Users & Access Management (Editorial Clinical SaaS)
// ═══════════════════════════════════════════════════════════════════

function UsersPage(props) {
  var isAr = (localStorage.getItem('claramed_lang') || 'en') === 'ar';

  var modalSt = useState(false); var showModal = modalSt[0]; var setShowModal = modalSt[1];
  var editSt  = useState(null);  var editId    = editSt[0];  var setEditId    = editSt[1];
  var toastSt = useState("");    var toast     = toastSt[0]; var setToast     = toastSt[1];
  var formSt  = useState({ name: "", email: "", role: "doctor", specialty: "", password: "" });
  var form    = formSt[0]; var setForm = formSt[1];

  function openNew() {
    setEditId(null);
    setForm({ name: "", email: "", role: "doctor", specialty: "", password: "" });
    setShowModal(true);
  }

  function openEdit(u) {
    setEditId(u.id);
    setForm({ name: u.name, email: u.email, role: u.role, specialty: u.specialty || "", password: "" });
    setShowModal(true);
  }

  function saveUser() {
    if (!form.name || !form.email) return;
    var url = editId ? '/users/' + editId : '/users';
    var method = editId ? 'PUT' : 'POST';
    apiFetch(url, { method: method, body: JSON.stringify(form) })
      .then(function() {
        setShowModal(false);
        setToast(editId ? t("userUpdated") : t("userAdded"));
        setTimeout(function(){ setToast(""); }, 2500);
        if (props.onReload) props.onReload();
      })
      .catch(function() {
        setToast(t("userFailed"));
        setTimeout(function(){ setToast(""); }, 2500);
      });
  }

  var inputStyle = {
    width: "100%", height: 38, padding: "0 12px", borderRadius: 8,
    border: "1px solid " + C.borderDark, fontSize: 13.5, background: C.card, color: C.text
  };

  return h('div', { className: "fade-in" },
    toast ? h('div', { style: { background: C.tealLight, color: C.teal, border: "1px solid " + C.border, borderRadius: 8, padding: "10px 14px", marginBottom: 16, fontWeight: 600, fontSize: 13 } }, toast) : null,

    h(PageHeader, {
      title: t("users"),
      sub:   (USERS || []).length + (isAr ? " مستخدم مسجل في العيادة" : " team members with clinic access"),
      action: h(Btn, { onClick: openNew }, h(Icon, { name: "plus", size: 14, color: "#fff" }), isAr ? "إضافة مستخدم" : "Add Member")
    }),

    h(Card, { style: { overflow: "hidden" } },
      h('div', {
        style: {
          padding: "10px 20px", background: C.surfaceAlt, borderBottom: "1px solid " + C.border,
          display: "grid", gridTemplateColumns: "1.6fr 1.8fr 1fr 1.2fr 80px", gap: 12,
          fontSize: 11, fontWeight: 600, color: C.textLight, textTransform: "uppercase"
        }
      },
        h('div', null, t("name")),
        h('div', null, t("email")),
        h('div', null, t("role")),
        h('div', null, t("specialty")),
        h('div', { style: { textAlign: isAr ? "left" : "right" } }, t("actions"))
      ),
      (USERS || []).map(function(u) {
        return h('div', {
          key: u.id, className: "row-hover",
          style: {
            padding: "12px 20px", borderBottom: "1px solid " + C.divider,
            display: "grid", gridTemplateColumns: "1.6fr 1.8fr 1fr 1.2fr 80px", gap: 12,
            alignItems: "center", fontSize: 13
          }
        },
          h('div', { style: { display: "flex", alignItems: "center", gap: 10, fontWeight: 600, color: C.text } },
            h('div', { style: { width: 30, height: 30, borderRadius: "50%", background: C.surfaceAlt, border: "1px solid " + C.border, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 700 } }, (u.name || "U").charAt(0)),
            u.name
          ),
          h('div', { style: { color: C.textMid } }, u.email),
          h('div', null, h('span', { style: { background: C.tealLight, color: C.teal, padding: "3px 9px", borderRadius: 6, fontSize: 12, fontWeight: 600 } }, t(u.role))),
          h('div', { style: { color: C.textLight } }, u.specialty || "—"),
          h('div', { style: { textAlign: isAr ? "left" : "right" } },
            h(Btn, { variant: "secondary", size: "sm", onClick: function(){ openEdit(u); } }, h(Icon, { name: "edit", size: 13 }))
          )
        );
      })
    ),

    showModal ? h('div', {
      style: { position: "fixed", inset: 0, background: "rgba(15, 23, 42, 0.55)", backdropFilter: "blur(3px)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 999, padding: 20 }
    },
      h('div', { className: "fade-in", style: { background: C.card, borderRadius: 12, border: "1px solid " + C.border, padding: 24, width: "100%", maxWidth: 420 } },
        h('div', { style: { fontSize: 17, fontWeight: 700, color: C.text, marginBottom: 16 } }, editId ? t("edit") : (isAr ? "إضافة عضو جديد" : "Add Team Member")),
        h('div', { style: { display: "flex", flexDirection: "column", gap: 11 } },
          h('input', { placeholder: t("name"), value: form.name, onChange: function(e){ setForm(Object.assign({}, form, { name: e.target.value })); }, style: inputStyle }),
          h('input', { placeholder: t("email"), value: form.email, onChange: function(e){ setForm(Object.assign({}, form, { email: e.target.value })); }, style: inputStyle }),
          h('select', { value: form.role, onChange: function(e){ setForm(Object.assign({}, form, { role: e.target.value })); }, style: inputStyle },
            h('option', { value: "doctor" },    t("doctorRole")),
            h('option', { value: "reception" }, t("reception")),
            h('option', { value: "manager" },   t("manager"))
          ),
          h('input', { placeholder: t("specialty"), value: form.specialty, onChange: function(e){ setForm(Object.assign({}, form, { specialty: e.target.value })); }, style: inputStyle }),
          h('input', { type: "password", placeholder: editId ? (isAr ? "كلمة مرور جديدة (اختياري)" : "New password (optional)") : t("password"), value: form.password, onChange: function(e){ setForm(Object.assign({}, form, { password: e.target.value })); }, style: inputStyle })
        ),
        h('div', { style: { display: "flex", justifyContent: "flex-end", gap: 8, marginTop: 18 } },
          h(Btn, { variant: "secondary", onClick: function(){ setShowModal(false); } }, t("cancel")),
          h(Btn, { onClick: saveUser }, t("save"))
        )
      )
    ) : null
  );
}
