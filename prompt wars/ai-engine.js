// CivicMind AI - Contextual NLU and Query Engine

/**
 * Normalizes text for better keyword matching
 */
function normalizeText(text) {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "") // Remove accents for Spanish
    .trim();
}

/**
 * Searches and returns relevant schemes based on key terms
 */
function findSchemesByKeyword(normText, lang) {
  const SCHEMES = window.CivicData.SCHEMES;
  let matched = [];
  if (normText.includes("student") || normText.includes("scholarship") || normText.includes("school") || normText.includes("beca") || normText.includes("estudiante") || normText.includes("छात्रवृत्ति") || normText.includes("स्कूल") || normText.includes("शिक्षा")) {
    matched.push(SCHEMES[0]); // Scholarship
  }
  if (normText.includes("senior") || normText.includes("pension") || normText.includes("elderly") || normText.includes("mayor") || normText.includes("jubila") || normText.includes("पेंशन") || normText.includes("बुजुर्ग")) {
    matched.push(SCHEMES[1]); // Pension
  }
  if (normText.includes("business") || normText.includes("grant") || normText.includes("startup") || normText.includes("entrepreneur") || normText.includes("negocio") || normText.includes("subvencion") || normText.includes("व्यापार") || normText.includes("अनुदान") || normText.includes("उद्यमी")) {
    matched.push(SCHEMES[2]); // Business Grant
  }
  if (normText.includes("house") || normText.includes("home") || normText.includes("rent") || normText.includes("flat") || normText.includes("vivienda") || normText.includes("alquiler") || normText.includes("आवास") || normText.includes("किराया") || normText.includes("घर")) {
    matched.push(SCHEMES[3]); // Housing Scheme
  }
  return matched;
}

/**
 * Processes a citizen query and returns a structured response object
 */
function processCitizenQuery(query, profile = {}, currentReports = [], lang = 'en') {
  const norm = normalizeText(query);
  const t = window.CivicData.TRANSLATIONS[lang];
  const DOCUMENT_GUIDES = window.CivicData.DOCUMENT_GUIDES;

  // Response object
  let response = {
    text: "",
    action: null, // to trigger UI transitions or pre-fills
    suggestedActions: [] // button chips
  };

  // Helper to format scheme info
  const formatScheme = (scheme) => {
    const title = scheme.title[lang] || scheme.title['en'];
    const desc = scheme.description[lang] || scheme.description['en'];
    const docs = scheme.documents[lang] || scheme.documents['en'];
    const steps = scheme.steps[lang] || scheme.steps['en'];

    return `
<div class="chat-card scheme-chat-card">
  <div class="chat-card-badge">${scheme.category.toUpperCase()}</div>
  <h4 class="chat-card-title">${title}</h4>
  <p class="chat-card-desc">${desc}</p>
  <div class="chat-card-section">
    <strong>📋 ${t.requiredDocs}:</strong>
    <ul>
      ${docs.map(doc => `<li>${doc}</li>`).join('')}
    </ul>
  </div>
  <div class="chat-card-section">
    <strong>🚀 ${t.stepsToApply}:</strong>
    <ol>
      ${steps.map(step => `<li>${step}</li>`).join('')}
    </ol>
  </div>
  <button class="glass-btn chat-card-action" onclick="window.app.triggerSchemeSim('${scheme.id}')">${t.applyNow}</button>
</div>
    `;
  };

  // Helper to format document guide
  const formatDocGuide = (guide) => {
    const title = guide.title[lang] || guide.title['en'];
    const fee = guide.fee[lang] || guide.fee['en'];
    const time = guide.processingTime[lang] || guide.processingTime['en'];
    const reqs = guide.requirements[lang] || guide.requirements['en'];
    const steps = guide.steps[lang] || guide.steps['en'];

    return `
<div class="chat-card doc-chat-card">
  <h4 class="chat-card-title">📄 ${title}</h4>
  <div class="chat-card-meta">
    <span>⏱️ <strong>${t.status}:</strong> ${time}</span>
    <span>💳 <strong>Fee:</strong> ${fee}</span>
  </div>
  <div class="chat-card-section">
    <strong>📋 ${t.requiredDocs}:</strong>
    <ul>
      ${reqs.map(r => `<li>${r}</li>`).join('')}
    </ul>
  </div>
  <div class="chat-card-section">
    <strong>🚶 Step-by-Step Procedure:</strong>
    <ol>
      ${steps.map(s => `<li>${s}</li>`).join('')}
    </ol>
  </div>
</div>
    `;
  };

  // 1. GREETINGS
  if (norm === "" || norm === "hi" || norm === "hello" || norm === "hey" || norm === "hola" || norm === "नमस्ते" || norm === "namaste") {
    if (lang === 'es') {
      response.text = `¡Hola, ${profile.name || "ciudadano"}! Soy tu Asistente Cívico. ¿Cómo puedo ayudarte hoy? Puedes preguntarme sobre esquemas gubernamentales, requisitos de documentos o reportar problemas públicos.`;
    } else if (lang === 'hi') {
      response.text = `नमस्ते, ${profile.name || "नागरिक"}! मैं आपका नागरिक सहायक हूँ। आज मैं आपकी क्या सहायता कर सकता हूँ? आप मुझसे सरकारी योजनाओं, दस्तावेज़ आवश्यकताओं के बारे में पूछ सकते हैं या सार्वजनिक समस्याएं दर्ज कर सकते हैं।`;
    } else {
      response.text = `Hello, ${profile.name || "citizen"}! I am your CivicMind Assistant. How can I help you today? You can ask me about government schemes, document requirements, or report public issues.`;
    }
    response.suggestedActions = [
      { text: lang === 'es' ? "🔍 Buscar becas" : lang === 'hi' ? "🔍 छात्रवृत्ति खोजें" : "🔍 Find Scholarships", query: "Scholarships for students" },
      { text: lang === 'es' ? "📝 Tarjeta de Ración" : lang === 'hi' ? "📝 राशन कार्ड आवेदन" : "📝 Ration Card Guide", query: "How to apply for a ration card?" },
      { text: lang === 'es' ? "📢 Reportar Baches" : lang === 'hi' ? "📢 गड्ठे की रिपोर्ट" : "📢 Report Pothole", query: "Report a pothole on my street" }
    ];
    return response;
  }

  // 2. RATION CARD
  if (norm.includes("ration") || norm.includes("racion") || norm.includes("राशन") || norm.includes("खाद्य सुरक्षा")) {
    const rationGuide = DOCUMENT_GUIDES[0];
    if (lang === 'es') {
      response.text = `Aquí tienes la guía completa para solicitar una **Tarjeta de Racionamiento**. He simplificado los pasos y enumerado los documentos necesarios para ti:`;
    } else if (lang === 'hi') {
      response.text = `यहाँ **राशन कार्ड** के लिए आवेदन करने की पूरी गाइड दी गई है। मैंने आपके लिए चरणों को सरल कर दिया है और आवश्यक दस्तावेजों को सूचीबद्ध कर दिया है:`;
    } else {
      response.text = `Here is the complete guide for applying for a **Ration Card**. I have simplified the steps and listed the required documents for you:`;
    }
    response.text += formatDocGuide(rationGuide);
    response.suggestedActions = [
      { text: lang === 'es' ? "⚙️ Ver más guías" : lang === 'hi' ? "⚙️ अन्य गाइड देखें" : "⚙️ View document guides", action: "route-document" }
    ];
    return response;
  }

  // 3. LICENSE / DRIVING
  if (norm.includes("license") || norm.includes("licencia") || norm.includes("ड्राइविंग") || norm.includes("लाइसेंस")) {
    const dlGuide = DOCUMENT_GUIDES[1];
    if (lang === 'es') {
      response.text = `Aquí tienes los requisitos y pasos para obtener tu **Licencia de Conducir**:`;
    } else if (lang === 'hi') {
      response.text = `यहाँ आपके **ड्राइविंग लाइसेंस** प्राप्त करने के लिए आवश्यकताएं और चरण दिए गए हैं:`;
    } else {
      response.text = `Here are the requirements and steps to get your **Driver's License**:`;
    }
    response.text += formatDocGuide(dlGuide);
    return response;
  }

  // 4. PASSPORT
  if (norm.includes("passport") || norm.includes("pasaporte") || norm.includes("पासपोर्ट")) {
    const passportGuide = DOCUMENT_GUIDES[2];
    if (lang === 'es') {
      response.text = `Para solicitar un **Pasaporte Nacional**, sigue estas instrucciones simplificadas:`;
    } else if (lang === 'hi') {
      response.text = `**राष्ट्रीय पासपोर्ट** के लिए आवेदन करने के लिए, इन सरल निर्देशों का पालन करें:`;
    } else {
      response.text = `To apply for a **National Passport**, follow these simplified instructions:`;
    }
    response.text += formatDocGuide(passportGuide);
    return response;
  }

  // 5. REPORT PUBLIC ISSUE (TRIGGER / DETECT CATEGORY)
  if (norm.includes("report") || norm.includes("complain") || norm.includes("queja") || norm.includes("pothole") || norm.includes("street") || norm.includes("light") || norm.includes("leak") || norm.includes("sewage") || norm.includes("garbage") || norm.includes("farola") || norm.includes("bache") || norm.includes("agua") || norm.includes("कचरा") || norm.includes("शिकायत") || norm.includes("सड़क") || norm.includes("गड्ढा") || norm.includes("स्ट्रीटलाइट")) {
    let detectedCategory = "";
    if (norm.includes("light") || norm.includes("electric") || norm.includes("farola") || norm.includes("बिजली") || norm.includes("स्ट्रीटलाइट")) detectedCategory = "electricity";
    else if (norm.includes("pothole") || norm.includes("road") || norm.includes("street") || norm.includes("bache") || norm.includes("सड़क") || norm.includes("गड्ढा")) detectedCategory = "roads";
    else if (norm.includes("leak") || norm.includes("water") || norm.includes("sewage") || norm.includes("agua") || norm.includes("पानी") || norm.includes("नाली")) detectedCategory = "water";
    else if (norm.includes("garbage") || norm.includes("trash") || norm.includes("waste") || norm.includes("basura") || norm.includes("कचरा")) detectedCategory = "sanitation";

    if (lang === 'es') {
      response.text = `He detectado que te gustaría reportar un problema cívico. Puedo ayudarte a registrarlo en nuestro sistema municipal. 
      
      Por favor, haz clic en el botón de abajo para ir al formulario de reporte oficial. He preseleccionado la categoría correspondiente para ti.`;
    } else if (lang === 'hi') {
      response.text = `मुझे पता चला है कि आप एक नागरिक समस्या दर्ज करना चाहते हैं। मैं इसे हमारे नगर निगम डेटाबेस में दर्ज करने में आपकी सहायता कर सकता हूँ। 
      
      कृपया आधिकारिक रिपोर्ट फॉर्म पर जाने के लिए नीचे दिए गए बटन पर क्लिक करें। मैंने आपके लिए प्रासंगिक श्रेणी पहले से ही चुन ली है।`;
    } else {
      response.text = `I detected that you would like to report a civic issue. I can assist you in filing this directly in our municipal database. 
      
      Please click the button below to go to the official reporting page. I have pre-selected the matching category for you.`;
    }

    response.action = { type: "prefill-issue", category: detectedCategory, description: query };
    response.suggestedActions = [
      { text: lang === 'es' ? "✍️ Reportar ahora" : lang === 'hi' ? "✍️ अभी रिपोर्ट करें" : "✍️ Open Report Form", action: "go-to-report-tab" }
    ];
    return response;
  }

  // 6. SCHEMES INQUIRY / MATCHING
  const matchedSchemes = findSchemesByKeyword(norm, lang);
  if (matchedSchemes.length > 0) {
    if (lang === 'es') {
      response.text = `He encontrado ${matchedSchemes.length} programa(s) de asistencia gubernamental que coinciden con tu consulta:`;
    } else if (lang === 'hi') {
      response.text = `मुझे आपकी खोज से संबंधित ${matchedSchemes.length} सरकारी सहायता योजना(एं) मिली हैं:`;
    } else {
      response.text = `I found ${matchedSchemes.length} government assistance scheme(s) matching your inquiry:`;
    }
    matchedSchemes.forEach(scheme => {
      response.text += formatScheme(scheme);
    });
    return response;
  }

  // 7. TRACK ACTIVE ISSUES
  if (norm.includes("track") || norm.includes("status") || norm.includes("estado") || norm.includes("my reports") || norm.includes("segui") || norm.includes("ट्रैक") || norm.includes("स्थिति") || norm.includes("रिपोर्ट")) {
    if (currentReports.length === 0) {
      if (lang === 'es') {
        response.text = `No tienes reportes de problemas activos en este momento. Si deseas reportar algo (por ejemplo, una farola apagada o un bache), puedes usar la pestaña de **Reportar Problema**.`;
      } else if (lang === 'hi') {
        response.text = `इस समय आपके पास कोई सक्रिय समस्या रिपोर्ट नहीं है। यदि आप किसी समस्या की रिपोर्ट करना चाहते हैं (उदाहरण के लिए, कोई स्ट्रीटलाइट बंद होना या कोई गड्ढा), तो आप **समस्या दर्ज करें** टैब का उपयोग कर सकते हैं।`;
      } else {
        response.text = `You don't have any active issue reports in our database at the moment. If you'd like to submit a report (e.g. broken streetlight or pothole), you can use the **Report Issue** tab.`;
      }
    } else {
      if (lang === 'es') {
        response.text = `Aquí está el estado actual de tus reportes de problemas activos:`;
      } else if (lang === 'hi') {
        response.text = `यहाँ आपकी सक्रिय समस्या रिपोर्टों की वर्तमान स्थिति दी गई है:`;
      } else {
        response.text = `Here is the current status of your active reported civic issues:`;
      }

      currentReports.forEach(report => {
        const categories = {
          electricity: lang === 'es' ? "Electricidad" : lang === 'hi' ? "बिजली" : "Electricity",
          roads: lang === 'es' ? "Carreteras" : lang === 'hi' ? "सड़क" : "Roads",
          water: lang === 'es' ? "Agua" : lang === 'hi' ? "पानी" : "Water",
          sanitation: lang === 'es' ? "Saneamiento" : lang === 'hi' ? "सफाई" : "Sanitation",
          safety: lang === 'es' ? "Seguridad" : lang === 'hi' ? "सुरक्षा" : "Safety"
        };
        const catLabel = categories[report.category] || report.category;
        
        response.text += `
<div class="chat-card report-chat-card">
  <div class="chat-card-meta">
    <span class="chat-card-id">${report.id}</span>
    <span class="chat-card-status status-${report.status}">${report.status.toUpperCase()}</span>
  </div>
  <h4 class="chat-card-title">${report.title}</h4>
  <p class="chat-card-desc">📍 ${report.location}</p>
  <p class="chat-card-desc">👤 ${t.assignee}: ${report.assignee ? report.assignee.name : t.notSpecified}</p>
  <div class="timeline-mini">
    <div class="timeline-mini-line"></div>
    <div class="timeline-mini-steps">
      <div class="timeline-step-bullet active"></div>
      <div class="timeline-step-bullet ${report.statusIndex >= 1 ? 'active' : ''}"></div>
      <div class="timeline-step-bullet ${report.statusIndex >= 2 ? 'active' : ''}"></div>
      <div class="timeline-step-bullet ${report.statusIndex >= 3 ? 'active' : ''}"></div>
    </div>
  </div>
</div>
        `;
      });
    }
    return response;
  }

  // 8. DEFAULT FALLBACK
  if (lang === 'es') {
    response.text = `Entiendo tu mensaje, pero no he podido identificar una coincidencia exacta para esa consulta. 
    
    ¿Podrías intentar preguntar sobre **tarjetas de ración**, **becas para estudiantes**, **requisitos de pasaporte**, o **reportar una queja sobre un bache o farola**?`;
  } else if (lang === 'hi') {
    response.text = `मैं आपका संदेश समझ गया हूँ, लेकिन मैं उस प्रश्न का सटीक उत्तर नहीं ढूंढ पाया। 
    
    क्या आप **राशन कार्ड**, **छात्रवृत्ति**, **पासपोर्ट आवश्यकताएं** के बारे में पूछने या **सड़क के गड्ढे या स्ट्रीटलाइट की शिकायत दर्ज करने** का प्रयास कर सकते हैं?`;
  } else {
    response.text = `I understand your message, but I couldn't identify an exact match for that inquiry. 
    
    Could you try asking about **ration cards**, **student scholarships**, **passport requirements**, or **filing a complaint about a streetlight or pothole**?`;
  }

  response.suggestedActions = [
    { text: lang === 'es' ? "📝 Guías de Documentos" : lang === 'hi' ? "📝 दस्तावेज़ गाइड" : "📝 Document Guides", action: "route-document" },
    { text: lang === 'es' ? "🔍 Buscar becas/ayudas" : lang === 'hi' ? "🔍 योजनाएं खोजें" : "🔍 Find Civic Schemes", query: "What schemes are available?" },
    { text: lang === 'es' ? "📢 Reportar problema cívico" : lang === 'hi' ? "📢 समस्या दर्ज करें" : "📢 Report Public Issue", action: "go-to-report-tab" }
  ];
  return response;
}

window.CivicAiEngine = { processCitizenQuery };
