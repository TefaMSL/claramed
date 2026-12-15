// ═══════════════════════════════════════════════════════════════════
//  ClaraMed — Clinic Expenses & Payroll Management (Live D1)
// ═══════════════════════════════════════════════════════════════════

var EXPENSE_CATS = {
  salaries:   { en: "Salaries & Payroll", ar: "المرتبات والأجور",     color: "#7c3aed", bg: "rgba(124, 58, 237, 0.14)" },
  rent:       { en: "Rent & Utilities",   ar: "إيجار وفواتير",        color: "#2563eb", bg: "rgba(37, 99, 235, 0.14)" },
  supplies:   { en: "Medical Supplies",   ar: "مستلزمات وخامات طبية", color: "#0d9488", bg: "rgba(13, 148, 136, 0.14)" },
  marketing:  { en: "Marketing & Ads",    ar: "تسويق وإعلانات",       color: "#d97706", bg: "rgba(217, 119, 6, 0.14)" },
  operations: { en: "Operations & Maint.",ar: "تشغيل وصيانة",         color: "#64748b", bg: "rgba(100, 116, 139, 0.16)" }
};

function ExpensesPage(props) {
  var isAr = (localStorage.getItem('claramed_lang') || 'en') === 'ar';

  var monthSt = useState("all");  var monthFilter = monthSt[0]; var setMonthFilter = monthSt[1];
  var catSt   = useState("all");  var catFilter   = catSt[0];   var setCatFilter   = catSt[1];
  var modalSt = useState(false);  var showModal   = modalSt[0]; var setShowModal   = modalSt[1];
  var toastSt = useState("");     var toast       = toastSt[0]; var setToast       = toastSt[1];
  var savingSt= useState(false);  var saving      = savingSt[0];var setSaving      = savingSt[1];

  var formSt = useState({ category: "salaries", title: "", amount: "", date: TODAY_STR, notes: "" });
  var form   = formSt[0]; var setForm = formSt[1];

  var expenses = ALL_EXPENSES || [];

  var filtered = expenses.filter(function(e) {
    if (monthFilter !== "all" && (!e.date || e.date.indexOf(monthFilter) !== 0)) return false;
    if (catFilter   !== "all" && e.category !== catFilter) return false;
    return true;
  });

  var totalFiltered  = filtered.reduce(function(s, e){ return s + (Number(e.amount) || 0); }, 0);
  var totalSalaries  = filtered.filter(function(e){ return e.category === "salaries"; }).reduce(function(s, e){ return s + (Number(e.amount) || 0); }, 0);
  var totalRentOps   = filtered.filter(function(e){ return e.category === "rent" || e.category === "operations"; }).reduce(function(s, e){ return s + (Number(e.amount) || 0); }, 0);
  var totalSupplies  = filtered.filter(function(e){ return e.category === "supplies" || e.category === "marketing"; }).reduce(function(s, e){ return s + (Number(e.amount) || 0); }, 0);

  function showToast(msg) {
    setToast(msg);
    setTimeout(function(){ setToast(""); }, 2600);
  }

  function addExpense() {
    if (!form.title.trim() || !form.amount) return;
    setSaving(true);
    apiFetch('/expenses', {
      method: 'POST',
      body: JSON.stringify({
        category: form.category,
        title: form.title.trim(),
        amount: parseFloat(form.amount) || 0,
        date: form.date || TODAY_STR,
        notes: form.notes.trim()
      })
    })
    .then(function() {
      setSaving(false);
      setShowModal(false);
      setForm({ category: "salaries", title: "", amount: "", date: TODAY_STR, notes: "" });
      showToast(isAr ? "✓ تم إضافة المصروف وتحديث صافي الربح" : "✓ Expense recorded & net profit updated");
      if (props.onReload) props.onReload();
    })
    .catch(function(err) {
      setSaving(false);
      showToast("Error: " + ((err && err.error) || "Failed to save expense"));
    });
  }

  function deleteExpense(id) {
    apiFetch('/expenses/' + id, { method: 'DELETE' })
      .then(function() {
        showToast(isAr ? "✓ تم حذف المصروف" : "✓ Expense deleted");
        if (props.onReload) props.onReload();
      });
  }

  var monthTabs = [
    { id: "all",     label: isAr ? "كل الشهور"  : "All Months" },
    { id: "2026-12", label: isAr ? "ديسمبر 26"  : "Dec 2026" },
    { id: "2027-01", label: isAr ? "يناير 27"   : "Jan 2027" },
    { id: "2027-02", label: isAr ? "فبراير 27"  : "Feb 2027" },
    { id: "2027-03", label: isAr ? "مارس 27"    : "Mar 2027" },
    { id: "2027-04", label: isAr ? "أبريل 27"   : "Apr 2027" }
  ];

  var inputStyle = {
    width: "100%", height: 38, padding: "0 12px", borderRadius: 8,
    border: "1px solid " + C.borderDark, fontSize: 13.5, background: C.surfaceAlt, color: C.text
  };

  return h('div', { className: "fade-in" },
    toast ? h('div', {
      style: {
        background: toast.indexOf("Error") === 0 ? C.redLight : C.tealLight,
        color: toast.indexOf("Error") === 0 ? C.red : C.teal,
        border: "1px solid " + C.border, borderRadius: 8, padding: "10px 14px", marginBottom: 16, fontWeight: 600, fontSize: 13
      }
    }, toast) : null,

    h(PageHeader, {
      title: isAr ? "المصروفات والمرتبات" : "Expenses & Payroll",
      sub:   isAr ? "تتبع مرتبات الأطباء والموظفين ومصروفات التشغيل لحساب صافي الربح بدقة" : "Track salaries, rent, medical supplies & operating costs for live net profit",
      action: h(Btn, { onClick: function(){ setShowModal(true); } },
        h(Icon, { name: "plus", size: 14, color: "#fff" }),
        isAr ? "إضافة مصروف" : "Add Expense"
      )
    }),

    // KPI Strip
    h('div', { style: { display: "flex", gap: 14, marginBottom: 18, flexWrap: "wrap" } },
      h(KPI, { label: isAr ? "إجمالي المصروفات" : "Total Expenses", value: formatMoney(totalFiltered), sub: filtered.length + (isAr ? " بند" : " items"), icon: "creditCard" }),
      h(KPI, { label: isAr ? "المرتبات والأجور" : "Salaries & Payroll", value: formatMoney(totalSalaries), trend: totalFiltered ? Math.round((totalSalaries / totalFiltered) * 100) + "%" : "0%", icon: "users" }),
      h(KPI, { label: isAr ? "إيجار وتشغيل" : "Rent & Operations", value: formatMoney(totalRentOps), trend: totalFiltered ? Math.round((totalRentOps / totalFiltered) * 100) + "%" : "0%", icon: "building" }),
      h(KPI, { label: isAr ? "خامات وتسويق" : "Supplies & Ads", value: formatMoney(totalSupplies), trend: totalFiltered ? Math.round((totalSupplies / totalFiltered) * 100) + "%" : "0%", icon: "activity" })
    ),

    // Filters Row
    h('div', { style: { display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, marginBottom: 16, flexWrap: "wrap" } },
      h('div', { style: { display: "inline-flex", gap: 2, padding: 3, background: "var(--seg-bg)", borderRadius: 9, border: "1px solid " + C.border, flexWrap: "wrap" } },
        monthTabs.map(function(tb) {
          var active = monthFilter === tb.id;
          return h('button', {
            key: tb.id, type: "button", onClick: function(){ setMonthFilter(tb.id); },
            style: {
              padding: "6px 12px", borderRadius: 7, fontSize: 12.5, fontWeight: active ? 600 : 500,
              cursor: "pointer", border: "none",
              background: active ? C.card : "transparent", color: active ? C.text : C.textMid
            }
          }, tb.label);
        })
      ),

      h('select', {
        value: catFilter,
        onChange: function(e){ setCatFilter(e.target.value); },
        style: { height: 34, padding: "0 12px", borderRadius: 7, border: "1px solid " + C.borderDark, fontSize: 12.5, background: C.card, color: C.text, fontWeight: 500 }
      },
        h('option', { value: "all" }, isAr ? "كل التصنيفات" : "All Categories"),
        Object.keys(EXPENSE_CATS).map(function(k) {
          return h('option', { key: k, value: k }, isAr ? EXPENSE_CATS[k].ar : EXPENSE_CATS[k].en);
        })
      )
    ),

    // Expenses Table
    h(Card, { style: { overflow: "hidden" } },
      h('div', {
        style: {
          padding: "10px 20px", background: C.surfaceAlt, borderBottom: "1px solid " + C.border,
          display: "grid", gridTemplateColumns: "105px 1.6fr 1.2fr 1.6fr 100px 42px", gap: 12,
          fontSize: 11, fontWeight: 600, color: C.textLight, textTransform: "uppercase"
        }
      },
        h('div', null, t("date")),
        h('div', null, isAr ? "البند" : "Expense"),
        h('div', null, isAr ? "التصنيف" : "Category"),
        h('div', null, isAr ? "ملاحظات" : "Notes"),
        h('div', { style: { textAlign: isAr ? "left" : "right" } }, isAr ? "المبلغ" : "Amount"),
        h('div', null, "")
      ),
      filtered.length === 0
        ? h('div', { style: { padding: 38, textAlign: "center", color: C.textLight } }, isAr ? "لا توجد مصروفات مسجلة في هذه الفترة." : "No expenses recorded for this period.")
        : filtered.map(function(e) {
            var meta = EXPENSE_CATS[e.category] || EXPENSE_CATS.operations;
            return h('div', {
              key: e.id, className: "row-hover",
              style: {
                padding: "11px 20px", borderBottom: "1px solid " + C.divider,
                display: "grid", gridTemplateColumns: "105px 1.6fr 1.2fr 1.6fr 100px 42px", gap: 12,
                alignItems: "center", fontSize: 13
              }
            },
              h('div', { className: "tabular", style: { color: C.textMid } }, e.date),
              h('div', { style: { fontWeight: 600, color: C.text } }, e.title),
              h('div', null,
                h('span', { style: { background: meta.bg, color: meta.color, padding: "3px 9px", borderRadius: 6, fontSize: 11.5, fontWeight: 600 } },
                  isAr ? meta.ar : meta.en
                )
              ),
              h('div', { style: { color: C.textLight, fontSize: 12.5 } }, e.notes || "—"),
              h('div', { className: "tabular", style: { fontWeight: 700, color: C.red, textAlign: isAr ? "left" : "right" } }, formatMoney(e.amount)),
              h('button', {
                type: "button", className: "nav-btn",
                onClick: function(){ deleteExpense(e.id); },
                style: { width: 28, height: 28, borderRadius: 6, border: "none", background: "transparent", color: C.textLight, cursor: "pointer", display: "inline-flex", alignItems: "center", justifyContent: "center" }
              }, h(Icon, { name: "trash", size: 14 }))
            );
          })
    ),

    // Add Expense Modal
    showModal ? h('div', {
      style: { position: "fixed", inset: 0, background: "rgba(15, 23, 42, 0.55)", backdropFilter: "blur(3px)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 999, padding: 20 }
    },
      h('div', { className: "fade-in", style: { background: C.card, borderRadius: 12, border: "1px solid " + C.border, padding: 24, width: "100%", maxWidth: 430 } },
        h('div', { style: { fontSize: 17, fontWeight: 700, color: C.text, marginBottom: 16 } }, isAr ? "إضافة مصروف جديد" : "Record New Expense"),
        h('div', { style: { display: "flex", flexDirection: "column", gap: 11 } },
          h('select', { value: form.category, onChange: function(e){ setForm(Object.assign({}, form, { category: e.target.value })); }, style: inputStyle },
            Object.keys(EXPENSE_CATS).map(function(k) {
              return h('option', { key: k, value: k }, isAr ? EXPENSE_CATS[k].ar : EXPENSE_CATS[k].en);
            })
          ),
          h('input', { placeholder: isAr ? "اسم البند (مثال: مرتبات يناير أو إيجار العيادة)" : "Expense title (e.g. January Staff Payroll)", value: form.title, onChange: function(e){ setForm(Object.assign({}, form, { title: e.target.value })); }, style: inputStyle }),
          h('div', { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 } },
            h('input', { type: "number", placeholder: isAr ? "المبلغ (بالدولار الأساسي)" : "Amount (base USD)", value: form.amount, onChange: function(e){ setForm(Object.assign({}, form, { amount: e.target.value })); }, style: inputStyle }),
            h('input', { type: "date", value: form.date, onChange: function(e){ setForm(Object.assign({}, form, { date: e.target.value })); }, style: inputStyle })
          ),
          h('textarea', { placeholder: isAr ? "ملاحظات..." : "Notes...", rows: 2, value: form.notes, onChange: function(e){ setForm(Object.assign({}, form, { notes: e.target.value })); }, style: Object.assign({}, inputStyle, { height: "auto", padding: 10 }) })
        ),
        h('div', { style: { display: "flex", justifyContent: "flex-end", gap: 8, marginTop: 18 } },
          h(Btn, { variant: "secondary", onClick: function(){ setShowModal(false); } }, t("cancel")),
          h(Btn, { onClick: addExpense, disabled: saving }, saving ? (isAr ? "جاري الحفظ..." : "Saving...") : t("save"))
        )
      )
    ) : null
  );
}
