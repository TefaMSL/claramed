// ═══════════════════════════════════════════════════════════════════
//  ClaraMed — Subscription & Billing (Editorial Clinical SaaS)
// ═══════════════════════════════════════════════════════════════════

function SubscriptionPage() {
  var isAr = (localStorage.getItem('claramed_lang') || 'en') === 'ar';

  var plans = [
    {
      name: "Starter", price: 0, current: false,
      desc: isAr ? "للعيادات الفردية في البداية" : "For solo practitioners getting started",
      features: [isAr ? "طبيب واحد + استقبال" : "1 Doctor + Front Desk", isAr ? "حتى 100 مريض" : "Up to 100 patients", isAr ? "جدولة المواعيد الأساسية" : "Core scheduling"]
    },
    {
      name: "Clinic Pro", price: 49, current: true,
      desc: isAr ? "للعيادات النشطة متعددة الأطباء" : "For growing multi-doctor practices",
      features: [isAr ? "أطباء وموظفين غير محدودين" : "Unlimited clinicians & staff", isAr ? "قاعدة بيانات Cloudflare D1" : "Cloudflare D1 live database", isAr ? "روشتات قابلة للطباعة وتقارير 4 شهور" : "Printable Rx & 4-month analytics"]
    },
    {
      name: "Hospital Enterprise", price: 149, current: false,
      desc: isAr ? "للمراكز الطبية والفروع المتعددة" : "For multi-branch medical centers",
      features: [isAr ? "فروع متعددة وصلاحيات متقدمة" : "Multi-branch isolation & RBAC", isAr ? "تخزين أشعة وتحاليل R2" : "R2 medical imaging storage", isAr ? "دعم فني مخصص 24/7" : "Dedicated 24/7 SLA support"]
    }
  ];

  return h('div', { className: "fade-in" },
    h(PageHeader, {
      title: t("subscription"),
      sub:   isAr ? "إدارة خطة العيادة والاستخدام السحابي" : "Manage your clinic plan and cloud usage"
    }),

    h('div', { style: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 16 } },
      plans.map(function(p, idx) {
        return h(Card, {
          key: idx,
          style: {
            padding: "24px",
            border: p.current ? "1.5px solid " + C.teal : "1px solid " + C.border,
            display: "flex", flexDirection: "column", justifyContent: "space-between"
          }
        },
          h('div', null,
            h('div', { style: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 } },
              h('div', { style: { fontSize: 16, fontWeight: 700, color: C.text } }, p.name),
              p.current ? h('span', { style: { background: C.tealLight, color: C.teal, fontSize: 11, fontWeight: 700, padding: "3px 8px", borderRadius: 6 } }, isAr ? "الخطة الحالية" : "Active") : null
            ),
            h('div', { style: { fontSize: 12.5, color: C.textLight, marginBottom: 16 } }, p.desc),
            h('div', { className: "tabular", style: { fontSize: 30, fontWeight: 800, color: C.text, marginBottom: 18 } },
              formatMoney(p.price),
              h('span', { style: { fontSize: 13, fontWeight: 500, color: C.textLight } }, isAr ? " / شهرياً" : " / mo")
            ),
            h('div', { style: { display: "flex", flexDirection: "column", gap: 9, marginBottom: 22 } },
              p.features.map(function(f, fIdx) {
                return h('div', { key: fIdx, style: { display: "flex", alignItems: "center", gap: 8, fontSize: 13, color: C.textMid } },
                  h(Icon, { name: "checkCircle", size: 14, color: C.teal }),
                  f
                );
              })
            )
          ),
          h(Btn, { variant: p.current ? "secondary" : "primary", disabled: p.current, style: { width: "100%" } },
            p.current ? (isAr ? "مفعّلة حالياً" : "Current Plan") : (isAr ? "ترقية الخطة" : "Select Plan")
          )
        );
      })
    )
  );
}
