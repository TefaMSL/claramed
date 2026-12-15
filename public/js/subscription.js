// ═══════════════════════════════════════════════════════════════════
//  ClaraMed — Subscription Page (Admin Only)
//  3-tier pricing, duration & currency toggles
// ═══════════════════════════════════════════════════════════════════

function SubscriptionPage() {
  var durationState = useState("Quarterly"); // "Quarterly", "Biannually", "Annually"
  var duration = durationState[0]; var setDuration = durationState[1];

  var currencyState = useState("USD"); // Local state for pricing view
  var curr = currencyState[0]; var setCurr = currencyState[1];

  // Trial Timer Logic
  var trialStartStr = localStorage.getItem('claramed_trial_start');
  if (!trialStartStr) {
    trialStartStr = new Date().toISOString(); // Start trial today if not set
    localStorage.setItem('claramed_trial_start', trialStartStr);
  }
  var trialStart = new Date(trialStartStr);
  var daysPassed = Math.floor((new Date() - trialStart) / (1000 * 60 * 60 * 24));
  var daysLeft = Math.max(0, 30 - daysPassed);

  // Duration multipliers (discount for longer terms)
  var dMult = 1;
  var months = 3;
  if (duration === "Quarterly")  { dMult = 1; months = 3; }
  if (duration === "Biannually") { dMult = 0.9; months = 6; }
  if (duration === "Annually")   { dMult = 0.8; months = 12; }

  // Currency multipliers
  var cMult = 1;
  if (curr === "EUR") cMult = 0.92;
  if (curr === "EGP") cMult = 48.5;
  if (curr === "SAR") cMult = 3.75;
  if (curr === "AED") cMult = 3.67;

  function fmtPrice(basePriceUsd) {
    if (basePriceUsd === 0) return curr === "USD" ? "$0" : "0 " + curr;
    var finalPrice = Math.round(basePriceUsd * dMult * cMult);
    var formatted = finalPrice.toLocaleString();
    if (curr === "USD") return "$" + formatted;
    if (curr === "EUR") return "€" + formatted;
    return formatted + " " + curr;
  }

  // Common styles
  var toggleBtn = function(label, active, onClick) {
    return h('button', {
      onClick: onClick,
      style: {
        padding: "8px 16px", borderRadius: 8, cursor: "pointer", fontWeight: 700, fontSize: 13,
        border: "1px solid " + (active ? C.teal : C.border),
        background: active ? C.tealLight : C.card,
        color: active ? C.teal : C.textMid,
        flex: 1
      }
    }, label);
  };

  return h('div', null,
    h(PageHeader, { title:"Billing & Subscriptions", sub:"Manage your clinic's ClaraMed plan" }),

    // Trial Banner
    h('div', { style: { background: C.accentLight, border: "1px solid " + C.accent, borderRadius: 12, padding: "16px 24px", marginBottom: 24, display: "flex", justifyContent: "space-between", alignItems: "center" } },
      h('div', null,
        h('div', { style: { fontSize: 16, fontWeight: 800, color: C.accent, marginBottom: 4 } }, "⏳ " + daysLeft + " Days Left in Free Trial"),
        h('div', { style: { fontSize: 13, color: C.textMid } }, "Your 30-day free trial is active. Upgrade now to avoid any service interruption.")
      ),
      h(Btn, { variant: "primary", style: { background: C.accent, borderColor: C.accent } }, "Upgrade Now")
    ),

    // Toggles Row
    h('div', { style: { display: "flex", gap: 30, marginBottom: 30, alignItems: "center" } },
      
      // Duration Toggle
      h('div', { style: { flex: 1 } },
        h('div', { style: { fontSize: 13, fontWeight: 700, color: C.textMid, marginBottom: 8 } }, "Billing Cycle"),
        h('div', { style: { display: "flex", gap: 8, background: C.card, padding: 6, borderRadius: 12, border: "1px solid " + C.border } },
          toggleBtn("Quarterly (3 Mo)", duration === "Quarterly", function(){ setDuration("Quarterly"); }),
          toggleBtn("Biannually (6 Mo)", duration === "Biannually", function(){ setDuration("Biannually"); }),
          toggleBtn("Annually (-20%)", duration === "Annually", function(){ setDuration("Annually"); })
        )
      ),

      // Currency Toggle
      h('div', { style: { width: 300 } },
        h('div', { style: { fontSize: 13, fontWeight: 700, color: C.textMid, marginBottom: 8 } }, "Display Currency"),
        h('select', {
          value: curr,
          onChange: function(e){ setCurr(e.target.value); },
          style: { width: "100%", padding: "10px 14px", borderRadius: 10, border: "1px solid " + C.border, outline: "none", fontSize: 14, fontWeight: 600, color: C.text }
        }, 
          ["USD", "EUR", "EGP", "SAR", "AED"].map(function(c){ return h('option', {key:c}, c); })
        )
      )
    ),

    // Pricing Cards
    h('div', { style: { display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 24 } },
      
      // Free Tier
      h(Card, { style: { padding: 24, display: "flex", flexDirection: "column" } },
        h('div', { style: { fontSize: 20, fontWeight: 800, color: C.text, marginBottom: 6 } }, "Free Trial"),
        h('div', { style: { fontSize: 14, color: C.textMid, marginBottom: 20, minHeight: 40 } }, "Perfect to explore the system for a limited time."),
        h('div', { style: { fontSize: 32, fontWeight: 800, color: C.text, marginBottom: 4 } }, fmtPrice(0)),
        h('div', { style: { fontSize: 13, color: C.textLight, marginBottom: 24 } }, "Valid for 30 Days"),
        
        h('div', { style: { flex: 1 } },
          ["Basic appointments", "Up to 1 doctor", "Basic patient records", "No credit card required"].map(function(f, i){
            return h('div', { key:i, style: { fontSize: 14, color: C.textMid, marginBottom: 12, display: "flex", gap: 8 } }, h('span', { style: { color: C.teal } }, "✓"), f);
          })
        ),
        h(Btn, { variant: "secondary", style: { width: "100%", marginTop: 20 } }, "Current Plan")
      ),

      // Standard Tier
      h(Card, { style: { padding: 24, display: "flex", flexDirection: "column" } },
        h('div', { style: { fontSize: 20, fontWeight: 800, color: C.text, marginBottom: 6 } }, "Standard"),
        h('div', { style: { fontSize: 14, color: C.textMid, marginBottom: 20, minHeight: 40 } }, "For small to medium clinics needing core features."),
        h('div', { style: { fontSize: 32, fontWeight: 800, color: C.text, marginBottom: 4 } }, fmtPrice(49 * months)),
        h('div', { style: { fontSize: 13, color: C.textLight, marginBottom: 24 } }, "Billed every " + months + " months (eq. " + fmtPrice(49) + "/mo)"),
        
        h('div', { style: { flex: 1 } },
          ["Everything in Free, plus:", "Unlimited appointments", "Up to 5 doctors", "Financial reporting", "Email support"].map(function(f, i){
            return h('div', { key:i, style: { fontSize: 14, color: C.textMid, marginBottom: 12, display: "flex", gap: 8 } }, h('span', { style: { color: C.teal } }, i===0?"":"✓"), f);
          })
        ),
        h(Btn, { variant: "primary", style: { width: "100%", marginTop: 20 } }, "Upgrade to Standard")
      ),

      // Premium Tier
      h(Card, { style: { padding: 24, display: "flex", flexDirection: "column", border: "2px solid " + C.accent, position: "relative", transform: "scale(1.02)", boxShadow: "0 12px 30px rgba(0,0,0,0.08)" } },
        h('div', { style: { position: "absolute", top: -14, left: "50%", transform: "translateX(-50%)", background: C.accent, color: "#fff", padding: "4px 14px", borderRadius: 20, fontSize: 12, fontWeight: 800, letterSpacing: 0.5, textTransform: "uppercase" } }, "Highly Recommended"),
        h('div', { style: { fontSize: 20, fontWeight: 800, color: C.text, marginBottom: 6 } }, "Premium"),
        h('div', { style: { fontSize: 14, color: C.textMid, marginBottom: 20, minHeight: 40 } }, "Full automation & patient self-booking system."),
        h('div', { style: { fontSize: 32, fontWeight: 800, color: C.text, marginBottom: 4 } }, fmtPrice(99 * months)),
        h('div', { style: { fontSize: 13, color: C.textLight, marginBottom: 24 } }, "Billed every " + months + " months (eq. " + fmtPrice(99) + "/mo)"),
        
        h('div', { style: { flex: 1 } },
          [
            "Everything in Standard, plus:", 
            h('strong', {style:{color:C.text}}, "Dedicated booking website for your clinic"), 
            h('strong', {style:{color:C.text}}, "Automated WhatsApp confirmations"),
            "Seamless internal system integration",
            "Drastically reduces waiting room time",
            "Saves receptionists hours of work daily",
            "Unlimited doctors & branches"
          ].map(function(f, i){
            return h('div', { key:i, style: { fontSize: 14, color: C.textMid, marginBottom: 12, display: "flex", gap: 8, alignItems: "start" } }, h('span', { style: { color: C.accent, marginTop:2 } }, i===0?"":"★"), f);
          })
        ),
        h(Btn, { variant: "primary", style: { width: "100%", marginTop: 20, background: C.accent, borderColor: C.accent } }, "Upgrade to Premium")
      )
    ),

    // Contact Banner
    h('div', { style: { marginTop: 40, padding: 30, background: C.tealLight, borderRadius: 16, textAlign: "center" } },
      h('div', { style: { fontSize: 18, fontWeight: 800, color: C.teal, marginBottom: 10 } }, "Ready to Upgrade or Need Custom Features?"),
      h('div', { style: { fontSize: 14, color: C.textMid, marginBottom: 20 } }, "Contact us directly to set up your integration, request custom development, or activate your subscription."),
      h('div', { style: { display: "inline-flex", gap: 30, background: "#fff", padding: "12px 24px", borderRadius: 30, boxShadow: "0 4px 15px rgba(0,0,0,0.05)" } },
        h('div', { style: { display: "flex", alignItems: "center", gap: 8 } }, h('span', {style:{fontSize:18}},"📞"), h('strong', {style:{color:C.text}}, "015033331555")),
        h('div', { style: { display: "flex", alignItems: "center", gap: 8 } }, h('span', {style:{fontSize:18}},"✉️"), h('strong', {style:{color:C.text}}, "mohamed-sayid@outlook.com"))
      )
    )
  );
}
