// ═══════════════════════════════════════════════════════════════════
//  ClaraMed — Reports Page
//  Analytics, revenue, doctor performance, patient flow
// ═══════════════════════════════════════════════════════════════════

function ReportsPage() {
  var rev = thisMonthApts.filter(function(a){ return a.status === "done"; }).reduce(function(s,a){ return s+a.fee; }, 0);
  var noShows = thisMonthApts.filter(function(a){ return a.status === "noshow"; }).length;
  var doneRate = Math.round(thisMonthApts.filter(function(a){ return a.status === "done"; }).length / thisMonthApts.length * 100);

  // Month-by-month mini data
  var months = [
    { label:"Apr", rev:5200, apts:180, done:168 },
    { label:"May", rev:7100, apts:220, done:204 },
    { label:"Jun", rev:rev,  apts:thisMonthApts.length, done:thisMonthApts.filter(function(a){ return a.status==="done"; }).length },
  ];
  var maxR = Math.max.apply(null, months.map(function(m){ return m.rev; }));

  return h('div', null,
    h(PageHeader, {
      title: "Reports & Analytics",
      sub:   "3-month overview — April to June 2026",
    }),

    // KPIs
    h('div', { style: { display:"flex", gap:14, marginBottom:22, flexWrap:"wrap" } },
      h(KPI, { label:"June Revenue", value:formatMoney(rev.toLocaleString()), sub:"+18% vs May",        icon:"💰", accent:C.teal }),
      h(KPI, { label:"Total Appts",  value:thisMonthApts.length,     sub:"this month",         icon:"📅" }),
      h(KPI, { label:"Completion",   value:doneRate+"%",             sub:noShows+" no-shows",  icon:"✅", accent:C.teal }),
      h(KPI, { label:"New Patients", value:43,                       sub:"+12 vs last month",  icon:"👤" }),
    ),

    h('div', { style: { display:"grid", gridTemplateColumns:"1.2fr 1fr", gap:16, marginBottom:16 } },
      // Revenue bar chart
      h(Card, { style: { padding:22 } },
        h('div', { style: { fontWeight:700, color:C.text, fontSize:15, marginBottom:18 } }, "Monthly Revenue"),
        h('div', { style: { display:"flex", alignItems:"flex-end", gap:20, height:130 } },
          months.map(function(m, i) {
            return h('div', { key:i, style: { flex:1, display:"flex", flexDirection:"column", alignItems:"center", gap:6 } },
              h('div', { style: { fontSize:12, color:C.textMid, fontWeight:700 } }, "$"+(m.rev/1000).toFixed(1)+"k"),
              h('div', { style: { width:"100%", background:"linear-gradient(180deg,"+C.tealMid+","+C.teal+")", borderRadius:"7px 7px 0 0", height:Math.round(m.rev/maxR*110)+"px", transition:"height 0.4s" } }),
              h('div', { style: { fontSize:13, color:C.textLight, fontWeight:600 } }, m.label),
            );
          })
        )
      ),

      // Appointment breakdown
      h(Card, { style: { padding:22 } },
        h('div', { style: { fontWeight:700, color:C.text, fontSize:15, marginBottom:16 } }, "Appointment Breakdown"),
        months.map(function(m, i) {
          return h('div', { key:i, style: { marginBottom:16 } },
            h('div', { style: { display:"flex", justifyContent:"space-between", marginBottom:5 } },
              h('span', { style: { fontWeight:700, color:C.text, fontSize:14 } }, m.label),
              h('span', { style: { color:C.textLight, fontSize:13 } }, m.done+"/"+m.apts+" done"),
            ),
            h('div', { style: { background:C.border, borderRadius:5, height:8 } },
              h('div', { style: { background:i===2?C.teal:C.tealMid, width:Math.round(m.done/m.apts*100)+"%", height:"100%", borderRadius:5 } })
            )
          );
        }),

        h('div', { style: { marginTop:8 } },
          h('div', { style: { fontWeight:700, color:C.text, fontSize:14, marginBottom:10 } }, "Patient Flow — June"),
          [
            { label:"Returning", value:205,     color:C.teal   },
            { label:"New",       value:43,      color:C.accent },
            { label:"No-show",   value:noShows, color:C.red    },
          ].map(function(f, i) {
            return h('div', { key:i, style: { display:"flex", justifyContent:"space-between", alignItems:"center", padding:"7px 0", borderBottom: i<2?"1px solid "+C.bg:"none" } },
              h('div', { style: { display:"flex", alignItems:"center", gap:8 } },
                h('div', { style: { width:9, height:9, borderRadius:"50%", background:f.color } }),
                h('span', { style: { color:C.textMid, fontSize:13 } }, f.label),
              ),
              h('span', { style: { fontWeight:800, color:C.text, fontSize:16 } }, f.value),
            );
          })
        )
      )
    ),

    // Doctor table
    h(Card, { style: { padding:22 } },
      h('div', { style: { fontWeight:700, color:C.text, fontSize:15, marginBottom:14 } }, "Doctor Performance — June"),
      h('div', { style: { display:"grid", gridTemplateColumns:"1.5fr 1fr 1fr 1fr 1fr", gap:12, padding:"10px 0", borderBottom:"1px solid "+C.border } },
        ["Doctor","Patients","Done","No-show","Revenue"].map(function(hd) {
          return h('div', { key:hd, style: { fontSize:11, fontWeight:700, color:C.textLight, textTransform:"uppercase" } }, hd);
        })
      ),
      [
        { name:"Dr. Sara Mahmoud",  pts:124, done:119, nosh:5, rev:18600 },
        { name:"Dr. Khaled Farouk", pts:89,  done:83,  nosh:6, rev:13350 },
      ].map(function(d, i) {
        return h('div', { key:i, style: { display:"grid", gridTemplateColumns:"1.5fr 1fr 1fr 1fr 1fr", gap:12, padding:"13px 0", borderBottom:"1px solid "+C.bg, alignItems:"center" } },
          h('div', { style: { fontWeight:700, color:C.text, fontSize:14 } }, d.name),
          h('div', { style: { color:C.textMid } }, d.pts),
          h('div', { style: { color:C.teal, fontWeight:700 } }, d.done),
          h('div', { style: { color:C.red } }, d.nosh),
          h('div', { style: { color:C.teal, fontWeight:800 } }, "$"+d.rev.toLocaleString()),
        );
      })
    )
  );
}
