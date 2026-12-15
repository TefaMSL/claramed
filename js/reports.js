// ═══════════════════════════════════════════════════════════════════
//  ClaraMed — Comprehensive Financial & Clinical Reports (P&L + Expenses)
// ═══════════════════════════════════════════════════════════════════

function ReportsPage(props) {
  var isAr = (localStorage.getItem('claramed_lang') || 'en') === 'ar';
  var tabSt = useState("pnl"); var activeTab = tabSt[0]; var setActiveTab = tabSt[1];

  var allApts  = ALL_APTS     || [];
  var allExps  = ALL_EXPENSES || [];
  var doctors  = (USERS || []).filter(function(u){ return u.role === "doctor"; });

  var grossRevenue = allApts.filter(function(a){ return a.status !== "noshow"; }).reduce(function(s, a){ return s + (Number(a.fee) || 0); }, 0);
  var doneRevenue  = allApts.filter(function(a){ return a.status === "done"; }).reduce(function(s, a){ return s + (Number(a.fee) || 0); }, 0);
  var totalExp     = allExps.reduce(function(s, e){ return s + (Number(e.amount) || 0); }, 0);
  var netProfit    = grossRevenue - totalExp;
  var profitMargin = grossRevenue > 0 ? Math.round((netProfit / grossRevenue) * 100) : 0;

  var months = ["2026-12", "2027-01", "2027-02", "2027-03", "2027-04"].map(function(m) {
    var mApts = allApts.filter(function(a){ return a.date && a.date.indexOf(m) === 0; });
    var mExps = allExps.filter(function(e){ return e.date && e.date.indexOf(m) === 0; });
    var rev   = mApts.filter(function(a){ return a.status !== "noshow"; }).reduce(function(s, a){ return s + (Number(a.fee) || 0); }, 0);
    var done  = mApts.filter(function(a){ return a.status === "done"; }).reduce(function(s, a){ return s + (Number(a.fee) || 0); }, 0);
    var exp   = mExps.reduce(function(s, e){ return s + (Number(e.amount) || 0); }, 0);
    var sal   = mExps.filter(function(e){ return e.category === "salaries"; }).reduce(function(s, e){ return s + (Number(e.amount) || 0); }, 0);
    var net   = rev - exp;
    var marg  = rev > 0 ? Math.round((net / rev) * 100) : 0;
    return { month: m, count: mApts.length, rev: rev, done: done, exp: exp, sal: sal, ops: exp - sal, net: net, margin: marg };
  });

  // Revenue by Doctor
  var docRows = doctors.map(function(d) {
    var list = allApts.filter(function(a){ return a.doctorId === d.id; });
    var rev  = list.filter(function(a){ return a.status !== "noshow"; }).reduce(function(s, a){ return s + (Number(a.fee) || 0); }, 0);
    var done = list.filter(function(a){ return a.status === "done"; }).length;
    var ns   = list.filter(function(a){ return a.status === "noshow"; }).length;
    return { name: d.name, specialty: d.specialty || "", total: list.length, done: done, ns: ns, rev: rev, share: grossRevenue ? Math.round((rev / grossRevenue) * 100) : 0 };
  });

  // Revenue by Visit Type
  var typeMap = {};
  allApts.filter(function(a){ return a.status !== "noshow"; }).forEach(function(a) {
    var k = a.type || "Checkup";
    if (!typeMap[k]) typeMap[k] = { type: k, count: 0, rev: 0 };
    typeMap[k].count++;
    typeMap[k].rev += (Number(a.fee) || 0);
  });
  var typeRows = Object.keys(typeMap).map(function(k){ return typeMap[k]; }).sort(function(a,b){ return b.rev - a.rev; });

  // Expenses by Category
  var catRows = Object.keys(EXPENSE_CATS).map(function(k) {
    var list = allExps.filter(function(e){ return e.category === k; });
    var sum  = list.reduce(function(s, e){ return s + (Number(e.amount) || 0); }, 0);
    return { key: k, label: isAr ? EXPENSE_CATS[k].ar : EXPENSE_CATS[k].en, color: EXPENSE_CATS[k].color, count: list.length, sum: sum, pct: totalExp ? Math.round((sum / totalExp) * 100) : 0 };
  }).sort(function(a, b){ return b.sum - a.sum; });

  function exportPnlCsv() {
    var header = "Month,Visits,TotalRevenue,Salaries,OperatingExpenses,TotalExpenses,NetProfit,ProfitMargin%\n";
    var body = months.map(function(m){
      return [m.month, m.count, m.rev, m.sal, m.ops, m.exp, m.net, m.margin + "%"].join(",");
    }).join("\n");
    var blob = new Blob([header + body], { type: "text/csv;charset=utf-8;" });
    var url = URL.createObjectURL(blob);
    var link = document.createElement("a");
    link.href = url;
    link.download = "claramed-pnl-report.csv";
    link.click();
    URL.revokeObjectURL(url);
  }

  var tabs = [
    { id: "pnl",      label: isAr ? "قائمة الدخل وصافي الربح (P&L)" : "Profit & Loss (P&L)" },
    { id: "revenue",  label: isAr ? "تقارير الإيرادات والأطباء"      : "Revenue & Clinicians" },
    { id: "expenses", label: isAr ? "تقرير المرتبات والتشغيل"        : "Salaries & Operating Costs" }
  ];

  return h('div', { className: "fade-in" },
    h(PageHeader, {
      title: isAr ? "التقارير المالية والتشغيلية" : "Financial & Clinical Reports",
      sub:   isAr ? "تحليل شامل للإيرادات، المرتبات، مصروفات التشغيل، وصافي الربح لمدة 5 شهور" : "Comprehensive 5-month P&L, clinician revenue, payroll & operating cost analytics",
      action: h(Btn, { variant: "secondary", onClick: exportPnlCsv },
        h(Icon, { name: "fileText", size: 14 }),
        isAr ? "تصدير P&L CSV" : "Export P&L CSV"
      )
    }),

    // Top Financial Summary KPIs
    h('div', { style: { display: "flex", gap: 14, marginBottom: 18, flexWrap: "wrap" } },
      h(KPI, { label: isAr ? "إجمالي الإيرادات (5 شهور)" : "Total Revenue (5-Mo)", value: formatMoney(grossRevenue), sub: formatMoney(doneRevenue) + (isAr ? " محصّل" : " collected"), icon: "dollar" }),
      h(KPI, { label: isAr ? "إجمالي المصروفات والمرتبات" : "Total Expenses & Payroll", value: formatMoney(totalExp), sub: allExps.length + (isAr ? " بند مصروف" : " expense items"), icon: "creditCard" }),
      h(KPI, { label: isAr ? "صافي الربح (Net Profit)" : "Net Profit (5-Mo)", value: formatMoney(netProfit), trend: profitMargin + "% " + (isAr ? "هامش ربح" : "margin"), icon: "chart" }),
      h(KPI, { label: isAr ? "متوسط قيمة الكشف" : "Avg. Visit Value", value: formatMoney(allApts.length ? Math.round(grossRevenue / allApts.length) : 0), sub: allApts.length + (isAr ? " موعد" : " visits"), icon: "activity" })
    ),

    // Report Tabs
    h('div', { style: { display: "inline-flex", gap: 3, padding: 3, background: "var(--seg-bg)", borderRadius: 9, border: "1px solid " + C.border, marginBottom: 18, flexWrap: "wrap" } },
      tabs.map(function(tb) {
        var active = activeTab === tb.id;
        return h('button', {
          key: tb.id, type: "button", onClick: function(){ setActiveTab(tb.id); },
          style: {
            padding: "7px 14px", borderRadius: 7, fontSize: 12.5, fontWeight: active ? 600 : 500,
            border: "none", cursor: "pointer",
            background: active ? C.card : "transparent", color: active ? C.text : C.textMid
          }
        }, tb.label);
      })
    ),

    // TAB 1: PROFIT & LOSS (P&L)
    activeTab === "pnl" ? h(Card, { style: { overflow: "hidden" } },
      h('div', { style: { padding: "14px 20px", borderBottom: "1px solid " + C.border, fontWeight: 600, fontSize: 15, color: C.text } },
        isAr ? "قائمة الدخل الشهرية — الإيرادات مقابل المصروفات وصافي الربح" : "Monthly Profit & Loss Statement (Dec 2026 – Apr 2027)"
      ),
      h('div', {
        style: {
          padding: "10px 20px", background: C.surfaceAlt, borderBottom: "1px solid " + C.border,
          display: "grid", gridTemplateColumns: "1fr 0.7fr 1.1fr 1fr 1fr 1.1fr 0.8fr", gap: 10,
          fontSize: 11, fontWeight: 600, color: C.textLight, textTransform: "uppercase"
        }
      },
        h('div', null, isAr ? "الشهر" : "Month"),
        h('div', null, isAr ? "المواعيد" : "Visits"),
        h('div', null, isAr ? "الإيرادات" : "Revenue"),
        h('div', null, isAr ? "المرتبات" : "Salaries"),
        h('div', null, isAr ? "التشغيل" : "Operating"),
        h('div', null, isAr ? "صافي الربح" : "Net Profit"),
        h('div', { style: { textAlign: isAr ? "left" : "right" } }, isAr ? "الهامش" : "Margin")
      ),
      months.map(function(m) {
        return h('div', {
          key: m.month, className: "row-hover",
          style: {
            padding: "12px 20px", borderBottom: "1px solid " + C.divider,
            display: "grid", gridTemplateColumns: "1fr 0.7fr 1.1fr 1fr 1fr 1.1fr 0.8fr", gap: 10,
            alignItems: "center", fontSize: 13
          }
        },
          h('div', { className: "tabular", style: { fontWeight: 600, color: C.text } }, m.month),
          h('div', { className: "tabular", style: { color: C.textMid } }, m.count),
          h('div', { className: "tabular", style: { color: "#10b981", fontWeight: 600 } }, formatMoney(m.rev)),
          h('div', { className: "tabular", style: { color: C.textMid } }, formatMoney(m.sal)),
          h('div', { className: "tabular", style: { color: C.textMid } }, formatMoney(m.ops)),
          h('div', { className: "tabular", style: { fontWeight: 700, color: m.net >= 0 ? C.teal : C.red } }, formatMoney(m.net)),
          h('div', { className: "tabular", style: { textAlign: isAr ? "left" : "right", fontWeight: 700, color: m.margin >= 0 ? "#10b981" : C.red } }, m.margin + "%")
        );
      })
    ) : null,

    // TAB 2: REVENUE BY CLINICIAN & VISIT TYPE
    activeTab === "revenue" ? h('div', { style: { display: "grid", gridTemplateColumns: "1.3fr 1fr", gap: 16 } },
      h(Card, { style: { overflow: "hidden" } },
        h('div', { style: { padding: "14px 20px", borderBottom: "1px solid " + C.border, fontWeight: 600, fontSize: 15, color: C.text } },
          isAr ? "تقرير الإيرادات حسب الطبيب" : "Revenue by Clinician"
        ),
        docRows.map(function(d, idx) {
          return h('div', { key: idx, className: "row-hover", style: { padding: "14px 20px", borderBottom: "1px solid " + C.divider } },
            h('div', { style: { display: "flex", justifyContent: "space-between", marginBottom: 6 } },
              h('div', null,
                h('div', { style: { fontWeight: 600, color: C.text, fontSize: 13.5 } }, d.name),
                h('div', { style: { fontSize: 12, color: C.textLight } }, d.specialty + " · " + d.total + (isAr ? " موعد" : " visits") + " · " + d.ns + (isAr ? " غياب" : " no-shows"))
              ),
              h('div', { style: { textAlign: isAr ? "left" : "right" } },
                h('div', { className: "tabular", style: { fontWeight: 700, color: C.text } }, formatMoney(d.rev)),
                h('div', { className: "tabular", style: { fontSize: 11.5, color: C.teal, fontWeight: 600 } }, d.share + "%")
              )
            ),
            h('div', { style: { background: C.divider, height: 6, borderRadius: 999, overflow: "hidden" } },
              h('div', { style: { width: d.share + "%", height: "100%", background: C.teal, borderRadius: 999 } })
            )
          );
        })
      ),

      h(Card, { style: { overflow: "hidden" } },
        h('div', { style: { padding: "14px 20px", borderBottom: "1px solid " + C.border, fontWeight: 600, fontSize: 15, color: C.text } },
          isAr ? "تقرير الإيرادات حسب نوع الزيارة" : "Revenue by Visit Type"
        ),
        typeRows.map(function(tr, idx) {
          var pct = grossRevenue ? Math.round((tr.rev / grossRevenue) * 100) : 0;
          return h('div', { key: idx, className: "row-hover", style: { padding: "13px 20px", borderBottom: "1px solid " + C.divider, display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 13 } },
            h('div', null,
              h('div', { style: { fontWeight: 600, color: C.text } }, tr.type),
              h('div', { className: "tabular", style: { fontSize: 11.5, color: C.textLight } }, tr.count + (isAr ? " كشف · " : " visits · ") + pct + "%")
            ),
            h('div', { className: "tabular", style: { fontWeight: 700, color: C.text } }, formatMoney(tr.rev))
          );
        })
      )
    ) : null,

    // TAB 3: SALARIES & OPERATING COSTS BREAKDOWN
    activeTab === "expenses" ? h(Card, { style: { padding: 22 } },
      h('div', { style: { fontWeight: 600, fontSize: 15, color: C.text, marginBottom: 4 } },
        isAr ? "توزيع المرتبات ومصروفات التشغيل" : "Payroll & Operating Expenses Breakdown"
      ),
      h('div', { style: { fontSize: 12.5, color: C.textLight, marginBottom: 18 } },
        (isAr ? "إجمالي المصروفات: " : "Total expenses across all categories: ") + formatMoney(totalExp)
      ),
      h('div', { style: { display: "flex", height: 10, borderRadius: 999, overflow: "hidden", gap: 2, marginBottom: 22 } },
        catRows.map(function(c) {
          return h('div', { key: c.key, style: { width: c.pct + "%", background: c.color } });
        })
      ),
      catRows.map(function(c) {
        return h('div', { key: c.key, style: { marginBottom: 16 } },
          h('div', { style: { display: "flex", justifyContent: "space-between", marginBottom: 6, fontSize: 13 } },
            h('div', { style: { display: "flex", alignItems: "center", gap: 8 } },
              h('span', { style: { width: 10, height: 10, borderRadius: 3, background: c.color } }),
              h('span', { style: { fontWeight: 600, color: C.text } }, c.label),
              h('span', { style: { fontSize: 11.5, color: C.textLight } }, "(" + c.count + (isAr ? " بنود" : " items") + ")")
            ),
            h('div', { className: "tabular", style: { fontWeight: 700, color: C.text } }, formatMoney(c.sum) + " · " + c.pct + "%")
          ),
          h('div', { style: { background: C.divider, height: 6, borderRadius: 999, overflow: "hidden" } },
            h('div', { style: { width: c.pct + "%", height: "100%", background: c.color, borderRadius: 999 } })
          )
        );
      })
    ) : null
  );
}
