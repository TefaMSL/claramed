// ═══════════════════════════════════════════════════════════════════
//  ClaraMed — Dashboard Views (Live D1 + 4-Month Forecast Analytics)
//  ManagerDashboard | ReceptionDashboard | DoctorDashboard
// ═══════════════════════════════════════════════════════════════════

function ManagerDashboard(props) {
  var setActive = props.setActive;
  var isAr = (localStorage.getItem('claramed_lang') || 'en') === 'ar';

  var allApts   = ALL_APTS || [];
  var liveToday = allApts.filter(function(a){ return a.date === TODAY_STR; });
  var upcoming4m = allApts.filter(function(a){ return a.date >= TODAY_STR; });

  var doneRevenue      = allApts.filter(function(a){ return a.status === "done"; }).reduce(function(s, a){ return s + (Number(a.fee) || 0); }, 0);
  var pipelineRevenue  = allApts.filter(function(a){ return a.status === "confirmed" || a.status === "waiting"; }).reduce(function(s, a){ return s + (Number(a.fee) || 0); }, 0);
  var noShows          = allApts.filter(function(a){ return a.status === "noshow"; }).length;
  var completedCount   = allApts.filter(function(a){ return a.status === "done"; }).length;
  var finishedTotal    = completedCount + noShows;
  var doneRate         = finishedTotal > 0 ? Math.round((completedCount / finishedTotal) * 100) : 96;

  // Build dynamic 5-month forecast series (Dec 2026 -> Apr 2027)
  var monthSlots = [
    { key: "2026-12", label: isAr ? "ديسمبر 26" : "Dec 26" },
    { key: "2027-01", label: isAr ? "يناير 27"  : "Jan 27" },
    { key: "2027-02", label: isAr ? "فبراير 27" : "Feb 27" },
    { key: "2027-03", label: isAr ? "مارس 27"   : "Mar 27" },
    { key: "2027-04", label: isAr ? "أبريل 27"  : "Apr 27" }
  ];

  var monthlyData = monthSlots.map(function(slot) {
    var mApts = allApts.filter(function(a){ return a.date && a.date.indexOf(slot.key) === 0; });
    var doneSum = mApts.filter(function(a){ return a.status === "done"; }).reduce(function(s, a){ return s + (Number(a.fee) || 0); }, 0);
    var confSum = mApts.filter(function(a){ return a.status === "confirmed" || a.status === "waiting"; }).reduce(function(s, a){ return s + (Number(a.fee) || 0); }, 0);
    return {
      key: slot.key,
      label: slot.label,
      count: mApts.length,
      done: doneSum,
      confirmed: confSum,
      total: doneSum + confSum
    };
  });
  var maxMonthly = Math.max.apply(null, monthlyData.map(function(m){ return m.total; }).concat([1]));

  // Live Doctor Performance from D1 appointments
  var doctors = (USERS || []).filter(function(u){ return u.role === "doctor"; });
  var docColors = [C.teal, C.blue, C.purple, C.accent];
  var docPerformance = doctors.map(function(d, idx) {
    var dApts = allApts.filter(function(a){ return a.doctorId === d.id; });
    var dDone = dApts.filter(function(a){ return a.status === "done"; }).length;
    var dNoShow = dApts.filter(function(a){ return a.status === "noshow"; }).length;
    var dRate = (dDone + dNoShow) > 0 ? Math.round((dDone / (dDone + dNoShow)) * 100) : 95;
    var dRev = dApts.reduce(function(s, a){ return s + (Number(a.fee) || 0); }, 0);
    return {
      name: d.name,
      specialty: d.specialty || "",
      appts: dApts.length,
      revenue: dRev,
      rate: dRate,
      color: docColors[idx % docColors.length]
    };
  });

  // Next appointments (today first, else nearest upcoming)
  var scheduleList = liveToday.length > 0
    ? liveToday.slice().sort(function(a,b){ return a.time.localeCompare(b.time); })
    : upcoming4m.slice().sort(function(a,b){ return (a.date + a.time).localeCompare(b.date + b.time); });

  return h('div', { className: "fade-in" },
    // Executive Top Banner
    h('div', {
      style: {
        background: "linear-gradient(135deg, #071e2e 0%, #0d3b4e 60%, #0b7a64 100%)",
        borderRadius: 20, padding: "26px 28px", marginBottom: 22, color: "#fff",
        display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 16,
        boxShadow: "0 14px 36px rgba(7, 30, 46, 0.18)"
      }
    },
      h('div', null,
        h('div', { style: { display: "inline-flex", alignItems: "center", gap: 8, background: "rgba(255,255,255,0.12)", padding: "4px 12px", borderRadius: 999, fontSize: 11.5, fontWeight: 700, marginBottom: 10 } },
          h('span', { className: "pulse-dot", style: { width: 7, height: 7, borderRadius: "50%", background: "#34d399" } }),
          isAr ? "توقعات 4 شهور قادمة · ديسمبر 2026 – أبريل 2027" : "4-Month Live Schedule · Dec 2026 – Apr 2027"
        ),
        h('div', { style: { fontSize: 26, fontWeight: 800, letterSpacing: "-0.6px" } }, t("dashboard")),
        h('div', { style: { color: "rgba(255,255,255,0.72)", fontSize: 13.5, marginTop: 4 } },
          (isAr ? "اليوم: " : "Today: ") + fmt(TODAY_STR) + " · " + upcoming4m.length + (isAr ? " موعد قادم مسجل في قاعدة البيانات" : " upcoming appointments scheduled in D1")
        )
      ),
      h('div', { style: { display: "flex", gap: 10, flexWrap: "wrap" } },
        h(Btn, {
          variant: "secondary",
          onClick: function(){ setActive("appointments"); },
          style: { background: "rgba(255,255,255,0.14)", color: "#fff", border: "1px solid rgba(255,255,255,0.25)" }
        }, "📅 " + (isAr ? "جدول الـ 4 شهور" : "4-Month Schedule")),
        h(Btn, {
          onClick: function(){ setActive("reports"); },
          style: { background: "#fff", color: C.navy, boxShadow: "0 6px 18px rgba(0,0,0,0.16)" }
        }, t("reports") + " →")
      )
    ),

    // 4 Live KPI Cards
    h('div', { style: { display: "flex", gap: 16, marginBottom: 22, flexWrap: "wrap" } },
      h(KPI, {
        label: isAr ? "الإيرادات المحققة" : "Completed Revenue",
        value: formatMoney(doneRevenue),
        trend: "+" + completedCount + (isAr ? " كشف" : " done"),
        sub:   formatMoney(pipelineRevenue) + (isAr ? " متوقع (4 شهور)" : " 4-mo pipeline"),
        icon:  "💰",
        accent: C.teal
      }),
      h(KPI, {
        label: t("apptsToday"),
        value: liveToday.length,
        trend: upcoming4m.length + (isAr ? " قادم" : " upcoming"),
        sub:   isAr ? "خلال 4 شهور" : "next 4 months",
        icon:  "📅",
        accent: C.blue
      }),
      h(KPI, {
        label: isAr ? "معدل الإنجاز" : "Completion Rate",
        value: doneRate + "%",
        trend: noShows + (isAr ? " غياب" : " no-shows"),
        sub:   isAr ? "نسبة الالتزام" : "attendance",
        icon:  "✅",
        accent: C.purple
      }),
      h(KPI, {
        label: t("totalPatients"),
        value: PATIENTS.length,
        trend: doctors.length + (isAr ? " أطباء" : " doctors"),
        sub:   isAr ? "ملفات نشطة" : "active records",
        icon:  "👥",
        accent: C.accent
      })
    ),

    // Middle Row: 5-Month Forecast Chart + Doctor Performance
    h('div', { style: { display: "grid", gridTemplateColumns: "1.55fr 1fr", gap: 18, marginBottom: 18 } },
      // 5-Month Revenue & Pipeline Forecast
      h(Card, { style: { padding: 24 } },
        h('div', { style: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20, flexWrap: "wrap", gap: 10 } },
          h('div', null,
            h('div', { style: { fontWeight: 800, color: C.text, fontSize: 16 } },
              isAr ? "توقعات الإيرادات (ديسمبر 2026 – أبريل 2027)" : "Revenue & 4-Month Pipeline Forecast"
            ),
            h('div', { style: { fontSize: 12.5, color: C.textLight, marginTop: 2 } },
              isAr ? "محسوبة لحظياً من حجوزات Cloudflare D1" : "Live aggregation from Cloudflare D1 bookings"
            )
          ),
          h('div', { style: { display: "flex", gap: 14, fontSize: 11.5, fontWeight: 700 } },
            h('span', { style: { display: "inline-flex", alignItems: "center", gap: 6, color: C.teal } },
              h('span', { style: { width: 10, height: 10, borderRadius: 3, background: C.teal } }),
              isAr ? "مكتمل" : "Completed"
            ),
            h('span', { style: { display: "inline-flex", alignItems: "center", gap: 6, color: C.blue } },
              h('span', { style: { width: 10, height: 10, borderRadius: 3, background: C.blue } }),
              isAr ? "محجوز قادم" : "Confirmed"
            )
          )
        ),
        h('div', { style: { display: "flex", alignItems: "flex-end", gap: 16, height: 180, paddingTop: 12 } },
          monthlyData.map(function(m, i) {
            var totalH = Math.max(14, Math.round((m.total / maxMonthly) * 130));
            var doneH  = m.total > 0 ? Math.round((m.done / m.total) * totalH) : 0;
            var confH  = Math.max(0, totalH - doneH);
            return h('div', { key: i, style: { flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 6 } },
              h('div', { className: "tabular", style: { fontSize: 11.5, color: C.text, fontWeight: 800 } }, formatMoney(m.total)),
              h('div', { style: { fontSize: 10.5, color: C.textLight, fontWeight: 600 } }, m.count + (isAr ? " موعد" : " apts")),
              h('div', {
                style: {
                  width: "100%", maxWidth: 56, height: totalH + "px",
                  display: "flex", flexDirection: "column", justifyContent: "flex-end",
                  borderRadius: "9px 9px 4px 4px", overflow: "hidden",
                  boxShadow: "0 4px 12px rgba(15, 23, 42, 0.08)"
                }
              },
                confH > 0 ? h('div', { style: { height: confH + "px", background: "linear-gradient(180deg, #3b82f6, #2563eb)" } }) : null,
                doneH > 0 ? h('div', { style: { height: doneH + "px", background: "linear-gradient(180deg, #14b89a, #0b7a64)" } }) : null
              ),
              h('div', { style: { fontSize: 11.5, color: C.textMid, fontWeight: 700, marginTop: 2 } }, m.label)
            );
          })
        )
      ),

      // Live Doctor Performance
      h(Card, { style: { padding: 24, display: "flex", flexDirection: "column", justifyContent: "space-between" } },
        h('div', null,
          h('div', { style: { fontWeight: 800, color: C.text, fontSize: 16, marginBottom: 16 } }, t("doctorPerformance")),
          docPerformance.map(function(d, i) {
            return h('div', { key: i, style: { marginBottom: 16 } },
              h('div', { style: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 } },
                h('div', null,
                  h('div', { style: { fontWeight: 700, color: C.text, fontSize: 13.5 } }, d.name),
                  h('div', { style: { fontSize: 11.5, color: C.textLight } }, d.specialty + " · " + d.appts + (isAr ? " موعد" : " appts"))
                ),
                h('div', { style: { textAlign: isAr ? "left" : "right" } },
                  h('div', { className: "tabular", style: { fontWeight: 800, color: d.color, fontSize: 13 } }, formatMoney(d.revenue)),
                  h('div', { style: { fontSize: 11, color: C.textLight, fontWeight: 600 } }, d.rate + "%")
                )
              ),
              h('div', { style: { background: C.bg, borderRadius: 999, height: 8, overflow: "hidden" } },
                h('div', { style: { background: d.color, width: d.rate + "%", height: "100%", borderRadius: 999 } })
              )
            );
          })
        ),
        h('div', {
          style: {
            marginTop: 12,
            background: "linear-gradient(135deg, " + C.tealLight + ", #f0fdf4)",
            border: "1px solid " + C.teal + "26",
            borderRadius: 14, padding: "14px 16px",
            display: "flex", alignItems: "center", justifyContent: "space-between"
          }
        },
          h('div', null,
            h('div', { style: { color: C.teal, fontSize: 12, fontWeight: 700 } }, t("patientSatisfaction")),
            h('div', { style: { color: C.textLight, fontSize: 11.5, marginTop: 2 } }, t("reviewsCount"))
          ),
          h('div', { className: "tabular", style: { color: C.teal, fontSize: 26, fontWeight: 800 } }, "4.9 ⭐")
        )
      )
    ),

    // Bottom Row: Today / Upcoming Schedule + Acquisition Sources
    h('div', { style: { display: "grid", gridTemplateColumns: "2fr 1fr", gap: 18 } },
      h(Card, { style: { padding: 24 } },
        h('div', { style: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 } },
          h('div', null,
            h('div', { style: { fontWeight: 800, color: C.text, fontSize: 16 } },
              liveToday.length > 0 ? (isAr ? "مواعيد اليوم" : "Today's Schedule") : (isAr ? "المواعيد القادمة" : "Upcoming Appointments")
            ),
            h('div', { style: { fontSize: 12, color: C.textLight, marginTop: 2 } },
              scheduleList.length + (isAr ? " موعد" : " scheduled")
            )
          ),
          h(Btn, { variant: "ghost", size: "sm", onClick: function(){ setActive("appointments"); } }, t("viewAll") + " →")
        ),
        scheduleList.slice(0, 7).map(function(a) {
          var pat = patientById(a.patientId) || { name: "Patient #" + a.patientId };
          var doc = userById(a.doctorId) || { name: "" };
          return h('div', {
            key: a.id,
            className: "table-row-hover",
            style: {
              display: "flex", alignItems: "center", gap: 14, padding: "11px 10px",
              borderRadius: 11, borderBottom: "1px solid " + C.bg
            }
          },
            h('div', {
              className: "tabular",
              style: {
                background: C.tealLight, color: C.teal, borderRadius: 9,
                padding: "6px 10px", fontSize: 12.5, fontWeight: 800, minWidth: 64, textAlign: "center"
              }
            }, a.time),
            h('div', {
              style: {
                width: 34, height: 34, borderRadius: "50%", background: C.navy, color: "#fff",
                display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: 13, flexShrink: 0
              }
            }, (pat.name || "P").charAt(0).toUpperCase()),
            h('div', { style: { flex: 1, minWidth: 0 } },
              h('div', { style: { fontWeight: 700, color: C.text, fontSize: 13.5 } }, pat.name),
              h('div', { style: { color: C.textLight, fontSize: 12 } },
                (a.date !== TODAY_STR ? a.date + " · " : "") + doc.name + " · " + a.type
              )
            ),
            h(Badge, { status: a.status }),
            h('div', { className: "tabular", style: { color: C.text, fontWeight: 800, fontSize: 13.5, minWidth: 70, textAlign: isAr ? "left" : "right" } }, formatMoney(a.fee))
          );
        })
      ),

      h(Card, { style: { padding: 24 } },
        h('div', { style: { fontWeight: 800, color: C.text, fontSize: 16, marginBottom: 16 } }, "📢 " + t("acquisitionSources")),
        [
          { source: isAr ? 'بحث جوجل'      : 'Google Search', percent: 44, color: C.teal },
          { source: isAr ? 'إعلانات فيسبوك' : 'Facebook Ads',  percent: 29, color: C.blue },
          { source: isAr ? 'توصية المرضى'   : 'Referrals',     percent: 18, color: C.purple },
          { source: isAr ? 'زيارة مباشرة'   : 'Walk-in',       percent: 9,  color: C.accent },
        ].map(function(s, i) {
          return h('div', { key: i, style: { marginBottom: 14 } },
            h('div', { style: { display: "flex", justifyContent: "space-between", marginBottom: 5 } },
              h('span', { style: { fontWeight: 600, color: C.text, fontSize: 13 } }, s.source),
              h('span', { className: "tabular", style: { color: C.textMid, fontSize: 12.5, fontWeight: 700 } }, s.percent + "%")
            ),
            h('div', { style: { background: C.bg, borderRadius: 999, height: 7, overflow: "hidden" } },
              h('div', { style: { background: s.color, width: s.percent + "%", height: "100%", borderRadius: 999 } })
            )
          );
        })
      )
    )
  );
}

// ─── RECEPTION DASHBOARD ─────────────────────────────────────────
function ReceptionDashboard(props) {
  var setActive = props.setActive;
  var liveToday = (ALL_APTS || []).filter(function(a){ return a.date === TODAY_STR; });
  var waiting   = liveToday.filter(function(a){ return a.status === "waiting"; }).length;
  var done      = liveToday.filter(function(a){ return a.status === "done"; }).length;
  var upcoming  = liveToday.filter(function(a){ return a.status === "confirmed"; });

  return h('div', { className: "fade-in" },
    h(PageHeader, {
      title:  "Reception Dashboard",
      sub:    "Today — " + fmt(TODAY_STR),
      action: h(Btn, { onClick: function(){ setActive("appointments"); } }, "+ New Appointment"),
    }),
    h('div', { style: { display: "flex", gap: 14, marginBottom: 22, flexWrap: "wrap" } },
      h(KPI, { label: "Today's Total",   value: liveToday.length, sub: "appointments",    icon: "📅", accent: C.blue }),
      h(KPI, { label: "Checked In",      value: done,             sub: "completed",       icon: "✅", accent: C.teal }),
      h(KPI, { label: "In Waiting Room", value: waiting,          sub: "waiting now",     icon: "⏳", accent: C.accent }),
      h(KPI, { label: "Upcoming",        value: upcoming.length,  sub: "still to arrive", icon: "🔜", accent: C.purple }),
    ),
    h(Card, { style: { padding: 24 } },
      h('div', { style: { fontWeight: 800, fontSize: 16, marginBottom: 14 } }, "Today's Patient Queue"),
      liveToday.length === 0
        ? h('div', { style: { color: C.textLight, padding: "24px 0", textAlign: "center" } }, "No appointments for today.")
        : liveToday.map(function(a) {
            return h('div', { key: a.id, className: "table-row-hover", style: { display: "flex", alignItems: "center", gap: 14, padding: "11px 10px", borderBottom: "1px solid " + C.bg } },
              h('div', { className: "tabular", style: { background: C.tealLight, color: C.teal, borderRadius: 8, padding: "5px 10px", fontWeight: 800, fontSize: 12.5 } }, a.time),
              h('div', { style: { flex: 1, fontWeight: 700 } }, (patientById(a.patientId) || {}).name || "Patient #" + a.patientId),
              h(Badge, { status: a.status }),
              h('div', { className: "tabular", style: { fontWeight: 700, color: C.teal } }, formatMoney(a.fee))
            );
          })
    )
  );
}

// ─── DOCTOR DASHBOARD ────────────────────────────────────────────
function DoctorDashboard(props) {
  var user   = props.user;
  var myApts = (ALL_APTS || []).filter(function(a){ return a.doctorId === user.id && a.date === TODAY_STR; });
  var myPats = (PATIENTS || []).filter(function(p){ return p.doctorId === user.id; });

  return h('div', { className: "fade-in" },
    h(PageHeader, { title: "Doctor Dashboard", sub: user.name + " · " + fmt(TODAY_STR) }),
    h('div', { style: { display: "flex", gap: 14, marginBottom: 22, flexWrap: "wrap" } },
      h(KPI, { label: "My Patients",       value: myPats.length, sub: "assigned",    icon: "👥", accent: C.teal }),
      h(KPI, { label: "Today's Schedule",  value: myApts.length, sub: "appointments", icon: "📅", accent: C.blue }),
    ),
    h(Card, { style: { padding: 24 } },
      h('div', { style: { fontWeight: 800, fontSize: 16, marginBottom: 14 } }, "Today's Appointments"),
      myApts.map(function(a) {
        return h('div', { key: a.id, className: "table-row-hover", style: { display: "flex", alignItems: "center", gap: 14, padding: "11px 10px", borderBottom: "1px solid " + C.bg } },
          h('div', { className: "tabular", style: { background: C.tealLight, color: C.teal, borderRadius: 8, padding: "5px 10px", fontWeight: 800, fontSize: 12.5 } }, a.time),
          h('div', { style: { flex: 1, fontWeight: 700 } }, (patientById(a.patientId) || {}).name || "Patient #" + a.patientId),
          h(Badge, { status: a.status })
        );
      })
    )
  );
}
