// ═══════════════════════════════════════════════════════════════════
//  ClaraMed — Dashboard Views (Editorial Clinical SaaS)
//  ManagerDashboard | ReceptionDashboard | DoctorDashboard
// ═══════════════════════════════════════════════════════════════════

function ManagerDashboard(props) {
  var setActive = props.setActive;
  var isAr = (localStorage.getItem('claramed_lang') || 'en') === 'ar';

  var hoverMonthState = useState(null);
  var hoverIdx = hoverMonthState[0];
  var setHoverIdx = hoverMonthState[1];

  var allApts        = ALL_APTS     || [];
  var allExps        = ALL_EXPENSES || [];
  var liveToday      = allApts.filter(function(a){ return a.date === TODAY_STR; });
  var upcoming4m     = allApts.filter(function(a){ return a.date >= TODAY_STR; });
  var doneRevenue    = allApts.filter(function(a){ return a.status === "done"; }).reduce(function(s, a){ return s + (Number(a.fee) || 0); }, 0);
  var pipelineRev    = allApts.filter(function(a){ return a.status === "confirmed" || a.status === "waiting"; }).reduce(function(s, a){ return s + (Number(a.fee) || 0); }, 0);
  var grossRev       = doneRevenue + pipelineRev;
  var totalExpenses  = allExps.reduce(function(s, e){ return s + (Number(e.amount) || 0); }, 0);
  var netProfit      = grossRev - totalExpenses;
  var profitMargin   = grossRev > 0 ? Math.round((netProfit / grossRev) * 100) : 0;
  var noShows        = allApts.filter(function(a){ return a.status === "noshow"; }).length;
  var completedCount = allApts.filter(function(a){ return a.status === "done"; }).length;
  var finishedTotal  = completedCount + noShows;
  var doneRate       = finishedTotal > 0 ? Math.round((completedCount / finishedTotal) * 100) : 96;

  // 5-Month Forecast Data (Dec 2026 – Apr 2027)
  var monthSlots = [
    { key: "2026-12", label: isAr ? "ديسمبر 26" : "Dec 26" },
    { key: "2027-01", label: isAr ? "يناير 27"  : "Jan 27" },
    { key: "2027-02", label: isAr ? "فبراير 27" : "Feb 27" },
    { key: "2027-03", label: isAr ? "مارس 27"   : "Mar 27" },
    { key: "2027-04", label: isAr ? "أبريل 27"  : "Apr 27" }
  ];

  var monthlyData = monthSlots.map(function(slot) {
    var mApts   = allApts.filter(function(a){ return a.date && a.date.indexOf(slot.key) === 0; });
    var doneSum = mApts.filter(function(a){ return a.status === "done"; }).reduce(function(s, a){ return s + (Number(a.fee) || 0); }, 0);
    var confSum = mApts.filter(function(a){ return a.status === "confirmed" || a.status === "waiting"; }).reduce(function(s, a){ return s + (Number(a.fee) || 0); }, 0);
    return { key: slot.key, label: slot.label, count: mApts.length, done: doneSum, confirmed: confSum, total: doneSum + confSum };
  });

  var rawMax = Math.max.apply(null, monthlyData.map(function(m){ return m.total; }).concat([100]));
  var chartMax = Math.ceil(rawMax / 5000) * 5000;
  var activeMonth = hoverIdx !== null ? monthlyData[hoverIdx] : null;

  // Live Doctor Performance
  var doctors = (USERS || []).filter(function(u){ return u.role === "doctor"; });
  var docPerformance = doctors.map(function(d) {
    var dApts   = allApts.filter(function(a){ return a.doctorId === d.id; });
    var dDone   = dApts.filter(function(a){ return a.status === "done"; }).length;
    var dNoShow = dApts.filter(function(a){ return a.status === "noshow"; }).length;
    var dRate   = (dDone + dNoShow) > 0 ? Math.round((dDone / (dDone + dNoShow)) * 100) : 95;
    var dRev    = dApts.reduce(function(s, a){ return s + (Number(a.fee) || 0); }, 0);
    return { name: d.name, specialty: d.specialty || "", appts: dApts.length, revenue: dRev, rate: dRate };
  });

  // Schedule rows
  var scheduleList = liveToday.length > 0
    ? liveToday.slice().sort(function(a, b){ return a.time.localeCompare(b.time); })
    : upcoming4m.slice().sort(function(a, b){ return (a.date + a.time).localeCompare(b.date + b.time); });

  // Appointment type distribution (live from D1)
  var typeCounts = {};
  allApts.forEach(function(a) {
    var k = a.type || "Checkup";
    typeCounts[k] = (typeCounts[k] || 0) + 1;
  });
  var typeList = Object.keys(typeCounts).map(function(k) {
    return { name: k, count: typeCounts[k], pct: allApts.length ? Math.round((typeCounts[k] / allApts.length) * 100) : 0 };
  }).sort(function(a, b){ return b.count - a.count; });
  var typeColors = [C.teal, "#2563eb", "#64748b", "#0ea5e9"];

  // SVG Chart dimensions
  var svgW = 540, svgH = 210, padL = 62, padR = 16, padT = 16, padB = 30;
  var plotW = svgW - padL - padR;
  var plotH = svgH - padT - padB;
  var colW  = plotW / monthlyData.length;
  var barW  = 38;

  return h('div', { className: "fade-in" },
    h(PageHeader, {
      title: isAr ? "نظرة عامة على العيادة" : "Practice Overview",
      sub:   (isAr ? "ديسمبر 2026 – أبريل 2027 · " : "Dec 2026 – Apr 2027 · ") + upcoming4m.length + (isAr ? " موعد قادم مسجل" : " upcoming appointments"),
      action: h('div', { style: { display: "flex", gap: 8 } },
        h(Btn, { variant: "secondary", onClick: function(){ setActive("appointments"); } },
          h(Icon, { name: "calendar", size: 14, color: C.textMid }),
          isAr ? "جدول الـ 4 شهور" : "4-Month Schedule"
        ),
        h(Btn, { onClick: function(){ setActive("reports"); } },
          t("reports"),
          h(Icon, { name: "arrowRight", size: 14, color: "#fff" })
        )
      )
    }),

    // 4 Clean Metric Tiles (Now with Live Net Profit & Expenses!)
    h('div', { style: { display: "flex", gap: 14, marginBottom: 18, flexWrap: "wrap" } },
      h(KPI, {
        label: isAr ? "إجمالي الإيرادات" : "Total Revenue",
        value: formatMoney(grossRev),
        trend: formatMoney(doneRevenue) + (isAr ? " محصّل" : " done"),
        sub:   isAr ? "5 شهور" : "5-mo total",
        icon:  "dollar"
      }),
      h(KPI, {
        label: isAr ? "المصروفات والمرتبات" : "Operating Expenses",
        value: formatMoney(totalExpenses),
        trend: allExps.length + (isAr ? " بند" : " items"),
        sub:   isAr ? "مرتبات وتشغيل" : "payroll & ops",
        icon:  "creditCard"
      }),
      h(KPI, {
        label: isAr ? "صافي الربح (Net Profit)" : "Net Profit",
        value: formatMoney(netProfit),
        trend: profitMargin + "% " + (isAr ? "هامش" : "margin"),
        sub:   isAr ? "بعد المصروفات" : "after expenses",
        icon:  "chart"
      }),
      h(KPI, {
        label: t("apptsToday"),
        value: liveToday.length,
        trend: upcoming4m.length + (isAr ? " قادم" : " booked"),
        sub:   PATIENTS.length + (isAr ? " مريض" : " patients"),
        icon:  "calendar"
      })
    ),

    // Middle Grid: SVG Forecast Chart + Doctor Performance
    h('div', { style: { display: "grid", gridTemplateColumns: "1.65fr 1fr", gap: 16, marginBottom: 18 } },

      // Interactive SVG Revenue & Forecast Chart
      h(Card, { style: { padding: "20px 22px" } },
        h('div', { style: { display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 14, flexWrap: "wrap", gap: 10 } },
          h('div', null,
            h('div', { style: { fontWeight: 600, color: C.text, fontSize: 15 } },
              isAr ? "توقعات الإيرادات (4 شهور قادمة)" : "Revenue & 4-Month Pipeline"
            ),
            h('div', { className: "tabular", style: { fontSize: 12.5, color: C.textLight, marginTop: 2 } },
              activeMonth
                ? activeMonth.label + ": " + formatMoney(activeMonth.total) + " (" + activeMonth.count + (isAr ? " موعد" : " visits") + ")"
                : (isAr ? "الإجمالي المجمع: " : "Combined 5-month total: ") + formatMoney(doneRevenue + pipelineRev)
            )
          ),
          h('div', { style: { display: "flex", gap: 14, fontSize: 12, color: C.textMid, fontWeight: 500 } },
            h('span', { style: { display: "inline-flex", alignItems: "center", gap: 6 } },
              h('span', { style: { width: 9, height: 9, borderRadius: 2, background: C.teal } }),
              isAr ? "مكتمل" : "Completed"
            ),
            h('span', { style: { display: "inline-flex", alignItems: "center", gap: 6 } },
              h('span', { style: { width: 9, height: 9, borderRadius: 2, background: "#93c5fd" } }),
              isAr ? "محجوز" : "Confirmed"
            )
          )
        ),

        h('svg', {
          viewBox: "0 0 " + svgW + " " + svgH,
          style: { width: "100%", height: "auto", display: "block", overflow: "visible" }
        },
          // Horizontal gridlines & Y ticks
          [0, 0.25, 0.5, 0.75, 1].map(function(ratio, idx) {
            var y = padT + plotH - (plotH * ratio);
            var tickVal = Math.round(chartMax * ratio);
            return h('g', { key: idx },
              h('line', { x1: padL, y1: y, x2: svgW - padR, y2: y, stroke: "var(--grid-line)", strokeDasharray: ratio === 0 ? "none" : "3 3" }),
              h('text', {
                x: padL - 10, y: y + 4, textAnchor: "end",
                fill: "#94a3b8", fontSize: "10.5", fontWeight: "500"
              }, tickVal === 0 ? "0" : (Math.round(tickVal / 1000) + "k"))
            );
          }),

          // Bars
          monthlyData.map(function(m, i) {
            var cx = padL + colW * i + colW / 2;
            var x  = cx - barW / 2;
            var totalH = (m.total / chartMax) * plotH;
            var doneH  = (m.done / chartMax) * plotH;
            var confH  = Math.max(0, totalH - doneH);
            var yConf  = padT + plotH - totalH;
            var yDone  = padT + plotH - doneH;
            var isHov  = hoverIdx === i;

            return h('g', {
              key: i,
              style: { cursor: "pointer" },
              onMouseEnter: function(){ setHoverIdx(i); },
              onMouseLeave: function(){ setHoverIdx(null); }
            },
              isHov ? h('rect', { x: x - 8, y: padT, width: barW + 16, height: plotH, rx: 6, fill: "var(--surface-alt)" }) : null,
              confH > 0 ? h('rect', {
                x: x, y: yConf, width: barW, height: confH, rx: 4,
                fill: isHov ? "#3b82f6" : "#93c5fd"
              }) : null,
              doneH > 0 ? h('rect', {
                x: x, y: yDone, width: barW, height: doneH, rx: confH > 0 ? 0 : 4,
                fill: isHov ? "#0d5f59" : C.teal
              }) : null,
              h('text', {
                x: cx, y: yConf - 6, textAnchor: "middle",
                fill: isHov ? C.text : "#64748b", fontSize: "10.5", fontWeight: isHov ? "700" : "600"
              }, m.count),
              h('text', {
                x: cx, y: svgH - 8, textAnchor: "middle",
                fill: isHov ? C.text : "#64748b", fontSize: "11", fontWeight: isHov ? "600" : "500"
              }, m.label)
            );
          })
        )
      ),

      // Doctor Utilization & Revenue
      h(Card, { style: { padding: "20px 22px", display: "flex", flexDirection: "column", justifyContent: "space-between" } },
        h('div', null,
          h('div', { style: { fontWeight: 600, color: C.text, fontSize: 15, marginBottom: 4 } }, t("doctorPerformance")),
          h('div', { style: { fontSize: 12.5, color: C.textLight, marginBottom: 18 } },
            isAr ? "توزيع المواعيد والإيرادات لكل طبيب" : "Scheduled volume & completion by clinician"
          ),
          docPerformance.map(function(d, i) {
            return h('div', { key: i, style: { marginBottom: 16 } },
              h('div', { style: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 7 } },
                h('div', { style: { display: "flex", alignItems: "center", gap: 10 } },
                  h('div', {
                    style: {
                      width: 30, height: 30, borderRadius: "50%", background: C.surfaceAlt,
                      color: C.text, border: "1px solid " + C.border,
                      display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 700
                    }
                  }, d.name.replace("Dr. ", "").charAt(0)),
                  h('div', null,
                    h('div', { style: { fontWeight: 600, color: C.text, fontSize: 13 } }, d.name),
                    h('div', { style: { fontSize: 11.5, color: C.textLight } }, d.specialty + " · " + d.appts + (isAr ? " موعد" : " visits"))
                  )
                ),
                h('div', { style: { textAlign: isAr ? "left" : "right" } },
                  h('div', { className: "tabular", style: { fontWeight: 600, color: C.text, fontSize: 13 } }, formatMoney(d.revenue)),
                  h('div', { className: "tabular", style: { fontSize: 11, color: C.teal, fontWeight: 600 } }, d.rate + "%")
                )
              ),
              h('div', { style: { background: C.divider, borderRadius: 999, height: 5, overflow: "hidden" } },
                h('div', { style: { background: i === 0 ? C.teal : "#3b82f6", width: d.rate + "%", height: "100%", borderRadius: 999 } })
              )
            );
          })
        ),
        h('div', {
          style: {
            paddingTop: 14, borderTop: "1px solid " + C.border,
            display: "flex", justifyContent: "space-between", alignItems: "center"
          }
        },
          h('div', null,
            h('div', { style: { fontSize: 12, color: C.textLight, fontWeight: 500 } }, t("patientSatisfaction")),
            h('div', { style: { fontSize: 11.5, color: "#94a3b8" } }, t("reviewsCount"))
          ),
          h('div', { className: "tabular", style: { fontSize: 20, fontWeight: 700, color: C.text } }, "4.9 / 5.0")
        )
      )
    ),

    // Bottom Grid: Today's Schedule Table + Visit Mix
    h('div', { style: { display: "grid", gridTemplateColumns: "2fr 1fr", gap: 16 } },

      // Schedule Table
      h(Card, { style: { overflow: "hidden" } },
        h('div', {
          style: {
            padding: "16px 20px", borderBottom: "1px solid " + C.border,
            display: "flex", justifyContent: "space-between", alignItems: "center"
          }
        },
          h('div', null,
            h('div', { style: { fontWeight: 600, color: C.text, fontSize: 15 } },
              liveToday.length > 0 ? (isAr ? "مواعيد اليوم" : "Today's Schedule") : (isAr ? "المواعيد القادمة" : "Upcoming Schedule")
            ),
            h('div', { style: { fontSize: 12, color: C.textLight, marginTop: 1 } },
              scheduleList.length + (isAr ? " موعد مسجل" : " scheduled visits")
            )
          ),
          h(Btn, { variant: "secondary", size: "sm", onClick: function(){ setActive("appointments"); } }, t("viewAll"))
        ),
        // Column headers
        h('div', {
          style: {
            padding: "9px 20px", background: C.surfaceAlt, borderBottom: "1px solid " + C.border,
            display: "grid", gridTemplateColumns: "68px 1.6fr 1.3fr 105px 80px", gap: 12,
            fontSize: 11, fontWeight: 600, color: C.textLight, textTransform: "uppercase", letterSpacing: "0.04em"
          }
        },
          h('div', null, t("time")),
          h('div', null, t("patient")),
          h('div', null, t("doctor")),
          h('div', null, t("status")),
          h('div', { style: { textAlign: isAr ? "left" : "right" } }, t("fee"))
        ),
        scheduleList.slice(0, 6).map(function(a) {
          var pat = patientById(a.patientId) || { name: "Patient #" + a.patientId };
          var doc = userById(a.doctorId) || { name: "" };
          return h('div', {
            key: a.id,
            className: "row-hover",
            style: {
              padding: "11px 20px", borderBottom: "1px solid " + C.divider,
              display: "grid", gridTemplateColumns: "68px 1.6fr 1.3fr 105px 80px", gap: 12,
              alignItems: "center", fontSize: 13
            }
          },
            h('div', { className: "tabular", style: { fontWeight: 600, color: C.text } }, a.time),
            h('div', null,
              h('div', { style: { fontWeight: 600, color: C.text } }, pat.name),
              h('div', { style: { fontSize: 11.5, color: C.textLight } }, a.type)
            ),
            h('div', { style: { color: C.textMid, fontSize: 12.5 } }, doc.name),
            h('div', null, h(Badge, { status: a.status })),
            h('div', { className: "tabular", style: { fontWeight: 600, color: C.text, textAlign: isAr ? "left" : "right" } }, formatMoney(a.fee))
          );
        })
      ),

      // Visit Type Breakdown (live from D1!)
      h(Card, { style: { padding: "20px 22px" } },
        h('div', { style: { fontWeight: 600, color: C.text, fontSize: 15, marginBottom: 4 } },
          isAr ? "توزيع أنواع الزيارات" : "Visit Breakdown"
        ),
        h('div', { style: { fontSize: 12.5, color: C.textLight, marginBottom: 18 } },
          isAr ? "بناءً على جميع مواعيد الـ 4 شهور" : "Across all scheduled appointments"
        ),
        // Segmented bar
        h('div', { style: { display: "flex", height: 8, borderRadius: 999, overflow: "hidden", gap: 2, marginBottom: 18 } },
          typeList.map(function(item, idx) {
            return h('div', { key: idx, style: { width: item.pct + "%", background: typeColors[idx % typeColors.length] } });
          })
        ),
        typeList.map(function(item, idx) {
          return h('div', {
            key: idx,
            style: {
              display: "flex", justifyContent: "space-between", alignItems: "center",
              padding: "8px 0", borderBottom: idx < typeList.length - 1 ? "1px solid " + C.divider : "none",
              fontSize: 13
            }
          },
            h('div', { style: { display: "flex", alignItems: "center", gap: 8 } },
              h('span', { style: { width: 8, height: 8, borderRadius: 2, background: typeColors[idx % typeColors.length] } }),
              h('span', { style: { color: C.text, fontWeight: 500 } }, item.name)
            ),
            h('div', { className: "tabular", style: { color: C.textLight, fontSize: 12.5 } },
              h('strong', { style: { color: C.text, fontWeight: 600 } }, item.count), " · " + item.pct + "%"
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
      title: "Reception Desk",
      sub:   fmt(TODAY_STR),
      action: h(Btn, { onClick: function(){ setActive("appointments"); } }, h(Icon, { name: "plus", size: 14, color: "#fff" }), "New Appointment")
    }),
    h('div', { style: { display: "flex", gap: 14, marginBottom: 18, flexWrap: "wrap" } },
      h(KPI, { label: "Today's Visits",  value: liveToday.length, icon: "calendar" }),
      h(KPI, { label: "Completed",       value: done,             icon: "checkCircle" }),
      h(KPI, { label: "Waiting Room",    value: waiting,          icon: "clock" }),
      h(KPI, { label: "Upcoming",        value: upcoming.length,  icon: "activity" })
    ),
    h(Card, { style: { overflow: "hidden" } },
      h('div', { style: { padding: "14px 20px", borderBottom: "1px solid " + C.border, fontWeight: 600, fontSize: 15 } }, "Today's Queue"),
      liveToday.map(function(a) {
        return h('div', { key: a.id, className: "row-hover", style: { display: "flex", alignItems: "center", gap: 14, padding: "11px 20px", borderBottom: "1px solid #f1f5f9", fontSize: 13 } },
          h('div', { className: "tabular", style: { fontWeight: 600, width: 54 } }, a.time),
          h('div', { style: { flex: 1, fontWeight: 600 } }, (patientById(a.patientId) || {}).name || "Patient #" + a.patientId),
          h(Badge, { status: a.status }),
          h('div', { className: "tabular", style: { fontWeight: 600 } }, formatMoney(a.fee))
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
    h(PageHeader, { title: "Clinician Workspace", sub: user.name + " · " + fmt(TODAY_STR) }),
    h('div', { style: { display: "flex", gap: 14, marginBottom: 18, flexWrap: "wrap" } },
      h(KPI, { label: "Assigned Patients", value: myPats.length, icon: "users" }),
      h(KPI, { label: "Today's Schedule",  value: myApts.length, icon: "calendar" })
    ),
    h(Card, { style: { overflow: "hidden" } },
      h('div', { style: { padding: "14px 20px", borderBottom: "1px solid " + C.border, fontWeight: 600, fontSize: 15 } }, "Today's Appointments"),
      myApts.map(function(a) {
        return h('div', { key: a.id, className: "row-hover", style: { display: "flex", alignItems: "center", gap: 14, padding: "11px 20px", borderBottom: "1px solid #f1f5f9", fontSize: 13 } },
          h('div', { className: "tabular", style: { fontWeight: 600, width: 54 } }, a.time),
          h('div', { style: { flex: 1, fontWeight: 600 } }, (patientById(a.patientId) || {}).name || "Patient #" + a.patientId),
          h(Badge, { status: a.status })
        );
      })
    )
  );
}
