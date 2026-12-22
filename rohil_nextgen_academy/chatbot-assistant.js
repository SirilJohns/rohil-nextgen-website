(function (window, document) {
  "use strict";

  var WHATSAPP_NUMBER = "919751867879";
  var WHATSAPP_DISPLAY = "+91 97518 67879";
  var CONTACT_EMAIL = "admin@rohiltechnologies.com";
  var UNKNOWN_COURSE_MSG =
    "I couldn't find that course in our current course catalog. Please check the course name or ask me about another course.";
  var CAREER_FALLBACK_MSG =
    "Career opportunities information is currently being updated. Please contact our team for more details.";

  var MAX_CAREER_ITEMS = 5;
  var MAX_DISAMBIGUATION_ITEMS = 5;
  var MAX_CONVERSATION_LOG = 100;
  var SUBMITTED_DEDUPE_STORAGE_KEY = "rn_chatbot_submitted_enquiries_v1";

  var assistantBaseUrl = (function () {
    var current = document.currentScript;
    if (current && current.src) {
      var idx = current.src.lastIndexOf("/");
      if (idx !== -1) return current.src.slice(0, idx + 1);
    }
    return "./";
  })();

  // Words that carry low distinctive signal by themselves when matching unknown courses.
  var GENERIC_TOKENS = {
    a: 1, an: 1, and: 1, are: 1, as: 1, at: 1, be: 1, by: 1, for: 1, from: 1,
    in: 1, is: 1, it: 1, of: 1, on: 1, or: 1, the: 1, to: 1, with: 1, your: 1,
    about: 1, after: 1, all: 1, also: 1, any: 1, ask: 1, available: 1, can: 1,
    course: 1, courses: 1, class: 1, classes: 1, details: 1, do: 1, explain: 1,
    get: 1, give: 1, have: 1, help: 1, how: 1, i: 1, info: 1, information: 1,
    know: 1, learn: 1, learning: 1, like: 1, list: 1, looking: 1, me: 1,
    more: 1, my: 1, need: 1, offer: 1, offered: 1, please: 1, program: 1,
    programs: 1, provide: 1, regarding: 1, show: 1, tell: 1, that: 1, this: 1,
    training: 1, want: 1, what: 1, which: 1, will: 1, would: 1, you: 1,
    development: 1, programming: 1, fundamentals: 1, foundation: 1,
    engineering: 1, developer: 1, design: 1, designing: 1, analytics: 1,
    analysis: 1, management: 1, administration: 1, security: 1, testing: 1,
    automation: 1, marketing: 1, application: 1, applications: 1, app: 1,
    apps: 1, software: 1, system: 1, systems: 1, framework: 1, tools: 1,
    tool: 1, advanced: 1, core: 1, basic: 1, basics: 1, modern: 1,
    essential: 1, essentials: 1, professional: 1, complete: 1, master: 1,
    using: 1, powered: 1, emerging: 1, enterprise: 1, business: 1,
    digital: 1, technology: 1, technologies: 1, specialization: 1,
    specializations: 1, creative: 1, production: 1, architecture: 1,
    strategies: 1, tracking: 1, solutions: 1, services: 1, career: 1,
    careers: 1, opportunities: 1, opportunity: 1, job: 1, jobs: 1, role: 1,
    roles: 1, scope: 1, future: 1, overview: 1, work: 1, doing: 1, become: 1
  };

  // Canonical course-id / detailsUrl aliases for common short names, abbreviations,
  // and primary courses (resolved dynamically against the live courses-data.js array).
  var PRIMARY_ALIASES = {
    "c": "c-programming.html",
    "c language": "c-programming.html",
    "c prog": "c-programming.html",
    "c++": "c-plus-plus.html",
    "cpp": "c-plus-plus.html",
    "c plus plus": "c-plus-plus.html",
    "cplusplus": "c-plus-plus.html",
    "c#": "csharp-programming.html",
    "csharp": "csharp-programming.html",
    "c sharp": "csharp-programming.html",
    "java": "java.html",
    "java language": "java.html",
    "java prog": "java.html",
    "java programming": "java.html",
    "jfsd": "java-full-stack.html",
    "java fullstack": "java-full-stack.html",
    "java fsd": "java-full-stack.html",
    "python": "python.html",
    "py": "python.html",
    "python language": "python.html",
    "python prog": "python.html",
    "python fullstack": "python-full-stack.html",
    "python fsd": "python-full-stack.html",
    "js": "javascript.html",
    "java script": "javascript.html",
    "javascript": "javascript.html",
    "javascript programming": "javascript-programming.html",
    "adv js": "advanced-javascript.html",
    "advanced js": "advanced-javascript.html",
    "go": "go-programming.html",
    "golang": "go-programming.html",
    "rust": "rust-programming.html",
    "r": "r-programming.html",
    "r language": "r-programming.html",
    "php": "php.html",
    "html": "html5.html",
    "css": "css3.html",
    "tailwind": "tailwind-css.html",
    "react": "react.html",
    "reactjs": "react.html",
    "react js": "react.html",
    "next": "next-js.html",
    "nextjs": "next-js.html",
    "next js": "next-js.html",
    "vue": "vue-js.html",
    "vuejs": "vue-js.html",
    "vue js": "vue-js.html",
    "node": "node-js.html",
    "nodejs": "node-js.html",
    "node js": "node-js.html",
    "express": "express-js.html",
    "expressjs": "express-js.html",
    "express js": "express-js.html",
    "springboot": "spring-boot.html",
    "spring": "spring-framework.html",
    "aspnet": "asp-net-core.html",
    "asp.net": "asp-net-core.html",
    "dotnet": "asp-net-core.html",
    ".net": "asp-net-core.html",
    "rails": "ruby-on-rails.html",
    "ror": "ruby-on-rails.html",
    "rest api": "rest-api-development.html",
    "restful api": "rest-api-development.html",
    "dsa": "data-structures-and-algorithms.html",
    "data structure": "data-structures-and-algorithms.html",
    "data structures": "data-structures-and-algorithms.html",
    "oop": "object-oriented-programming.html",
    "oops": "object-oriented-programming.html",
    "git": "git-and-github.html",
    "github": "git-and-github.html",
    "pwa": "progressive-web-applications-pwa.html",
    "web development": "web-application-development.html",
    "web dev": "web-application-development.html",
    "android": "android-development.html",
    "ios": "ios-development.html",
    "flutter": "flutter-development.html",
    "react native": "react-native.html",
    "software testing": "software-testing-fundamentals.html",
    "qa": "software-testing-fundamentals.html",
    "qa testing": "software-testing-fundamentals.html",
    "powerbi": "power-bi.html",
    "data science": "data-science.html",
    "datascience": "data-science.html",
    "data analytics": "data-analytics.html",
    "data analysis": "data-analytics.html",
    "ai": "ai.html",
    "artificial intelligence": "ai.html",
    "ml": "ml.html",
    "machine learning": "ml.html",
    "gen ai": "generative-ai.html",
    "genai": "generative-ai.html",
    "generative ai": "generative-ai.html",
    "agentic ai": "agentic-ai-development.html",
    "ai agent": "ai-agent-development.html",
    "ai agents": "ai-agent-development.html",
    "llm": "large-language-models-llm.html",
    "llms": "large-language-models-llm.html",
    "nlp": "natural-language-processing-nlp.html",
    "rag": "retrieval-augmented-generation-rag.html",
    "langchain": "langchain-development.html",
    "langgraph": "langgraph-development.html",
    "ai chatbot": "ai-chatbot-development.html",
    "chatbot": "ai-chatbot-development.html",
    "chatbot development": "ai-chatbot-development.html",
    "ai video": "ai-video-generation.html",
    "ai video gen": "ai-video-generation.html",
    "ai video generator": "ai-video-generation.html",
    "cloud computing": "cloud-computing-fundamentals.html",
    "aws": "amazon-web-services-aws.html",
    "amazon web services": "amazon-web-services-aws.html",
    "azure": "microsoft-azure.html",
    "gcp": "google-cloud-platform-gcp.html",
    "google cloud": "google-cloud-platform-gcp.html",
    "devops": "devops-engineering.html",
    "k8s": "kubernetes.html",
    "cicd": "ci-cd.html",
    "ci/cd": "ci-cd.html",
    "sre": "site-reliability-engineering-sre.html",
    "cybersecurity": "cybersecurity.html",
    "cyber security": "cybersecurity.html",
    "ethical hacking": "ethical-hacking.html",
    "pentesting": "penetration-testing.html",
    "pen testing": "penetration-testing.html",
    "vapt": "vulnerability-assessment.html",
    "siem": "siem-tools.html",
    "soc": "security-operations-center-soc.html",
    "uiux": "ui-ux-design.html",
    "ui ux": "ui-ux-design.html",
    "ui/ux": "ui-ux-design.html",
    "ui/ux design": "ui-ux-design.html",
    "ux/ui": "ui-ux-design.html",
    "photoshop": "adobe-photoshop.html",
    "illustrator": "adobe-illustrator.html",
    "premiere": "adobe-premiere-pro.html",
    "premiere pro": "adobe-premiere-pro.html",
    "xd": "adobe-xd.html",
    "graphic design": "graphic-design.html",
    "video editing": "video-editing.html",
    "odoo": "odoo-erp-development.html",
    "erpnext": "erpnext-development.html",
    "frappe": "frappe-framework.html",
    "hrms": "hrms-development.html",
    "pos": "billing-and-pos-software.html",
    "digital marketing": "digitalmarket.html",
    "dm": "digitalmarket.html",
    "seo": "search-engine-optimization-seo.html",
    "smm": "social-media-marketing.html",
    "ga4": "digital-marketing-analytics-and-tracking.html"
  };

  // Multi-word synonym expansions to help natural phrasing match catalog titles.
  var PHRASE_SYNONYMS = [
    [/\bc\s+plus\s+plus\b/g, "cpp"],
    [/\bc\+\+/g, "cpp"],
    [/\bc\s+sharp\b/g, "csharp"],
    [/\bc#/g, "csharp"],
    [/\bjava\s+script\b/g, "javascript"],
    [/\btype\s+script\b/g, "typescript"],
    [/\bfull\s+stack\b/g, "fullstack"],
    [/\bback\s+end\b/g, "backend"],
    [/\bfront\s+end\b/g, "frontend"],
    [/\bcyber\s+security\b/g, "cybersecurity"],
    [/\bpower\s+bi\b/g, "powerbi"],
    [/\bspring\s+boot\b/g, "springboot"],
    [/\bfast\s+api\b/g, "fastapi"],
    [/\bgraph\s+ql\b/g, "graphql"],
    [/\breact\.?\s*js\b/g, "react"],
    [/\bnode\.?\s*js\b/g, "node"],
    [/\bnext\.?\s*js\b/g, "next"],
    [/\bvue\.?\s*js\b/g, "vue"],
    [/\bexpress\.?\s*js\b/g, "express"],
    [/\be[\s-]+commerce\b/g, "ecommerce"],
    [/\bui\s*[\/&]\s*ux\b/g, "uiux"],
    [/\bux\s*[\/&]\s*ui\b/g, "uiux"],
    [/\bci\s*\/\s*cd\b/g, "cicd"],
    [/\bgen\s+ai\b/g, "genai"],
    [/\bartificial\s+intelligence\b/g, "ai"],
    [/\bmachine\s+learning\b/g, "ml"],
    [/\basp\.net\b/g, "aspnet"],
    [/\b\.net\b/g, "dotnet"],
    [/\bdata\s+sciense\b/g, "data science"],
    [/\bdigitl\b/g, "digital"],
    [/\bkuberntes\b/g, "kubernetes"],
    [/\bdokcer\b/g, "docker"]
  ];

  // Runtime cache for live-fetched details of newly added courses not yet in
  // chatbot-course-details.js (works on http/https same-origin).
  var fetchedDetailsCache = {};

  var state = {
    lastCourse: null,
    lastCandidates: null,
    history: [],
    conversation: [],
    isSubmittingEnquiry: false,
    enquiryClientPromise: null
  };

  function recordConversation(sender, plainText) {
    var cleaned = String(plainText || "").replace(/\s+/g, " ").trim().slice(0, 1200);
    if (!cleaned) return;
    state.conversation.push({
      sender: sender === "user" ? "user" : "bot",
      text: cleaned,
      timestamp: new Date().toISOString()
    });
    if (state.conversation.length > MAX_CONVERSATION_LOG) {
      state.conversation = state.conversation.slice(-MAX_CONVERSATION_LOG);
    }
  }

  function htmlToPlainText(html) {
    var div = document.createElement("div");
    div.innerHTML = String(html || "")
      .replace(/<\/(p|div|li|h[1-6])>/gi, "\n")
      .replace(/<br\s*\/?>/gi, "\n");
    return String(div.textContent || div.innerText || "").replace(/\n\s*\n+/g, "\n").replace(/\s+/g, " ").trim();
  }

  function loadEnquiryClient() {
    if (!state.enquiryClientPromise) {
      var moduleUrl = assistantBaseUrl + "chatbot-enquiry-client.js";
      state.enquiryClientPromise = import(moduleUrl).catch(function (err) {
        state.enquiryClientPromise = null;
        throw err;
      });
    }
    return state.enquiryClientPromise;
  }

  function getSubmittedDedupeMap() {
    try {
      var raw = window.sessionStorage ? window.sessionStorage.getItem(SUBMITTED_DEDUPE_STORAGE_KEY) : null;
      return raw ? JSON.parse(raw) : {};
    } catch (err) {
      return {};
    }
  }

  function saveSubmittedDedupe(dedupeKey, enquiryId) {
    try {
      if (!window.sessionStorage) return;
      var map = getSubmittedDedupeMap();
      map[dedupeKey] = enquiryId;
      window.sessionStorage.setItem(SUBMITTED_DEDUPE_STORAGE_KEY, JSON.stringify(map));
    } catch (err) {
      // Ignore storage quota / privacy mode errors.
    }
  }

  function buildTodayDateStr(dateObj) {
    var d = dateObj || new Date();
    var y = d.getFullYear();
    var m = String(d.getMonth() + 1).padStart(2, "0");
    var day = String(d.getDate()).padStart(2, "0");
    return y + "-" + m + "-" + day;
  }

  function normalizeClientMobile(value) {
    return String(value || "").replace(/[\s\-()]/g, "").trim();
  }

  function buildLocalDedupeKey(email, mobile, course, dateStr) {
    return [
      String(email || "").trim().toLowerCase(),
      normalizeClientMobile(mobile),
      String(course || "").trim().toLowerCase().replace(/\s+/g, " "),
      String(dateStr || "").trim()
    ].join("|").slice(0, 220);
  }

  function escapeHtml(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function decodeHtmlEntities(str) {
    var txt = document.createElement("textarea");
    txt.innerHTML = str;
    return txt.value;
  }

  function injectStyles() {
    if (document.getElementById("rn-chatbot-assistant-styles")) return;
    var style = document.createElement("style");
    style.id = "rn-chatbot-assistant-styles";
    style.textContent =
      ".rn-chat-course{display:flex;flex-direction:column;gap:6px;text-align:left;}" +
      ".rn-chat-course-title{font-weight:600;font-size:14.5px;color:#222;line-height:1.3;}" +
      ".rn-chat-section-title{font-weight:600;font-size:12.5px;color:#D01031;margin-top:4px;text-transform:none;}" +
      ".rn-chat-overview{margin:0;font-size:13.5px;line-height:1.45;color:#333;}" +
      ".rn-chat-career-list{margin:2px 0 4px 18px;padding:0;font-size:13.5px;line-height:1.45;color:#333;}" +
      ".rn-chat-career-list li{margin-bottom:2px;}" +
      ".rn-chat-details-btn{" +
        "display:inline-flex;align-items:center;justify-content:center;gap:6px;" +
        "margin-top:8px;padding:8px 14px;border-radius:20px;" +
        "background:linear-gradient(135deg,var(--primary-red,#D01031),var(--dark-red,#A50D28));" +
        "color:#fff !important;text-decoration:none !important;font-size:13px;font-weight:500;" +
        "border:none;cursor:pointer;align-self:flex-start;transition:transform 0.2s ease,box-shadow 0.2s ease;" +
      "}" +
      ".rn-chat-details-btn:hover{transform:translateY(-1px);box-shadow:0 4px 10px rgba(208,16,49,0.28);}" +
      ".rn-chat-choices{display:flex;flex-direction:column;gap:6px;margin-top:8px;}" +
      ".rn-chat-choice-btn{" +
        "display:block;width:100%;text-align:left;padding:7px 12px;border-radius:10px;" +
        "background:#FCECEF;color:#A50D28;border:1px solid #f2cbd2;" +
        "font-size:13px;font-weight:500;cursor:pointer;transition:background 0.2s ease,color 0.2s ease;" +
      "}" +
      ".rn-chat-choice-btn:hover{background:#D01031;color:#fff;border-color:#D01031;}" +
      ".rn-chat-cat-list{margin:6px 0 0 18px;padding:0;font-size:13px;line-height:1.5;color:#333;}" +
      ".rn-chat-cat-list li{margin-bottom:2px;}" +
      ".rn-chat-btn-row{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px;}" +
      ".rn-chat-details-btn.rn-chat-btn-secondary{background:#fff;color:#A50D28 !important;border:1px solid #f2cbd2;box-shadow:none;}" +
      ".rn-chat-details-btn.rn-chat-btn-secondary:hover{background:#FCECEF;box-shadow:none;}" +
      ".rn-chat-enquiry-form{display:flex;flex-direction:column;gap:8px;margin-top:6px;text-align:left;}" +
      ".rn-chat-field{display:flex;flex-direction:column;gap:3px;}" +
      ".rn-chat-field label{font-size:11.5px;font-weight:500;color:#444;}" +
      ".rn-chat-field input{width:100%;padding:7px 10px;border:1px solid #d1d5db;border-radius:8px;font-size:12.5px;color:#222;background:#fff;outline:none;box-sizing:border-box;}" +
      ".rn-chat-field input:focus{border-color:#D01031;}" +
      ".rn-chat-consent{display:flex;align-items:flex-start;gap:7px;font-size:11.5px;line-height:1.35;color:#444;margin-top:2px;cursor:pointer;}" +
      ".rn-chat-consent input{margin-top:2px;flex:0 0 auto;accent-color:#D01031;}" +
      ".rn-chat-form-err{font-size:11.5px;color:#B91C1C;background:#FEF2F2;border:1px solid #FECACA;border-radius:7px;padding:6px 8px;line-height:1.35;}" +
      ".rn-chat-form-ok{font-size:12.5px;color:#065F46;background:#ECFDF5;border:1px solid #A7F3D0;border-radius:8px;padding:8px 10px;line-height:1.4;}";
    document.head.appendChild(style);
  }

  function getCatalog() {
    var catalog = window.ROHIL_COURSE_CATALOG || { categories: [], courses: [] };
    return {
      categories: Array.isArray(catalog.categories) ? catalog.categories : [],
      courses: Array.isArray(catalog.courses) ? catalog.courses : []
    };
  }

  function getCategoryMap(categories) {
    var map = {};
    for (var i = 0; i < categories.length; i++) {
      map[categories[i].id] = categories[i];
    }
    return map;
  }

  function normalizeBase(text) {
    var s = String(text || "").toLowerCase().trim();
    s = s.replace(/[\u2018\u2019]/g, "'").replace(/[\u201C\u201D]/g, '"').replace(/[\u2013\u2014]/g, "-");
    for (var i = 0; i < PHRASE_SYNONYMS.length; i++) {
      s = s.replace(PHRASE_SYNONYMS[i][0], PHRASE_SYNONYMS[i][1]);
    }
    // Keep letters, digits, +, #, ., and spaces
    s = s.replace(/[^a-z0-9+#.\s]/g, " ");
    s = s.replace(/\s+/g, " ").trim();
    return s;
  }

  function normalizeStrict(text) {
    var s = normalizeBase(text);
    // Normalize dotted versions like react.js -> reactjs already done; remove stray dots
    s = s.replace(/\.+/g, " ").replace(/\s+/g, " ").trim();
    return s;
  }

  function tokenize(text) {
    var s = normalizeStrict(text);
    if (!s) return [];
    return s.split(" ").filter(Boolean);
  }

  function extractSubjectQuery(rawMessage) {
    var s = String(rawMessage || "").trim();
    // Strip trailing punctuation
    s = s.replace(/[?!.,;:\s]+$/g, "").trim();

    var patterns = [
      /^(hi|hello|hey|good\s+(morning|afternoon|evening))[\s,!.]*/i,
      /^(can|could|would)\s+you\s+(please\s+)?(tell\s+me\s+about|explain|describe|share\s+(details|info|information)\s+(about|on|for)|give\s+me\s+(details|info|information)\s+(about|on|for))\s+/i,
      /^(please\s+)?(tell\s+me\s+about|tell\s+about|explain\s+about|explain|describe|share\s+details\s+about|course\s+details\s+(for|of|about)|details\s+(for|of|about)|info\s+(on|about|for)|information\s+(on|about|for))\s+/i,
      /^(what\s+is|what's|whats|what\s+are|what\s+about|how\s+about|and\s+what\s+about|and\s+about|now\s+about|also\s+tell\s+me\s+about|also\s+about)\s+/i,
      /^(do\s+you\s+(have|offer|provide|teach)|is\s+there)\s+(a|an|the|any)?\s*/i,
      /^(i\s+(want|would\s+like|need|wish|am\s+looking)\s+to\s+(learn|study|join|know\s+about|explore|do))\s+/i,
      /^(i\s+am\s+interested\s+in|i'm\s+interested\s+in|interested\s+in)\s+/i,
      /^(what\s+can\s+i\s+do\s+after\s+(learning|completing|finishing|doing|studying))\s+/i,
      /^(what\s+(are\s+the\s+)?(career|job)\s+(opportunities|options|roles|scope|prospects)\s+(in|for|after|with)(\s+learning)?)\s+/i,
      /^(career\s+(opportunities|options|roles|scope|prospects)\s+(in|for|after|with)(\s+learning)?)\s+/i,
      /^(jobs?\s+(after|in|for)(\s+learning)?)\s+/i,
      /^(your|the|a|an|our|this|that)\s+/i,
      /^(show\s+me|find|search|about)\s+/i
    ];

    var changed = true;
    var guard = 0;
    while (changed && guard < 8) {
      changed = false;
      guard++;
      for (var i = 0; i < patterns.length; i++) {
        var next = s.replace(patterns[i], "").trim();
        if (next && next !== s) {
          s = next;
          changed = true;
        }
      }
    }

    // Strip trailing conversational fillers
    var suffixPatterns = [
      /\s+(at|in|from)\s+rohil(\s+nextgen)?$/i,
      /\s+please$/i,
      /\s+(course|courses|program|programs|training|class|classes|details|overview|info|information)$/i,
      /\s+(career\s+opportunities|job\s+opportunities|jobs|scope)$/i
    ];
    changed = true;
    guard = 0;
    while (changed && guard < 6) {
      changed = false;
      guard++;
      for (var j = 0; j < suffixPatterns.length; j++) {
        var nextS = s.replace(suffixPatterns[j], "").trim();
        if (nextS && nextS !== s) {
          s = nextS;
          changed = true;
        }
      }
    }

    return s.trim();
  }

  function damerauLevenshtein(a, b) {
    var m = a.length;
    var n = b.length;
    if (m === 0) return n;
    if (n === 0) return m;
    var dp = [];
    for (var i = 0; i <= m; i++) {
      dp[i] = new Array(n + 1);
      dp[i][0] = i;
    }
    for (var j = 0; j <= n; j++) {
      dp[0][j] = j;
    }
    for (i = 1; i <= m; i++) {
      for (j = 1; j <= n; j++) {
        var cost = a.charAt(i - 1) === b.charAt(j - 1) ? 0 : 1;
        dp[i][j] = Math.min(
          dp[i - 1][j] + 1,
          dp[i][j - 1] + 1,
          dp[i - 1][j - 1] + cost
        );
        if (
          i > 1 &&
          j > 1 &&
          a.charAt(i - 1) === b.charAt(j - 2) &&
          a.charAt(i - 2) === b.charAt(j - 1)
        ) {
          dp[i][j] = Math.min(dp[i][j], dp[i - 2][j - 2] + 1);
        }
      }
    }
    return dp[m][n];
  }

  function maxTypoDistance(len) {
    if (len <= 3) return 0;
    if (len <= 6) return 1;
    return 2;
  }

  function fuzzyTokenMatch(queryTok, titleTok) {
    if (queryTok === titleTok) return 1.0;
    if (queryTok.length <= 2 || titleTok.length <= 2) return 0;
    // Allow simple plural stripping (agents <-> agent, apps <-> app)
    if (queryTok + "s" === titleTok || titleTok + "s" === queryTok) return 0.96;
    if (queryTok + "es" === titleTok || titleTok + "es" === queryTok) return 0.95;

    var maxLen = Math.max(queryTok.length, titleTok.length);
    var dist = damerauLevenshtein(queryTok, titleTok);
    var allowed = Math.min(maxTypoDistance(queryTok.length), maxTypoDistance(titleTok.length));
    if (dist <= allowed) {
      return Math.max(0.7, 1 - dist / maxLen);
    }
    return 0;
  }

  function isDistinctiveToken(tok) {
    return tok.length > 0 && !GENERIC_TOKENS[tok];
  }

  function findCourseByUrl(courses, url) {
    var target = String(url || "").toLowerCase();
    for (var i = 0; i < courses.length; i++) {
      if (String(courses[i].detailsUrl || "").toLowerCase() === target) {
        return courses[i];
      }
    }
    return null;
  }

  function buildIndex(courses, categoryMap) {
    var items = [];
    for (var i = 0; i < courses.length; i++) {
      var c = courses[i];
      var normTitle = normalizeStrict(c.title);
      var compactTitle = normTitle.replace(/\s+/g, "");
      var tokens = tokenize(c.title);
      var distinctive = tokens.filter(isDistinctiveToken);
      var cat = categoryMap[c.category];
      items.push({
        course: c,
        normTitle: normTitle,
        compactTitle: compactTitle,
        tokens: tokens,
        distinctive: distinctive,
        categoryTitle: cat ? cat.title : c.category
      });
    }
    return items;
  }

  function findCoursesByMessage(rawMessage) {
    var catalog = getCatalog();
    var courses = catalog.courses;
    if (courses.length === 0) return { type: "none", matches: [] };

    var categoryMap = getCategoryMap(catalog.categories);
    var index = buildIndex(courses, categoryMap);

    // Try both the cleaned subject and the raw lowercased string
    var rawCleaned = normalizeStrict(rawMessage);
    var subjectRaw = extractSubjectQuery(rawMessage);
    var subjectNorm = normalizeStrict(subjectRaw);
    var queryNorm = subjectNorm || rawCleaned;
    var queryCompact = queryNorm.replace(/\s+/g, "");

    if (!queryNorm) return { type: "none", matches: [] };

    // 1. Exact title match — check BEFORE stripping trailing words like "training"
    //    so "AI Model Training" matches directly instead of becoming "AI Model".
    var exactCandidates = [rawCleaned, subjectNorm, queryNorm];
    for (var ec = 0; ec < exactCandidates.length; ec++) {
      var candNorm = exactCandidates[ec];
      if (!candNorm) continue;
      var candCompact = candNorm.replace(/\s+/g, "");
      var exactMatches = [];
      for (var i = 0; i < index.length; i++) {
        if (index[i].normTitle === candNorm || index[i].compactTitle === candCompact) {
          exactMatches.push(index[i]);
        }
      }
      if (exactMatches.length === 1) {
        return { type: "exact", matches: [exactMatches[0].course] };
      }
      if (exactMatches.length > 1) {
        return { type: "ambiguous", matches: exactMatches.map(function (x) { return x.course; }) };
      }
    }

    // 2. Check primary canonical aliases (e.g., "python" -> python.html, "java" -> java.html)
    var aliasKeyRaw = normalizeBase(subjectRaw);
    var aliasKeyNorm = subjectNorm;
    var aliasUrl = PRIMARY_ALIASES[aliasKeyRaw] || PRIMARY_ALIASES[aliasKeyNorm];
    if (aliasUrl) {
      var aliasedCourse = findCourseByUrl(courses, aliasUrl);
      if (aliasedCourse) {
        return { type: "exact", matches: [aliasedCourse] };
      }
    }

    // Check compact alias (e.g., "cybersecurity", "datascience")
    if (queryCompact && PRIMARY_ALIASES[queryCompact]) {
      var compactCourse = findCourseByUrl(courses, PRIMARY_ALIASES[queryCompact]);
      if (compactCourse) {
        return { type: "exact", matches: [compactCourse] };
      }
    }

    // 2b. Fuzzy check against PRIMARY_ALIASES for single-token typos (e.g. "pyhton" -> "python")
    if (queryNorm.indexOf(" ") === -1 && queryNorm.length >= 4) {
      var bestAlias = null;
      var bestAliasSim = 0;
      for (var aKey in PRIMARY_ALIASES) {
        if (!Object.prototype.hasOwnProperty.call(PRIMARY_ALIASES, aKey)) continue;
        if (aKey.indexOf(" ") !== -1 || aKey.length < 4) continue;
        var aDist = damerauLevenshtein(queryNorm, aKey);
        var aMax = Math.max(queryNorm.length, aKey.length);
        var aSim = 1 - aDist / aMax;
        if (aDist <= maxTypoDistance(Math.min(queryNorm.length, aKey.length)) && aSim >= 0.78 && aSim > bestAliasSim) {
          bestAliasSim = aSim;
          bestAlias = PRIMARY_ALIASES[aKey];
        }
      }
      if (bestAlias) {
        var fuzzyAliasedCourse = findCourseByUrl(courses, bestAlias);
        if (fuzzyAliasedCourse) {
          return { type: "exact", matches: [fuzzyAliasedCourse] };
        }
      }
    }

    // 3. Full-string fuzzy match against exact course titles (only for single-word
    //    or spaceless queries, or multi-word queries where every distinctive word
    //    also matches closely — prevents "Game Development" -> "CRM Development").
    var qTokensPre = tokenize(queryNorm);
    var qDistPre = qTokensPre.filter(isDistinctiveToken);
    var fuzzyFull = [];
    for (i = 0; i < index.length; i++) {
      var item = index[i];
      var allDistMatch = true;
      if (qDistPre.length > 0 && qTokensPre.length > 1) {
        for (var dp = 0; dp < qDistPre.length; dp++) {
          var bestD = 0;
          for (var dt = 0; dt < item.tokens.length; dt++) {
            var ds = fuzzyTokenMatch(qDistPre[dp], item.tokens[dt]);
            if (ds > bestD) bestD = ds;
          }
          if (bestD < 0.72) {
            allDistMatch = false;
            break;
          }
        }
      }
      if (!allDistMatch) continue;

      var dist = damerauLevenshtein(queryNorm, item.normTitle);
      var maxLen = Math.max(queryNorm.length, item.normTitle.length);
      var sim = maxLen > 0 ? 1 - dist / maxLen : 0;
      if (queryNorm.length >= 4 && dist <= maxTypoDistance(Math.min(queryNorm.length, item.normTitle.length)) && sim >= 0.76) {
        fuzzyFull.push({ course: item.course, score: 100 + sim * 20, sim: sim });
      } else if (queryCompact.length >= 5) {
        var cDist = damerauLevenshtein(queryCompact, item.compactTitle);
        var cMax = Math.max(queryCompact.length, item.compactTitle.length);
        var cSim = cMax > 0 ? 1 - cDist / cMax : 0;
        if (cDist <= maxTypoDistance(Math.min(queryCompact.length, item.compactTitle.length)) && cSim >= 0.80) {
          fuzzyFull.push({ course: item.course, score: 98 + cSim * 20, sim: cSim });
        }
      }
    }
    if (fuzzyFull.length > 0) {
      fuzzyFull.sort(function (a, b) { return b.score - a.score; });
      var bestFull = fuzzyFull[0];
      var closeFull = fuzzyFull.filter(function (x) { return bestFull.score - x.score < 2; });
      if (closeFull.length === 1) {
        return { type: "exact", matches: [bestFull.course] };
      }
      return { type: "ambiguous", matches: closeFull.slice(0, MAX_DISAMBIGUATION_ITEMS).map(function (x) { return x.course; }) };
    }

    // 4. Token-based matching with strict distinctive-token validation
    //    (prevents "Game Development" -> "Web Development" or "ServiceNow" -> "Serverless").
    var qTokens = tokenize(queryNorm);
    var qDistinctive = qTokens.filter(isDistinctiveToken);
    if (qDistinctive.length === 0) {
      // Query only contained generic words like "development" or "design" — check exact substring
      if (queryNorm.length >= 4) {
        var genMatches = index.filter(function (it) {
          return it.normTitle.indexOf(queryNorm) !== -1;
        });
        if (genMatches.length === 1) {
          return { type: "exact", matches: [genMatches[0].course] };
        }
        if (genMatches.length > 1) {
          return {
            type: "ambiguous",
            matches: genMatches.slice(0, MAX_DISAMBIGUATION_ITEMS).map(function (x) { return x.course; })
          };
        }
      }
      return { type: "none", matches: [] };
    }

    // First verify if a query phrase matches aliases when extra filler stayed attached
    // e.g. "tell me more about python please" -> subject already cleaned, but double check
    var scored = [];
    for (i = 0; i < index.length; i++) {
      var cand = index[i];
      var matchedDist = 0;
      var distScoreSum = 0;
      var allTokMatched = 0;
      var totalTokScore = 0;

      for (var q = 0; q < qDistinctive.length; q++) {
        var qt = qDistinctive[q];
        var bestTokScore = 0;
        for (var t = 0; t < cand.tokens.length; t++) {
          var s = fuzzyTokenMatch(qt, cand.tokens[t]);
          if (s > bestTokScore) bestTokScore = s;
        }
        if (bestTokScore >= 0.72) {
          matchedDist++;
          distScoreSum += bestTokScore;
        }
      }

      // CRITICAL: Require ALL distinctive tokens in the query to match the course title!
      // (So "Game Development" fails because "game" matches no course,
      //  and "ServiceNow" fails because "servicenow" matches no course.)
      if (matchedDist < qDistinctive.length) {
        continue;
      }

      for (q = 0; q < qTokens.length; q++) {
        var qtAll = qTokens[q];
        var bestAll = 0;
        for (t = 0; t < cand.tokens.length; t++) {
          var sa = fuzzyTokenMatch(qtAll, cand.tokens[t]);
          if (sa > bestAll) bestAll = sa;
        }
        if (bestAll >= 0.72) {
          allTokMatched++;
          totalTokScore += bestAll;
        }
      }

      var queryCoverage = qTokens.length > 0 ? allTokMatched / qTokens.length : 0;
      var titleCoverage = cand.tokens.length > 0 ? allTokMatched / cand.tokens.length : 0;
      var phraseBonus = cand.normTitle.indexOf(queryNorm) !== -1 ? 15 : 0;
      var startsBonus = cand.normTitle.indexOf(queryNorm) === 0 ? 10 : 0;
      var avgDistQuality = qDistinctive.length > 0 ? distScoreSum / qDistinctive.length : 0;

      var score =
        avgDistQuality * 40 +
        queryCoverage * 25 +
        titleCoverage * 20 +
        phraseBonus +
        startsBonus;

      scored.push({
        course: cand.course,
        score: score,
        queryCoverage: queryCoverage,
        titleCoverage: titleCoverage,
        exactPhrase: phraseBonus > 0
      });
    }

    if (scored.length === 0) {
      return { type: "none", matches: [] };
    }

    scored.sort(function (a, b) {
      if (Math.abs(b.score - a.score) > 0.01) return b.score - a.score;
      return a.course.title.length - b.course.title.length;
    });

    var top = scored[0];
    // Reject weak incidental matches
    if (top.score < 58 || top.queryCoverage < 0.6) {
      return { type: "none", matches: [] };
    }

    if (scored.length === 1) {
      return { type: "exact", matches: [top.course] };
    }

    // Disambiguate when multiple courses match closely (e.g., "Salesforce", "SAP",
    // "Graphic Design" vs "Graphic Design & Creative Advertising" — wait: exact title
    // already returned above! So here there was NO exact title match).
    var closeMatches = scored.filter(function (item) {
      return top.score - item.score <= 8;
    });

    if (closeMatches.length > 1) {
      return {
        type: "ambiguous",
        matches: closeMatches.slice(0, MAX_DISAMBIGUATION_ITEMS).map(function (x) { return x.course; })
      };
    }

    return { type: "exact", matches: [top.course] };
  }

  function buildOverviewText(course, extraDetails, categoryMap) {
    // 1. Prefer custom non-boilerplate Course Overview extracted from the course detail page.
    if (extraDetails && extraDetails.overview) {
      return extraDetails.overview;
    }

    // 2. Otherwise use the actual course description from courses-data.js plus its
    //    category focus from courses-data.js (concise, accurate, no unsupported claims).
    var desc = String(course.description || "").trim();
    if (desc && !/[.!?]$/.test(desc)) {
      desc += ".";
    }

    var cat = categoryMap[course.category];
    if (cat && cat.title && cat.subtitle) {
      var focus = String(cat.subtitle || "").trim().replace(/[.!?]+$/, "");
      if (desc) {
        return (
          desc +
          " Part of our " +
          cat.title +
          " category, it focuses on helping learners " +
          focus.charAt(0).toLowerCase() +
          focus.slice(1) +
          "."
        );
      }
      return (
        course.title +
        " is part of our " +
        cat.title +
        " category, helping learners " +
        focus.charAt(0).toLowerCase() +
        focus.slice(1) +
        "."
      );
    }

    return desc || course.title + " course offered at Rohil NextGen.";
  }

  function extractFromHtmlDocument(html) {
    var result = {};
    try {
      var parser = new DOMParser();
      var doc = parser.parseFromString(html, "text/html");

      var headings = doc.querySelectorAll("h2, h3");
      for (var i = 0; i < headings.length; i++) {
        if (/^course overview$/i.test(headings[i].textContent.trim())) {
          var next = headings[i].nextElementSibling;
          if (next && next.tagName === "P") {
            var ov = next.textContent.replace(/\s+/g, " ").trim();
            if (ov && !/designed to provide comprehensive theoretical knowledge and applied industry skills/i.test(ov)) {
              result.overview = ov;
            }
          }
          break;
        }
      }

      var roleEls = doc.querySelectorAll(".job-role-title");
      var roles = [];
      var seen = {};
      for (var j = 0; j < roleEls.length; j++) {
        var r = roleEls[j].textContent.replace(/\s+/g, " ").trim();
        var key = r.toLowerCase();
        if (r && !seen[key]) {
          seen[key] = true;
          roles.push(r);
        }
      }
      if (roles.length > 0) {
        result.careerOpportunities = roles.slice(0, MAX_CAREER_ITEMS);
      }
    } catch (err) {
      // Ignore DOM parsing errors and rely on fallback data.
    }
    return result;
  }

  function resolveCourseDetails(course, callback) {
    var preloaded = window.ROHIL_CHATBOT_COURSE_DETAILS || {};
    var url = String(course.detailsUrl || "");

    if (Object.prototype.hasOwnProperty.call(preloaded, url)) {
      callback(preloaded[url] || {});
      return;
    }

    if (Object.prototype.hasOwnProperty.call(fetchedDetailsCache, url)) {
      callback(fetchedDetailsCache[url] || {});
      return;
    }

    // For newly added courses in courses-data.js, try fetching the detail page
    // live when running over HTTP/HTTPS (same-origin).
    if (
      url &&
      window.fetch &&
      /^https?:$/i.test(window.location.protocol) &&
      !/^https?:\/\//i.test(url)
    ) {
      window
        .fetch(url)
        .then(function (resp) {
          if (!resp.ok) throw new Error("fetch failed");
          return resp.text();
        })
        .then(function (html) {
          var extracted = extractFromHtmlDocument(html);
          fetchedDetailsCache[url] = extracted;
          callback(extracted);
        })
        .catch(function () {
          fetchedDetailsCache[url] = {};
          callback({});
        });
      return;
    }

    callback({});
  }

  function renderCourseResponseHtml(course, extraDetails) {
    var catalog = getCatalog();
    var categoryMap = getCategoryMap(catalog.categories);
    var overview = buildOverviewText(course, extraDetails, categoryMap);
    var roles =
      extraDetails && Array.isArray(extraDetails.careerOpportunities)
        ? extraDetails.careerOpportunities
        : [];
    var url = String(course.detailsUrl || "").trim();

    var careerHtml;
    if (roles.length > 0) {
      careerHtml = '<ul class="rn-chat-career-list">';
      for (var i = 0; i < Math.min(roles.length, MAX_CAREER_ITEMS); i++) {
        careerHtml += "<li>" + escapeHtml(roles[i]) + "</li>";
      }
      careerHtml += "</ul>";
    } else {
      careerHtml = '<p class="rn-chat-overview">' + escapeHtml(CAREER_FALLBACK_MSG) + "</p>";
    }

    var html =
      '<div class="rn-chat-course">' +
        '<div class="rn-chat-course-title">' + escapeHtml(course.title) + "</div>" +
        '<div class="rn-chat-section-title">Course Overview</div>' +
        '<p class="rn-chat-overview">' + escapeHtml(overview) + "</p>" +
        '<div class="rn-chat-section-title">Career Opportunities</div>' +
        careerHtml +
        (url
          ? '<a class="rn-chat-details-btn" href="' + escapeHtml(url) + '">View Course Details</a>'
          : "") +
      "</div>";

    return html;
  }

  function buildWhatsAppUrl(text) {
    return "https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent(text);
  }

  function renderDisambiguationHtml(courses) {
    var catalog = getCatalog();
    var categoryMap = getCategoryMap(catalog.categories);

    // Check if there are duplicate titles (like TypeScript or Cloud Security)
    var titleCounts = {};
    for (var i = 0; i < courses.length; i++) {
      var tk = courses[i].title.toLowerCase();
      titleCounts[tk] = (titleCounts[tk] || 0) + 1;
    }

    var html =
      '<div class="rn-chat-course">' +
        '<p class="rn-chat-overview">I found multiple matching courses. Which course would you like to know about?</p>' +
        '<div class="rn-chat-choices">';

    for (i = 0; i < courses.length; i++) {
      var c = courses[i];
      var label = c.title;
      if (titleCounts[c.title.toLowerCase()] > 1 && categoryMap[c.category]) {
        label += " (" + categoryMap[c.category].title + ")";
      }
      html +=
        '<button type="button" class="rn-chat-choice-btn" data-rn-course-id="' +
        escapeHtml(c.id) +
        '">' +
        escapeHtml(label) +
        "</button>";
    }

    html += "</div></div>";
    return html;
  }

  function renderCategoriesHtml() {
    var catalog = getCatalog();
    var cats = catalog.categories;
    var total = catalog.courses.length;
    var html =
      '<div class="rn-chat-course">' +
        '<p class="rn-chat-overview">We currently offer <strong>' +
        escapeHtml(total) +
        " courses</strong> across " +
        escapeHtml(cats.length) +
        " categories:</p>" +
        '<ul class="rn-chat-cat-list">';
    for (var i = 0; i < cats.length; i++) {
      html += "<li>" + escapeHtml(cats[i].title) + "</li>";
    }
    html +=
      "</ul>" +
      '<p class="rn-chat-overview" style="margin-top:6px;">Type any course name (for example, Python, Java Full Stack, AI Video Generation, Data Science, or Salesforce) to view its overview and career opportunities.</p>' +
      "</div>";
    return html;
  }

  function ensureCourseDatalist() {
    var existing = document.getElementById("rnChatCourseOptions");
    if (existing) return existing;
    var dl = document.createElement("datalist");
    dl.id = "rnChatCourseOptions";
    var courses = getCatalog().courses;
    var seen = {};
    var opts = "";
    for (var i = 0; i < courses.length; i++) {
      var t = String(courses[i].title || "").trim();
      var k = t.toLowerCase();
      if (t && !seen[k]) {
        seen[k] = true;
        opts += '<option value="' + escapeHtml(t) + '"></option>';
      }
    }
    dl.innerHTML = opts;
    document.body.appendChild(dl);
    return dl;
  }

  function renderEnquiryFormHtml(prefillCourse) {
    ensureCourseDatalist();
    var formId = "rnEnq_" + Date.now() + "_" + Math.floor(Math.random() * 1000);
    return (
      '<div class="rn-chat-course" data-rn-enquiry-wrapper="' + formId + '">' +
        '<div class="rn-chat-course-title">Course Enquiry Form</div>' +
        '<p class="rn-chat-overview">Share your details below and our team will contact you with admission and course assistance.</p>' +
        '<form class="rn-chat-enquiry-form" data-rn-enquiry-form="true" novalidate>' +
          '<div class="rn-chat-field">' +
            '<label for="' + formId + '_name">Full Name *</label>' +
            '<input id="' + formId + '_name" name="fullName" type="text" maxlength="120" placeholder="Enter your full name" autocomplete="name" required />' +
          "</div>" +
          '<div class="rn-chat-field">' +
            '<label for="' + formId + '_mobile">Mobile Number *</label>' +
            '<input id="' + formId + '_mobile" name="mobile" type="tel" maxlength="15" placeholder="10-digit mobile number" autocomplete="tel" required />' +
          "</div>" +
          '<div class="rn-chat-field">' +
            '<label for="' + formId + '_email">Email Address *</label>' +
            '<input id="' + formId + '_email" name="email" type="email" maxlength="160" placeholder="you@example.com" autocomplete="email" required />' +
          "</div>" +
          '<div class="rn-chat-field">' +
            '<label for="' + formId + '_course">Interested Course *</label>' +
            '<input id="' + formId + '_course" name="interestedCourse" type="text" maxlength="160" list="rnChatCourseOptions" value="' + escapeHtml(prefillCourse || "") + '" placeholder="Search or type a course name" required />' +
          "</div>" +
          '<label class="rn-chat-consent">' +
            '<input type="checkbox" name="consentGiven" />' +
            '<span>I consent to Rohil NextGen storing my contact details and this chat conversation so the team can respond to my enquiry.</span>' +
          "</label>" +
          '<div class="rn-chat-form-err" data-rn-enquiry-err style="display:none;"></div>' +
          '<div class="rn-chat-btn-row">' +
            '<button type="submit" class="rn-chat-details-btn" style="margin-top:0;">Submit Enquiry</button>' +
            '<button type="button" class="rn-chat-details-btn rn-chat-btn-secondary" data-rn-cancel-enquiry="true" style="margin-top:0;">Cancel</button>' +
          "</div>" +
        "</form>" +
      "</div>"
    );
  }

  function renderWhatsAppAssistanceHtml(topic, userMessage) {
    var waText = userMessage
      ? "Hello Rohil NextGen, I would like assistance regarding: " + userMessage
      : "Hello Rohil NextGen, I would like more details about your courses and admissions.";
    return (
      '<div class="rn-chat-course">' +
        '<p class="rn-chat-overview">' + escapeHtml(topic) + "</p>" +
        '<div class="rn-chat-btn-row">' +
          '<button type="button" class="rn-chat-details-btn" data-rn-open-enquiry="true" style="margin-top:0;">Submit Enquiry</button>' +
          '<a class="rn-chat-details-btn rn-chat-btn-secondary" href="' +
          escapeHtml(buildWhatsAppUrl(waText)) +
          '" target="_blank" rel="noopener noreferrer" style="margin-top:0;">WhatsApp (' +
          escapeHtml(WHATSAPP_DISPLAY) +
          ")</a>" +
        "</div>" +
      "</div>"
    );
  }

  function tryResolveDisambiguationFollowUp(message) {
    if (!state.lastCandidates || state.lastCandidates.length === 0) return null;
    var trimmed = message.trim().toLowerCase();

    // Match numeric selection: "1", "2", "option 2", "#1"
    var numMatch = trimmed.match(/^(?:option|number|#)?\s*(\d+)$/);
    if (numMatch) {
      var idx = parseInt(numMatch[1], 10) - 1;
      if (idx >= 0 && idx < state.lastCandidates.length) {
        return state.lastCandidates[idx];
      }
    }

    // Match ordinals: "first", "second", "third", "last"
    var ordinals = { first: 0, second: 1, third: 2, fourth: 3, fifth: 4 };
    for (var ord in ordinals) {
      if (Object.prototype.hasOwnProperty.call(ordinals, ord)) {
        if (new RegExp("\\b" + ord + "\\b").test(trimmed)) {
          var oIdx = ordinals[ord];
          if (oIdx < state.lastCandidates.length) return state.lastCandidates[oIdx];
        }
      }
    }

    // Match by category keyword when duplicate titles exist (e.g., "full stack", "cyber")
    var catalog = getCatalog();
    var categoryMap = getCategoryMap(catalog.categories);
    var catMatches = state.lastCandidates.filter(function (c) {
      var cat = categoryMap[c.category];
      var catName = cat ? normalizeStrict(cat.title) : "";
      var titleNorm = normalizeStrict(c.title);
      var qNorm = normalizeStrict(trimmed);
      return qNorm.length >= 3 && (titleNorm === qNorm || (catName && catName.indexOf(qNorm) !== -1));
    });
    if (catMatches.length === 1) {
      return catMatches[0];
    }

    return null;
  }

  function detectIntent(rawMessage) {
    var msg = String(rawMessage || "").trim();
    var lower = msg.toLowerCase();
    var stripped = lower.replace(/[?!.,;:]/g, " ").replace(/\s+/g, " ").trim();

    if (/^(hi|hello|hey|hii+|hai|good\s+(morning|afternoon|evening)|namaste|vanakkam)\b/.test(stripped) && stripped.split(" ").length <= 4) {
      return "greeting";
    }
    if (/^(thanks|thank\s*you|thankyou|thx|ok\s*thanks|great\s*thanks)\b/.test(stripped)) {
      return "thanks";
    }
    if (/^(bye|goodbye|see\s+you|good\s+night|take\s+care)\b/.test(stripped)) {
      return "goodbye";
    }
    if (/^(courses|all\s+courses|show\s+(all\s+)?courses|list\s+(all\s+)?courses|course\s+list|categories|what\s+courses(\s+do\s+you\s+(have|offer))?|available\s+courses|browse\s+courses)$/.test(stripped)) {
      return "catalog";
    }
    if (/\b(enquiry|inquiry|callback|call\s+back|personal\s+assistance|talk\s+to\s+(staff|team|someone|counsellor|counselor)|speak\s+(to|with)\s+(staff|team|someone)|i\s+want\s+to\s+(join|enroll|apply)|admission\s+form|register\s+me|book\s+a?\s*call)\b/.test(stripped)) {
      return "enquiry_form";
    }
    if (/\b(fee|fees|cost|price|pricing|emi|installment|scholarship|discount|batch|batches|timing|timings|schedule|admission|admissions|enroll|enrollment|register|registration|join|apply|whatsapp|call|phone|contact|email|address|location|placement\s+guarantee|staff|counsellor|counselor)\b/.test(stripped)) {
      // Only treat as admission/contact if they are NOT clearly asking about a specific course name
      if (!/\b(tell me about|what is|explain|overview)\b/.test(stripped)) {
        return "assistance";
      }
      var quickCheck = findCoursesByMessage(msg);
      if (quickCheck.type === "none") {
        return "assistance";
      }
    }
    if (/^(what\s+(are\s+the\s+)?(career|job)\s+(opportunities|options|roles|prospects)|career\s+opportunities|job\s+opportunities|jobs|scope|tell\s+me\s+more|more\s+details|view\s+details|course\s+link|details)$/.test(stripped)) {
      return "followup_last";
    }

    return "course_query";
  }

  function appendMessage(chatMessages, html, sender, skipLog) {
    if (!skipLog) {
      recordConversation(sender, htmlToPlainText(html));
    }

    var msgDiv = document.createElement("div");
    msgDiv.className = "message " + sender;

    var contentDiv = document.createElement("div");
    contentDiv.className = "message-content";
    contentDiv.innerHTML = html;

    msgDiv.appendChild(contentDiv);

    // Keep typing indicator at the bottom if present
    var typing = document.getElementById("typingIndicator");
    if (typing && typing.parentNode === chatMessages) {
      chatMessages.insertBefore(msgDiv, typing);
    } else {
      chatMessages.appendChild(msgDiv);
    }

    setTimeout(function () {
      chatMessages.scrollTop = chatMessages.scrollHeight;
    }, 50);
  }

  function showEnquiryForm(chatMessages, typingIndicator, prefillCourse) {
    if (typingIndicator) typingIndicator.style.display = "none";
    var courseName = prefillCourse || (state.lastCourse ? state.lastCourse.title : "");
    appendMessage(
      chatMessages,
      renderEnquiryFormHtml(courseName),
      "bot",
      true
    );
    recordConversation("bot", "Displayed course enquiry form for visitor submission.");
  }

  function showCourse(chatMessages, typingIndicator, course) {
    state.lastCourse = course;
    state.lastCandidates = null;
    state.history.push(course.id);

    resolveCourseDetails(course, function (extra) {
      if (typingIndicator) typingIndicator.style.display = "none";
      appendMessage(chatMessages, renderCourseResponseHtml(course, extra), "bot");
    });
  }

  function respondToMessage(chatMessages, typingIndicator, rawMessage) {
    var message = String(rawMessage || "").trim();
    if (!message) return;

    // Hide legacy hardcoded courseList if present so only clean course responses show
    var legacyCourseList = document.getElementById("courseList");
    if (legacyCourseList) legacyCourseList.style.display = "none";

    // 1. Check if replying to a disambiguation prompt
    var resolvedChoice = tryResolveDisambiguationFollowUp(message);
    if (resolvedChoice) {
      showCourse(chatMessages, typingIndicator, resolvedChoice);
      return;
    }

    var intent = detectIntent(message);

    if (intent === "greeting") {
      if (typingIndicator) typingIndicator.style.display = "none";
      appendMessage(
        chatMessages,
        "Hello! Welcome to Rohil NextGen. Ask me about any course on our website (such as Python, Java Full Stack, AI Video Generation, Data Science, or Digital Marketing), or type <strong>courses</strong> to browse all categories.",
        "bot"
      );
      return;
    }

    if (intent === "thanks") {
      if (typingIndicator) typingIndicator.style.display = "none";
      appendMessage(
        chatMessages,
        "You're welcome! Feel free to ask about any other course anytime.",
        "bot"
      );
      return;
    }

    if (intent === "goodbye") {
      if (typingIndicator) typingIndicator.style.display = "none";
      appendMessage(
        chatMessages,
        "Goodbye! Reach out anytime if you'd like to explore our courses.",
        "bot"
      );
      return;
    }

    if (intent === "catalog") {
      state.lastCandidates = null;
      if (typingIndicator) typingIndicator.style.display = "none";
      appendMessage(chatMessages, renderCategoriesHtml(), "bot");
      return;
    }

    if (intent === "followup_last") {
      if (state.lastCourse) {
        showCourse(chatMessages, typingIndicator, state.lastCourse);
        return;
      }
      if (typingIndicator) typingIndicator.style.display = "none";
      appendMessage(
        chatMessages,
        "Please tell me which course you'd like to explore (for example, Python, Java, React, or Data Analytics).",
        "bot"
      );
      return;
    }

    if (intent === "enquiry_form") {
      showEnquiryForm(chatMessages, typingIndicator);
      return;
    }

    if (intent === "assistance") {
      if (typingIndicator) typingIndicator.style.display = "none";
      var lower = message.toLowerCase();
      var info =
        "For admission details, batch timings, fees, or personal assistance, you can submit an enquiry right here or contact our team at " +
        WHATSAPP_DISPLAY +
        " or " +
        CONTACT_EMAIL +
        ".";
      if (lower.indexOf("fee") !== -1 || lower.indexOf("cost") !== -1 || lower.indexOf("price") !== -1 || lower.indexOf("emi") !== -1) {
        info =
          "Course fee and EMI details are confirmed by our admission team based on your selected course. Submit an enquiry below or contact us at " +
          WHATSAPP_DISPLAY +
          " or " +
          CONTACT_EMAIL +
          ".";
      } else if (lower.indexOf("placement") !== -1) {
        info =
          "For current placement assistance details and hiring partner updates, submit an enquiry below or reach out to our team at " +
          WHATSAPP_DISPLAY +
          " or " +
          CONTACT_EMAIL +
          ".";
      }
      appendMessage(chatMessages, renderWhatsAppAssistanceHtml(info, message), "bot");
      return;
    }

    // Default: search course catalog
    var matchResult = findCoursesByMessage(message);

    if (matchResult.type === "exact" && matchResult.matches.length === 1) {
      showCourse(chatMessages, typingIndicator, matchResult.matches[0]);
      return;
    }

    if (matchResult.type === "ambiguous" && matchResult.matches.length > 1) {
      state.lastCandidates = matchResult.matches;
      if (typingIndicator) typingIndicator.style.display = "none";
      appendMessage(chatMessages, renderDisambiguationHtml(matchResult.matches), "bot");
      return;
    }

    // Unknown course
    state.lastCandidates = null;
    if (typingIndicator) typingIndicator.style.display = "none";
    appendMessage(chatMessages, escapeHtml(UNKNOWN_COURSE_MSG), "bot");
  }

  function handleSend(chatInput, chatMessages, typingIndicator) {
    var message = String(chatInput.value || "").trim();
    if (!message) return;

    appendMessage(chatMessages, escapeHtml(message), "user");
    chatInput.value = "";

    if (typingIndicator) {
      typingIndicator.style.display = "block";
      chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    setTimeout(function () {
      respondToMessage(chatMessages, typingIndicator, message);
    }, 350);
  }

  function initChatbotAssistant() {
    if (window.__rnCourseAssistantInit) return;

    var chatContainer = document.getElementById("chatContainer");
    var chatMessages = document.getElementById("chatMessages");
    var chatInput = document.getElementById("chatInput");
    var sendButton = document.getElementById("sendButton");
    var typingIndicator = document.getElementById("typingIndicator");

    if (!chatContainer || !chatMessages || !chatInput || !sendButton) return;
    window.__rnCourseAssistantInit = true;

    injectStyles();

    // Hide legacy hardcoded courseList immediately if present
    var legacyCourseList = document.getElementById("courseList");
    if (legacyCourseList) legacyCourseList.style.display = "none";

    // Capture-phase interception prevents legacy inline send/WhatsApp listeners
    // from firing duplicates or redirecting every message to WhatsApp.
    document.addEventListener(
      "click",
      function (e) {
        if (!e.target) return;

        var choiceBtn = e.target.closest(".rn-chat-choice-btn[data-rn-course-id]");
        if (choiceBtn) {
          e.preventDefault();
          e.stopImmediatePropagation();
          var cid = Number(choiceBtn.getAttribute("data-rn-course-id"));
          var courses = getCatalog().courses;
          var chosen = null;
          for (var i = 0; i < courses.length; i++) {
            if (Number(courses[i].id) === cid) {
              chosen = courses[i];
              break;
            }
          }
          if (chosen) {
            appendMessage(chatMessages, escapeHtml(chosen.title), "user");
            if (typingIndicator) typingIndicator.style.display = "block";
            setTimeout(function () {
              showCourse(chatMessages, typingIndicator, chosen);
            }, 250);
          }
          return;
        }

        if (e.target.closest("[data-rn-open-enquiry]")) {
          e.preventDefault();
          e.stopImmediatePropagation();
          showEnquiryForm(chatMessages, typingIndicator);
          return;
        }

        if (e.target.closest("[data-rn-cancel-enquiry]")) {
          e.preventDefault();
          e.stopImmediatePropagation();
          var wrap = e.target.closest("[data-rn-enquiry-wrapper]");
          if (wrap) {
            wrap.innerHTML = '<p class="rn-chat-overview">Enquiry form cancelled. Feel free to ask about any course anytime.</p>';
          }
          return;
        }

        if (e.target.closest("#sendButton")) {
          e.preventDefault();
          e.stopImmediatePropagation();
          handleSend(chatInput, chatMessages, typingIndicator);
          return;
        }

        // Intercept clicks on legacy hardcoded course items if ever revealed
        var legacyItem = e.target.closest("#courseList .course-item");
        if (legacyItem) {
          e.preventDefault();
          e.stopImmediatePropagation();
          var legacyKey = legacyItem.getAttribute("data-course") || "";
          if (legacyKey) {
            appendMessage(chatMessages, escapeHtml("Tell me about " + legacyKey), "user");
            if (typingIndicator) typingIndicator.style.display = "block";
            setTimeout(function () {
              respondToMessage(chatMessages, typingIndicator, legacyKey);
            }, 250);
          }
        }
      },
      true
    );

    document.addEventListener(
      "keydown",
      function (e) {
        if (e.target && e.target.id === "chatInput" && e.key === "Enter" && !e.shiftKey) {
          e.preventDefault();
          e.stopImmediatePropagation();
          handleSend(chatInput, chatMessages, typingIndicator);
        }
      },
      true
    );

    document.addEventListener(
      "submit",
      function (e) {
        var form = e.target && e.target.closest && e.target.closest('form[data-rn-enquiry-form="true"]');
        if (!form) return;
        e.preventDefault();
        e.stopImmediatePropagation();

        if (state.isSubmittingEnquiry) return;

        var errEl = form.querySelector("[data-rn-enquiry-err]");
        var submitBtn = form.querySelector('button[type="submit"]');
        function showFormError(msg) {
          if (!errEl) return;
          errEl.textContent = msg;
          errEl.style.display = "block";
        }
        if (errEl) {
          errEl.style.display = "none";
          errEl.textContent = "";
        }

        var fullName = String((form.fullName && form.fullName.value) || "").trim();
        var mobile = normalizeClientMobile(form.mobile && form.mobile.value);
        var email = String((form.email && form.email.value) || "").trim().toLowerCase();
        var interestedCourse = String((form.interestedCourse && form.interestedCourse.value) || "").trim();
        var consentGiven = !!(form.consentGiven && form.consentGiven.checked);

        if (!fullName || fullName.length < 2 || fullName.length > 120) {
          showFormError("Please enter your full name (2–120 characters).");
          return;
        }
        if (!/^\+?[0-9]{10,15}$/.test(mobile)) {
          showFormError("Please enter a valid mobile number (10–15 digits).");
          return;
        }
        if (!email || email.length > 160 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
          showFormError("Please enter a valid email address.");
          return;
        }
        if (!interestedCourse || interestedCourse.length < 2 || interestedCourse.length > 160) {
          showFormError("Please select or enter an interested course.");
          return;
        }
        if (!consentGiven) {
          showFormError("Please tick the consent box before submitting your details.");
          return;
        }

        var todayStr = buildTodayDateStr(new Date());
        var dedupeKey = buildLocalDedupeKey(email, mobile, interestedCourse, todayStr);
        var existingMap = getSubmittedDedupeMap();
        if (existingMap[dedupeKey]) {
          showFormError(
            "An enquiry with these details for this course was already submitted today (ID: " +
              existingMap[dedupeKey] +
              ")."
          );
          return;
        }

        state.isSubmittingEnquiry = true;
        var origBtnText = submitBtn ? submitBtn.textContent : "Submit Enquiry";
        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.textContent = "Submitting...";
        }

        var consentTimestamp = new Date().toISOString();
        var conversationSnapshot = state.conversation.slice(-MAX_CONVERSATION_LOG);

        loadEnquiryClient()
          .then(function (mod) {
            return mod.submitChatbotEnquiry({
              fullName: fullName,
              mobile: mobile,
              email: email,
              interestedCourse: interestedCourse,
              consentGiven: true,
              consentTimestamp: consentTimestamp,
              enquiryDate: todayStr,
              conversation: conversationSnapshot
            });
          })
          .then(function (saved) {
            saveSubmittedDedupe(dedupeKey, saved.enquiryId);
            var wrapper = form.closest("[data-rn-enquiry-wrapper]");
            var successHtml =
              '<div class="rn-chat-form-ok">' +
                "<strong>Thank you, " + escapeHtml(saved.fullName) + "!</strong><br>" +
                "Your enquiry has been submitted securely.<br>" +
                "<strong>Enquiry ID:</strong> " + escapeHtml(saved.enquiryId) + "<br>" +
                "<strong>Course:</strong> " + escapeHtml(saved.interestedCourse) + "<br>" +
                "Our team will contact you shortly. You can continue exploring courses here anytime." +
              "</div>";
            if (wrapper) {
              wrapper.innerHTML = successHtml;
            } else {
              appendMessage(chatMessages, successHtml, "bot", true);
            }
            recordConversation("bot", "Enquiry submitted successfully (ID: " + saved.enquiryId + ") for " + saved.interestedCourse + ".");
            chatMessages.scrollTop = chatMessages.scrollHeight;
          })
          .catch(function (err) {
            var code = err && err.code ? String(err.code) : "";
            if (code === "permission-denied") {
              showFormError("Unable to save your enquiry right now due to server permissions. Please contact us at " + WHATSAPP_DISPLAY + ".");
            } else if (err && err.isValidationError) {
              showFormError(err.message);
            } else {
              showFormError("Could not submit your enquiry. Please check your internet connection and try again.");
            }
            if (submitBtn) {
              submitBtn.disabled = false;
              submitBtn.textContent = origBtnText;
            }
          })
          .then(function () {
            state.isSubmittingEnquiry = false;
          });
      },
      true
    );

    document.addEventListener(
      "keypress",
      function (e) {
        if (e.target && e.target.id === "chatInput" && e.key === "Enter" && !e.shiftKey) {
          e.preventDefault();
          e.stopImmediatePropagation();
        }
      },
      true
    );
  }

  // Expose matching & rendering helpers for automated testing
  window.RohilChatbotAssistant = {
    init: initChatbotAssistant,
    findCourses: findCoursesByMessage,
    buildOverview: function (course) {
      var catalog = getCatalog();
      var extra = (window.ROHIL_CHATBOT_COURSE_DETAILS || {})[course.detailsUrl] || {};
      return buildOverviewText(course, extra, getCategoryMap(catalog.categories));
    },
    renderCourseHtml: renderCourseResponseHtml,
    extractSubjectQuery: extractSubjectQuery,
    constants: {
      UNKNOWN_COURSE_MSG: UNKNOWN_COURSE_MSG,
      CAREER_FALLBACK_MSG: CAREER_FALLBACK_MSG,
      WHATSAPP_DISPLAY: WHATSAPP_DISPLAY
    }
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initChatbotAssistant);
  } else {
    initChatbotAssistant();
  }
})(window, document);
