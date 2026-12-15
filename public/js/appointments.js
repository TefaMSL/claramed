// ═══════════════════════════════════════════════════════════════════
//  ClaraMed — Appointments Page (Editorial 4-Month Schedule)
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

  function updateStatus(aptId, nextStatus) {
    apiFetch('/appointments/' + aptId, {
      method: 'PATCH',
      body: JSON.stringify({ status: nextStatus })
    })
    .then(function() {
      setApts(function(prev) {
        return prev.map(function(item){ return item.id === aptId ? Object.assign({}, item, { status: nextStatus }) : item; });
      });
      showToast(isAr ? "✓ تم تحديث حالة الموعد في قاعدة البيانات" : "✓ Appointment status updated");
      if (props.onReload) props.onReload();
    })
    .catch(function(err) { showToast("Error: " + (err.error || "Update failed")); });
  }

  function deleteApt(aptId) {
    apiFetch('/appointments/' + aptId, { method: 'DELETE' })
    .then(function() {
      setApts(function(prev){ return prev.filter(function(item){ return item.id !== aptId; }); });
      showToast(isAr ? "✓ تم حذف الموعد" : "✓ Appointment removed");
      if (props.onReload) props.onReload();
    })
    .catch(function(err) { showToast("Error: " + (err.error || "Delete failed")); });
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
      showToast("Error: " + (err.error || t("bookFailed")));
    });
  }

  var inputStyle = {
    width: "100%", height: 38, padding: "0 12px", borderRadius: 8,
    border: "1px solid " + C.borderDark, fontSize: 13.5, background: C.card, color: C.text
  };

  return h('div', { className: "fade-in" },
    toast ? h('div', {
      style: {
        background: toast.indexOf("Error") === 0 ? "#fff1f2" : "#ecfdf5",
        color:      toast.indexOf("Error") === 0 ? "#be123c" : "#047857",
        border: "1px solid " + (toast.indexOf("Error") === 0 ? "#fecdd3" : "#a7f3d0"),
        borderRadius: 8, padding: "10px 14px", marginBottom: 16, fontWeight: 600, fontSize: 13
      }
    }, toast) : null,

    h(PageHeader, {
      title:  t("appointments"),
      sub:    filtered.length + (isAr ? " موعد · إجمالي " : " appointments · Total ") + formatMoney(totalFees),
      action: h(Btn, { onClick: function(){ setShowModal(true); } },
        h(Icon, { name: "plus", size: 14, color: "#fff" }),
        isAr ? "حجز موعد جديد" : "New Appointment"
      ),
    }),

    // Segmented Month Bar + Dropdown Filters
    h('div', { style: { display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, marginBottom: 16, flexWrap: "wrap" } },
      h('div', {
        style: {
          display: "inline-flex", gap: 2, padding: 3, background: "var(--seg-bg)",
          borderRadius: 9, border: "1px solid " + C.border, flexWrap: "wrap"
        }
      },
        monthTabs.map(function(tab) {
          var active = viewMode === tab.id;
          return h('button', {
            key: tab.id,
            type: "button",
            onClick: function(){ setViewMode(tab.id); },
            style: {
              padding: "6px 12px", borderRadius: 7, fontSize: 12.5, fontWeight: active ? 600 : 500,
              cursor: "pointer", border: "none",
              background: active ? C.card : "transparent",
              color:      active ? C.text : C.textMid,
              boxShadow:  active ? "0 1px 2px rgba(15, 23, 42, 0.12)" : "none"
            }
          }, tab.label);
        })
      ),

      h('div', { style: { display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" } },
        viewMode === "day" ? h(Fragment, null,
          h(Btn, { variant: "secondary", size: "sm", onClick: function(){ shiftDay(-1); } }, h(Icon, { name: "chevronLeft", size: 14 })),
          h(Btn, { variant: "secondary", size: "sm", onClick: function(){ setDate(TODAY_STR); } }, isAr ? "اليوم" : "Today"),
          h(Btn, { variant: "secondary", size: "sm", onClick: function(){ shiftDay(1); } }, h(Icon, { name: "chevronRight", size: 14 })),
          h('input', {
            type: "date", value: date,
            onChange: function(e){ setDate(e.target.value); setViewMode("day"); },
            style: { height: 32, padding: "0 10px", borderRadius: 7, border: "1px solid " + C.borderDark, fontSize: 12.5, color: C.text, background: C.card }
          })
        ) : null,

        h('select', {
          value: docFilter,
          onChange: function(e){ setDocFilter(e.target.value); },
          style: { height: 32, padding: "0 10px", borderRadius: 7, border: "1px solid " + C.borderDark, fontSize: 12.5, background: C.card, color: C.text, fontWeight: 500 }
        },
          h('option', { value: "all" }, isAr ? "كل الأطباء" : "All Doctors"),
          doctors.map(function(u){ return h('option', { key: u.id, value: u.id }, u.name); })
        ),

        h('select', {
          value: stFilter,
          onChange: function(e){ setStFilter(e.target.value); },
          style: { height: 32, padding: "0 10px", borderRadius: 7, border: "1px solid " + C.borderDark, fontSize: 12.5, background: C.card, color: C.text, fontWeight: 500 }
        },
          h('option', { value: "all" },       isAr ? "كل الحالات" : "All Statuses"),
          h('option', { value: "confirmed" }, isAr ? "مؤكد"       : "Confirmed"),
          h('option', { value: "waiting" },   isAr ? "في الانتظار": "Waiting"),
          h('option', { value: "done" },      isAr ? "مكتمل"      : "Completed"),
          h('option', { value: "noshow" },    isAr ? "غياب"       : "No-show")
        )
      )
    ),

    // Clean Data Table
    h(Card, { style: { overflow: "hidden" } },
      h('div', {
        style: {
          padding: "10px 20px", borderBottom: "1px solid " + C.border, background: C.surfaceAlt,
          display: "grid", gridTemplateColumns: "100px 60px 1.6fr 1.3fr 0.9fr 130px 76px 38px",
          gap: 10, alignItems: "center", fontSize: 11, fontWeight: 600, color: C.textLight, textTransform: "uppercase", letterSpacing: "0.04em"
        }
      },
        h('div', null, t("date")),
        h('div', null, t("time")),
        h('div', null, t("patient")),
        h('div', null, t("doctor")),
        h('div', null, t("type")),
        h('div', null, t("status")),
        h('div', { style: { textAlign: isAr ? "left" : "right" } }, t("fee")),
        h('div', null, "")
      ),
      filtered.length === 0
        ? h('div', { style: { padding: 40, textAlign: "center", color: C.textLight } }, t("noAppts"))
        : filtered.slice(0, 80).map(function(a) {
            var pat = patientById(a.patientId) || { name: "Patient #" + a.patientId };
            var doc = userById(a.doctorId) || { name: "" };
            return h('div', {
              key: a.id,
              className: "row-hover",
              style: {
                padding: "10px 20px", borderBottom: "1px solid " + C.divider,
                display: "grid", gridTemplateColumns: "100px 60px 1.6fr 1.3fr 0.9fr 130px 76px 38px",
                gap: 10, alignItems: "center", fontSize: 13
              }
            },
              h('div', { className: "tabular", style: { color: C.textMid, fontWeight: 500 } }, a.date),
              h('div', { className: "tabular", style: { fontWeight: 600, color: C.text } }, a.time),
              h('div', { style: { fontWeight: 600, color: C.text } }, pat.name),
              h('div', { style: { color: C.textMid } }, doc.name),
              h('div', { style: { color: C.textLight, fontSize: 12.5 } }, a.type),
              h('div', null,
                h('select', {
                  value: a.status,
                  onChange: function(e){ updateStatus(a.id, e.target.value); },
                  style: {
                    height: 28, padding: "0 8px", borderRadius: 6,
                    border: "1px solid " + C.borderDark, background: C.surfaceAlt,
                    color: a.status === "done" ? "#10b981" : a.status === "confirmed" ? "#3b82f6" : a.status === "waiting" ? "#f59e0b" : "#f43f5e",
                    fontSize: 12, fontWeight: 600, cursor: "pointer", width: "100%"
                  }
                },
                  h('option', { value: "confirmed" }, isAr ? "مؤكد"        : "Confirmed"),
                  h('option', { value: "waiting" },   isAr ? "في الانتظار" : "Waiting"),
                  h('option', { value: "done" },      isAr ? "مكتمل"       : "Completed"),
                  h('option', { value: "noshow" },    isAr ? "غياب"        : "No-show")
                )
              ),
              h('div', { className: "tabular", style: { fontWeight: 600, color: C.text, textAlign: isAr ? "left" : "right" } }, formatMoney(a.fee)),
              h('button', {
                type: "button",
                title: isAr ? "حذف الموعد" : "Delete appointment",
                onClick: function(){ deleteApt(a.id); },
                style: {
                  width: 28, height: 28, borderRadius: 6, border: "1px solid transparent",
                  background: "transparent", color: C.textLight, cursor: "pointer",
                  display: "inline-flex", alignItems: "center", justifyContent: "center"
                },
                className: "nav-btn"
              }, h(Icon, { name: "trash", size: 14 }))
            );
          }),
      filtered.length > 80 ? h('div', {
        style: { padding: "11px 20px", textAlign: "center", fontSize: 12.5, color: C.textLight, background: C.surfaceAlt }
      }, (isAr ? "يتم عرض أول 80 من أصل " : "Showing first 80 of ") + filtered.length + (isAr ? " موعد — استخدم تبويبات الشهور للتصفية" : " appointments — select a month tab to filter")) : null
    ),

    // Modal
    showModal ? h('div', {
      style: {
        position: "fixed", inset: 0, background: "rgba(15, 23, 42, 0.45)", backdropFilter: "blur(3px)",
        display: "flex", alignItems: "center", justifyContent: "center", zIndex: 999, padding: 20
      }
    },
      h('div', {
        className: "fade-in",
        style: { background: C.card, borderRadius: 12, border: "1px solid " + C.border, padding: 24, width: "100%", maxWidth: 420, boxShadow: "0 20px 50px rgba(15, 23, 42, 0.35)" }
      },
        h('div', { style: { fontSize: 17, fontWeight: 700, color: C.text, marginBottom: 16 } }, isAr ? "حجز موعد جديد" : "New Appointment"),
        h('div', { style: { display: "flex", flexDirection: "column", gap: 11 } },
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
        h('div', { style: { display: "flex", justifyContent: "flex-end", gap: 8, marginTop: 20 } },
          h(Btn, { variant: "secondary", onClick: function(){ setShowModal(false); } }, t("cancel")),
          h(Btn, { onClick: book }, isAr ? "تأكيد الحجز" : "Confirm Booking")
        )
      )
    ) : null
  );
}
