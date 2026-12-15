// ═══════════════════════════════════════════════════════════════════
//  ClaraMed — Appointments Page (4-Month Outlook + Filters + Modal)
// ═══════════════════════════════════════════════════════════════════

function AppointmentsPage(props) {
  var isAr = (localStorage.getItem('claramed_lang') || 'en') === 'ar';

  var viewState   = useState("all");        var viewMode  = viewState[0];   var setViewMode  = viewState[1];
  var dateState   = useState(TODAY_STR);    var date      = dateState[0];   var setDate      = dateState[1];
  var docState    = useState("all");        var docFilter = docState[0];    var setDocFilter = docState[1];
  var statState   = useState("all");        var stFilter  = statState[0];   var setStFilter  = statState[1];
  var modalState  = useState(false);        var showModal = modalState[0];  var setShowModal = modalState[1];
  var aptsState   = useState(ALL_APTS);     var apts      = aptsState[0];   var setApts      = aptsState[1];

  useEffect(function() { setApts(ALL_APTS); }, [ALL_APTS]);

  var doctors = (USERS || []).filter(function(u){ return u.role === "doctor"; });
  var defaultDocId = doctors[0] ? String(doctors[0].id) : "1";

  var formState  = useState({ patient: "", doctorId: defaultDocId, date: TODAY_STR, time: "10:00", type: "Follow-up", fee: "250" });
  var form       = formState[0]; var setForm = formState[1];
  var toastState = useState(""); var toast   = toastState[0]; var setToast = toastState[1];

  var monthTabs = [
    { id: "all",     label: isAr ? "كل الـ 4 شهور" : "All 4 Months" },
    { id: "day",     label: isAr ? "يوم محدد"      : "Single Day" },
    { id: "2026-12", label: isAr ? "ديسمبر 26"     : "Dec 2026" },
    { id: "2027-01", label: isAr ? "يناير 27"      : "Jan 2027" },
    { id: "2027-02", label: isAr ? "فبراير 27"     : "Feb 2027" },
    { id: "2027-03", label: isAr ? "مارس 27"       : "Mar 2027" },
    { id: "2027-04", label: isAr ? "أبريل 27"      : "Apr 2027" },
  ];

  var filtered = (apts || []).filter(function(a) {
    if (viewMode === "day" && a.date !== date) return false;
    if (viewMode !== "all" && viewMode !== "day" && (!a.date || a.date.indexOf(viewMode) !== 0)) return false;
    if (docFilter !== "all" && String(a.doctorId) !== String(docFilter)) return false;
    if (stFilter !== "all" && a.status !== stFilter) return false;
    return true;
  }).sort(function(a, b) {
    return (a.date + " " + a.time).localeCompare(b.date + " " + b.time);
  });

  var totalFees = filtered.reduce(function(s, a){ return s + (Number(a.fee) || 0); }, 0);

  function shiftDay(n) {
    var d = new Date(date);
    d.setDate(d.getDate() + n);
    setDate(d.toISOString().split("T")[0]);
    setViewMode("day");
  }

  function showToast(msg) {
    setToast(msg);
    setTimeout(function(){ setToast(""); }, 2600);
  }

  function book() {
    if (!form.patient || !form.time) { showToast(isAr ? "من فضلك أدخل اسم المريض والوقت." : "Please fill patient name and time."); return; }
    var matched = PATIENTS.find(function(p){ return p.name.toLowerCase().indexOf(form.patient.toLowerCase()) !== -1; });

    apiFetch('/appointments', {
      method: 'POST',
      body: JSON.stringify({
        patient_id: matched ? matched.id : (PATIENTS[0] ? PATIENTS[0].id : 1),
        doctor_id:  parseInt(form.doctorId),
        date:       form.date || date,
        time:       form.time,
        type:       form.type,
        fee:        parseInt(form.fee) || 150
      })
    })
    .then(function() {
      setShowModal(false);
      setForm({ patient: "", doctorId: defaultDocId, date: TODAY_STR, time: "10:00", type: "Follow-up", fee: "250" });
      showToast(t("bookSuccess"));
      if (props.onReload) props.onReload();
    })
    .catch(function(err) {
      showToast("⚠ " + (err.error || t("bookFailed")));
    });
  }

  var inputStyle = {
    width: "100%", padding: "10px 12px", borderRadius: 10,
    border: "1.5px solid " + C.border, fontSize: 13.5,
    boxSizing: "border-box", outline: "none", background: "#f8fafc"
  };

  return h('div', { className: "fade-in" },
    toast ? h('div', {
      style: {
        background: toast.indexOf("✓") === 0 ? C.tealLight : C.redLight,
        color:      toast.indexOf("✓") === 0 ? C.teal      : C.red,
        border: "1px solid " + (toast.indexOf("✓") === 0 ? C.teal + "33" : "#fecaca"),
        borderRadius: 12, padding: "12px 18px", marginBottom: 16, fontWeight: 700,
      }
    }, toast) : null,

    h(PageHeader, {
      title:  t("appointments"),
      sub:    filtered.length + (isAr ? " موعد · إجمالي " : " appointments · Total ") + formatMoney(totalFees),
      action: h(Btn, { onClick: function(){ setShowModal(true); } }, "+ " + (isAr ? "حجز موعد جديد" : "New Appointment")),
    }),

    // Month Outlook Tabs
    h('div', { style: { display: "flex", gap: 8, marginBottom: 16, flexWrap: "wrap", alignItems: "center" } },
      monthTabs.map(function(tab) {
        var active = viewMode === tab.id;
        return h('button', {
          key: tab.id,
          type: "button",
          className: "btn-anim",
          onClick: function(){ setViewMode(tab.id); },
          style: {
            padding: "8px 14px", borderRadius: 999, fontSize: 12.5, fontWeight: 700, cursor: "pointer",
            background: active ? C.navy : "#fff",
            color:      active ? "#fff" : C.textMid,
            border:     "1px solid " + (active ? C.navy : C.border),
            boxShadow:  active ? "0 4px 12px rgba(7, 30, 46, 0.18)" : "none"
          }
        }, tab.label);
      })
    ),

    // Filter Bar
    h('div', { style: { display: "flex", gap: 10, marginBottom: 18, alignItems: "center", flexWrap: "wrap" } },
      viewMode === "day" ? h(Fragment, null,
        h(Btn, { variant: "secondary", size: "sm", onClick: function(){ shiftDay(-1); } }, "◀"),
        h(Btn, { variant: "secondary", size: "sm", onClick: function(){ setDate(TODAY_STR); } }, isAr ? "اليوم" : "Today"),
        h(Btn, { variant: "secondary", size: "sm", onClick: function(){ shiftDay(1); } }, "▶"),
        h('input', {
          type: "date", value: date,
          onChange: function(e){ setDate(e.target.value); setViewMode("day"); },
          style: { padding: "7px 12px", borderRadius: 10, border: "1px solid " + C.border, fontSize: 13, color: C.text, background: "#fff" }
        })
      ) : null,

      h('select', {
        value: docFilter,
        onChange: function(e){ setDocFilter(e.target.value); },
        style: { padding: "8px 14px", borderRadius: 10, border: "1px solid " + C.border, fontSize: 13, background: "#fff", color: C.text, fontWeight: 600 }
      },
        h('option', { value: "all" }, isAr ? "كل الأطباء" : "All Doctors"),
        doctors.map(function(u){ return h('option', { key: u.id, value: u.id }, u.name); })
      ),

      h('select', {
        value: stFilter,
        onChange: function(e){ setStFilter(e.target.value); },
        style: { padding: "8px 14px", borderRadius: 10, border: "1px solid " + C.border, fontSize: 13, background: "#fff", color: C.text, fontWeight: 600 }
      },
        h('option', { value: "all" },       isAr ? "كل الحالات" : "All Statuses"),
        h('option', { value: "confirmed" }, isAr ? "مؤكد"       : "Confirmed"),
        h('option', { value: "waiting" },   isAr ? "في الانتظار": "Waiting"),
        h('option', { value: "done" },      isAr ? "مكتمل"      : "Completed"),
        h('option', { value: "noshow" },    isAr ? "غياب"       : "No-show")
      )
    ),

    // Appointments Table
    h(Card, { style: { overflow: "hidden" } },
      h('div', {
        style: {
          padding: "13px 20px", borderBottom: "1px solid " + C.border, background: "#f8fafc",
          display: "grid", gridTemplateColumns: "110px 72px 1.8fr 1.5fr 1fr 115px 80px",
          gap: 12, alignItems: "center", fontSize: 11, fontWeight: 800, color: C.textLight, textTransform: "uppercase", letterSpacing: "0.5px"
        }
      },
        h('div', null, t("date")),
        h('div', null, t("time")),
        h('div', null, t("patient")),
        h('div', null, t("doctor")),
        h('div', null, t("type")),
        h('div', null, t("status")),
        h('div', { style: { textAlign: isAr ? "left" : "right" } }, t("fee"))
      ),
      filtered.length === 0
        ? h('div', { style: { padding: 40, textAlign: "center", color: C.textLight, fontWeight: 600 } }, t("noAppts"))
        : filtered.slice(0, 80).map(function(a) {
            var pat = patientById(a.patientId) || { name: "Patient #" + a.patientId };
            var doc = userById(a.doctorId) || { name: "" };
            return h('div', {
              key: a.id,
              className: "table-row-hover",
              style: {
                padding: "13px 20px", borderBottom: "1px solid " + C.bg,
                display: "grid", gridTemplateColumns: "110px 72px 1.8fr 1.5fr 1fr 115px 80px",
                gap: 12, alignItems: "center", fontSize: 13.5
              }
            },
              h('div', { className: "tabular", style: { fontWeight: 700, color: C.textMid, fontSize: 12.5 } }, a.date),
              h('div', { className: "tabular", style: { background: C.tealLight, color: C.teal, borderRadius: 8, padding: "4px 8px", fontWeight: 800, fontSize: 12, textAlign: "center" } }, a.time),
              h('div', { style: { fontWeight: 700, color: C.text } }, pat.name),
              h('div', { style: { color: C.textMid, fontSize: 13 } }, doc.name),
              h('div', { style: { color: C.textLight, fontSize: 12.5, fontWeight: 600 } }, a.type),
              h('div', null, h(Badge, { status: a.status })),
              h('div', { className: "tabular", style: { fontWeight: 800, color: C.teal, textAlign: isAr ? "left" : "right" } }, formatMoney(a.fee))
            );
          }),
      filtered.length > 80 ? h('div', {
        style: { padding: "12px 20px", textAlign: "center", fontSize: 12.5, color: C.textLight, background: "#f8fafc", fontWeight: 600 }
      }, (isAr ? "يتم عرض أول 80 من أصل " : "Showing first 80 of ") + filtered.length + (isAr ? " موعد — استخدم فلاتر الشهور للتصفية" : " appointments — use month tabs to filter")) : null
    ),

    // New Appointment Modal
    showModal ? h('div', {
      style: {
        position: "fixed", inset: 0, background: "rgba(7, 30, 46, 0.55)", backdropFilter: "blur(4px)",
        display: "flex", alignItems: "center", justifyContent: "center", zIndex: 999, padding: 20
      }
    },
      h('div', {
        className: "fade-in",
        style: { background: "#fff", borderRadius: 18, padding: 28, width: "100%", maxWidth: 440, boxShadow: "0 24px 60px rgba(0,0,0,0.25)" }
      },
        h('div', { style: { fontSize: 19, fontWeight: 800, color: C.text, marginBottom: 18 } }, isAr ? "حجز موعد جديد" : "Book New Appointment"),
        h('div', { style: { display: "flex", flexDirection: "column", gap: 12 } },
          h('input', { placeholder: isAr ? "اسم المريض..." : "Patient name...", value: form.patient, onChange: function(e){ setForm(Object.assign({}, form, { patient: e.target.value })); }, style: inputStyle }),
          h('select', { value: form.doctorId, onChange: function(e){ setForm(Object.assign({}, form, { doctorId: e.target.value })); }, style: inputStyle },
            doctors.map(function(d){ return h('option', { key: d.id, value: d.id }, d.name); })
          ),
          h('div', { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 } },
            h('input', { type: "date", value: form.date, onChange: function(e){ setForm(Object.assign({}, form, { date: e.target.value })); }, style: inputStyle }),
            h('input', { type: "time", value: form.time, onChange: function(e){ setForm(Object.assign({}, form, { time: e.target.value })); }, style: inputStyle })
          ),
          h('div', { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 } },
            h('select', { value: form.type, onChange: function(e){ setForm(Object.assign({}, form, { type: e.target.value })); }, style: inputStyle },
              h('option', { value: "First Visit" }, "First Visit"),
              h('option', { value: "Follow-up" },   "Follow-up"),
              h('option', { value: "Checkup" },     "Checkup"),
              h('option', { value: "Consultation" },"Consultation")
            ),
            h('input', { type: "number", placeholder: "Fee", value: form.fee, onChange: function(e){ setForm(Object.assign({}, form, { fee: e.target.value })); }, style: inputStyle })
          )
        ),
        h('div', { style: { display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 22 } },
          h(Btn, { variant: "secondary", onClick: function(){ setShowModal(false); } }, t("cancel")),
          h(Btn, { onClick: book }, isAr ? "تأكيد الحجز" : "Confirm Booking")
        )
      )
    ) : null
  );
}
