// ═══════════════════════════════════════════════════════════════════
//  ClaraMed — Clinic Settings (Live D1 Sync)
// ═══════════════════════════════════════════════════════════════════

function SettingsPage() {
  var isAr = (localStorage.getItem('claramed_lang') || 'en') === 'ar';

  var formSt = useState({
    name: "", email: "", phone: "", address: "",
    currency: getCurrency(), timezone: "UTC+2 Cairo",
    consultation_fee: 250, follow_up_fee: 100
  });
  var form = formSt[0]; var setForm = formSt[1];
  var toastSt = useState(""); var toast = toastSt[0]; var setToast = toastSt[1];

  useEffect(function() {
    apiFetch('/clinic').then(function(data) {
      if (data && data.name) {
        setForm({
          name: data.name || "",
          email: data.email || "",
          phone: data.phone || "",
          address: data.address || "",
          currency: getCurrency(),
          timezone: data.timezone || "UTC+2 Cairo",
          consultation_fee: data.consultation_fee || 250,
          follow_up_fee: data.follow_up_fee || 100
        });
      }
    }).catch(function(){});
  }, []);

  function saveSettings() {
    apiFetch('/clinic', {
      method: 'PUT',
      body: JSON.stringify(form)
    })
    .then(function(updated) {
      if (updated) localStorage.setItem('claramed_clinic', JSON.stringify(updated));
      setCurrency(form.currency);
      setToast(t("saveSuccess"));
      setTimeout(function(){ setToast(""); }, 2500);
    })
    .catch(function() {
      setToast(t("saveFailed"));
      setTimeout(function(){ setToast(""); }, 2500);
    });
  }

  var inputStyle = {
    width: "100%", height: 38, padding: "0 12px", borderRadius: 8,
    border: "1px solid " + C.borderDark, fontSize: 13.5, background: C.surfaceAlt, color: C.text
  };
  var labelStyle = { display: "block", fontSize: 12, fontWeight: 600, color: C.textMid, marginBottom: 6 };

  return h('div', { className: "fade-in" },
    toast ? h('div', { style: { background: C.tealLight, color: C.teal, border: "1px solid " + C.border, borderRadius: 8, padding: "10px 14px", marginBottom: 16, fontWeight: 600, fontSize: 13 } }, toast) : null,

    h(PageHeader, {
      title: t("clinicSettings"),
      sub:   isAr ? "تحديث بيانات العيادة وأسعار الكشف مباشرة على Cloudflare D1" : "Update clinic profile and default fees synced to Cloudflare D1",
      action: h(Btn, { onClick: saveSettings }, t("saveChanges"))
    }),

    h(Card, { style: { padding: 24, maxWidth: 760 } },
      h('div', { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 } },
        h('div', null,
          h('label', { style: labelStyle }, t("clinicName")),
          h('input', { value: form.name, onChange: function(e){ setForm(Object.assign({}, form, { name: e.target.value })); }, style: inputStyle })
        ),
        h('div', null,
          h('label', { style: labelStyle }, t("email")),
          h('input', { value: form.email, onChange: function(e){ setForm(Object.assign({}, form, { email: e.target.value })); }, style: inputStyle })
        ),
        h('div', null,
          h('label', { style: labelStyle }, t("phone")),
          h('input', { value: form.phone, onChange: function(e){ setForm(Object.assign({}, form, { phone: e.target.value })); }, style: inputStyle })
        ),
        h('div', null,
          h('label', { style: labelStyle }, t("currency")),
          h('select', { value: form.currency, onChange: function(e){ setForm(Object.assign({}, form, { currency: e.target.value })); }, style: inputStyle },
            h('option', { value: "USD" }, "USD ($)"),
            h('option', { value: "EGP" }, "EGP"),
            h('option', { value: "SAR" }, "SAR"),
            h('option', { value: "AED" }, "AED"),
            h('option', { value: "EUR" }, "EUR (€)")
          )
        ),
        h('div', { style: { gridColumn: "1 / -1" } },
          h('label', { style: labelStyle }, isAr ? "العنوان" : "Address"),
          h('input', { value: form.address, onChange: function(e){ setForm(Object.assign({}, form, { address: e.target.value })); }, style: inputStyle })
        ),
        h('div', null,
          h('label', { style: labelStyle }, isAr ? "سعر الكشف الأساسي" : "Consultation Fee"),
          h('input', { type: "number", value: form.consultation_fee, onChange: function(e){ setForm(Object.assign({}, form, { consultation_fee: Number(e.target.value) })); }, style: inputStyle })
        ),
        h('div', null,
          h('label', { style: labelStyle }, isAr ? "سعر المتابعة" : "Follow-up Fee"),
          h('input', { type: "number", value: form.follow_up_fee, onChange: function(e){ setForm(Object.assign({}, form, { follow_up_fee: Number(e.target.value) })); }, style: inputStyle })
        )
      )
    )
  );
}
