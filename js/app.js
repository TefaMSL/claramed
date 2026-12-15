// ═══════════════════════════════════════════════════════════════════
//  ClaraMed — App Shell (Entry Point)
//  Manages routing, user state, and layouts
// ═══════════════════════════════════════════════════════════════════

function App() {
  // Global States
  var userState     = useState(function() {
    try {
      var saved = localStorage.getItem('claramed_user');
      return saved ? JSON.parse(saved) : null;
    } catch(e) { return null; }
  });
  var user          = userState[0]; var setUser = userState[1];

  var activeState   = useState(function() {
    // If not manager, dashboard is not available, so set to appointments or my-patients
    try {
      var saved = localStorage.getItem('claramed_user');
      if (saved) {
        var u = JSON.parse(saved);
        if (u.role === "doctor") return "my-patients";
        if (u.role === "reception") return "appointments";
      }
    } catch(e) {}
    return "dashboard";
  });
  var active        = activeState[0]; var setActive = activeState[1];

  var selPatState   = useState(null);
  var selPatient    = selPatState[0]; var setSelPatient = selPatState[1];

  // Central Database Synchronization
  var patsState  = useState([]); var pats  = patsState[0];  var setPats  = patsState[1];
  var aptsState  = useState([]); var apts  = aptsState[0];  var setApts  = aptsState[1];
  var usersState = useState([]); var users = usersState[0]; var setUsers = usersState[1];
  var expsState  = useState([]); var exps  = expsState[0];  var setExps  = expsState[1];
  var loadingState  = useState(false); var loading    = loadingState[0];  var setLoading    = loadingState[1];
  var mobileState   = useState(false); var mobileOpen = mobileState[0];   var setMobileOpen = mobileState[1];
  var prefTickState = useState(0);     var _prefTick  = prefTickState[0]; var setPrefTick   = prefTickState[1];

  useEffect(function() {
    function onPrefs() { setPrefTick(function(n){ return n + 1; }); }
    window.addEventListener('claramed:prefs', onPrefs);
    return function() { window.removeEventListener('claramed:prefs', onPrefs); };
  }, []);

  function loadAllData() {
    if (!user) return;
    setLoading(true);
    Promise.all([
      apiFetch('/patients'),
      apiFetch('/appointments'),
      apiFetch('/users'),
      apiFetch('/clinic').catch(function(){ return null; }),
      apiFetch('/expenses').catch(function(){ return []; })
    ])
    .then(function(results) {
      if (results[3] && results[3].currency) {
        localStorage.setItem('claramed_clinic', JSON.stringify(results[3]));
      }
      var loadedExps = Array.isArray(results[4]) ? results[4] : [];
      var mappedPats = results[0].map(function(p) {
        return {
          id: p.id,
          name: p.name,
          mrn: p.mrn,
          phone: p.phone,
          age: p.age,
          blood: p.blood_type,
          allergies: p.allergies,
          doctorId: p.doctor_id
        };
      });
      var mappedApts = results[1].map(function(a) {
        return {
          id: a.id,
          date: a.date,
          time: a.time,
          patientId: a.patient_id,
          doctorId: a.doctor_id,
          type: a.type,
          status: a.status,
          fee: a.fee
        };
      });
      var mappedUsers = results[2].map(function(u) {
        return {
          id: u.id,
          name: u.name,
          email: u.email,
          role: u.role,
          specialty: u.specialty,
          avatar: u.name.charAt(0).toUpperCase()
        };
      });
      PATIENTS = mappedPats;
      ALL_APTS = mappedApts;
      USERS = mappedUsers;
      ALL_EXPENSES = loadedExps;
      todayApts = mappedApts.filter(function(a){ return a.date === TODAY_STR; });
      thisMonthApts = mappedApts.filter(function(a){ return a.date && a.date.indexOf(thisMonthPrefix) === 0; });
      setPats(mappedPats);
      setApts(mappedApts);
      setUsers(mappedUsers);
      setExps(loadedExps);
      setLoading(false);
    })
    .catch(function(err) {
      console.error("Failed to fetch data from backend", err);
      setLoading(false);
    });
  }

  useEffect(function() {
    loadAllData();
  }, [user]);

  // Synchronize global references so legacy components still work
      PATIENTS = pats;
      ALL_APTS = apts;
      USERS = users;
      ALL_EXPENSES = exps;

  // Logic
  function handleSelectPatient(p) {
    setSelPatient(p);
    setActive("patientfile");
  }

  function handleBackPatient() {
    setSelPatient(null);
    setActive(user.role === "doctor" ? "my-patients" : "patients");
  }

  function handleLogout() {
    localStorage.removeItem('claramed_token');
    localStorage.removeItem('claramed_user');
    setUser(null);
    setActive("dashboard");
    setSelPatient(null);
  }

  // Not logged in -> Show Login Page
  if (!user) {
    return h(Login, {
      onLogin: function(u) {
        setUser(u);
        setActive(u.role === "doctor" ? "my-patients" : u.role === "reception" ? "appointments" : "dashboard");
      }
    });
  }

  // Routing
  function renderPage() {
    if (active === "patientfile" && selPatient) {
      return h(PatientFilePage, { patient: selPatient, user: user, onBack: handleBackPatient });
    }
    switch (active) {
      case "dashboard":
        if (user.role === "manager")   return h(ManagerDashboard, { setActive: setActive });
        if (user.role === "reception") return h(ReceptionDashboard, { setActive: setActive });
        if (user.role === "doctor")    return h(DoctorDashboard, { user: user });
        break;
      case "appointments":  return h(AppointmentsPage, { user: user, onReload: loadAllData });
      case "schedules":     return h(SchedulesPage, { user: user, onReload: loadAllData });
      case "patients":
      case "my-patients":
      case "prescriptions": return h(PatientsPage, { user: user, onSelect: handleSelectPatient, onReload: loadAllData });
      case "expenses":      return h(ExpensesPage, { onReload: loadAllData });
      case "reports":       return h(ReportsPage, null);
      case "users":         return h(UsersPage, { onReload: loadAllData });
      case "subscription":  return h(SubscriptionPage, null);
      case "settings":      return h(SettingsPage, { user: user });
      default:              return h('div', null, "Page not found: " + active);
    }
  }

  // Layout with Sidebar
  var sidebarActiveKey = active === "patientfile" ? (user.role === "doctor" ? "my-patients" : "patients") : active;

  var isRtl = (localStorage.getItem('claramed_lang') || 'en') === 'ar';
  var wrapperStyle = {
    flex: 1,
    minHeight: "100vh",
    display: "flex",
    flexDirection: "column",
    maxWidth: "calc(100vw - 240px)"
  };
  if (isRtl) wrapperStyle.marginRight = 240;
  else wrapperStyle.marginLeft = 240;

  return h('div', {
    style: { display: "flex", fontFamily: isRtl ? "'Cairo', sans-serif" : "'Inter', -apple-system, sans-serif", background: C.bg, minHeight: "100vh" }
  },
    h(Sidebar, {
      user:          user,
      active:        sidebarActiveKey,
      setActive:     setActive,
      onLogout:      handleLogout,
      mobileOpen:    mobileOpen,
      onCloseMobile: function(){ setMobileOpen(false); }
    }),
    h('div', { className: "app-main-wrap", style: wrapperStyle },
      h(TopBar, {
        active:          sidebarActiveKey,
        setActive:       setActive,
        onSelectPatient: handleSelectPatient,
        onOpenMobile:    function(){ setMobileOpen(true); }
      }),
      h('main', {
        key: active,
        className: "fade-in",
        style: { padding: "24px 28px 40px", maxWidth: 1360, width: "100%" }
      },
        renderPage()
      )
    )
  );
}

// ─── MOUNT REACT APP ─────────────────────────────────────────────
var rootElement = document.getElementById("root");
var root = ReactDOM.createRoot(rootElement);
root.render(h(App));
