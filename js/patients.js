// ═══════════════════════════════════════════════════════════════════
//  ClaraMed — Patients Module
//  PatientsPage: searchable list
//  PatientFilePage: full file with tabs (visits/prescriptions/docs/billing)
// ═══════════════════════════════════════════════════════════════════

// ─── PATIENTS LIST ───────────────────────────────────────────────
function PatientsPage(props) {
  var user     = props.user;
  var onSelect = props.onSelect;

  var searchState = useState("");
  var search      = searchState[0]; var setSearch = searchState[1];

  var refreshState = useState(0);
  var refresh      = refreshState[0]; var setRefresh = refreshState[1];

  var addModalState = useState(false);
  var showAdd = addModalState[0]; var setShowAdd = addModalState[1];

  var formState = useState({ name:"", phone:"", age:"", blood:"O+", allergies:"None" });
  var form = formState[0]; var setForm = formState[1];

  function saveNewPatient() {
    if (!form.name || !form.phone) return alert("Please enter Name and Phone.");
    
    apiFetch('/patients', {
      method: 'POST',
      body: JSON.stringify({
        name: form.name,
        phone: form.phone,
        age: parseInt(form.age) || 30,
        blood_type: form.blood,
        allergies: form.allergies || "None",
        doctor_id: 1 // default doctor for now
      })
    })
    .then(function() {
      setShowAdd(false);
      setForm({ name:"", phone:"", age:"", blood:"O+", allergies:"None" });
      if (props.onReload) props.onReload();
    })
    .catch(function(err) {
      alert(err.error || "Failed to save patient");
    });
  }

  var list = user.role === "doctor"
    ? PATIENTS.filter(function(p){ return p.doctorId === user.id; })
    : PATIENTS;

  var filtered = list.filter(function(p) {
    var q = search.toLowerCase();
    return p.name.toLowerCase().indexOf(q) !== -1 || p.phone.indexOf(search) !== -1 || (p.mrn && p.mrn.toLowerCase().indexOf(q) !== -1);
  });

  var inputStyle = { width:"100%", padding:"10px 12px", borderRadius:8, border:"1px solid "+C.border, fontSize:14, boxSizing:"border-box", outline:"none" };

  return h('div', null,
    h(PageHeader, {
      title:  user.role === "doctor" ? t("myPatients") : t("allPatients"),
      sub:    filtered.length + " " + t("patientsCount"),
      action: h(Btn, { onClick: function(){ setShowAdd(true); } }, t("newPatient")),
    }),

    // Search bar
    h(Card, { style: { padding:"12px 16px", marginBottom:14, display:"flex", alignItems:"center", gap:10 } },
      h('span', { style: { fontSize:16, color:C.textLight } }, "🔍"),
      h('input', {
        value:       search,
        onChange:    function(e){ setSearch(e.target.value); },
        placeholder: t("searchPlaceholder"),
        style: { border:"none", outline:"none", flex:1, fontSize:14, color:C.text },
      })
    ),

    // Table
    h(Card, null,
      h('div', {
        style: {
          padding:"12px 20px", background:C.bg, borderRadius:"14px 14px 0 0",
          display:"grid", gridTemplateColumns:"2fr 1fr 1.2fr 0.6fr 0.6fr 90px", gap:12,
        }
      },
        [t("patient"), t("mrn"), t("phone"), t("age"), t("blood"), ""].map(function(hd, i){
          return h('div', { key:i, style: { fontSize:11, fontWeight:700, color:C.textLight, textTransform:"uppercase" } }, hd);
        })
      ),
      filtered.length === 0 ?
        h('div', { style: { padding:"40px 0", textAlign:"center", color:C.textLight } }, t("noPatients")) : null,
      filtered.map(function(p) {
        var doc = userById(p.doctorId) || {};
        return h('div', { key:p.id, style: {
          display:"grid", gridTemplateColumns:"2fr 1fr 1.2fr 0.6fr 0.6fr 90px",
          gap:12, padding:"13px 20px", borderBottom:"1px solid "+C.bg, alignItems:"center",
        }},
          // Name + avatar
          h('div', { style: { display:"flex", alignItems:"center", gap:10 } },
            h('div', {
              style: {
                width:36, height:36, borderRadius:"50%", flexShrink:0,
                background:C.tealLight, color:C.teal,
                display:"flex", alignItems:"center", justifyContent:"center",
                fontWeight:800, fontSize:14,
              }
            }, p.name[0]),
            h('div', null,
              h('div', { style: { fontWeight:700, color:C.text, fontSize:14 } }, p.name),
              p.allergies !== "None" ?
                h('div', { style: { color:C.red, fontSize:11 } }, "⚠️ "+p.allergies) : null,
            )
          ),
          h('div', { style: { color:C.textMid, fontSize:13, fontWeight:700 } }, p.mrn),
          h('div', { style: { color:C.textMid, fontSize:13 } }, p.phone),
          h('div', { style: { color:C.textMid, fontSize:13 } }, p.age+"y"),
          h('div', { style: { background:C.tealLight, color:C.teal, borderRadius:5, padding:"2px 8px", fontSize:12, fontWeight:700, display:"inline-block" } }, p.blood),
          h(Btn, { size:"sm", variant:"ghost", onClick: function(){ onSelect(p); } }, "View →"),
        );
      })
    ),

    // ── New Patient Modal
    showAdd ? h('div', {
      style: { position:"fixed", inset:0, background:"rgba(0,0,0,0.45)", zIndex:200, display:"flex", alignItems:"center", justifyContent:"center" }
    },
      h(Card, { style: { padding:28, width:400, boxShadow:"0 24px 60px rgba(0,0,0,0.2)" } },
        h('div', { style: { fontWeight:800, fontSize:17, color:C.text, marginBottom:22 } }, "+ New Patient"),
        
        [
          { label:"Patient Name", key:"name", ph:"e.g. Ahmed..." },
          { label:"Phone",        key:"phone",ph:"01x..." },
          { label:"Age",          key:"age",  ph:"30" },
          { label:"Blood Type",   key:"blood",ph:"O+" },
          { label:"Allergies",    key:"allergies",ph:"None" },
        ].map(function(f) {
          return h('div', { key:f.key, style: { marginBottom:14 } },
            h('div', { style: { fontSize:12, fontWeight:700, color:C.textMid, marginBottom:5 } }, f.label),
            h('input', {
              value:    form[f.key],
              placeholder: f.ph,
              onChange: function(e){ var val=e.target.value; setForm(function(p){ var n=Object.assign({},p); n[f.key]=val; return n; }); },
              style: inputStyle,
            })
          );
        }),

        h('div', { style: { display:"flex", gap:10, marginTop:10 } },
          h(Btn, { variant:"secondary", onClick: function(){ setShowAdd(false); } }, "Cancel"),
          h(Btn, { onClick: saveNewPatient }, "✓ Save Patient"),
        )
      )
    ) : null,

  );
}

// ─── PATIENT FILE ────────────────────────────────────────────────
function PatientFilePage(props) {
  var patient  = props.patient;
  var user     = props.user;
  var onBack   = props.onBack;

  var tabState = useState("visits");
  var tab      = tabState[0]; var setTab = tabState[1];

  var rxModalState  = useState(false);
  var showRxModal   = rxModalState[0]; var setShowRxModal = rxModalState[1];

  var rxFormState = useState({ diagnosis:"", drug:"", dose:"", freq:"Once daily", duration:"30 days", notes:"" });
  var rxForm      = rxFormState[0]; var setRxForm = rxFormState[1];

  var rxListState = useState(PRESCRIPTIONS.filter(function(p){ return p.patientId === patient.id; }));
  var rxList      = rxListState[0]; var setRxList = rxListState[1];

  var toastState = useState("");
  var toast      = toastState[0]; var setToast = toastState[1];

  var patApts = ALL_APTS
    .filter(function(a){ return a.patientId === patient.id; })
    .sort(function(a, b){ return b.date.localeCompare(a.date); });

  var doneVisits = patApts.filter(function(a){ return a.status === "done"; });

  var examList = typeof EXAMINATIONS !== "undefined" ? EXAMINATIONS.filter(function(e){ return e.patientId === patient.id; }) : [];
  var docList = typeof DOCUMENTS !== "undefined" ? DOCUMENTS.filter(function(d){ return d.patientId === patient.id; }) : [];

  function saveRx() {
    if (!rxForm.diagnosis || !rxForm.drug) return;
    var newRx = {
      id:        Date.now(),
      patientId: patient.id,
      doctorId:  user.id,
      date:      TODAY_STR,
      diagnosis: rxForm.diagnosis,
      drugs:     [{ name:rxForm.drug, dose:rxForm.dose, freq:rxForm.freq, duration:rxForm.duration }],
      notes:     rxForm.notes,
    };
    setRxList(function(prev){ return [newRx].concat(prev); });
    setShowRxModal(false);
    setRxForm({ diagnosis:"", drug:"", dose:"", freq:"Once daily", duration:"30 days", notes:"" });
    setToast("Prescription saved!");
    setTimeout(function(){ setToast(""); }, 2500);
  }

  function updateRxForm(key, val) {
    setRxForm(function(p){ var n=Object.assign({},p); n[key]=val; return n; });
  }

  var inputStyle = {
    width:"100%", padding:"10px 12px", borderRadius:8,
    border:"1px solid "+C.border, fontSize:14, boxSizing:"border-box", outline:"none",
  };

  return h('div', null,
    toast ? h('div', { style: { background:C.tealLight, color:C.teal, borderRadius:10, padding:"12px 18px", marginBottom:16, fontWeight:700 } }, "✓ "+toast) : null,

    // Back + title
    h('div', { style: { display:"flex", alignItems:"center", gap:12, marginBottom:22 } },
      h(Btn, { variant:"secondary", size:"sm", onClick:onBack }, "← Back"),
      h('div', { style: { fontSize:21, fontWeight:800, color:C.text } }, patient.name, 
        h('span', { style: { color:C.textLight, fontSize:14, marginLeft:10, fontWeight:600 } }, patient.mrn)
      ),
    ),

    // Patient summary card
    h(Card, { style: { padding:22, marginBottom:16 } },
      h('div', { style: { display:"flex", alignItems:"center", gap:16 } },
        h('div', {
          style: {
            width:56, height:56, borderRadius:"50%", flexShrink:0,
            background:C.tealLight, color:C.teal,
            display:"flex", alignItems:"center", justifyContent:"center",
            fontWeight:800, fontSize:22,
          }
        }, patient.name[0]),
        h('div', { style: { flex:1 } },
          h('div', { style: { fontWeight:800, fontSize:18, color:C.text } }, patient.name),
          h('div', { style: { color:C.textMid, fontSize:14, marginTop:3 } },
            patient.age + " years · Blood: ", h('strong', null, patient.blood), " · 📞 " + patient.phone, " · 🆔 " + patient.mrn
          ),
          patient.allergies !== "None" ?
            h('div', { style: { marginTop:6, background:C.redLight, color:C.red, display:"inline-block", borderRadius:6, padding:"3px 10px", fontSize:12, fontWeight:700 } },
              "⚠️ Allergy: "+patient.allergies
            ) : null,
        ),
        user.role === "doctor" ?
          h(Btn, { onClick: function(){ setShowRxModal(true); } }, "+ Write Prescription") : null,
      )
    ),

    // Tabs
    h('div', { style: { display:"flex", gap:6, marginBottom:14 } },
      ["visits","prescriptions","examinations","documents","billing"].map(function(t) {
        return h('button', { key:t, onClick: function(){ setTab(t); }, style: {
          padding:"9px 18px", borderRadius:8,
          border:"1px solid "+(tab===t ? C.teal : C.border),
          background:tab===t ? C.tealLight : C.card,
          color:tab===t ? C.teal : C.textMid,
          cursor:"pointer", fontWeight:700, fontSize:13, textTransform:"capitalize",
        }}, t);
      })
    ),

    // Tab content
    h(Card, { style: { padding:22 } },
      // VISITS TAB
      tab === "visits" ? h('div', null,
        h('div', { style: { fontWeight:700, color:C.text, fontSize:15, marginBottom:14 } }, "Visit History ("+doneVisits.length+" visits)"),
        doneVisits.length === 0 ?
          h('div', { style: { color:C.textLight, textAlign:"center", padding:"24px 0" } }, "No completed visits yet.") : null,
        doneVisits.slice(0,5).map(function(a, i) {
          return h('div', { key:i, style: { padding:"12px 0", borderBottom:"1px solid "+C.bg } },
            h('div', { style: { display:"flex", justifyContent:"space-between" } },
              h('div', { style: { fontWeight:700, color:C.text, fontSize:14 } }, "📋 "+fmt(a.date)),
              h('div', { style: { color:C.textLight, fontSize:13 } }, (userById(a.doctorId)||{}).name),
            ),
            h('div', { style: { color:C.textMid, fontSize:13, marginTop:4 } }, a.type + " visit"),
          );
        })
      ) : null,

      // PRESCRIPTIONS TAB
      tab === "prescriptions" ? h('div', null,
        h('div', { style: { display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:14 } },
          h('div', { style: { fontWeight:700, color:C.text, fontSize:15 } }, "Prescriptions ("+rxList.length+")"),
          user.role === "doctor" ?
            h(Btn, { size:"sm", onClick: function(){ setShowRxModal(true); } }, "+ New Rx") : null,
        ),
        rxList.length === 0 ?
          h('div', { style: { color:C.textLight, textAlign:"center", padding:"24px 0" } }, "No prescriptions yet.") : null,
        rxList.map(function(rx, i) {
          return h('div', { key:i, style: { border:"1px solid "+C.border, borderRadius:12, padding:"16px 18px", marginBottom:12 } },
            h('div', { style: { display:"flex", justifyContent:"space-between", marginBottom:10 } },
              h('div', { style: { fontWeight:800, color:C.text, fontSize:15 } }, "🩺 "+rx.diagnosis),
              h('div', { style: { color:C.textLight, fontSize:13 } }, fmt(rx.date)),
            ),
            rx.drugs.map(function(d, j) {
              return h('div', { key:j, style: { background:C.tealFaint, borderRadius:8, padding:"10px 14px", marginBottom:8, display:"flex", gap:16, alignItems:"center" } },
                h('span', { style: { fontSize:20 } }, "💊"),
                h('div', null,
                  h('div', { style: { fontWeight:700, color:C.teal, fontSize:14 } }, d.name+" "+d.dose),
                  h('div', { style: { color:C.textMid, fontSize:13 } }, d.freq+" · "+d.duration),
                )
              );
            }),
            rx.notes ? h('div', { style: { color:C.textMid, fontSize:13, marginTop:8, fontStyle:"italic" } }, "📝 "+rx.notes) : null,
            h('div', { style: { color:C.textLight, fontSize:12, marginTop:8 } }, "By "+(userById(rx.doctorId)||{}).name),
          );
        })
      ) : null,

      // EXAMINATIONS TAB
      tab === "examinations" ? h('div', null,
        h('div', { style: { fontWeight:700, color:C.text, fontSize:15, marginBottom:14 } }, "Examinations & Lab Results"),
        examList.length === 0 ?
          h('div', { style: { color:C.textLight, textAlign:"center", padding:"24px 0" } }, "No examinations yet.") : null,
        examList.map(function(ex, i) {
          return h('div', { key:i, style: { border:"1px solid "+C.border, borderRadius:12, padding:"16px 18px", marginBottom:12 } },
            h('div', { style: { display:"flex", justifyContent:"space-between", marginBottom:6 } },
              h('div', { style: { fontWeight:800, color:C.text, fontSize:15 } }, "🔬 "+ex.type),
              h('div', { style: { color:C.textLight, fontSize:13 } }, fmt(ex.date))
            ),
            h('div', { style: { color:ex.result === "Normal" || ex.result === "Clear" ? C.teal : C.accent, fontWeight:700, fontSize:14, marginBottom:6 } }, "Result: " + ex.result),
            ex.notes ? h('div', { style: { color:C.textMid, fontSize:13, fontStyle:"italic" } }, "📝 "+ex.notes) : null
          );
        })
      ) : null,

      // DOCUMENTS TAB
      tab === "documents" ? h('div', null,
        h('div', { style: { display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:14 } },
          h('div', { style: { fontWeight:700, color:C.text, fontSize:15 } }, "Files & Documents"),
          h(Btn, { size:"sm" }, "Upload File")
        ),
        docList.length === 0 ?
          h('div', { style: { color:C.textLight, textAlign:"center", padding:"24px 0" } }, "No documents yet.") : null,
        docList.map(function(doc, i) {
          return h('div', { key:i, style: { display:"flex", justifyContent:"space-between", alignItems:"center", borderBottom:"1px solid "+C.bg, padding:"12px 0" } },
            h('div', { style: { display:"flex", alignItems:"center", gap:12 } },
              h('div', { style: { fontSize:24 } }, "📄"),
              h('div', null,
                h('div', { style: { fontWeight:700, color:C.text, fontSize:14 } }, doc.name),
                h('div', { style: { color:C.textLight, fontSize:12, marginTop:2 } }, fmt(doc.date) + " · " + doc.size)
              )
            ),
            h(Btn, { variant:"ghost", size:"sm" }, "Download")
          );
        })
      ) : null,

      // BILLING TAB
      tab === "billing" ? h('div', { style: { textAlign:"center", padding:"36px 0" } },
        h('div', { style: { fontSize:40, marginBottom:10 } }, "💳"),
        h('div', { style: { color:C.textLight, fontSize:14 } }, "No billing yet."),
        h('div', { style: { marginTop:14 } }, h(Btn, null, "Upload Invoice")),
      ) : null,
    ),

    // ── Prescription Modal
    showRxModal ? h('div', {
      style: { position:"fixed", inset:0, background:"rgba(0,0,0,0.5)", zIndex:200, display:"flex", alignItems:"center", justifyContent:"center" }
    },
      h(Card, { style: { padding:28, width:440, boxShadow:"0 24px 60px rgba(0,0,0,0.25)", maxHeight:"90vh", overflowY:"auto" } },
        h('div', { style: { fontWeight:800, fontSize:17, color:C.text, marginBottom:6 } }, "💊 Write Prescription"),
        h('div', { style: { color:C.textLight, fontSize:13, marginBottom:20 } }, "Patient: "+patient.name),

        [
          { label:"Diagnosis", key:"diagnosis", ph:"e.g. Hypertension" },
          { label:"Drug Name", key:"drug",      ph:"e.g. Amlodipine"  },
          { label:"Dose",      key:"dose",      ph:"e.g. 5mg"         },
        ].map(function(f) {
          return h('div', { key:f.key, style: { marginBottom:14 } },
            h('div', { style: { fontSize:12, fontWeight:700, color:C.textMid, marginBottom:5 } }, f.label),
            h('input', {
              value:    rxForm[f.key],
              placeholder: f.ph,
              onChange: function(e){ updateRxForm(f.key, e.target.value); },
              style: inputStyle,
            })
          );
        }),

        [
          { label:"Frequency", key:"freq",     opts:["Once daily","Twice daily","Three times daily","As needed","Weekly"] },
          { label:"Duration",  key:"duration", opts:["7 days","14 days","30 days","60 days","90 days","Ongoing"] },
        ].map(function(f) {
          return h('div', { key:f.key, style: { marginBottom:14 } },
            h('div', { style: { fontSize:12, fontWeight:700, color:C.textMid, marginBottom:5 } }, f.label),
            h('select', {
              value:    rxForm[f.key],
              onChange: function(e){ updateRxForm(f.key, e.target.value); },
              style: Object.assign({}, inputStyle),
            },
              f.opts.map(function(o){ return h('option', { key:o }, o); })
            )
          );
        }),

        h('div', { style: { marginBottom:18 } },
          h('div', { style: { fontSize:12, fontWeight:700, color:C.textMid, marginBottom:5 } }, "Clinical Notes"),
          h('textarea', {
            value:    rxForm.notes,
            rows:     2,
            placeholder: "Additional instructions...",
            onChange: function(e){ updateRxForm("notes", e.target.value); },
            style: Object.assign({}, inputStyle, { resize:"none" }),
          })
        ),

        h('div', { style: { display:"flex", gap:10 } },
          h(Btn, { variant:"secondary", onClick: function(){ setShowRxModal(false); } }, "Cancel"),
          h(Btn, { onClick:saveRx }, "💾 Save Prescription"),
        )
      )
    ) : null,
  );
}
