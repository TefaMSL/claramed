// ═══════════════════════════════════════════════════════════════════
//  ClaraMed — Doctor Schedules, Time-Slots & Rescheduling Board
//  Accessible by Reception & Manager
// ═══════════════════════════════════════════════════════════════════

function generateTimeSlots(startTime, endTime, slotMinutes) {
  var sp = (startTime || "09:00").split(":");
  var ep = (endTime   || "16:00").split(":");
  var startMin = (parseInt(sp[0], 10) || 9) * 60 + (parseInt(sp[1], 10) || 0);
  var endMin   = (parseInt(ep[0], 10) || 16) * 60 + (parseInt(ep[1], 10) || 0);
  var step     = Math.max(10, parseInt(slotMinutes, 10) || 30);
  var slots    = [];
  if (endMin <= startMin) return slots;
  for (var m = startMin; m + step <= endMin; m += step) {
    var hh = String(Math.floor(m / 60)).padStart(2, "0");
    var mm = String(m % 60).padStart(2, "0");
    slots.push(hh + ":" + mm);
  }
  return slots;
}

function SchedulesPage(props) {
  var isAr = (localStorage.getItem('claramed_lang') || 'en') === 'ar';

  var doctors = (USERS || []).filter(function(u){ return u.role === "doctor"; });
  if (doctors.length === 0 && props.user) doctors = [props.user];

  var selDocSt   = useState(doctors[0] ? doctors[0].id : null);
  var selDocId   = selDocSt[0]; var setSelDocId = selDocSt[1];

  var dateSt     = useState(TODAY_STR);
  var date       = dateSt[0]; var setDate = dateSt[1];

  var schedsSt   = useState([]);
  var scheds     = schedsSt[0]; var setScheds = schedsSt[1];

  var formSt     = useState({ work_days: [0,1,2,3,4,6], start_time: "09:00", end_time: "16:00", slot_minutes: 30 });
  var form       = formSt[0]; var setForm = formSt[1];

  var toastSt    = useState(""); var toast = toastSt[0]; var setToast = toastSt[1];
  var savingSt   = useState(false); var saving = savingSt[0]; var setSaving = savingSt[1];

  // Book slot modal state
  var bookSlotSt = useState(null); var bookSlotTime = bookSlotSt[0]; var setBookSlotTime = bookSlotSt[1];
  var bookFormSt = useState({ patientMode: "existing", patientId: (PATIENTS && PATIENTS[0]) ? String(PATIENTS[0].id) : "", newPatName: "", newPatPhone: "", type: "Consultation", fee: "250" });
  var bookForm   = bookFormSt[0]; var setBookForm = bookFormSt[1];

  // Reschedule modal state
  var reschSt    = useState(null); var reschApt = reschSt[0]; var setReschApt = reschSt[1];
  var reschFormSt= useState({ doctorId: "", date: TODAY_STR, time: "" });
  var reschForm  = reschFormSt[0]; var setReschForm = reschFormSt[1];

  var dayLabels = isAr
    ? ["أحد", "إثنين", "ثلاثاء", "أربعاء", "خميس", "جمعة", "سبت"]
    : ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  function showToast(msg) {
    setToast(msg);
    setTimeout(function(){ setToast(""); }, 2600);
  }

  function loadSchedules() {
    apiFetch('/schedules')
      .then(function(rows) {
        if (Array.isArray(rows)) setScheds(rows);
      })
      .catch(function(){});
  }

  useEffect(function() { loadSchedules(); }, []);

  // Sync form when selected doctor or schedules change
  useEffect(function() {
    if (!selDocId && doctors[0]) {
      setSelDocId(doctors[0].id);
      return;
    }
    var found = scheds.find(function(s){ return Number(s.doctor_id) === Number(selDocId); });
    if (found) {
      setForm({
        work_days: Array.isArray(found.work_days) ? found.work_days : [0,1,2,3,4,6],
        start_time: found.start_time || "09:00",
        end_time: found.end_time || "16:00",
        slot_minutes: Number(found.slot_minutes) || 30
      });
    } else {
      setForm({ work_days: [0,1,2,3,4,6], start_time: "09:00", end_time: "16:00", slot_minutes: 30 });
    }
  }, [selDocId, scheds]);

  function getScheduleForDoctor(docId) {
    var found = scheds.find(function(s){ return Number(s.doctor_id) === Number(docId); });
    return found || { work_days: [0,1,2,3,4,6], start_time: "09:00", end_time: "16:00", slot_minutes: 30 };
  }

  function toggleDay(dayIdx) {
    var exists = form.work_days.indexOf(dayIdx) !== -1;
    var next = exists
      ? form.work_days.filter(function(d){ return d !== dayIdx; })
      : form.work_days.concat([dayIdx]).sort();
    setForm(Object.assign({}, form, { work_days: next }));
  }

  function saveSchedule() {
    if (!selDocId) return;
    setSaving(true);
    apiFetch('/schedules/' + selDocId, {
      method: 'PUT',
      body: JSON.stringify(form)
    })
    .then(function(saved) {
      setSaving(false);
      setScheds(function(prev) {
        var others = prev.filter(function(s){ return Number(s.doctor_id) !== Number(selDocId); });
        return others.concat([saved]);
      });
      showToast(isAr ? "✓ تم حفظ جدول الطبيب ومواعيد السلوتس في قاعدة البيانات" : "✓ Doctor schedule & slot settings saved to D1");
    })
    .catch(function(err) {
      setSaving(false);
      showToast("Error: " + ((err && err.error) || "Failed to save schedule"));
    });
  }

  function shiftDay(n) {
    var d = new Date(date);
    d.setDate(d.getDate() + n);
    setDate(d.toISOString().split("T")[0]);
  }

  function openBookSlot(slotTime) {
    setBookForm({
      patientMode: (PATIENTS && PATIENTS.length > 0) ? "existing" : "new",
      patientId: (PATIENTS && PATIENTS[0]) ? String(PATIENTS[0].id) : "",
      newPatName: "", newPatPhone: "", type: "Consultation", fee: "250"
    });
    setBookSlotTime(slotTime);
  }

  function confirmBookSlot() {
    var isNew = bookForm.patientMode === "new";
    if (isNew && !bookForm.newPatName.trim()) return;
    var resolvePat = isNew
      ? apiFetch('/patients', {
          method: 'POST',
          body: JSON.stringify({
            name: bookForm.newPatName.trim(),
            phone: bookForm.newPatPhone.trim() || "010-000-0000",
            age: 30, blood_type: "O+", allergies: "None", doctor_id: Number(selDocId)
          })
        }).then(function(p){ return p.id; })
      : Promise.resolve(parseInt(bookForm.patientId, 10));

    resolvePat.then(function(patId) {
      return apiFetch('/appointments', {
        method: 'POST',
        body: JSON.stringify({
          patient_id: patId,
          doctor_id: Number(selDocId),
          date: date,
          time: bookSlotTime,
          type: bookForm.type,
          fee: parseInt(bookForm.fee, 10) || 200
        })
      });
    })
    .then(function() {
      setBookSlotTime(null);
      showToast(isAr ? "✓ تم حجز السلوت بنجاح" : "✓ Slot booked successfully");
      if (props.onReload) props.onReload();
    });
  }

  function openReschedule(apt) {
    setReschApt(apt);
    setReschForm({ doctorId: String(apt.doctorId), date: apt.date, time: apt.time });
  }

  function confirmReschedule() {
    if (!reschApt || !reschForm.date || !reschForm.time) return;
    apiFetch('/appointments/' + reschApt.id, {
      method: 'PATCH',
      body: JSON.stringify({
        doctor_id: Number(reschForm.doctorId),
        date: reschForm.date,
        time: reschForm.time
      })
    })
    .then(function() {
      setReschApt(null);
      showToast(isAr ? "✓ تم تعديل ميعاد الحجز بنجاح" : "✓ Appointment rescheduled");
      if (props.onReload) props.onReload();
    });
  }

  // Compute slots for current doctor + date
  var slots = generateTimeSlots(form.start_time, form.end_time, form.slot_minutes);
  var selectedDow = new Date(date + "T00:00:00").getDay();
  var isWorkingDay = form.work_days.indexOf(selectedDow) !== -1;

  // Calculate shift hours
  var sp = (form.start_time || "09:00").split(":");
  var ep = (form.end_time   || "16:00").split(":");
  var totalShiftMins = Math.max(0, ((parseInt(ep[0],10)||16)*60 + (parseInt(ep[1],10)||0)) - ((parseInt(sp[0],10)||9)*60 + (parseInt(sp[1],10)||0)));
  var shiftHoursStr = (totalShiftMins / 60).toFixed(1);

  var docDayApts = (ALL_APTS || []).filter(function(a) {
    return Number(a.doctorId) === Number(selDocId) && a.date === date;
  });

  // Include any appointments booked at custom times not matching the current grid step
  var allDisplayTimes = slots.slice();
  docDayApts.forEach(function(a) {
    if (allDisplayTimes.indexOf(a.time) === -1) allDisplayTimes.push(a.time);
  });
  allDisplayTimes.sort();

  var bookedCount = docDayApts.length;
  var freeCount   = slots.filter(function(t){ return !docDayApts.some(function(a){ return a.time === t; }); }).length;

  var inputStyle = {
    width: "100%", height: 38, padding: "0 12px", borderRadius: 8,
    border: "1px solid " + C.borderDark, fontSize: 13.5, background: C.surfaceAlt, color: C.text
  };

  // Available slots for reschedule modal
  var reschSched = reschApt ? getScheduleForDoctor(reschForm.doctorId) : null;
  var reschSlots = reschSched ? generateTimeSlots(reschSched.start_time, reschSched.end_time, reschSched.slot_minutes) : [];
  var reschTaken = reschApt ? (ALL_APTS || []).filter(function(a){
    return a.id !== reschApt.id && Number(a.doctorId) === Number(reschForm.doctorId) && a.date === reschForm.date;
  }).map(function(a){ return a.time; }) : [];

  return h('div', { className: "fade-in" },
    toast ? h('div', {
      style: {
        background: toast.indexOf("Error") === 0 ? C.redLight : C.tealLight,
        color: toast.indexOf("Error") === 0 ? C.red : C.teal,
        border: "1px solid " + C.border, borderRadius: 8, padding: "10px 14px", marginBottom: 16, fontWeight: 600, fontSize: 13
      }
    }, toast) : null,

    h(PageHeader, {
      title: isAr ? "جدولة الأطباء والسلوتس" : "Doctor Schedules & Time Slots",
      sub:   isAr ? "حدد أيام وساعات تواجد كل طبيب ومدة الكشف، واحجز أو عدّل المواعيد مباشرة من السلوتس" : "Configure clinician shifts & consultation slot durations, and book or reschedule directly from live slots"
    }),

    // Doctor Switcher Cards
    h('div', { style: { display: "flex", gap: 10, marginBottom: 18, flexWrap: "wrap" } },
      doctors.map(function(d) {
        var active = Number(d.id) === Number(selDocId);
        var sc = getScheduleForDoctor(d.id);
        return h('button', {
          key: d.id, type: "button",
          onClick: function(){ setSelDocId(d.id); },
          style: {
            padding: "11px 16px", borderRadius: 10, cursor: "pointer",
            textAlign: isAr ? "right" : "left",
            background: active ? C.tealLight : C.card,
            border: "1.5px solid " + (active ? C.teal : C.border),
            minWidth: 200
          }
        },
          h('div', { style: { fontWeight: 700, fontSize: 13.5, color: active ? C.teal : C.text } }, d.name),
          h('div', { className: "tabular", style: { fontSize: 11.5, color: C.textLight, marginTop: 2 } },
            (d.specialty || "Doctor") + " · " + sc.start_time + "–" + sc.end_time + " (" + sc.slot_minutes + "m)"
          )
        );
      })
    ),

    // Main 2-column Grid: Shift Config (Left) + Live Slot Board (Right)
    h('div', { style: { display: "grid", gridTemplateColumns: "340px 1fr", gap: 18, alignItems: "start" } },

      // ── LEFT: SHIFT & SLOT SETTINGS
      h(Card, { style: { padding: 20 } },
        h('div', { style: { fontWeight: 700, fontSize: 15, color: C.text, marginBottom: 4 } },
          isAr ? "إعدادات شيفت الطبيب" : "Shift & Slot Settings"
        ),
        h('div', { style: { fontSize: 12, color: C.textLight, marginBottom: 16 } },
          isAr ? "تحديد أيام العمل، عدد الساعات، ومدة كل كشف" : "Set working days, shift hours & appointment duration"
        ),

        // Working Days
        h('div', { style: { marginBottom: 16 } },
          h('label', { style: { display: "block", fontSize: 12, fontWeight: 600, color: C.textMid, marginBottom: 8 } },
            isAr ? "أيام التواجد في العيادة" : "Working Days"
          ),
          h('div', { style: { display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 6 } },
            dayLabels.map(function(lbl, idx) {
              var on = form.work_days.indexOf(idx) !== -1;
              return h('button', {
                key: idx, type: "button",
                onClick: function(){ toggleDay(idx); },
                style: {
                  padding: "7px 4px", borderRadius: 7, fontSize: 12, fontWeight: 600, cursor: "pointer",
                  background: on ? C.teal : C.surfaceAlt,
                  color: on ? "#ffffff" : C.textLight,
                  border: "1px solid " + (on ? C.teal : C.border)
                }
              }, lbl);
            })
          )
        ),

        // Shift Start / End
        h('div', { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 16 } },
          h('div', null,
            h('label', { style: { display: "block", fontSize: 12, fontWeight: 600, color: C.textMid, marginBottom: 5 } }, isAr ? "بداية الشيفت" : "Start Time"),
            h('input', { type: "time", value: form.start_time, onChange: function(e){ setForm(Object.assign({}, form, { start_time: e.target.value })); }, style: inputStyle })
          ),
          h('div', null,
            h('label', { style: { display: "block", fontSize: 12, fontWeight: 600, color: C.textMid, marginBottom: 5 } }, isAr ? "نهاية الشيفت" : "End Time"),
            h('input', { type: "time", value: form.end_time, onChange: function(e){ setForm(Object.assign({}, form, { end_time: e.target.value })); }, style: inputStyle })
          )
        ),

        // Slot Duration
        h('div', { style: { marginBottom: 16 } },
          h('label', { style: { display: "block", fontSize: 12, fontWeight: 600, color: C.textMid, marginBottom: 8 } },
            isAr ? "مدة الكشف (السلوت)" : "Slot Duration (Clinic Time)"
          ),
          h('div', { style: { display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 6 } },
            [15, 20, 30, 45, 60].map(function(min) {
              var active = Number(form.slot_minutes) === min;
              return h('button', {
                key: min, type: "button",
                onClick: function(){ setForm(Object.assign({}, form, { slot_minutes: min })); },
                style: {
                  padding: "7px 2px", borderRadius: 7, fontSize: 12, fontWeight: 700, cursor: "pointer",
                  background: active ? C.teal : C.surfaceAlt,
                  color: active ? "#ffffff" : C.textMid,
                  border: "1px solid " + (active ? C.teal : C.border)
                }
              }, min + "m");
            })
          )
        ),

        // Summary Box
        h('div', {
          style: {
            background: C.surfaceAlt, border: "1px solid " + C.border, borderRadius: 9,
            padding: "12px 14px", marginBottom: 16, display: "flex", justifyContent: "space-between", fontSize: 12.5
          }
        },
          h('div', null,
            h('div', { style: { color: C.textLight } }, isAr ? "مدة التواجد" : "Shift Hours"),
            h('div', { className: "tabular", style: { fontWeight: 700, color: C.text, fontSize: 15 } }, shiftHoursStr + (isAr ? " ساعة" : " hrs"))
          ),
          h('div', { style: { textAlign: isAr ? "left" : "right" } },
            h('div', { style: { color: C.textLight } }, isAr ? "السلوتس اليومية" : "Daily Capacity"),
            h('div', { className: "tabular", style: { fontWeight: 700, color: C.teal, fontSize: 15 } }, slots.length + (isAr ? " سلوت" : " slots"))
          )
        ),

        h(Btn, { onClick: saveSchedule, disabled: saving, style: { width: "100%" } },
          saving ? (isAr ? "جاري الحفظ..." : "Saving...") : (isAr ? "حفظ جدول الطبيب" : "Save Doctor Schedule")
        )
      ),

      // ── RIGHT: LIVE TIME-SLOTS BOARD
      h(Card, { style: { padding: 20 } },
        // Date Navigation Header
        h('div', { style: { display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10, marginBottom: 16, paddingBottom: 14, borderBottom: "1px solid " + C.border } },
          h('div', { style: { display: "flex", alignItems: "center", gap: 8 } },
            h(Btn, { variant: "secondary", size: "sm", onClick: function(){ shiftDay(-1); } }, h(Icon, { name: "chevronLeft", size: 14 })),
            h(Btn, { variant: "secondary", size: "sm", onClick: function(){ setDate(TODAY_STR); } }, isAr ? "اليوم" : "Today"),
            h(Btn, { variant: "secondary", size: "sm", onClick: function(){ shiftDay(1); } }, h(Icon, { name: "chevronRight", size: 14 })),
            h('input', {
              type: "date", value: date,
              onChange: function(e){ setDate(e.target.value); },
              style: { height: 32, padding: "0 10px", borderRadius: 7, border: "1px solid " + C.borderDark, fontSize: 12.5, background: C.surfaceAlt, color: C.text }
            })
          ),
          h('div', { style: { display: "flex", gap: 8, alignItems: "center", fontSize: 12, fontWeight: 600 } },
            h('span', { style: { padding: "4px 10px", borderRadius: 6, background: isWorkingDay ? C.tealLight : C.redLight, color: isWorkingDay ? C.teal : C.red } },
              dayLabels[selectedDow] + " · " + (isWorkingDay ? (isAr ? "يوم عمل" : "Working Day") : (isAr ? "إجازة الطبيب" : "Day Off"))
            ),
            h('span', { className: "tabular", style: { color: C.textLight } },
              freeCount + (isAr ? " متاح · " : " free · ") + bookedCount + (isAr ? " محجوز" : " booked")
            )
          )
        ),

        !isWorkingDay && docDayApts.length === 0
          ? h('div', { style: { padding: "44px 20px", textAlign: "center", color: C.textLight } },
              isAr ? "الطبيب في إجازة في هذا اليوم. يمكنك تفعيل اليوم من إعدادات الشيفت على اليسار." : "This clinician is off on this weekday. Enable the day in Shift Settings to open slots."
            )
          : h('div', { style: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(210px, 1fr))", gap: 10 } },
              allDisplayTimes.map(function(slotTime) {
                var apt = docDayApts.find(function(a){ return a.time === slotTime; });
                if (apt) {
                  var pat = patientById(apt.patientId) || { name: "Patient #" + apt.patientId };
                  return h('div', {
                    key: slotTime,
                    style: {
                      padding: "12px 14px", borderRadius: 10,
                      background: C.surfaceAlt, border: "1px solid " + C.borderDark,
                      display: "flex", flexDirection: "column", gap: 8
                    }
                  },
                    h('div', { style: { display: "flex", justifyContent: "space-between", alignItems: "center" } },
                      h('span', { className: "tabular", style: { fontWeight: 700, fontSize: 14, color: C.text } }, slotTime),
                      h(Badge, { status: apt.status })
                    ),
                    h('div', null,
                      h('div', { style: { fontWeight: 600, fontSize: 13, color: C.text } }, pat.name),
                      h('div', { style: { fontSize: 11.5, color: C.textLight } }, apt.type + " · " + formatMoney(apt.fee))
                    ),
                    h(Btn, { variant: "secondary", size: "sm", onClick: function(){ openReschedule(apt); }, style: { width: "100%", marginTop: 2 } },
                      h(Icon, { name: "clock", size: 13 }),
                      isAr ? "تغيير الموعد" : "Reschedule"
                    )
                  );
                }

                // Available Slot
                return h('button', {
                  key: slotTime, type: "button",
                  className: "row-hover",
                  onClick: function(){ openBookSlot(slotTime); },
                  style: {
                    padding: "14px", borderRadius: 10, cursor: "pointer",
                    background: "transparent", border: "1px dashed " + C.borderDark,
                    display: "flex", flexDirection: "column", alignItems: "flex-start", justifyContent: "space-between", gap: 10,
                    textAlign: isAr ? "right" : "left"
                  }
                },
                  h('div', { style: { width: "100%", display: "flex", justifyContent: "space-between", alignItems: "center" } },
                    h('span', { className: "tabular", style: { fontWeight: 700, fontSize: 14, color: C.text } }, slotTime),
                    h('span', { style: { fontSize: 11, fontWeight: 600, color: C.teal, background: C.tealLight, padding: "2px 7px", borderRadius: 5 } },
                      isAr ? "متاح" : "Available"
                    )
                  ),
                  h('div', { style: { fontSize: 12, color: C.textLight, display: "flex", alignItems: "center", gap: 5 } },
                    h(Icon, { name: "plus", size: 13, color: C.teal }),
                    isAr ? "اضغط لحجز مريض" : "Click to book patient"
                  )
                );
              })
            )
      )
    ),

    // ── QUICK BOOK SLOT MODAL
    bookSlotTime ? h('div', {
      style: { position: "fixed", inset: 0, background: "rgba(15, 23, 42, 0.55)", backdropFilter: "blur(3px)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 999, padding: 20 }
    },
      h('div', { className: "fade-in", style: { background: C.card, borderRadius: 12, border: "1px solid " + C.border, padding: 24, width: "100%", maxWidth: 420 } },
        h('div', { style: { fontSize: 17, fontWeight: 700, color: C.text, marginBottom: 4 } }, isAr ? "حجز سلوت" : "Book Time Slot"),
        h('div', { className: "tabular", style: { fontSize: 12.5, color: C.teal, fontWeight: 600, marginBottom: 14 } }, date + " · " + bookSlotTime),
        h('div', {
          style: {
            display: "grid", gridTemplateColumns: "1fr 1fr", gap: 4, padding: 3,
            background: "var(--seg-bg)", borderRadius: 9, border: "1px solid " + C.border, marginBottom: 12
          }
        },
          h('button', {
            type: "button",
            onClick: function(){ setBookForm(Object.assign({}, bookForm, { patientMode: "existing" })); },
            style: {
              padding: "6px 8px", borderRadius: 7, fontSize: 12.5, fontWeight: bookForm.patientMode === "existing" ? 700 : 500,
              border: "none", cursor: "pointer",
              background: bookForm.patientMode === "existing" ? C.card : "transparent",
              color: bookForm.patientMode === "existing" ? C.text : C.textMid
            }
          }, isAr ? "مريض مسجل" : "Existing Patient"),
          h('button', {
            type: "button",
            onClick: function(){ setBookForm(Object.assign({}, bookForm, { patientMode: "new" })); },
            style: {
              padding: "6px 8px", borderRadius: 7, fontSize: 12.5, fontWeight: bookForm.patientMode === "new" ? 700 : 500,
              border: "none", cursor: "pointer",
              background: bookForm.patientMode === "new" ? C.teal : "transparent",
              color: bookForm.patientMode === "new" ? "#fff" : C.textMid
            }
          }, isAr ? "+ مريض جديد" : "+ New Patient")
        ),
        h('div', { style: { display: "flex", flexDirection: "column", gap: 11 } },
          bookForm.patientMode === "existing"
            ? h('select', { value: bookForm.patientId, onChange: function(e){ setBookForm(Object.assign({}, bookForm, { patientId: e.target.value })); }, style: inputStyle },
                (PATIENTS || []).map(function(p){ return h('option', { key: p.id, value: String(p.id) }, p.name + " (" + p.mrn + ")"); })
              )
            : h('div', { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 } },
                h('input', { placeholder: isAr ? "اسم المريض *" : "Patient name *", value: bookForm.newPatName, onChange: function(e){ setBookForm(Object.assign({}, bookForm, { newPatName: e.target.value })); }, style: inputStyle }),
                h('input', { placeholder: isAr ? "الهاتف..." : "Phone...", value: bookForm.newPatPhone, onChange: function(e){ setBookForm(Object.assign({}, bookForm, { newPatPhone: e.target.value })); }, style: inputStyle })
              ),
          h('div', { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 } },
            h('select', { value: bookForm.type, onChange: function(e){ setBookForm(Object.assign({}, bookForm, { type: e.target.value })); }, style: inputStyle },
              h('option', { value: "Consultation" }, isAr ? "كشف" : "Consultation"),
              h('option', { value: "First Visit" },  isAr ? "زيارة أولى" : "First Visit"),
              h('option', { value: "Follow-up" },    isAr ? "متابعة" : "Follow-up"),
              h('option', { value: "Checkup" },      isAr ? "فحص دوري" : "Checkup")
            ),
            h('input', { type: "number", value: bookForm.fee, onChange: function(e){ setBookForm(Object.assign({}, bookForm, { fee: e.target.value })); }, style: inputStyle })
          )
        ),
        h('div', { style: { display: "flex", justifyContent: "flex-end", gap: 8, marginTop: 18 } },
          h(Btn, { variant: "secondary", onClick: function(){ setBookSlotTime(null); } }, t("cancel")),
          h(Btn, { onClick: confirmBookSlot }, isAr ? "تأكيد الحجز" : "Confirm Slot")
        )
      )
    ) : null,

    // ── RESCHEDULE MODAL
    reschApt ? h('div', {
      style: { position: "fixed", inset: 0, background: "rgba(15, 23, 42, 0.55)", backdropFilter: "blur(3px)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 999, padding: 20 }
    },
      h('div', { className: "fade-in", style: { background: C.card, borderRadius: 12, border: "1px solid " + C.border, padding: 24, width: "100%", maxWidth: 440 } },
        h('div', { style: { fontSize: 17, fontWeight: 700, color: C.text, marginBottom: 4 } }, isAr ? "تغيير ميعاد الحجز" : "Reschedule Appointment"),
        h('div', { style: { fontSize: 12.5, color: C.textLight, marginBottom: 16 } },
          ((patientById(reschApt.patientId) || {}).name || "") + " · " + reschApt.date + " " + reschApt.time
        ),
        h('div', { style: { display: "flex", flexDirection: "column", gap: 11 } },
          h('select', { value: reschForm.doctorId, onChange: function(e){ setReschForm(Object.assign({}, reschForm, { doctorId: e.target.value })); }, style: inputStyle },
            doctors.map(function(d){ return h('option', { key: d.id, value: String(d.id) }, d.name); })
          ),
          h('input', { type: "date", value: reschForm.date, onChange: function(e){ setReschForm(Object.assign({}, reschForm, { date: e.target.value })); }, style: inputStyle }),
          h('div', null,
            h('label', { style: { display: "block", fontSize: 12, fontWeight: 600, color: C.textMid, marginBottom: 6 } }, isAr ? "اختر السلوت الجديد" : "Select New Slot"),
            h('div', { style: { display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 6, maxHeight: 160, overflowY: "auto" } },
              reschSlots.map(function(sl) {
                var taken = reschTaken.indexOf(sl) !== -1;
                var picked = reschForm.time === sl;
                return h('button', {
                  key: sl, type: "button", disabled: taken,
                  onClick: function(){ setReschForm(Object.assign({}, reschForm, { time: sl })); },
                  style: {
                    padding: "7px 4px", borderRadius: 7, fontSize: 12, fontWeight: 600,
                    cursor: taken ? "not-allowed" : "pointer", opacity: taken ? 0.35 : 1,
                    background: picked ? C.teal : C.surfaceAlt,
                    color: picked ? "#fff" : C.text,
                    border: "1px solid " + (picked ? C.teal : C.border)
                  }
                }, sl);
              })
            )
          )
        ),
        h('div', { style: { display: "flex", justifyContent: "flex-end", gap: 8, marginTop: 18 } },
          h(Btn, { variant: "secondary", onClick: function(){ setReschApt(null); } }, t("cancel")),
          h(Btn, { onClick: confirmReschedule }, isAr ? "حفظ الموعد الجديد" : "Save New Time")
        )
      )
    ) : null
  );
}
