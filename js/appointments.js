// ═══════════════════════════════════════════════════════════════════
//  ClaraMed — Appointments Page
//  Features: date navigation, appointment list, book new modal
// ═══════════════════════════════════════════════════════════════════

function AppointmentsPage(props) {
  var user = props.user;

  var dateState  = useState(TODAY_STR);
  var date       = dateState[0]; var setDate = dateState[1];

  var modalState = useState(false);
  var showModal  = modalState[0]; var setShowModal = modalState[1];

  var aptsState  = useState(ALL_APTS);
  var apts       = aptsState[0]; var setApts = aptsState[1];

  useEffect(function() {
    setApts(ALL_APTS);
  }, [ALL_APTS]);

  var formState  = useState({ patient:"", doctorId:"1", time:"", type:"Follow-up", fee:"150" });
  var form       = formState[0]; var setForm = formState[1];

  var toastState = useState("");
  var toast      = toastState[0]; var setToast = toastState[1];

  var dayApts = apts
    .filter(function(a){ return a.date === date; })
    .sort(function(a, b){ return a.time.localeCompare(b.time); });

  function shiftDay(n) {
    var d = new Date(date);
    d.setDate(d.getDate() + n);
    setDate(d.toISOString().split("T")[0]);
  }

  function showToast(msg) {
    setToast(msg);
    setTimeout(function(){ setToast(""); }, 2500);
  }

  function book() {
    if (!form.patient || !form.time) { showToast("Please fill patient name and time."); return; }
    var matched = PATIENTS.find(function(p){ return p.name.toLowerCase().indexOf(form.patient.toLowerCase()) !== -1; });
    
    apiFetch('/appointments', {
      method: 'POST',
      body: JSON.stringify({
        patient_id: matched ? matched.id : 1,
        doctor_id:  parseInt(form.doctorId),
        date:       date,
        time:       form.time,
        type:       form.type,
        fee:        parseInt(form.fee) || 150
      })
    })
    .then(function() {
      setShowModal(false);
      setForm({ patient:"", doctorId:"1", time:"", type:"Follow-up", fee:"150" });
      showToast("✓ Appointment booked successfully!");
      if (props.onReload) props.onReload();
    })
    .catch(function(err) {
      showToast("⚠ " + (err.error || "Failed to book appointment"));
    });
  }

  var inputStyle = {
    width:"100%", padding:"10px 12px", borderRadius:8,
    border:"1px solid "+C.border, fontSize:14,
    boxSizing:"border-box", outline:"none",
  };

  return h('div', null,
    // Toast notification
    toast ? h('div', {
      style: {
        background: toast.startsWith("✓") ? C.tealLight : C.redLight,
        color:      toast.startsWith("✓") ? C.teal      : C.red,
        borderRadius:10, padding:"12px 18px", marginBottom:16, fontWeight:600,
      }
    }, toast) : null,

    h(PageHeader, {
      title:  "Appointments",
      sub:    fmt(date),
      action: h(Btn, { onClick: function(){ setShowModal(true); } }, "+ New Appointment"),
    }),

    // ── Date navigation bar
    h('div', { style: { display:"flex", gap:8, marginBottom:18, alignItems:"center", flexWrap:"wrap" } },
      h(Btn, { variant:"secondary", size:"sm", onClick: function(){ shiftDay(-1); } }, "◀ Prev"),
      h(Btn, { variant:"secondary", size:"sm", onClick: function(){ setDate(TODAY_STR); } }, "Today"),
      h(Btn, { variant:"secondary", size:"sm", onClick: function(){ shiftDay(1); } }, "Next ▶"),
      h('input', {
        type:"date", value:date,
        onChange: function(e){ setDate(e.target.value); },
        style: { marginLeft:8, padding:"7px 12px", borderRadius:8, border:"1px solid "+C.border, fontSize:13, color:C.text },
      }),
      h('div', { style: { marginLeft:"auto" } },
        h('select', {
          style: { padding:"8px 14px", borderRadius:8, border:"1px solid "+C.border, fontSize:13 },
        },
          h('option', null, "All Doctors"),
          USERS.filter(function(u){ return u.role==="doctor"; }).map(function(u){
            return h('option', { key:u.id }, u.name);
          })
        )
      ),
    ),

    // ── Appointments table
    h(Card, null,
      // Table header
      h('div', {
        style: {
          padding:"12px 20px", borderBottom:"1px solid "+C.border, background:C.bg,
          borderRadius:"14px 14px 0 0", display:"grid",
          gridTemplateColumns:"60px 4px 2fr 1.5fr 1fr 90px 60px", gap:12, alignItems:"center",
        }
      },
        ["Time","","Patient","Doctor","Type","Status","Fee"].map(function(hd, i){
          return h('div', { key:i, style: { fontSize:11, fontWeight:700, color:C.textLight, textTransform:"uppercase", letterSpacing:"0.5px" } }, hd);
        })
      ),
      dayApts.length === 0 ?
        h('div', { style: { padding:"40px 0", textAlign:"center", color:C.textLight, fontSize:14 } }, "No appointments for this day.") : null,
      dayApts.map(function(a) {
        var pat = patientById(a.patientId) || {};
        var doc = userById(a.doctorId)    || {};
        var s   = STATUS[a.status]        || STATUS.available;
        return h('div', { key:a.id, style: {
          display:"grid", gridTemplateColumns:"60px 4px 2fr 1.5fr 1fr 90px 60px",
          gap:12, alignItems:"center", padding:"12px 20px",
          borderBottom:"1px solid "+C.bg,
          background: a.status==="waiting" ? "#fffdf5" : C.card,
        }},
          h('div', { style: { background:C.tealLight, color:C.teal, borderRadius:7, padding:"4px 8px", fontSize:13, fontWeight:800, textAlign:"center" } }, a.time),
          h('div', { style: { width:4, height:32, borderRadius:2, background:s.color } }),
          h('div', null,
            h('div', { style: { fontWeight:600, color:C.text, fontSize:14 } }, pat.name),
            pat.allergies && pat.allergies !== "None" ?
              h('div', { style: { color:C.red, fontSize:11, marginTop:2 } }, "⚠️ "+pat.allergies) : null,
          ),
          h('div', { style: { color:C.textMid, fontSize:13 } }, doc.name),
          h('div', { style: { color:C.textMid, fontSize:13 } }, a.type),
          h(Badge, { status:a.status }),
          h('div', { style: { color:C.teal, fontWeight:700, fontSize:14 } }, formatMoney(a.fee)),
        );
      })
    ),

    // ── New Appointment Modal
    showModal ? h('div', {
      style: { position:"fixed", inset:0, background:"rgba(0,0,0,0.45)", zIndex:200, display:"flex", alignItems:"center", justifyContent:"center" }
    },
      h(Card, { style: { padding:28, width:400, boxShadow:"0 24px 60px rgba(0,0,0,0.2)" } },
        h('div', { style: { fontWeight:800, fontSize:17, color:C.text, marginBottom:22 } }, "+ New Appointment"),

        // Text inputs
        [
          { label:"Patient Name", key:"patient", ph:"Search patient name..." },
          { label:"Time (HH:MM)", key:"time",    ph:"e.g. 10:30"            },
          { label:"Fee",      key:"fee",      ph:"150"                   },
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

        // Select fields
        [
          { label:"Doctor", key:"doctorId", opts: USERS.filter(function(u){ return u.role==="doctor"; }).map(function(u){ return {v:String(u.id),l:u.name}; }) },
          { label:"Type",   key:"type",     opts: ["Follow-up","First Visit","Checkup","Lab Review","Consultation","Emergency"].map(function(t){ return {v:t,l:t}; }) },
        ].map(function(f) {
          return h('div', { key:f.key, style: { marginBottom:14 } },
            h('div', { style: { fontSize:12, fontWeight:700, color:C.textMid, marginBottom:5 } }, f.label),
            h('select', {
              value:    form[f.key],
              onChange: function(e){ var val=e.target.value; setForm(function(p){ var n=Object.assign({},p); n[f.key]=val; return n; }); },
              style: Object.assign({}, inputStyle, { boxSizing:"border-box" }),
            },
              f.opts.map(function(o){ return h('option', { key:o.v, value:o.v }, o.l); })
            )
          );
        }),

        h('div', { style: { display:"flex", gap:10, marginTop:6 } },
          h(Btn, { variant:"secondary", onClick: function(){ setShowModal(false); } }, "Cancel"),
          h(Btn, { onClick: book }, "✓ Book Appointment"),
        )
      )
    ) : null,
  );
}
