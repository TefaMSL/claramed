// ═══════════════════════════════════════════════════════════════════
//  ClaraMed — Dashboard Views
//  ManagerDashboard | ReceptionDashboard | DoctorDashboard
// ═══════════════════════════════════════════════════════════════════

// ─── MANAGER DASHBOARD ───────────────────────────────────────────
function ManagerDashboard(props) {
  var setActive = props.setActive;
  var revenue   = thisMonthApts.filter(function(a){ return a.status==="done"; }).reduce(function(s,a){ return s+a.fee; },0);
  var pending   = thisMonthApts.filter(function(a){ return a.status==="confirmed"; }).reduce(function(s,a){ return s+a.fee; },0);
  var noShows   = thisMonthApts.filter(function(a){ return a.status==="noshow"; }).length;
  var doneRate  = thisMonthApts.length > 0 ? Math.round(thisMonthApts.filter(function(a){ return a.status==="done"; }).length / thisMonthApts.length * 100) : 100;

  var weeks    = [t("week") + " 1", t("week") + " 2", t("week") + " 3", t("week") + " 4"];
  var weekRevs = [2100, 3400, 1980, Math.max(0, revenue - 7480)];
  var maxRev   = Math.max.apply(null, weekRevs);

  // Get doctors dynamically from users list
  var doctors = USERS.filter(function(u){ return u.role === "doctor"; });
  var docPerformance = doctors.map(function(d, idx) {
    return {
      name: d.name,
      patients: idx === 0 ? 124 : 89,
      rate: idx === 0 ? 96 : 91,
      color: idx === 0 ? C.teal : C.blue
    };
  });
  if (docPerformance.length === 0) {
    docPerformance = [
      { name: "Dr. Ahmed", patients: 124, rate: 96, color: C.teal }
    ];
  }

  var isAr = (localStorage.getItem('claramed_lang') || 'en') === 'ar';

  return h('div', null,
    h(PageHeader, {
      title:  t("dashboard"),
      sub:    "2026 — " + fmt(TODAY_STR),
      action: h(Btn, { onClick: function(){ setActive("reports"); } }, t("reports") + " →"),
    }),

    // KPIs
    h('div', { style: { display:"flex", gap:14, marginBottom:22, flexWrap:"wrap" } },
      h(KPI, { label:t("totalRev"),  value:formatMoney(revenue.toLocaleString()), sub:formatMoney(pending.toLocaleString()) + " " + (isAr?'معلق':'pending'), icon:"💰", accent:C.teal }),
      h(KPI, { label:t("apptsToday"),    value:todayApts.length,             sub: isAr?'متبقي':'remaining',                           icon:"📅" }),
      h(KPI, { label: isAr?'معدل الاكتمال':'Completion Rate',  value:doneRate+"%",                 sub:noShows+" " + (isAr?'غياب':'no-shows'),                     icon:"✅", accent:C.teal }),
      h(KPI, { label:t("totalPatients"),  value:PATIENTS.length,              sub:"+12 " + (isAr?'هذا الشهر':'this month'),                        icon:"👥" }),
    ),

    h('div', { style: { display:"grid", gridTemplateColumns:"1.5fr 1fr", gap:16, marginBottom:16 } },
      // Revenue chart
      h(Card, { style: { padding:22 } },
        h('div', { style: { fontWeight:700, color:C.text, fontSize:15, marginBottom:18 } }, t("revenueJune") + " — 2026"),
        h('div', { style: { display:"flex", alignItems:"flex-end", gap:14, height:120 } },
          weekRevs.map(function(v, i) {
            return h('div', { key:i, style: { flex:1, display:"flex", flexDirection:"column", alignItems:"center", gap:6 } },
              h('div', { style: { fontSize:11, color:C.textLight, fontWeight:600 } }, "$"+(v/1000).toFixed(1)+"k"),
              h('div', { style: { width:"100%", background:"linear-gradient(180deg,"+C.tealMid+","+C.teal+")", borderRadius:"6px 6px 0 0", height:(Math.round(v/maxRev*90)+10)+"px", transition:"height 0.3s" } }),
              h('div', { style: { fontSize:11, color:C.textLight } }, weeks[i]),
            );
          })
        )
      ),

      // Doctor performance
      h(Card, { style: { padding:22 } },
        h('div', { style: { fontWeight:700, color:C.text, fontSize:15, marginBottom:16 } }, t("doctorPerformance")),
        docPerformance.map(function(d, i) {
          return h('div', { key:i, style: { marginBottom:18 } },
            h('div', { style: { display:"flex", justifyContent:"space-between", marginBottom:6 } },
              h('span', { style: { fontWeight:700, color:C.text, fontSize:14 } }, d.name),
              h('span', { style: { color:C.textLight, fontSize:13 } }, d.patients+ (isAr?" مريض":" pts") +" · "+d.rate+"%"),
            ),
            h('div', { style: { background:C.border, borderRadius:4, height:7 } },
              h('div', { style: { background:d.color, width:d.rate+"%", height:"100%", borderRadius:4 } })
            )
          );
        }),
        h('div', { style: { marginTop:16, background:C.tealLight, borderRadius:9, padding:"12px 14px" } },
          h('div', { style: { color:C.teal, fontSize:12, fontWeight:600 } }, t("patientSatisfaction")),
          h('div', { style: { color:C.teal, fontSize:26, fontWeight:800, marginTop:2 } }, "4.8 ⭐"),
          h('div', { style: { color:C.textLight, fontSize:12 } }, t("reviewsCount")),
        )
      ),
    ),

    // Bottom Row Grid
    h('div', { style: { display:"grid", gridTemplateColumns:"2fr 1fr", gap:16 } },
      
      // Today's schedule
      h(Card, { style: { padding:22 } },
        h('div', { style: { display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:16 } },
          h('div', { style: { fontWeight:700, color:C.text, fontSize:15 } }, t("appointments")),
          h(Btn, { variant:"ghost", size:"sm", onClick: function(){ setActive("appointments"); } }, t("viewAll")),
        ),
        todayApts.slice(0,6).map(function(a) {
          return h('div', { key:a.id, style: { display:"flex", alignItems:"center", gap:14, padding:"10px 0", borderBottom:"1px solid "+C.bg } },
            h('div', { style: { background:C.tealLight, color:C.teal, borderRadius:7, padding:"5px 10px", fontSize:13, fontWeight:800, minWidth:48, textAlign:"center" } }, a.time),
            h('div', { style: { flex:1 } },
              h('div', { style: { fontWeight:600, color:C.text, fontSize:14 } }, (patientById(a.patientId)||{}).name),
              h('div', { style: { color:C.textLight, fontSize:12 } }, ((userById(a.doctorId)||{}).name||"") + " · " + (isAr ? (a.type === 'Checkup' ? 'فحص' : a.type === 'Follow-up' ? 'متابعة' : 'زيارة أولى') : a.type)),
            ),
            h(Badge, { status:a.status }),
            h('div', { style: { color:C.teal, fontWeight:700, fontSize:14 } }, formatMoney(a.fee)),
          );
        })
      ),

      // Patient Acquisition Sources
      h(Card, { style: { padding:22 } },
        h('div', { style: { fontWeight:700, color:C.text, fontSize:15, marginBottom:16 } }, "📢 " + t("acquisitionSources")),
        [
          { source: isAr?'بحث جوجل':'Google Search', percent: 45, color: C.teal },
          { source: isAr?'إعلانات فيسبوك':'Facebook Ads', percent: 30, color: C.blue },
          { source: isAr?'توصية شفهية':'Word of Mouth', percent: 15, color: C.accent },
          { source: isAr?'زيارة مباشرة':'Walk-in', percent: 10, color: C.textMid },
        ].map(function(s, i) {
          return h('div', { key:i, style: { marginBottom:12 } },
            h('div', { style: { display:"flex", justifyContent:"space-between", marginBottom:4 } },
              h('span', { style: { fontWeight:600, color:C.text, fontSize:13 } }, s.source),
              h('span', { style: { color:C.textLight, fontSize:12 } }, s.percent+"%"),
            ),
            h('div', { style: { background:C.border, borderRadius:4, height:6 } },
              h('div', { style: { background:s.color, width:s.percent+"%", height:"100%", borderRadius:4 } })
            )
          );
        }),
        h('div', { style: { marginTop:16, display: "flex", gap: 8 } },
          h('input', { placeholder:"Add custom source...", style: { flex: 1, padding:"8px 12px", borderRadius:6, border:"1px solid "+C.border, fontSize:13, outline:"none" } }),
          h(Btn, { size:"sm", variant:"secondary" }, "Log")
        )
      )
    )
  );
}

// ─── RECEPTION DASHBOARD ─────────────────────────────────────────
function ReceptionDashboard(props) {
  var setActive = props.setActive;
  var waiting   = todayApts.filter(function(a){ return a.status==="waiting"; }).length;
  var done      = todayApts.filter(function(a){ return a.status==="done"; }).length;
  var upcoming  = todayApts.filter(function(a){ return a.status==="confirmed"; });

  return h('div', null,
    h(PageHeader, {
      title:  "Reception Dashboard",
      sub:    "Today — " + fmt(TODAY_STR),
      action: h(Btn, { onClick: function(){ setActive("appointments"); } }, "+ New Appointment"),
    }),

    h('div', { style: { display:"flex", gap:14, marginBottom:22, flexWrap:"wrap" } },
      h(KPI, { label:"Today's Total",   value:todayApts.length, sub:"appointments",    icon:"📅" }),
      h(KPI, { label:"Checked In",      value:done,             sub:"completed",       icon:"✅", accent:C.teal }),
      h(KPI, { label:"In Waiting Room", value:waiting,          sub:"waiting now",     icon:"⏳", accent:C.accent }),
      h(KPI, { label:"Upcoming",        value:upcoming.length,  sub:"still to arrive", icon:"🔜" }),
    ),

    h('div', { style: { display:"grid", gridTemplateColumns:"1.4fr 1fr", gap:16 } },
      // Queue
      h(Card, { style: { padding:22 } },
        h('div', { style: { fontWeight:700, color:C.text, fontSize:15, marginBottom:14 } }, "Queue — Today"),
        todayApts.map(function(a) {
          return h('div', { key:a.id, style: { display:"flex", alignItems:"center", gap:12, padding:"10px 0", borderBottom:"1px solid "+C.bg } },
            h('div', { style: { background:C.tealLight, color:C.teal, borderRadius:7, padding:"5px 10px", fontSize:13, fontWeight:800, minWidth:48, textAlign:"center" } }, a.time),
            h('div', { style: { flex:1 } },
              h('div', { style: { fontWeight:600, color:C.text, fontSize:14 } }, (patientById(a.patientId)||{}).name),
              h('div', { style: { color:C.textLight, fontSize:12 } }, (userById(a.doctorId)||{}).name),
            ),
            h(Badge, { status:a.status }),
          );
        })
      ),

      h('div', { style: { display:"flex", flexDirection:"column", gap:16 } },
        // Alerts
        h(Card, { style: { padding:22 } },
          h('div', { style: { fontWeight:700, color:C.text, fontSize:15, marginBottom:14 } }, "⚠️ Alerts"),
          [
            { msg:"2 patients unconfirmed for today",    color:C.accent, bg:C.accentLight },
            { msg:"Dr. Sara running 15 min late",        color:C.red,    bg:C.redLight    },
            { msg:"Ahmed Mohamed — allergy: Penicillin", color:C.blue,   bg:C.blueLight   },
          ].map(function(a, i) {
            return h('div', { key:i, style: { background:a.bg, color:a.color, borderRadius:8, padding:"10px 13px", marginBottom:8, fontSize:13, fontWeight:600 } }, a.msg);
          })
        ),
        // Quick actions
        h(Card, { style: { padding:22 } },
          h('div', { style: { fontWeight:700, color:C.text, fontSize:15, marginBottom:14 } }, "Quick Actions"),
          ["+ Check-in Patient", "+ Register New Patient", "📋 Print Day Schedule"].map(function(label, i) {
            return h('button', { key:i, style: { width:"100%", padding:"11px 14px", marginBottom:8, borderRadius:9, border:"1px solid "+C.border, background:C.bg, color:C.textMid, cursor:"pointer", fontWeight:600, fontSize:13, textAlign:"left" } }, label);
          })
        ),
      ),
    ),
  );
}

// ─── DOCTOR DASHBOARD ────────────────────────────────────────────
function DoctorDashboard(props) {
  var user   = props.user;
  var myApts = todayApts.filter(function(a){ return a.doctorId===user.id; });
  var myPats = PATIENTS.filter(function(p){ return p.doctorId===user.id; });
  var myDone = myApts.filter(function(a){ return a.status==="done"; }).length;
  var myRx   = PRESCRIPTIONS.filter(function(p){ return p.doctorId===user.id; });

  return h('div', null,
    h(PageHeader, {
      title: "Welcome, " + (user.name.split(" ")[1] || user.name),
      sub:   user.specialty + " — " + fmt(TODAY_STR),
    }),

    h('div', { style: { display:"flex", gap:14, marginBottom:22, flexWrap:"wrap" } },
      h(KPI, { label:"My Patients Today", value:myApts.length, sub:"scheduled",     icon:"📅" }),
      h(KPI, { label:"Completed",         value:myDone,        sub:"done today",    icon:"✅", accent:C.teal }),
      h(KPI, { label:"My Total Patients", value:myPats.length, sub:"in registry",   icon:"👥" }),
      h(KPI, { label:"Pending Rx",        value:myRx.length,   sub:"prescriptions", icon:"💊" }),
    ),

    h('div', { style: { display:"grid", gridTemplateColumns:"1.2fr 1fr", gap:16 } },
      // My schedule
      h(Card, { style: { padding:22 } },
        h('div', { style: { fontWeight:700, color:C.text, fontSize:15, marginBottom:14 } }, "My Schedule Today"),
        myApts.length === 0 ?
          h('div', { style: { color:C.textLight, fontSize:14, padding:"20px 0", textAlign:"center" } }, "No appointments today.") : null,
        myApts.map(function(a) {
          return h('div', { key:a.id, style: { display:"flex", alignItems:"center", gap:12, padding:"11px 0", borderBottom:"1px solid "+C.bg } },
            h('div', { style: { background:C.tealLight, color:C.teal, borderRadius:7, padding:"5px 10px", fontSize:13, fontWeight:800 } }, a.time),
            h('div', { style: { flex:1 } },
              h('div', { style: { fontWeight:600, color:C.text, fontSize:14 } }, (patientById(a.patientId)||{}).name),
              h('div', { style: { color:C.textLight, fontSize:12 } }, a.type),
            ),
            h(Badge, { status:a.status }),
          );
        })
      ),

      // Recent prescriptions
      h(Card, { style: { padding:22 } },
        h('div', { style: { fontWeight:700, color:C.text, fontSize:15, marginBottom:14 } }, "Recent Prescriptions"),
        myRx.length === 0 ?
          h('div', { style: { color:C.textLight, fontSize:14, padding:"20px 0", textAlign:"center" } }, "No prescriptions yet.") : null,
        myRx.map(function(rx, i) {
          return h('div', { key:i, style: { padding:"10px 0", borderBottom:"1px solid "+C.bg } },
            h('div', { style: { fontWeight:600, color:C.text, fontSize:14 } }, (patientById(rx.patientId)||{}).name),
            h('div', { style: { color:C.textLight, fontSize:12, marginTop:2 } }, rx.diagnosis + " · " + fmt(rx.date)),
            h('div', { style: { marginTop:4 } },
              rx.drugs.slice(0,1).map(function(d, j) {
                return h('span', { key:j, style: { background:C.tealLight, color:C.teal, borderRadius:5, padding:"2px 8px", fontSize:12, fontWeight:600 } }, "💊 "+d.name+" "+d.dose);
              })
            )
          );
        })
      ),
    ),
  );
}
