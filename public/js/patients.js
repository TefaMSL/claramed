// ═══════════════════════════════════════════════════════════════════
//  ClaraMed — Patients Directory & Clinical Patient File (Live D1 + Print Rx)
// ═══════════════════════════════════════════════════════════════════

function PatientsPage(props) {
  var user     = props.user;
  var onSelect = props.onSelect;
  var isAr     = (localStorage.getItem('claramed_lang') || 'en') === 'ar';

  var searchState = useState("");    var search    = searchState[0]; var setSearch    = searchState[1];
  var modalState  = useState(false); var showModal = modalState[0];  var setShowModal = modalState[1];
  var toastState  = useState("");    var toast     = toastState[0];  var setToast     = toastState[1];

  var doctors = (USERS || []).filter(function(u){ return u.role === "doctor"; });
  var formState = useState({
    name: "", phone: "", age: "", blood: "O+", allergies: "None",
    doctorId: doctors[0] ? String(doctors[0].id) : String(user.id)
  });
  var form = formState[0]; var setForm = formState[1];

  var baseList = user.role === "doctor"
    ? (PATIENTS || []).filter(function(p){ return p.doctorId === user.id; })
    : (PATIENTS || []);

  var filtered = baseList.filter(function(p) {
    var q = search.toLowerCase().trim();
    if (!q) return true;
    return (p.name || "").toLowerCase().indexOf(q) !== -1 ||
           (p.phone || "").toLowerCase().indexOf(q) !== -1 ||
           (p.mrn || "").toLowerCase().indexOf(q) !== -1;
  });

  function showToast(msg) {
    setToast(msg);
    setTimeout(function(){ setToast(""); }, 2600);
  }

  function addPatient() {
    if (!form.name || !form.phone) {
      showToast(isAr ? "من فضلك أدخل اسم المريض ورقم الهاتف." : "Please enter patient name and phone.");
      return;
    }
    apiFetch('/patients', {
      method: 'POST',
      body: JSON.stringify({
        name: form.name,
        phone: form.phone,
        age: parseInt(form.age) || 30,
        blood_type: form.blood,
        allergies: form.allergies || "None",
        doctor_id: parseInt(form.doctorId) || user.id
      })
    })
    .then(function() {
      setShowModal(false);
      setForm({ name: "", phone: "", age: "", blood: "O+", allergies: "None", doctorId: doctors[0] ? String(doctors[0].id) : String(user.id) });
      showToast(isAr ? "✓ تم تسجيل المريض بنجاح" : "✓ Patient registered successfully");
      if (props.onReload) props.onReload();
    })
    .catch(function(err) { showToast("Error: " + (err.error || "Failed to add patient")); });
  }

  var inputStyle = {
    width: "100%", height: 38, padding: "0 12px", borderRadius: 8,
    border: "1px solid " + C.borderDark, fontSize: 13.5, background: C.card, color: C.text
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
      title: user.role === "doctor" ? t("myPatients") : t("patients"),
      sub:   filtered.length + " " + t("patientsCount"),
      action: h(Btn, { onClick: function(){ setShowModal(true); } },
        h(Icon, { name: "plus", size: 14, color: "#fff" }),
        isAr ? "إضافة مريض" : "Register Patient"
      )
    }),

    // Search bar
    h('div', { style: { position: "relative", maxWidth: 380, marginBottom: 16 } },
      h(Icon, { name: "search", size: 15, color: C.textLight, style: { position: "absolute", top: "50%", transform: "translateY(-50%)", left: isAr ? "auto" : 12, right: isAr ? 12 : "auto" } }),
      h('input', {
        placeholder: t("searchPlaceholder"),
        value: search,
        onChange: function(e){ setSearch(e.target.value); },
        style: Object.assign({}, inputStyle, { paddingLeft: isAr ? 12 : 36, paddingRight: isAr ? 36 : 12 })
      })
    ),

    // Patients Table
    h(Card, { style: { overflow: "hidden" } },
      h('div', {
        style: {
          padding: "10px 20px", background: C.surfaceAlt, borderBottom: "1px solid " + C.border,
          display: "grid", gridTemplateColumns: "100px 1.8fr 1.2fr 64px 74px 1.2fr 1.3fr 90px",
          gap: 10, fontSize: 11, fontWeight: 600, color: C.textLight, textTransform: "uppercase", letterSpacing: "0.04em"
        }
      },
        h('div', null, "MRN"),
        h('div', null, t("name")),
        h('div', null, t("phone")),
        h('div', null, t("age")),
        h('div', null, t("blood")),
        h('div', null, t("allergies")),
        h('div', null, t("doctor")),
        h('div', { style: { textAlign: isAr ? "left" : "right" } }, t("actions"))
      ),
      filtered.length === 0
        ? h('div', { style: { padding: 40, textAlign: "center", color: C.textLight } }, t("noPatients"))
        : filtered.map(function(p) {
            var doc = userById(p.doctorId) || { name: "—" };
            var hasAllergy = p.allergies && p.allergies !== "None";
            return h('div', {
              key: p.id,
              className: "row-hover",
              onClick: function(){ onSelect(p); },
              style: {
                padding: "12px 20px", borderBottom: "1px solid " + C.divider, cursor: "pointer",
                display: "grid", gridTemplateColumns: "100px 1.8fr 1.2fr 64px 74px 1.2fr 1.3fr 90px",
                gap: 10, alignItems: "center", fontSize: 13
              }
            },
              h('div', { className: "tabular", style: { fontSize: 12, fontWeight: 600, color: C.teal } }, p.mrn),
              h('div', { style: { fontWeight: 600, color: C.text } }, p.name),
              h('div', { className: "tabular", style: { color: C.textMid } }, p.phone),
              h('div', { className: "tabular", style: { color: C.textMid } }, p.age),
              h('div', null, h('span', { style: { background: C.surfaceAlt, border: "1px solid " + C.border, borderRadius: 5, padding: "2px 7px", fontSize: 11.5, fontWeight: 700, color: C.text } }, p.blood || "—")),
              h('div', null, h('span', { style: { color: hasAllergy ? C.red : C.textLight, fontWeight: hasAllergy ? 600 : 400, fontSize: 12.5 } }, p.allergies || "None")),
              h('div', { style: { color: C.textMid, fontSize: 12.5 } }, doc.name),
              h('div', { style: { textAlign: isAr ? "left" : "right" } },
                h(Btn, { variant: "secondary", size: "sm", onClick: function(e){ e.stopPropagation(); onSelect(p); } }, t("details"))
              )
            );
          })
    ),

    // Register Patient Modal
    showModal ? h('div', {
      style: {
        position: "fixed", inset: 0, background: "rgba(15, 23, 42, 0.55)", backdropFilter: "blur(3px)",
        display: "flex", alignItems: "center", justifyContent: "center", zIndex: 999, padding: 20
      }
    },
      h('div', {
        className: "fade-in",
        style: { background: C.card, borderRadius: 12, border: "1px solid " + C.border, padding: 24, width: "100%", maxWidth: 440 }
      },
        h('div', { style: { fontSize: 17, fontWeight: 700, color: C.text, marginBottom: 16 } }, isAr ? "تسجيل مريض جديد" : "Register New Patient"),
        h('div', { style: { display: "flex", flexDirection: "column", gap: 11 } },
          h('input', { placeholder: t("name"), value: form.name, onChange: function(e){ setForm(Object.assign({}, form, { name: e.target.value })); }, style: inputStyle }),
          h('input', { placeholder: t("phone"), value: form.phone, onChange: function(e){ setForm(Object.assign({}, form, { phone: e.target.value })); }, style: inputStyle }),
          h('div', { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 } },
            h('input', { type: "number", placeholder: t("age"), value: form.age, onChange: function(e){ setForm(Object.assign({}, form, { age: e.target.value })); }, style: inputStyle }),
            h('select', { value: form.blood, onChange: function(e){ setForm(Object.assign({}, form, { blood: e.target.value })); }, style: inputStyle },
              ["A+","A-","B+","B-","AB+","AB-","O+","O-"].map(function(b){ return h('option', { key: b, value: b }, b); })
            )
          ),
          h('input', { placeholder: t("allergies"), value: form.allergies, onChange: function(e){ setForm(Object.assign({}, form, { allergies: e.target.value })); }, style: inputStyle }),
          h('select', { value: form.doctorId, onChange: function(e){ setForm(Object.assign({}, form, { doctorId: e.target.value })); }, style: inputStyle },
            doctors.map(function(d){ return h('option', { key: d.id, value: d.id }, d.name); })
          )
        ),
        h('div', { style: { display: "flex", justifyContent: "flex-end", gap: 8, marginTop: 20 } },
          h(Btn, { variant: "secondary", onClick: function(){ setShowModal(false); } }, t("cancel")),
          h(Btn, { onClick: addPatient }, t("save"))
        )
      )
    ) : null
  );
}

// ─── PATIENT CLINICAL FILE + LIVE D1 PRESCRIPTIONS + PRINT RX ───
function PatientFilePage(props) {
  var patient = props.patient;
  var user    = props.user;
  var onBack  = props.onBack;
  var isAr    = (localStorage.getItem('claramed_lang') || 'en') === 'ar';

  var tabState    = useState("files"); var tab = tabState[0]; var setTab = tabState[1];
  var rxState     = useState([]);      var rxList = rxState[0]; var setRxList = rxState[1];
  var filesState  = useState([]);      var filesList = filesState[0]; var setFilesList = filesState[1];
  var catState    = useState("all");   var fileCat = catState[0]; var setFileCat = catState[1];
  var previewSt   = useState(null);    var previewFile = previewSt[0]; var setPreviewFile = previewSt[1];
  var modalSt     = useState(false);   var showRxModal = modalSt[0]; var setShowRxModal = modalSt[1];
  var upModalSt   = useState(false);   var showUpModal = upModalSt[0]; var setShowUpModal = upModalSt[1];
  var uploadingSt = useState(false);   var uploading = uploadingSt[0]; var setUploading = uploadingSt[1];
  var toastSt     = useState("");      var toast = toastSt[0]; var setToast = toastSt[1];
  var formSt      = useState({ diagnosis: "", drugName: "", dose: "", freq: "Twice daily", duration: "7 days", notes: "" });
  var form        = formSt[0]; var setForm = formSt[1];
  var upFormSt    = useState({ category: "xray", title: "", notes: "", file_name: "", mime_type: "", size_bytes: 0, data_url: "" });
  var upForm      = upFormSt[0]; var setUpForm = upFormSt[1];

  function loadRx() {
    apiFetch('/prescriptions?patient_id=' + patient.id)
      .then(function(rows){ setRxList(Array.isArray(rows) ? rows : []); })
      .catch(function(){ setRxList([]); });
  }

  function loadFiles() {
    apiFetch('/files?patient_id=' + patient.id)
      .then(function(rows){ setFilesList(Array.isArray(rows) ? rows : []); })
      .catch(function(){ setFilesList([]); });
  }

  useEffect(function(){ loadRx(); loadFiles(); }, [patient.id]);

  function onFilePicked(e) {
    var f = e.target.files && e.target.files[0];
    if (!f) return;
    if (f.size > 1500000) {
      setToast(isAr ? "حجم الملف كبير جداً (الحد الأقصى 1.5 ميجا)" : "File too large (max 1.5 MB)");
      setTimeout(function(){ setToast(""); }, 3000);
      return;
    }
    var reader = new FileReader();
    reader.onload = function(ev) {
      setUpForm(function(prev) {
        return Object.assign({}, prev, {
          title: prev.title || f.name.replace(/\.[^/.]+$/, ""),
          file_name: f.name,
          mime_type: f.type || "application/octet-stream",
          size_bytes: f.size,
          data_url: ev.target.result
        });
      });
    };
    reader.readAsDataURL(f);
  }

  function saveFile() {
    if (!upForm.title || !upForm.data_url) return;
    setUploading(true);
    apiFetch('/files', {
      method: 'POST',
      body: JSON.stringify({
        patient_id: patient.id,
        category: upForm.category,
        title: upForm.title,
        file_name: upForm.file_name,
        mime_type: upForm.mime_type,
        size_bytes: upForm.size_bytes,
        notes: upForm.notes,
        data_url: upForm.data_url
      })
    })
    .then(function() {
      setUploading(false);
      setShowUpModal(false);
      setUpForm({ category: "xray", title: "", notes: "", file_name: "", mime_type: "", size_bytes: 0, data_url: "" });
      setToast(isAr ? "✓ تم رفع الملف الطبي وحفظه في ملف المريض" : "✓ Medical file uploaded & saved to D1");
      setTimeout(function(){ setToast(""); }, 2600);
      loadFiles();
    })
    .catch(function(err) {
      setUploading(false);
      setToast("Error: " + ((err && err.error) || "Upload failed"));
      setTimeout(function(){ setToast(""); }, 3000);
    });
  }

  function deleteFile(fileId) {
    apiFetch('/files/' + fileId, { method: 'DELETE' })
      .then(function() {
        setFilesList(function(prev){ return prev.filter(function(x){ return x.id !== fileId; }); });
        setToast(isAr ? "✓ تم حذف الملف" : "✓ File deleted");
        setTimeout(function(){ setToast(""); }, 2200);
      });
  }

  var fileCategories = [
    { id: "all",    label: isAr ? "الكل"     : "All" },
    { id: "xray",   label: isAr ? "أشعة"     : "X-Ray / Scan" },
    { id: "lab",    label: isAr ? "تحاليل"   : "Lab Tests" },
    { id: "rx",     label: isAr ? "روشتات"   : "Prescriptions" },
    { id: "report", label: isAr ? "تقارير"   : "Reports" }
  ];
  var filteredFiles = filesList.filter(function(f){ return fileCat === "all" || f.category === fileCat; });

  var patApts = (ALL_APTS || []).filter(function(a){ return a.patientId === patient.id; })
    .sort(function(a,b){ return (b.date + b.time).localeCompare(a.date + a.time); });

  function saveRx() {
    if (!form.diagnosis || !form.drugName) return;
    apiFetch('/prescriptions', {
      method: 'POST',
      body: JSON.stringify({
        patient_id: patient.id,
        doctor_id: user.id,
        date: TODAY_STR,
        diagnosis: form.diagnosis,
        drugs: [{ name: form.drugName, dose: form.dose || "1 tab", freq: form.freq, duration: form.duration }],
        notes: form.notes
      })
    })
    .then(function() {
      setShowRxModal(false);
      setForm({ diagnosis: "", drugName: "", dose: "", freq: "Twice daily", duration: "7 days", notes: "" });
      setToast(isAr ? "✓ تم حفظ الروشتة في قاعدة البيانات" : "✓ Prescription saved to D1");
      setTimeout(function(){ setToast(""); }, 2500);
      loadRx();
    });
  }

  function printRx(rx) {
    var clinic = {};
    try { clinic = JSON.parse(localStorage.getItem('claramed_clinic') || '{}'); } catch(e) {}
    var doc = userById(rx.doctor_id) || user;
    var drugsHtml = (rx.drugs || []).map(function(d) {
      return '<tr><td style="padding:10px 12px;border-bottom:1px solid #e5e7eb;font-weight:600">' + d.name + '</td>' +
             '<td style="padding:10px 12px;border-bottom:1px solid #e5e7eb">' + d.dose + '</td>' +
             '<td style="padding:10px 12px;border-bottom:1px solid #e5e7eb">' + d.freq + '</td>' +
             '<td style="padding:10px 12px;border-bottom:1px solid #e5e7eb">' + d.duration + '</td></tr>';
    }).join('');
    var w = window.open('', '_blank', 'width=760,height=860');
    if (!w) return;
    w.document.write(
      '<!DOCTYPE html><html><head><title>Rx - ' + patient.name + '</title>' +
      '<style>body{font-family:Inter,Arial,sans-serif;color:#0f172a;padding:40px;max-width:720px;margin:0 auto}' +
      '.head{display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #0f766e;padding-bottom:18px;margin-bottom:24px}' +
      '.brand{display:flex;align-items:center;gap:12px}.meta{display:grid;grid-template-columns:1fr 1fr;gap:12px;background:#f8fafc;padding:16px;border-radius:10px;border:1px solid #e5e7eb;margin-bottom:24px;font-size:13px}' +
      'table{width:100%;border-collapse:collapse;margin:16px 0;font-size:13.5px}th{text-align:left;background:#f1f5f9;padding:10px 12px;font-size:11px;text-transform:uppercase;color:#64748b}' +
      '</style></head><body>' +
      '<div class="head"><div class="brand"><img src="' + window.location.origin + '/logo.svg" width="40" height="40" />' +
      '<div><div style="font-size:20px;font-weight:800">' + (clinic.name || 'ClaraMed Clinic') + '</div>' +
      '<div style="font-size:12px;color:#64748b">' + (clinic.address || '') + ' · ' + (clinic.phone || '') + '</div></div></div>' +
      '<div style="text-align:right;font-size:12px;color:#64748b"><strong>Prescription (Rx)</strong><br/>Date: ' + rx.date + '</div></div>' +
      '<div class="meta"><div><strong>Patient:</strong> ' + patient.name + '<br/><strong>MRN:</strong> ' + patient.mrn + '</div>' +
      '<div><strong>Age / Blood:</strong> ' + patient.age + ' yrs · ' + (patient.blood || '—') + '<br/><strong>Doctor:</strong> ' + (doc.name || '') + '</div></div>' +
      '<div style="margin-bottom:14px"><strong>Diagnosis:</strong> ' + rx.diagnosis + '</div>' +
      '<table><thead><tr><th>Medication</th><th>Dosage</th><th>Frequency</th><th>Duration</th></tr></thead><tbody>' + drugsHtml + '</tbody></table>' +
      (rx.notes ? '<div style="margin-top:20px;padding:14px;background:#f0fdfa;border:1px solid #99f6e4;border-radius:8px;font-size:13px"><strong>Clinical Notes:</strong> ' + rx.notes + '</div>' : '') +
      '<div style="margin-top:48px;display:flex;justify-content:space-between;font-size:12px;color:#64748b;border-top:1px solid #e5e7eb;padding-top:14px"><span>ClaraMed Practice OS</span><span>Signature: ______________________</span></div>' +
      '<script>window.onload=function(){window.print();}</script></body></html>'
    );
    w.document.close();
  }

  var inputStyle = {
    width: "100%", height: 38, padding: "0 12px", borderRadius: 8,
    border: "1px solid " + C.borderDark, fontSize: 13.5, background: C.card, color: C.text
  };

  return h('div', { className: "fade-in" },
    toast ? h('div', { style: { background: C.tealLight, color: C.teal, border: "1px solid " + C.border, borderRadius: 8, padding: "10px 14px", marginBottom: 16, fontWeight: 600, fontSize: 13 } }, toast) : null,

    h('div', { style: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18, flexWrap: "wrap", gap: 10 } },
      h(Btn, { variant: "secondary", size: "sm", onClick: onBack },
        h(Icon, { name: "chevronLeft", size: 14 }),
        isAr ? "العودة للمرضى" : "Back to Patients"
      ),
      h('div', { style: { display: "flex", gap: 8 } },
        h(Btn, { variant: "secondary", size: "sm", onClick: function(){ setShowUpModal(true); } },
          h(Icon, { name: "upload", size: 14 }),
          isAr ? "رفع أشعة / تحليل / روشتة" : "Upload Medical File"
        ),
        h(Btn, { size: "sm", onClick: function(){ setShowRxModal(true); } },
          h(Icon, { name: "plus", size: 14, color: "#fff" }),
          isAr ? "روشتة جديدة" : "New Prescription"
        )
      )
    ),

    // Patient Header Card
    h(Card, { style: { padding: "20px 24px", marginBottom: 18, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 16 } },
      h('div', { style: { display: "flex", alignItems: "center", gap: 14 } },
        h('div', { style: { width: 46, height: 46, borderRadius: "50%", background: C.tealLight, color: C.teal, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 18 } }, patient.name.charAt(0)),
        h('div', null,
          h('div', { style: { fontSize: 19, fontWeight: 700, color: C.text } }, patient.name),
          h('div', { className: "tabular", style: { fontSize: 12.5, color: C.textLight, marginTop: 2 } },
            patient.mrn + " · " + patient.phone + " · " + patient.age + (isAr ? " سنة" : " yrs")
          )
        )
      ),
      h('div', { style: { display: "flex", gap: 12 } },
        h('div', { style: { padding: "8px 14px", borderRadius: 8, background: C.surfaceAlt, border: "1px solid " + C.border, fontSize: 12 } },
          h('div', { style: { color: C.textLight } }, t("blood")),
          h('div', { style: { fontWeight: 700, color: C.text, fontSize: 14 } }, patient.blood || "—")
        ),
        h('div', { style: { padding: "8px 14px", borderRadius: 8, background: C.surfaceAlt, border: "1px solid " + C.border, fontSize: 12 } },
          h('div', { style: { color: C.textLight } }, t("allergies")),
          h('div', { style: { fontWeight: 700, color: patient.allergies && patient.allergies !== "None" ? C.red : C.text, fontSize: 14 } }, patient.allergies || "None")
        )
      )
    ),

    // Tabs
    h('div', { style: { display: "inline-flex", gap: 4, padding: 3, background: "var(--seg-bg)", borderRadius: 9, border: "1px solid " + C.border, marginBottom: 16, flexWrap: "wrap" } },
      [
        { id: "files",         label: (isAr ? "الملفات والأشعة والتحاليل" : "Medical Files") + " (" + filesList.length + ")" },
        { id: "prescriptions", label: t("prescriptions") + " (" + rxList.length + ")" },
        { id: "visits",        label: t("appointments")  + " (" + patApts.length + ")" }
      ].map(function(tb) {
        var active = tab === tb.id;
        return h('button', {
          key: tb.id, type: "button", onClick: function(){ setTab(tb.id); },
          style: {
            padding: "6px 14px", borderRadius: 7, fontSize: 12.5, fontWeight: active ? 600 : 500,
            border: "none", cursor: "pointer", background: active ? C.card : "transparent", color: active ? C.text : C.textMid
          }
        }, tb.label);
      })
    ),

    tab === "files"
      ? h('div', null,
          // Category filter bar
          h('div', { style: { display: "flex", gap: 6, marginBottom: 14, flexWrap: "wrap" } },
            fileCategories.map(function(c) {
              var active = fileCat === c.id;
              return h('button', {
                key: c.id, type: "button", onClick: function(){ setFileCat(c.id); },
                style: {
                  padding: "5px 12px", borderRadius: 999, fontSize: 12, fontWeight: 600, cursor: "pointer",
                  background: active ? C.teal : C.card,
                  color: active ? "#fff" : C.textMid,
                  border: "1px solid " + (active ? C.teal : C.border)
                }
              }, c.label);
            })
          ),
          filteredFiles.length === 0
            ? h(Card, { style: { padding: 36, textAlign: "center", color: C.textLight } },
                h('div', { style: { marginBottom: 12 } }, isAr ? "لا توجد ملفات طبية في هذا القسم بعد." : "No medical files uploaded in this category yet."),
                h(Btn, { size: "sm", onClick: function(){ setShowUpModal(true); } },
                  h(Icon, { name: "upload", size: 14, color: "#fff" }),
                  isAr ? "رفع أول ملف" : "Upload File"
                )
              )
            : h('div', { style: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: 14 } },
                filteredFiles.map(function(f) {
                  var isImg = (f.mime_type || "").indexOf("image/") === 0;
                  var catObj = fileCategories.find(function(c){ return c.id === f.category; }) || { label: f.category };
                  return h(Card, { key: f.id, style: { overflow: "hidden", display: "flex", flexDirection: "column" } },
                    // Preview thumbnail
                    h('div', {
                      onClick: function(){ setPreviewFile(f); },
                      style: {
                        height: 150, background: C.surfaceAlt, borderBottom: "1px solid " + C.border,
                        display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", overflow: "hidden", position: "relative"
                      }
                    },
                      isImg
                        ? h('img', { src: f.data_url, alt: f.title, style: { width: "100%", height: "100%", objectFit: "cover" } })
                        : h('div', { style: { textAlign: "center", color: C.textLight } },
                            h(Icon, { name: "fileText", size: 34, color: C.teal }),
                            h('div', { style: { fontSize: 11.5, marginTop: 6, fontWeight: 600 } }, (f.mime_type || "PDF").toUpperCase())
                          ),
                      h('span', {
                        style: {
                          position: "absolute", top: 10, left: isAr ? "auto" : 10, right: isAr ? 10 : "auto",
                          background: "rgba(15, 23, 42, 0.8)", color: "#5eead4",
                          fontSize: 10.5, fontWeight: 700, padding: "3px 8px", borderRadius: 6
                        }
                      }, catObj.label)
                    ),
                    // Metadata + Actions
                    h('div', { style: { padding: "14px 16px", flex: 1, display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 10 } },
                      h('div', null,
                        h('div', { style: { fontWeight: 700, color: C.text, fontSize: 14 } }, f.title),
                        h('div', { className: "tabular", style: { fontSize: 11.5, color: C.textLight, marginTop: 2 } },
                          f.created_at + " · " + Math.max(1, Math.round((f.size_bytes || 0) / 1024)) + " KB"
                        ),
                        f.notes ? h('div', { style: { fontSize: 12, color: C.textMid, marginTop: 6 } }, f.notes) : null
                      ),
                      h('div', { style: { display: "flex", gap: 6 } },
                        h(Btn, { variant: "secondary", size: "sm", onClick: function(){ setPreviewFile(f); }, style: { flex: 1 } },
                          h(Icon, { name: "eye", size: 13 }),
                          isAr ? "عرض" : "View"
                        ),
                        h('a', {
                          href: f.data_url, download: f.file_name || f.title,
                          style: {
                            padding: "6px 10px", borderRadius: 8, border: "1px solid " + C.borderDark,
                            background: C.card, color: C.textMid, display: "inline-flex", alignItems: "center", justifyContent: "center", textDecoration: "none"
                          },
                          title: isAr ? "تحميل" : "Download"
                        }, h(Icon, { name: "download", size: 13 })),
                        h('button', {
                          type: "button", className: "nav-btn",
                          onClick: function(){ deleteFile(f.id); },
                          title: isAr ? "حذف" : "Delete",
                          style: {
                            padding: "6px 10px", borderRadius: 8, border: "1px solid " + C.borderDark,
                            background: C.card, color: C.red, cursor: "pointer", display: "inline-flex", alignItems: "center"
                          }
                        }, h(Icon, { name: "trash", size: 13, color: C.red }))
                      )
                    )
                  );
                })
              )
        )
      : tab === "prescriptions"
      ? h('div', { style: { display: "flex", flexDirection: "column", gap: 12 } },
          rxList.length === 0
            ? h(Card, { style: { padding: 32, textAlign: "center", color: C.textLight } }, isAr ? "لا توجد روشتات مسجلة لهذا المريض بعد." : "No prescriptions recorded for this patient yet.")
            : rxList.map(function(rx) {
                return h(Card, { key: rx.id, style: { padding: "18px 22px" } },
                  h('div', { style: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 } },
                    h('div', null,
                      h('div', { style: { fontWeight: 700, color: C.text, fontSize: 15 } }, rx.diagnosis),
                      h('div', { className: "tabular", style: { fontSize: 12, color: C.textLight } }, rx.date)
                    ),
                    h(Btn, { variant: "secondary", size: "sm", onClick: function(){ printRx(rx); } },
                      h(Icon, { name: "printer", size: 14 }),
                      isAr ? "طباعة الروشتة" : "Print Rx"
                    )
                  ),
                  (rx.drugs || []).map(function(d, idx) {
                    return h('div', { key: idx, style: { display: "flex", justifyContent: "space-between", padding: "8px 12px", borderRadius: 7, background: C.surfaceAlt, marginBottom: 6, fontSize: 13 } },
                      h('strong', { style: { color: C.text } }, d.name + " · " + d.dose),
                      h('span', { style: { color: C.textLight } }, d.freq + " · " + d.duration)
                    );
                  }),
                  rx.notes ? h('div', { style: { fontSize: 12.5, color: C.textMid, marginTop: 8 } }, rx.notes) : null
                );
              })
        )
      : h(Card, { style: { overflow: "hidden" } },
          patApts.slice(0, 30).map(function(a) {
            return h('div', { key: a.id, className: "row-hover", style: { display: "flex", justifyContent: "space-between", alignItems: "center", padding: "11px 20px", borderBottom: "1px solid " + C.divider, fontSize: 13 } },
              h('div', { className: "tabular", style: { fontWeight: 600, color: C.text } }, a.date + " · " + a.time),
              h('div', { style: { color: C.textMid } }, a.type),
              h(Badge, { status: a.status }),
              h('div', { className: "tabular", style: { fontWeight: 600, color: C.text } }, formatMoney(a.fee))
            );
          })
        ),

    showRxModal ? h('div', {
      style: { position: "fixed", inset: 0, background: "rgba(15, 23, 42, 0.55)", backdropFilter: "blur(3px)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 999, padding: 20 }
    },
      h('div', { className: "fade-in", style: { background: C.card, borderRadius: 12, border: "1px solid " + C.border, padding: 24, width: "100%", maxWidth: 440 } },
        h('div', { style: { fontSize: 17, fontWeight: 700, color: C.text, marginBottom: 16 } }, isAr ? "كتابة روشتة جديدة" : "New Prescription"),
        h('div', { style: { display: "flex", flexDirection: "column", gap: 11 } },
          h('input', { placeholder: isAr ? "التشخيص..." : "Diagnosis...", value: form.diagnosis, onChange: function(e){ setForm(Object.assign({}, form, { diagnosis: e.target.value })); }, style: inputStyle }),
          h('input', { placeholder: isAr ? "اسم الدواء..." : "Medication name...", value: form.drugName, onChange: function(e){ setForm(Object.assign({}, form, { drugName: e.target.value })); }, style: inputStyle }),
          h('div', { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 } },
            h('input', { placeholder: isAr ? "الجرعة (500mg)" : "Dose (e.g. 500mg)", value: form.dose, onChange: function(e){ setForm(Object.assign({}, form, { dose: e.target.value })); }, style: inputStyle }),
            h('input', { placeholder: isAr ? "المدة (7 days)" : "Duration (e.g. 7 days)", value: form.duration, onChange: function(e){ setForm(Object.assign({}, form, { duration: e.target.value })); }, style: inputStyle })
          ),
          h('input', { placeholder: isAr ? "التكرار (Twice daily)" : "Frequency", value: form.freq, onChange: function(e){ setForm(Object.assign({}, form, { freq: e.target.value })); }, style: inputStyle }),
          h('textarea', { placeholder: isAr ? "ملاحظات طبية..." : "Clinical notes...", rows: 3, value: form.notes, onChange: function(e){ setForm(Object.assign({}, form, { notes: e.target.value })); }, style: Object.assign({}, inputStyle, { height: "auto", padding: 10 }) })
        ),
        h('div', { style: { display: "flex", justifyContent: "flex-end", gap: 8, marginTop: 18 } },
          h(Btn, { variant: "secondary", onClick: function(){ setShowRxModal(false); } }, t("cancel")),
          h(Btn, { onClick: saveRx }, t("save"))
        )
      )
    ) : null,

    // Upload Medical File Modal
    showUpModal ? h('div', {
      style: { position: "fixed", inset: 0, background: "rgba(15, 23, 42, 0.55)", backdropFilter: "blur(3px)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 999, padding: 20 }
    },
      h('div', { className: "fade-in", style: { background: C.card, borderRadius: 12, border: "1px solid " + C.border, padding: 24, width: "100%", maxWidth: 440 } },
        h('div', { style: { fontSize: 17, fontWeight: 700, color: C.text, marginBottom: 16 } }, isAr ? "رفع ملف طبي (أشعة / تحليل / روشتة)" : "Upload Medical File"),
        h('div', { style: { display: "flex", flexDirection: "column", gap: 11 } },
          h('select', { value: upForm.category, onChange: function(e){ setUpForm(Object.assign({}, upForm, { category: e.target.value })); }, style: inputStyle },
            h('option', { value: "xray" },   isAr ? "أشعة (X-Ray / CT / MRI)" : "X-Ray / Scan"),
            h('option', { value: "lab" },    isAr ? "تحاليل طبية (Lab Test)"   : "Lab Test"),
            h('option', { value: "rx" },     isAr ? "صورة روشتة (Prescription)": "Scanned Prescription"),
            h('option', { value: "report" }, isAr ? "تقرير طبي (Report)"       : "Medical Report")
          ),
          h('input', {
            placeholder: isAr ? "عنوان الملف (مثال: أشعة بانوراما أو تحليل CBC)" : "Document title (e.g. Chest X-Ray or CBC)",
            value: upForm.title,
            onChange: function(e){ setUpForm(Object.assign({}, upForm, { title: e.target.value })); },
            style: inputStyle
          }),
          h('div', {
            style: {
              border: "1.5px dashed " + C.borderDark, borderRadius: 9, padding: "14px",
              background: C.surfaceAlt, textAlign: "center"
            }
          },
            h('input', { type: "file", accept: "image/*,.pdf", onChange: onFilePicked, style: { fontSize: 12.5, color: C.textMid, width: "100%" } }),
            upForm.file_name ? h('div', { style: { fontSize: 12, color: C.teal, fontWeight: 600, marginTop: 6 } }, "✓ " + upForm.file_name) : h('div', { style: { fontSize: 11.5, color: C.textLight, marginTop: 4 } }, isAr ? "يدعم صور JPG / PNG وملفات PDF (حتى 1.5 ميجا)" : "Supports JPG, PNG, WebP, and PDF (up to 1.5 MB)")
          ),
          h('textarea', {
            placeholder: isAr ? "ملاحظات الطبيب على الأشعة أو التحليل..." : "Clinical notes / findings...",
            rows: 2, value: upForm.notes,
            onChange: function(e){ setUpForm(Object.assign({}, upForm, { notes: e.target.value })); },
            style: Object.assign({}, inputStyle, { height: "auto", padding: 10 })
          })
        ),
        h('div', { style: { display: "flex", justifyContent: "flex-end", gap: 8, marginTop: 18 } },
          h(Btn, { variant: "secondary", onClick: function(){ setShowUpModal(false); } }, t("cancel")),
          h(Btn, { onClick: saveFile, disabled: uploading || !upForm.data_url }, uploading ? (isAr ? "جاري الرفع..." : "Uploading...") : (isAr ? "حفظ الملف" : "Save File"))
        )
      )
    ) : null,

    // Lightbox File Viewer Modal
    previewFile ? h('div', {
      onClick: function(){ setPreviewFile(null); },
      style: { position: "fixed", inset: 0, background: "rgba(9, 13, 22, 0.8)", backdropFilter: "blur(4px)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, padding: 24 }
    },
      h('div', {
        onClick: function(e){ e.stopPropagation(); },
        style: { background: C.card, borderRadius: 12, border: "1px solid " + C.border, maxWidth: 820, width: "100%", maxHeight: "90vh", display: "flex", flexDirection: "column", overflow: "hidden" }
      },
        h('div', { style: { padding: "14px 18px", borderBottom: "1px solid " + C.border, display: "flex", justifyContent: "space-between", alignItems: "center" } },
          h('div', null,
            h('div', { style: { fontWeight: 700, color: C.text, fontSize: 15 } }, previewFile.title),
            h('div', { style: { fontSize: 12, color: C.textLight } }, previewFile.file_name + " · " + previewFile.created_at)
          ),
          h('div', { style: { display: "flex", gap: 8 } },
            h('a', {
              href: previewFile.data_url, download: previewFile.file_name || previewFile.title,
              style: { padding: "6px 12px", borderRadius: 7, background: C.teal, color: "#fff", fontSize: 12.5, fontWeight: 600, textDecoration: "none", display: "inline-flex", alignItems: "center", gap: 6 }
            }, h(Icon, { name: "download", size: 13, color: "#fff" }), isAr ? "تحميل" : "Download"),
            h(Btn, { variant: "secondary", size: "sm", onClick: function(){ setPreviewFile(null); } }, h(Icon, { name: "x", size: 14 }))
          )
        ),
        h('div', { style: { padding: 18, overflow: "auto", flex: 1, display: "flex", justifyContent: "center", alignItems: "center", background: C.bg } },
          (previewFile.mime_type || "").indexOf("image/") === 0
            ? h('img', { src: previewFile.data_url, alt: previewFile.title, style: { maxWidth: "100%", maxHeight: "70vh", borderRadius: 8 } })
            : h('iframe', { src: previewFile.data_url, style: { width: "100%", height: "70vh", border: "none", borderRadius: 8, background: "#fff" } })
        )
      )
    ) : null
  );
}
