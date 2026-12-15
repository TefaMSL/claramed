// ═══════════════════════════════════════════════════════════════════
//  ClaraMed — Financial & Clinical Reports (Live D1 Analytics)
// ═══════════════════════════════════════════════════════════════════

function ReportsPage() {
  var isAr = (localStorage.getItem('claramed_lang') || 'en') === 'ar';
  var allApts = ALL_APTS || [];

  var totalDone = allApts.filter(function(a){ return a.status === "done"; }).reduce(function(s,a){ return s + (Number(a.fee)||0); }, 0);
  var totalConf = allApts.filter(function(a){ return a.status === "confirmed" || a.status === "waiting"; }).reduce(function(s,a){ return s + (Number(a.fee)||0); }, 0);
  var totalNoShow = allApts.filter(function(a){ return a.status === "noshow"; }).length;
  var avgTicket = allApts.length ? Math.round((totalDone + totalConf) / allApts.length) : 0;

  var months = ["2026-12", "2027-01", "2027-02", "2027-03", "2027-04"].map(function(m) {
    var list = allApts.filter(function(a){ return a.date && a.date.indexOf(m) === 0; });
    var done = list.filter(function(a){ return a.status === "done"; }).reduce(function(s,a){ return s + (Number(a.fee)||0); }, 0);
    var conf = list.filter(function(a){ return a.status === "confirmed" || a.status === "waiting"; }).reduce(function(s,a){ return s + (Number(a.fee)||0); }, 0);
    var ns   = list.filter(function(a){ return a.status === "noshow"; }).length;
    return { month: m, count: list.length, done: done, conf: conf, total: done + conf, noshow: ns };
  });

  function exportCsv() {
    var header = "Date,Time,PatientID,DoctorID,Type,Status,Fee\n";
    var body = allApts.map(function(a){
      return [a.date, a.time, a.patientId, a.doctorId, a.type, a.status, a.fee].join(",");
    }).join("\n");
    var blob = new Blob([header + body], { type: "text/csv;charset=utf-8;" });
    var url = URL.createObjectURL(blob);
    var link = document.createElement("a");
    link.href = url;
    link.download = "claramed-4month-report.csv";
    link.click();
    URL.revokeObjectURL(url);
  }

  return h('div', { className: "fade-in" },
    h(PageHeader, {
      title: t("reports"),
      sub:   isAr ? "ملخص مالي وتشغيلي مباشر لـ 5 شهور من Cloudflare D1" : "Live 5-month financial & operational breakdown from Cloudflare D1",
      action: h(Btn, { variant: "secondary", onClick: exportCsv },
        h(Icon, { name: "fileText", size: 14 }),
        isAr ? "تصدير CSV" : "Export CSV"
      )
    }),

    h('div', { style: { display: "flex", gap: 14, marginBottom: 18, flexWrap: "wrap" } },
      h(KPI, { label: isAr ? "إجمالي المحصّل" : "Collected Revenue", value: formatMoney(totalDone), icon: "dollar" }),
      h(KPI, { label: isAr ? "إيرادات متوقعة (4 شهور)" : "4-Month Pipeline", value: formatMoney(totalConf), icon: "chart" }),
      h(KPI, { label: isAr ? "متوسط قيمة الكشف" : "Avg. Visit Value", value: formatMoney(avgTicket), icon: "activity" }),
      h(KPI, { label: isAr ? "حالات الغياب" : "No-Shows", value: totalNoShow, icon: "clock" })
    ),

    h(Card, { style: { overflow: "hidden" } },
      h('div', { style: { padding: "14px 20px", borderBottom: "1px solid " + C.border, fontWeight: 600, fontSize: 15, color: C.text } },
        isAr ? "التفصيل الشهري (ديسمبر 2026 – أبريل 2027)" : "Monthly Breakdown (Dec 2026 – Apr 2027)"
      ),
      h('div', {
        style: {
          padding: "10px 20px", background: C.surfaceAlt, borderBottom: "1px solid " + C.border,
          display: "grid", gridTemplateColumns: "1.2fr 1fr 1.2fr 1.2fr 1.2fr 0.8fr", gap: 12,
          fontSize: 11, fontWeight: 600, color: C.textLight, textTransform: "uppercase"
        }
      },
        h('div', null, isAr ? "الشهر" : "Month"),
        h('div', null, isAr ? "المواعيد" : "Visits"),
        h('div', null, isAr ? "محصّل" : "Completed"),
        h('div', null, isAr ? "محجوز قادم" : "Confirmed"),
        h('div', null, isAr ? "الإجمالي" : "Total"),
        h('div', { style: { textAlign: isAr ? "left" : "right" } }, isAr ? "غياب" : "No-show")
      ),
      months.map(function(m) {
        return h('div', {
          key: m.month, className: "row-hover",
          style: {
            padding: "12px 20px", borderBottom: "1px solid " + C.divider,
            display: "grid", gridTemplateColumns: "1.2fr 1fr 1.2fr 1.2fr 1.2fr 0.8fr", gap: 12,
            alignItems: "center", fontSize: 13
          }
        },
          h('div', { className: "tabular", style: { fontWeight: 600, color: C.text } }, m.month),
          h('div', { className: "tabular", style: { color: C.textMid } }, m.count),
          h('div', { className: "tabular", style: { color: "#10b981", fontWeight: 600 } }, formatMoney(m.done)),
          h('div', { className: "tabular", style: { color: "#3b82f6", fontWeight: 600 } }, formatMoney(m.conf)),
          h('div', { className: "tabular", style: { color: C.text, fontWeight: 700 } }, formatMoney(m.total)),
          h('div', { className: "tabular", style: { color: m.noshow ? C.red : C.textLight, textAlign: isAr ? "left" : "right" } }, m.noshow)
        );
      })
    )
  );
}
