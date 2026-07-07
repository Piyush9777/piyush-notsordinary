// CivicMind AI - Core Application Controller

class CivicMindApp {
  constructor() {
    // Read from global datasets
    this.data = window.CivicData;
    
    // Initial State
    this.lang = 'en';
    this.profile = {
      name: 'John Doe',
      location: 'Sector 4'
    };
    this.reports = [...this.data.INITIAL_REPORTS];
    this.alerts = [
      { id: 'a1', textKey: 'alertRationCard', date: '2026-07-07 10:15', read: false },
      { id: 'a2', textKey: 'alertScholarship', date: '2026-07-07 09:00', read: false },
      { id: 'a3', textKey: 'alertPothole', date: '2026-07-06 14:30', read: true }
    ];
    this.chatHistory = [
      {
        sender: 'ai',
        text: 'Hello! I am your CivicMind AI Assistant. I can translate complex guidelines, recommend student scholarships or pensions, guide you through ration card applications, and file public complaints. How can I help you today?',
        timestamp: this.getCurrentTimeString(),
        suggestedActions: [
          { text: "🔍 Find Scholarships", query: "Scholarships for students" },
          { text: "📝 Ration Card Guide", query: "How to apply for a ration card?" },
          { text: "📢 Report Public Issue", query: "Report a streetlight out" }
        ]
      }
    ];
    this.currentSchemeApplyId = null;
    this.pinnedCoords = null;

    // DOM Binding & Initialization
    document.addEventListener('DOMContentLoaded', () => this.init());
  }

  init() {
    this.bindDomElements();
    this.setupEventListeners();
    this.routeToTab('dashboard');
    this.renderTranslations();
    this.renderDashboard();
    this.renderChatHistory();
    this.renderSchemesList();
    this.renderDocumentsList();
    this.updateCounters();
  }

  bindDomElements() {
    this.tabs = document.querySelectorAll('.nav-item');
    this.panels = document.querySelectorAll('.panel');
    
    // Chat components
    this.chatHistoryContainer = document.getElementById('chat-history-container');
    this.chatInputField = document.getElementById('chat-input-field');
    this.chatSendButton = document.getElementById('chat-send-button');
    this.chatSuggestionsContainer = document.getElementById('chat-suggestions-container');
    
    // Scheme Finder components
    this.schemeResultsContainer = document.getElementById('scheme-results-container');
    this.schemeSearchBtn = document.getElementById('scheme-search-btn');
    this.searchAge = document.getElementById('search-age');
    this.searchOccupation = document.getElementById('search-occupation');
    this.searchIncome = document.getElementById('search-income');

    // Issue Reporter components
    this.reportTitle = document.getElementById('report-title');
    this.reportCategory = document.getElementById('report-category');
    this.reportDescription = document.getElementById('report-description');
    this.reportLocationText = document.getElementById('report-location-text');
    this.issueSubmitBtn = document.getElementById('issue-submit-btn');
    this.reportsTrackerList = document.getElementById('reports-tracker-list');
    this.mapPin = document.getElementById('map-pin');
    this.mapCoordsVal = document.getElementById('map-coords-val');

    // Profile Settings
    this.profileNameInput = document.getElementById('profile-name-input');
    this.profileLocInput = document.getElementById('profile-loc-input');
    this.saveProfileBtn = document.getElementById('save-profile-btn');
    this.langBtns = document.querySelectorAll('.lang-btn');

    // Modal
    this.modalOverlay = document.getElementById('app-modal');
    this.modalApplicantName = document.getElementById('modal-input-name');
    this.modalNotes = document.getElementById('modal-input-notes');

    // Toast
    this.toastContainer = document.getElementById('toast-container');
    this.toastTitle = document.getElementById('toast-title');
    this.toastDesc = document.getElementById('toast-desc');
  }

  setupEventListeners() {
    // Navigation routing
    this.tabs.forEach(tab => {
      tab.addEventListener('click', (e) => {
        e.preventDefault();
        const targetTab = tab.getAttribute('data-tab');
        this.routeToTab(targetTab);
      });
    });

    // Chat sending
    this.chatSendButton.addEventListener('click', () => this.handleSendMessage());
    this.chatInputField.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') this.handleSendMessage();
    });

    // Scheme search
    this.schemeSearchBtn.addEventListener('click', () => this.renderSchemesList());

    // Issue submit
    this.issueSubmitBtn.addEventListener('click', () => this.handleIssueSubmission());

    // Profile settings save
    this.saveProfileBtn.addEventListener('click', () => this.handleSaveProfile());

    // Language selection
    this.langBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        this.langBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        this.lang = btn.getAttribute('data-lang');
        this.renderTranslations();
        this.renderDashboard();
        this.renderSchemesList();
        this.renderDocumentsList();
        this.updateCounters();
        this.showToast(this.lang === 'es' ? 'Idioma Cambiado' : this.lang === 'hi' ? 'भाषा बदली गई' : 'Language Updated', 
                       this.lang === 'es' ? 'La aplicación ahora está en Español.' : this.lang === 'hi' ? 'ऐप अब हिंदी भाषा में है।' : 'Application has been set to English.');
      });
    });
  }

  // ROUTING
  routeToTab(tabName) {
    this.tabs.forEach(tab => {
      if (tab.getAttribute('data-tab') === tabName) {
        tab.classList.add('active');
      } else {
        tab.classList.remove('active');
      }
    });

    this.panels.forEach(panel => {
      if (panel.id === `panel-${tabName}`) {
        panel.classList.add('active');
      } else {
        panel.classList.remove('active');
      }
    });

    // Custom view scroll alignments
    if (tabName === 'chat') {
      this.scrollToBottom();
    }
  }

  // TRANSLATIONS AND L10N
  renderTranslations() {
    const t = this.data.TRANSLATIONS[this.lang];

    // Sidebar
    document.getElementById('ui-brand').innerText = t.title;
    document.getElementById('ui-nav-dashboard').innerText = t.dashboard;
    document.getElementById('ui-nav-chat').innerText = t.chatAssistant;
    document.getElementById('ui-nav-schemes').innerText = t.schemeFinder;
    document.getElementById('ui-nav-reports').innerText = t.reportIssue;
    document.getElementById('ui-nav-documents').innerText = t.documentGuide;
    document.getElementById('ui-nav-settings').innerText = t.settings;

    // Profile in Sidebar
    document.getElementById('ui-profile-avatar').innerText = this.getUserInitials(this.profile.name);
    document.getElementById('ui-profile-name').innerText = this.profile.name;
    document.getElementById('ui-profile-loc').innerText = this.profile.location;

    // Dashboard Header
    document.getElementById('ui-dash-title').innerText = t.dashboard;
    document.getElementById('ui-dash-subtitle').innerText = t.subtitle;
    document.getElementById('ui-lbl-matched').innerText = t.matchedSchemes;
    document.getElementById('ui-lbl-active').innerText = t.activeIssues;
    document.getElementById('ui-lbl-alerts').innerText = t.unreadAlerts;
    document.getElementById('ui-dash-active-reports').innerText = t.activeIssues;
    document.getElementById('ui-dash-quick').innerText = t.quickActions;
    document.getElementById('ui-dash-alerts').innerText = t.unreadAlerts;

    // Quick Action button labels
    document.getElementById('ui-quick-report').innerText = t.reportBtn;
    document.getElementById('ui-quick-schemes').innerText = t.findSchemesBtn;
    document.getElementById('ui-quick-report-desc').innerText = this.lang === 'es' ? "Baches, farolas, agua" : this.lang === 'hi' ? "गड्ढे, स्ट्रीटलाइट, पानी" : "Potholes, lights, water";
    document.getElementById('ui-quick-schemes-desc').innerText = this.lang === 'es' ? "Becas y subvenciones" : this.lang === 'hi' ? "छात्रवृत्ति और अनुदान" : "Scholarships & grants";
    document.getElementById('ui-quick-ration-desc').innerText = this.lang === 'es' ? "Guía de tarjeta alimentaria" : this.lang === 'hi' ? "खाद्य सुरक्षा गाइड" : "Apply food security card";
    document.getElementById('ui-quick-dl-desc').innerText = this.lang === 'es' ? "Guía de renovación y tasas" : this.lang === 'hi' ? "नवीनीकरण गाइड और शुल्क" : "Renewal guide & fee";

    // AI Assistant Header & Placeholder
    document.getElementById('ui-chat-title').innerText = t.chatAssistant;
    document.getElementById('ui-chat-subtitle').innerText = this.lang === 'es' ? "Guías simplificadas y reportes de problemas en lenguaje claro." : this.lang === 'hi' ? "स्पष्ट भाषा में सरल गाइड और समस्या रिपोर्टिंग।" : "AI-powered guides, document lists, and issue reporting in plain language.";
    this.chatInputField.setAttribute('placeholder', t.chatPlaceholder);

    // Scheme Finder Headers & Fields
    document.getElementById('ui-schemes-title').innerText = t.schemeFinder;
    document.getElementById('ui-schemes-subtitle').innerText = this.lang === 'es' ? "Encuentra becas, pensiones y programas de ayuda financiera elegibles." : this.lang === 'hi' ? "योग्य छात्रवृत्ति, पेंशन और वित्तीय सहायता कार्यक्रम खोजें।" : "Find eligible scholarships, pensions, and financial aid programmes.";
    document.getElementById('ui-lbl-age').innerText = t.age;
    document.getElementById('ui-lbl-occupation').innerText = t.occupation;
    document.getElementById('ui-lbl-income').innerText = t.annualIncome;
    document.getElementById('ui-btn-search').innerText = t.searchBtn;

    // Occupation options
    document.getElementById('opt-student').innerText = t.student;
    document.getElementById('opt-senior').innerText = t.senior;
    document.getElementById('opt-entrepreneur').innerText = t.entrepreneur;
    document.getElementById('opt-unemployed').innerText = t.unemployed;
    document.getElementById('opt-employed').innerText = t.employed;
    document.getElementById('opt-all').innerText = t.all;

    // Issue Report Headers
    document.getElementById('ui-reports-title').innerText = t.reportIssue;
    document.getElementById('ui-reports-subtitle').innerText = this.lang === 'es' ? "Presenta quejas cívicas y sigue su resolución en vivo." : this.lang === 'hi' ? "नागरिक शिकायतें दर्ज करें और उनके समाधान को लाइव ट्रैक करें।" : "File civic complaints (electricity, potholes, leaks) and track their resolution live.";
    document.getElementById('ui-new-report-title').innerText = t.newReportTitle;
    document.getElementById('ui-lbl-issue-title').innerText = t.issueTitle;
    document.getElementById('ui-lbl-issue-cat').innerText = t.category;
    document.getElementById('opt-select-cat').innerText = t.selectCategory;
    document.getElementById('opt-cat-elec').innerText = t.electricity;
    document.getElementById('opt-cat-roads').innerText = t.roads;
    document.getElementById('opt-cat-water').innerText = t.water;
    document.getElementById('opt-cat-san').innerText = t.sanitation;
    document.getElementById('opt-cat-safety').innerText = t.safety;
    document.getElementById('ui-lbl-issue-desc').innerText = t.issueDesc;
    document.getElementById('ui-lbl-issue-loc').innerText = this.lang === 'es' ? "Selector de Ubicación Interactivo (Clic para Fijar)" : this.lang === 'hi' ? "इंटरएक्टिव स्थान चयनकर्ता (पिन करने के लिए क्लिक करें)" : "Interactive Location Selector (Click to Pin)";
    document.getElementById('ui-lbl-loc-text').innerText = this.lang === 'es' ? "Dirección de Referencia de Ubicación" : this.lang === 'hi' ? "स्थान संदर्भ पता" : "Location Reference Address";
    document.getElementById('ui-btn-submit-report').innerText = t.submitReport;
    document.getElementById('ui-tracker-title').innerText = this.lang === 'es' ? "Panel de Seguimiento en Vivo" : this.lang === 'hi' ? "लाइव ट्रैकर डेशबोर्ड" : "Live Tracker Dashboard";
    document.getElementById('ui-lbl-pin-coords').innerText = this.lang === 'es' ? "Coordenadas fijadas:" : this.lang === 'hi' ? "पिन की गई निर्देशांक:" : "Pinned Coordinates:";

    // Documents Header
    document.getElementById('ui-docs-title').innerText = t.documentGuide;
    document.getElementById('ui-docs-subtitle').innerText = t.docDesc;

    // Settings Header
    document.getElementById('ui-settings-title').innerText = t.settings;
    document.getElementById('ui-settings-subtitle').innerText = this.lang === 'es' ? "Administra los detalles de tu perfil y cambia de idioma." : this.lang === 'hi' ? "अपनी प्रोफ़ाइल विवरण प्रबंधित करें और भाषा बदलें।" : "Manage your local profile details and change languages.";
    document.getElementById('ui-profile-hdr').innerText = t.profile;
    document.getElementById('ui-lbl-fullname').innerText = t.name;
    document.getElementById('ui-lbl-region').innerText = t.location;
    document.getElementById('ui-btn-save-prof').innerText = t.saveSettings;
    document.getElementById('ui-lang-hdr').innerText = t.language;
    document.getElementById('ui-lang-desc').innerText = t.language === 'es' ? "Selecciona tu idioma preferido. Todos los componentes de la aplicación y el asistente de IA se traducirán de inmediato." : t.language === 'hi' ? "अपनी पसंद की भाषा चुनें। सभी ऐप घटक और एआई सहायक तुरंत अनुवादित हो जाएंगे।" : "Choose your preferred language. All application components and the AI assistant will translate instantly.";

    // Modal localization
    document.getElementById('ui-modal-title').innerText = this.lang === 'es' ? "Simular Solicitud de Programa" : this.lang === 'hi' ? "योजना आवेदन का अनुकरण करें" : "Simulate Scheme Application";
    document.getElementById('ui-modal-desc').innerText = this.lang === 'es' ? "Complete este formulario rápido para simular la presentación digital de una solicitud a la agencia municipal." : this.lang === 'hi' ? "नगर निगम एजेंसी को डिजिटल आवेदन जमा करने का अनुकरण करने के लिए यह त्वरित फॉर्म भरें।" : "Fill out this quick form to simulate a digital application submission to the municipal agency.";
    document.getElementById('ui-modal-lbl-name').innerText = this.lang === 'es' ? "Nombre del Solicitante" : this.lang === 'hi' ? "आवेदक का नाम" : "Applicant Name";
    document.getElementById('ui-modal-lbl-notes').innerText = this.lang === 'es' ? "Notas Adicionales / Observaciones" : this.lang === 'hi' ? "अतिरिक्त नोट्स / टिप्पणियाँ" : "Additional Notes / Remarks";
    document.getElementById('ui-modal-btn-cancel').innerText = this.lang === 'es' ? "Cancelar" : this.lang === 'hi' ? "रद्द करें" : "Cancel";
    document.getElementById('ui-modal-btn-submit').innerText = this.lang === 'es' ? "Enviar Solicitud" : this.lang === 'hi' ? "आवेदन सबमिट करें" : "Submit Application";
  }

  // COUNTERS & BADGES
  updateCounters() {
    // Matched Schemes counter: run a quiet filter based on current settings
    const matchedCount = this.data.SCHEMES.filter(s => {
      const isIncomeOk = s.eligibility.maxIncome >= this.searchIncome.value;
      const isOccupationOk = s.eligibility.occupations.includes(this.searchOccupation.value) || s.eligibility.occupations.includes('all');
      return isIncomeOk && isOccupationOk;
    }).length;

    document.getElementById('ui-stat-schemes').innerText = matchedCount;
    document.getElementById('ui-stat-reports').innerText = this.reports.filter(r => r.status !== 'resolved').length;
    document.getElementById('ui-stat-alerts').innerText = this.alerts.filter(a => !a.read).length;
  }

  // DASHBOARD RENDERER
  renderDashboard() {
    const t = this.data.TRANSLATIONS[this.lang];
    
    // Alerts List
    const alertsContainer = document.getElementById('dashboard-alerts-list');
    alertsContainer.innerHTML = '';
    
    this.alerts.forEach(alert => {
      const item = document.createElement('div');
      item.className = `alert-item ${!alert.read ? 'unread' : ''}`;
      
      const translatedMsg = t[alert.textKey] || alert.textKey;
      
      item.innerHTML = `
        <div style="font-weight:600; margin-bottom: 0.2rem; color: #fff;">${translatedMsg}</div>
        <div style="font-size:0.75rem; color: var(--text-muted);">${alert.date}</div>
      `;
      
      // Clicking marks alert as read
      item.addEventListener('click', () => {
        alert.read = true;
        this.renderDashboard();
        this.updateCounters();
      });
      
      alertsContainer.appendChild(item);
    });

    // Active Reports Dashboard (Left Side Panel)
    const reportsList = document.getElementById('dashboard-reports-list');
    reportsList.innerHTML = '';

    const activeReports = this.reports.filter(r => r.status !== 'resolved');
    if (activeReports.length === 0) {
      reportsList.innerHTML = `
        <div style="text-align:center; padding: 2rem; color: var(--text-secondary); font-size: 0.9rem;">
          ${t.noIssues}
        </div>
      `;
    } else {
      activeReports.forEach(report => {
        const categories = {
          electricity: this.lang === 'es' ? "Electricidad" : this.lang === 'hi' ? "बिजली" : "Electricity",
          roads: this.lang === 'es' ? "Carreteras" : this.lang === 'hi' ? "सड़क" : "Roads",
          water: this.lang === 'es' ? "Agua" : this.lang === 'hi' ? "पानी" : "Water",
          sanitation: this.lang === 'es' ? "Saneamiento" : this.lang === 'hi' ? "सफाई" : "Sanitation",
          safety: this.lang === 'es' ? "Seguridad" : this.lang === 'hi' ? "सुरक्षा" : "Safety"
        };
        const catLabel = categories[report.category] || report.category;

        const row = document.createElement('div');
        row.className = 'report-row';
        row.innerHTML = `
          <div class="report-row-header">
            <span class="report-id">${report.id}</span>
            <span class="status-pill status-${report.status}">${report.status}</span>
          </div>
          <div style="font-weight: 600; font-size: 0.95rem; color:#fff;">${report.title}</div>
          <div style="font-size: 0.8rem; color: var(--text-secondary);">📍 ${report.location} | 📅 ${report.date}</div>
          
          <div class="timeline-mini">
            <div class="timeline-mini-line"></div>
            <div class="timeline-mini-steps">
              <div class="timeline-step-bullet active"></div>
              <div class="timeline-step-bullet ${report.statusIndex >= 1 ? 'active' : ''}"></div>
              <div class="timeline-step-bullet ${report.statusIndex >= 2 ? 'active' : ''}"></div>
              <div class="timeline-step-bullet ${report.statusIndex >= 3 ? 'active' : ''}"></div>
            </div>
          </div>
        `;
        row.addEventListener('click', () => {
          this.routeToTab('reports');
          // Smooth scroll to the specific item in tracker list
          const targetEl = document.getElementById(`tracker-${report.id}`);
          if (targetEl) {
            targetEl.scrollIntoView({ behavior: 'smooth' });
            targetEl.style.borderColor = 'rgba(0, 240, 255, 0.4)';
            setTimeout(() => targetEl.style.borderColor = 'var(--glass-border)', 2000);
          }
        });
        reportsList.appendChild(row);
      });
    }
  }

  // CHATBOT & NLU CONTROLLERS
  renderChatHistory() {
    this.chatHistoryContainer.innerHTML = '';
    this.chatHistory.forEach(msg => {
      this.appendMessageToDom(msg.sender, msg.text, msg.timestamp, msg.suggestedActions);
    });
    this.scrollToBottom();
  }

  appendMessageToDom(sender, text, timestamp, suggestedActions = []) {
    const msgEl = document.createElement('div');
    msgEl.className = `chat-msg ${sender}`;
    
    msgEl.innerHTML = `
      <div class="chat-msg-bubble">${text}</div>
      <div class="chat-msg-meta">
        <span>${sender === 'ai' ? 'CivicMind Bot' : this.profile.name}</span>
        <span>•</span>
        <span>${timestamp}</span>
      </div>
    `;
    
    this.chatHistoryContainer.appendChild(msgEl);
    this.scrollToBottom();

    // Render suggestions in bottom panel
    this.renderSuggestions(suggestedActions);
  }

  renderSuggestions(suggestions) {
    this.chatSuggestionsContainer.innerHTML = '';
    
    // Default fallback questions if nothing is active
    const defaults = this.lang === 'es' ? [
      { text: "Scholarships", query: "Scholarships for students" },
      { text: "Tarjeta de Ración", query: "Ration card process" },
      { text: "Reportar Bache", query: "Report pothole" }
    ] : this.lang === 'hi' ? [
      { text: "छात्रवृत्ति", query: "Scholarships for students" },
      { text: "राशन कार्ड आवेदन", query: "Ration card process" },
      { text: "समस्या रिपोर्ट करें", query: "Report streetlight issue" }
    ] : [
      { text: "Scholarships", query: "Scholarships for students" },
      { text: "Ration Card Application", query: "Ration card application checklist" },
      { text: "Report Streetlight Issue", query: "Streetlight not working" }
    ];

    const activeList = (suggestions && suggestions.length > 0) ? suggestions : defaults;

    activeList.forEach(s => {
      const chip = document.createElement('button');
      chip.className = 'suggestion-chip';
      chip.innerText = s.text;
      chip.addEventListener('click', () => {
        if (s.action) {
          if (s.action === 'route-document') this.routeToTab('documents');
          else if (s.action === 'go-to-report-tab') this.routeToTab('reports');
        } else if (s.query) {
          this.chatInputField.value = s.query;
          this.handleSendMessage();
        }
      });
      this.chatSuggestionsContainer.appendChild(chip);
    });
  }

  handleSendMessage() {
    const text = this.chatInputField.value.trim();
    if (text === '') return;

    const time = this.getCurrentTimeString();
    
    // 1. Append user message
    this.chatHistory.push({ sender: 'user', text, timestamp: time });
    this.appendMessageToDom('user', text, time);
    this.chatInputField.value = '';

    // 2. Render typing indicator
    this.showTypingIndicator();

    // 3. Process query after a dynamic mock delay (1 to 1.5 seconds)
    setTimeout(() => {
      this.hideTypingIndicator();
      
      const result = window.CivicAiEngine.processCitizenQuery(text, this.profile, this.reports, this.lang);
      
      // Perform automated actions if triggered
      if (result.action) {
        if (result.action.type === 'prefill-issue') {
          // Pre-fill the reports form
          this.reportTitle.value = this.lang === 'es' ? `Asistente de IA: Problema detectado` : this.lang === 'hi' ? `एआई सहायक: समस्या पहचानी गई` : `AI-Prefilled: Civic Complaint`;
          this.reportCategory.value = result.action.category || '';
          this.reportDescription.value = result.action.description || '';
        }
      }

      const botTime = this.getCurrentTimeString();
      this.chatHistory.push({
        sender: 'ai',
        text: result.text,
        timestamp: botTime,
        suggestedActions: result.suggestedActions
      });

      this.appendMessageToDom('ai', result.text, botTime, result.suggestedActions);
    }, 1200);
  }

  showTypingIndicator() {
    this.hideTypingIndicator(); // Ensure no duplicates
    const indicator = document.createElement('div');
    indicator.id = 'chat-typing-indicator-bubble';
    indicator.className = 'chat-msg ai';
    indicator.innerHTML = `
      <div class="chat-msg-bubble" style="padding: 0.6rem 1rem;">
        <div class="typing-indicator">
          <div class="typing-dot"></div>
          <div class="typing-dot"></div>
          <div class="typing-dot"></div>
        </div>
      </div>
    `;
    this.chatHistoryContainer.appendChild(indicator);
    this.scrollToBottom();
  }

  hideTypingIndicator() {
    const el = document.getElementById('chat-typing-indicator-bubble');
    if (el) el.remove();
  }

  scrollToBottom() {
    this.chatHistoryContainer.scrollTop = this.chatHistoryContainer.scrollHeight;
  }

  // SCHEME SEARCH CONTROLLER
  renderSchemesList() {
    const t = this.data.TRANSLATIONS[this.lang];
    this.schemeResultsContainer.innerHTML = '';

    const userAge = parseInt(this.searchAge.value);
    const userOccupation = this.searchOccupation.value;
    const userIncome = parseFloat(this.searchIncome.value);

    // Filtering logic
    const filtered = this.data.SCHEMES.filter(scheme => {
      const matchesAge = userAge >= scheme.eligibility.minAge && userAge <= scheme.eligibility.maxAge;
      const matchesOccupation = scheme.eligibility.occupations.includes(userOccupation) || scheme.eligibility.occupations.includes('all');
      const matchesIncome = userIncome <= scheme.eligibility.maxIncome;

      return matchesAge && matchesOccupation && matchesIncome;
    });

    if (filtered.length === 0) {
      this.schemeResultsContainer.innerHTML = `
        <div style="text-align:center; padding: 3rem; color: var(--text-secondary);">
          No government schemes found matching your criteria. Try adjusting the income limit or age.
        </div>
      `;
      return;
    }

    filtered.forEach(scheme => {
      const title = scheme.title[this.lang] || scheme.title['en'];
      const desc = scheme.description[this.lang] || scheme.description['en'];
      const docs = scheme.documents[this.lang] || scheme.documents['en'];
      const steps = scheme.steps[this.lang] || scheme.steps['en'];
      const rules = scheme.eligibility.rules[this.lang] || scheme.eligibility.rules['en'];

      const card = document.createElement('div');
      card.className = 'scheme-card';
      card.innerHTML = `
        <div class="scheme-header">
          <div>
            <h3 style="font-family: var(--font-heading); color:#fff; margin-bottom:0.25rem;">${title}</h3>
            <p style="font-size:0.85rem; color: var(--text-secondary); line-height: 1.4;">${desc}</p>
          </div>
          <div class="scheme-tags">
            <span class="tag ${scheme.category === 'education' ? 'edu' : scheme.category === 'healthcare' ? 'health' : scheme.category === 'business' ? 'biz' : 'house'}">${scheme.category.toUpperCase()}</span>
          </div>
        </div>

        <div class="scheme-card-body">
          <div class="form-group">
            <h4 style="font-size: 0.9rem; color: #fff; margin-bottom: 0.5rem;">📋 ${t.eligibilityCheck}</h4>
            <ul style="padding-left: 1.25rem; font-size: 0.85rem; color: var(--text-secondary); line-height:1.5;">
              <li>Max Income Bracket: <strong>$${scheme.eligibility.maxIncome}</strong></li>
              ${rules.map(r => `<li>${r}</li>`).join('')}
            </ul>
          </div>
          <div class="form-group">
            <h4 style="font-size: 0.9rem; color: #fff; margin-bottom: 0.5rem;">📄 ${t.requiredDocs}</h4>
            <ul style="padding-left: 1.25rem; font-size: 0.85rem; color: var(--text-secondary); line-height:1.5;">
              ${docs.map(doc => `<li>${doc}</li>`).join('')}
            </ul>
          </div>
        </div>

        <div style="margin-top: 0.5rem; display:flex; justify-content: space-between; align-items:center;">
          <span style="font-size:0.75rem; color: var(--text-muted);">Verification Time: ~14 Business Days</span>
          <button class="glass-btn primary" onclick="window.app.triggerSchemeSim('${scheme.id}')">${t.applyNow}</button>
        </div>
      `;
      this.schemeResultsContainer.appendChild(card);
    });

    this.updateCounters();
  }

  // ISSUE TRACKER CONTROLLERS
  handleMapClick(e) {
    const canvas = document.getElementById('mock-map-canvas');
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    // Convert pixel coordinates to realistic-looking mock Lat/Long coordinates
    const lat = (40.7128 + (y - rect.height / 2) * -0.001).toFixed(4);
    const lng = (-74.0060 + (x - rect.width / 2) * 0.001).toFixed(4);

    this.pinnedCoords = `${lat}° N, ${lng}° W`;
    this.mapCoordsVal.innerText = this.pinnedCoords;

    // Render Pin
    this.mapPin.style.display = 'block';
    this.mapPin.style.left = `${x}px`;
    this.mapPin.style.top = `${y}px`;
  }

  handleIssueSubmission() {
    const t = this.data.TRANSLATIONS[this.lang];
    const title = this.reportTitle.value.trim();
    const category = this.reportCategory.value;
    const desc = this.reportDescription.value.trim();
    const locRef = this.reportLocationText.value.trim();

    if (title === '' || category === '' || desc === '' || locRef === '') {
      this.showToast('Validation Error', 'Please fill out all fields and select a location pin.');
      return;
    }

    const newId = `CIVIC-${Math.floor(1000 + Math.random() * 9000)}-2026`;
    const newReport = {
      id: newId,
      title,
      category,
      description: desc,
      location: locRef + (this.pinnedCoords ? ` (${this.pinnedCoords})` : ''),
      date: new Date().toISOString().split('T')[0],
      status: 'submitted',
      statusIndex: 0,
      assignee: null,
      updates: [
        { date: this.getCurrentTimeString(), message: 'Complaint registered by citizen.' }
      ]
    };

    // Add to state reports
    this.reports.unshift(newReport);

    // Reset Form
    this.reportTitle.value = '';
    this.reportCategory.value = '';
    this.reportDescription.value = '';
    this.reportLocationText.value = '';
    this.mapPin.style.display = 'none';
    this.pinnedCoords = null;
    this.mapCoordsVal.innerText = '0.0000° N, 0.0000° W';

    // Rerender and show feedback
    this.renderDashboard();
    this.renderReportsTracker();
    this.updateCounters();
    this.showToast(t.formSubmittedSuccess.split(':')[0], t.formSubmittedSuccess + newId);

    // MOCK LIFE CYCLE AGENT ASSIGNMENT UPDATE:
    // After 6 seconds, simulate Grid Agent assigning this issue to a team, and updating timeline
    setTimeout(() => {
      const idx = this.reports.findIndex(r => r.id === newId);
      if (idx !== -1) {
        this.reports[idx].status = 'assigned';
        this.reports[idx].statusIndex = 1;
        this.reports[idx].assignee = {
          name: 'Sarah Connor',
          department: 'Public Infrastructure division',
          phone: '+1 (555) 012-7491'
        };
        this.reports[idx].updates.push({
          date: this.getCurrentTimeString(),
          message: 'Assigned to Sarah Connor. Dispatching field evaluation crew.'
        });

        // Trigger Alert Notification toast and timeline update
        this.showToast('Issue Tracker Update', `Issue ${newId} has been ASSIGNED to Sarah Connor.`);
        this.alerts.unshift({
          id: `a-${newId}`,
          textKey: `Issue ${newId} assigned to engineering team.`,
          date: this.getCurrentTimeString(),
          read: false
        });
        
        this.renderDashboard();
        this.renderReportsTracker();
        this.updateCounters();
      }
    }, 7000);
  }

  renderReportsTracker() {
    const t = this.data.TRANSLATIONS[this.lang];
    this.reportsTrackerList.innerHTML = '';

    this.reports.forEach(report => {
      const card = document.createElement('div');
      card.id = `tracker-${report.id}`;
      card.className = 'report-row';
      
      const stepLabels = this.lang === 'es' ? 
        ["Enviado", "Asignado", "En Progreso", "Resuelto"] :
        this.lang === 'hi' ? 
        ["सबमिट किया", "नामित किया", "प्रगति पर है", "सुलझाई गई"] :
        ["Submitted", "Assigned", "In Progress", "Resolved"];

      const updatesHtml = report.updates.map(u => `
        <div style="font-size:0.75rem; color: var(--text-secondary); margin-bottom:0.25rem;">
          <span style="color:#00f0ff;">${u.date}:</span> ${u.message}
        </div>
      `).join('');

      card.innerHTML = `
        <div class="report-row-header">
          <span class="report-id">${report.id}</span>
          <span class="status-pill status-${report.status}">${report.status}</span>
        </div>
        <h4 style="color:#fff; font-family: var(--font-heading); margin-bottom: 0.15rem;">${report.title}</h4>
        <p style="font-size:0.8rem; color: var(--text-secondary); margin-bottom: 0.5rem;">📍 ${report.location}</p>
        <p style="font-size:0.85rem; color: var(--text-secondary); line-height:1.4; margin-bottom: 0.75rem;">${report.description}</p>
        
        <div class="timeline-tracker">
          <div class="timeline-line"></div>
          <div class="timeline-line-fill" style="width: ${report.statusIndex * 33.3}%"></div>
          
          <div class="timeline-step ${report.statusIndex >= 0 ? 'completed' : ''} ${report.statusIndex === 0 ? 'active' : ''}">
            <div class="timeline-bullet"></div>
            <div class="timeline-step-label">${stepLabels[0]}</div>
          </div>
          <div class="timeline-step ${report.statusIndex >= 1 ? 'completed' : ''} ${report.statusIndex === 1 ? 'active' : ''}">
            <div class="timeline-bullet"></div>
            <div class="timeline-step-label">${stepLabels[1]}</div>
          </div>
          <div class="timeline-step ${report.statusIndex >= 2 ? 'completed' : ''} ${report.statusIndex === 2 ? 'active' : ''}">
            <div class="timeline-bullet"></div>
            <div class="timeline-step-label">${stepLabels[2]}</div>
          </div>
          <div class="timeline-step ${report.statusIndex >= 3 ? 'completed' : ''} ${report.statusIndex === 3 ? 'active' : ''}">
            <div class="timeline-bullet"></div>
            <div class="timeline-step-label">${stepLabels[3]}</div>
          </div>
        </div>

        <div style="margin-top: 1rem; border-top: 1px solid rgba(255,255,255,0.05); padding-top: 0.75rem;">
          <h5 style="color:#fff; font-size: 0.8rem; margin-bottom: 0.5rem;">Logs & Status Updates</h5>
          <div style="display:flex; flex-direction:column;">
            ${updatesHtml}
          </div>
        </div>

        ${report.assignee ? `
          <div style="margin-top:0.75rem; padding: 0.75rem; border-radius:10px; background: rgba(0,240,255,0.02); border: 1px solid rgba(0,240,255,0.08); font-size:0.8rem;">
            <div>🧑‍🔧 <strong>Assignee:</strong> ${report.assignee.name}</div>
            <div>🏢 <strong>Dept:</strong> ${report.assignee.department}</div>
            <div>📞 <strong>Contact:</strong> ${report.assignee.phone}</div>
          </div>
        ` : ''}
      `;
      this.reportsTrackerList.appendChild(card);
    });
  }

  // DOCUMENT CENTER CONTROLLER
  renderDocumentsList() {
    const grid = document.getElementById('documents-grid-container');
    grid.innerHTML = '';

    this.data.DOCUMENT_GUIDES.forEach(guide => {
      const title = guide.title[this.lang] || guide.title['en'];
      const time = guide.processingTime[this.lang] || guide.processingTime['en'];
      const fee = guide.fee[this.lang] || guide.fee['en'];
      const reqs = guide.requirements[this.lang] || guide.requirements['en'];
      const steps = guide.steps[this.lang] || guide.steps['en'];

      const card = document.createElement('div');
      card.className = 'doc-guide-card';
      card.innerHTML = `
        <h3 class="doc-guide-title">📄 ${title}</h3>
        <div class="doc-guide-meta">
          <span>⏱️ Processing: <strong>${time}</strong></span>
          <span>💳 Official Fee: <strong>${fee}</strong></span>
        </div>
        <div style="font-size:0.85rem; color: var(--text-secondary);">
          <strong style="color:#fff;">Required Checklist:</strong>
          <ul style="padding-left:1.25rem; margin-top:0.35rem; display:flex; flex-direction:column; gap:0.25rem;">
            ${reqs.map(r => `<li>${r}</li>`).join('')}
          </ul>
        </div>
        <div style="font-size:0.85rem; color: var(--text-secondary); border-top: 1px solid rgba(255,255,255,0.05); padding-top: 0.75rem;">
          <strong style="color:#fff;">Procedure:</strong>
          <ol style="padding-left:1.25rem; margin-top:0.35rem; display:flex; flex-direction:column; gap:0.35rem;">
            ${steps.map(s => `<li>${s}</li>`).join('')}
          </ol>
        </div>
      `;
      grid.appendChild(card);
    });
  }

  // PROFILE MANAGEMENT
  handleSaveProfile() {
    const name = this.profileNameInput.value.trim();
    const loc = this.profileLocInput.value.trim();

    if (name === '' || loc === '') {
      this.showToast('Validation Error', 'Profile fields cannot be blank.');
      return;
    }

    this.profile.name = name;
    this.profile.location = loc;

    // Rerender bindings
    this.renderTranslations();
    this.showToast(this.lang === 'es' ? 'Perfil Guardado' : this.lang === 'hi' ? 'प्रोफ़ाइल सहेजी गई' : 'Profile Saved', 
                   this.lang === 'es' ? 'Se actualizó tu perfil ciudadano.' : this.lang === 'hi' ? 'नागरिक प्रोफ़ाइल अपडेट की गई है।' : 'Your local citizen profile has been updated.');
  }

  // SCHEME APPLICATION SIMULATION (MODAL)
  triggerSchemeSim(schemeId) {
    this.currentSchemeApplyId = schemeId;
    this.modalApplicantName.value = this.profile.name;
    this.modalNotes.value = '';
    this.modalOverlay.classList.add('active');
  }

  closeModal() {
    this.modalOverlay.classList.remove('active');
    this.currentSchemeApplyId = null;
  }

  submitSim() {
    const notes = this.modalNotes.value.trim();
    this.closeModal();

    this.showToast(this.lang === 'es' ? 'Solicitud Enviada' : this.lang === 'hi' ? 'आवेदन सबमिट किया गया' : 'Application Submitted', 
                   this.lang === 'es' ? 'Tu solicitud ha sido registrada y está en proceso de verificación.' : this.lang === 'hi' ? 'आपका आवेदन दर्ज कर लिया गया है और सत्यापन के अधीन है।' : 'Your application has been registered and is pending review.');

    // Add a notifications alert
    this.alerts.unshift({
      id: `sch-${Math.floor(1000 + Math.random() * 9000)}`,
      textKey: this.lang === 'es' ? 'Solicitud en revisión.' : this.lang === 'hi' ? 'आवेदन समीक्षाधीन है।' : 'Application verification pending.',
      date: this.getCurrentTimeString(),
      read: false
    });

    this.renderDashboard();
    this.updateCounters();
  }

  // CHAT INTERACTIVE UTILITIES
  quickAsk(query) {
    this.routeToTab('chat');
    this.chatInputField.value = query;
    this.handleSendMessage();
  }

  // TOAST CONTAINER
  showToast(title, desc) {
    this.toastTitle.innerText = title;
    this.toastDesc.innerText = desc;
    this.toastContainer.classList.add('show');
    
    // Auto-hide
    setTimeout(() => {
      this.toastContainer.classList.remove('show');
    }, 4000);
  }

  // UTILITY HELPERS
  getUserInitials(name) {
    return name
      .split(' ')
      .map(part => part.charAt(0))
      .join('')
      .toUpperCase()
      .slice(0, 2);
  }

  getCurrentTimeString() {
    const d = new Date();
    return d.toTimeString().split(' ')[0].slice(0, 5);
  }
}

// Instantiate and expose globally
window.app = new CivicMindApp();
window.app.renderReportsTracker(); // trigger initial loading for issue reporting
