(function (window) {
  "use strict";

  window.ROHIL_ROADMAP_COURSE_DATA = {
    "slug": "ui-ux-design",
    "courseName": "UI/UX Design",
    "title": "UI/UX Design Roadmap",
    "subtitle": "Design Intuitive Digital Products with User Research, Wireframing, Figma Design Systems, and Usability Testing.",
    "heroIcon": "fa-solid fa-pen-ruler",
    "bannerImage": "courses_banner_images/ui_ux.webp",
    "bannerAlt": "UI/UX Design Roadmap banner showcasing interactive interface design and wireframe tools",
    "bannerPosition": "center 46%",
    "highlights": [
      {
        "icon": "fas fa-signal",
        "label": "Beginner to Advanced"
      },
      {
        "icon": "fas fa-route",
        "label": "7 Learning Stages"
      },
      {
        "icon": "fas fa-layer-group",
        "label": "UX Research · Figma · Systems"
      },
      {
        "icon": "fas fa-briefcase",
        "label": "Portfolio & Case Studies"
      }
    ],
    "stages": [
      {
        "stage": 1,
        "shortTitle": "Design Thinking & UX Foundations",
        "stageHeading": "STAGE 1: DESIGN THINKING & UX FOUNDATIONS",
        "phase": "Beginner",
        "stageIcon": "fa-solid fa-lightbulb",
        "description": "Understand human-centered design principles, problem framing, and how UX research differs from visual UI.",
        "techIcons": [
          {
            "name": "Design Thinking",
            "icon": "fa-solid fa-lightbulb"
          },
          {
            "name": "Empathy Maps",
            "icon": "fa-solid fa-users"
          },
          {
            "name": "UX Laws",
            "icon": "fa-solid fa-compass"
          }
        ],
        "skills": [
          "Framing human-centered problems using Double Diamond workflows",
          "Applying UX laws (Hick's, Fitts's, Jakob's) to interface decisions",
          "Synthesizing empathy maps, personas, and user journey pain points"
        ],
        "projects": [
          {
            "title": "UX Audit & User Journey Redesign Brief",
            "summary": "Analyze friction in an existing mobile service app and craft persona + journey map documentation."
          }
        ],
        "topics": [
          {
            "title": "Double Diamond & UX Roles",
            "subtopics": [
              "Empathize, Define, Ideate, Prototype, and Test stages",
              "UX Designer vs UI Designer vs Product Designer",
              "Applying Hick's Law, Fitts's Law, and Jakob's Law"
            ]
          },
          {
            "title": "User Personas & Journey Mapping",
            "subtopics": [
              "Creating evidence-based user personas",
              "Mapping end-to-end customer pain points and opportunities",
              "Crafting clear How-Might-We problem statements"
            ]
          }
        ]
      },
      {
        "stage": 2,
        "shortTitle": "User Research & Information Architecture",
        "stageHeading": "STAGE 2: USER RESEARCH & INFORMATION ARCHITECTURE",
        "phase": "Fundamentals",
        "stageIcon": "fa-solid fa-sitemap",
        "description": "Conduct qualitative interviews, analyze competitors, structure navigation hierarchies, and map user flows.",
        "techIcons": [
          {
            "name": "User Interviews",
            "icon": "fa-solid fa-comments"
          },
          {
            "name": "Card Sorting",
            "icon": "fa-solid fa-sitemap"
          },
          {
            "name": "User Flows",
            "icon": "fa-solid fa-diagram-project"
          }
        ],
        "skills": [
          "Planning and conducting structured user interviews cleanly",
          "Running open/closed card sorting to organize navigation hierarchies",
          "Mapping complete happy-path and edge-case user task flows"
        ],
        "projects": [
          {
            "title": "Research Synthesis & IA Flow Blueprint",
            "summary": "Conduct peer interviews, map card-sort results into a sitemap, and draw end-to-end onboarding task flows."
          }
        ],
        "topics": [
          {
            "title": "UX Research Methods",
            "subtopics": [
              "Writing unbiased interview scripts and surveys",
              "Synthesizing findings via affinity diagrams",
              "Competitive teardown benchmarking"
            ]
          },
          {
            "title": "Information Architecture & Task Flows",
            "subtopics": [
              "Open vs closed card sorting for intuitive menus",
              "Designing sitemaps and edge-case user task flows",
              "Reducing onboarding and checkout friction"
            ]
          }
        ]
      },
      {
        "stage": 3,
        "shortTitle": "Wireframing & Interaction Design",
        "stageHeading": "STAGE 3: WIREFRAMING & INTERACTION DESIGN",
        "phase": "Intermediate",
        "stageIcon": "fa-solid fa-pen-ruler",
        "description": "Translate flows rapidly into paper sketches, mid-fidelity wireframes, and clear interaction affordances.",
        "techIcons": [
          {
            "name": "Wireframes",
            "icon": "fa-solid fa-border-all"
          },
          {
            "name": "Interaction UX",
            "icon": "fa-solid fa-hand-pointer"
          },
          {
            "name": "UX Writing",
            "icon": "fa-solid fa-align-left"
          }
        ],
        "skills": [
          "Sketching rapid low-fidelity wireframes to validate structure early",
          "Designing clear error states, micro-interactions, and empty states",
          "Writing concise, action-oriented UX microcopy"
        ],
        "projects": [
          {
            "title": "Mid-Fidelity SaaS Workflow Wireframes",
            "summary": "Design responsive desktop and mobile wireframes covering checkout, filtering, and error-recovery flows."
          }
        ],
        "topics": [
          {
            "title": "Low-to-Mid Fidelity Wireframing",
            "subtopics": [
              "Rapid paper Crazy-8s sketching",
              "Structuring balanced digital wireframes cleanly",
              "Designing empty states, error messages, and loading skeletons"
            ]
          },
          {
            "title": "Micro-Interactions & UX Copy",
            "subtopics": [
              "Clear button affordances, feedback states, and tooltips",
              "Writing helpful microcopy and clear form labels",
              "Designing intuitive filter and search flows"
            ]
          }
        ]
      },
      {
        "stage": 4,
        "shortTitle": "Visual UI & Figma Design Systems",
        "stageHeading": "STAGE 4: VISUAL UI & FIGMA DESIGN SYSTEMS",
        "phase": "Intermediate",
        "stageIcon": "fa-brands fa-figma",
        "description": "Master typography, WCAG color contrast, 8pt spacing grids, Auto-Layout, and reusable Figma component libraries.",
        "techIcons": [
          {
            "name": "Figma",
            "icon": "fa-brands fa-figma"
          },
          {
            "name": "Design Systems",
            "icon": "fa-solid fa-cubes"
          },
          {
            "name": "Accessibility",
            "icon": "fa-solid fa-universal-access"
          }
        ],
        "skills": [
          "Applying typographic hierarchy, color contrast (WCAG), and 8pt spacing grids",
          "Building scalable Figma Auto-Layout components and token variables",
          "Maintaining reusable multi-brand design system libraries"
        ],
        "projects": [
          {
            "title": "Reusable Figma UI Kit & Component System",
            "summary": "Build a token-driven Figma library with Auto-Layout buttons, inputs, cards, modals, and WCAG-verified palettes."
          }
        ],
        "topics": [
          {
            "title": "UI Typography, Color & 8pt Grids",
            "subtopics": [
              "Establishing visual hierarchy and modular type scales",
              "Color palettes, semantic tokens, and 4.5:1 WCAG AA contrast",
              "Responsive 12-column web and 4-column mobile grids"
            ]
          },
          {
            "title": "Figma Auto-Layout, Variants & Tokens",
            "subtopics": [
              "Building responsive frames cleanly with nested Auto-Layout",
              "Component properties, interactive variants, and states",
              "Managing color, spacing, and typography variables cleanly"
            ]
          }
        ]
      },
      {
        "stage": 5,
        "shortTitle": "Interactive Prototyping & Usability Testing",
        "stageHeading": "STAGE 5: INTERACTIVE PROTOTYPING & USABILITY TESTING",
        "phase": "Advanced",
        "stageIcon": "fa-solid fa-play",
        "description": "Wire realistic clickable Figma prototypes with Smart Animate and validate designs directly with users.",
        "techIcons": [
          {
            "name": "Figma Prototype",
            "icon": "fa-brands fa-figma"
          },
          {
            "name": "Usability Tests",
            "icon": "fa-solid fa-clipboard-check"
          },
          {
            "name": "Heuristics",
            "icon": "fa-solid fa-magnifying-glass"
          }
        ],
        "skills": [
          "Linking interactive smart-animate Figma flows and overlays",
          "Facilitating moderated usability tests and capturing task success metrics",
          "Conducting Jakob Nielsen heuristic evaluations systematically"
        ],
        "projects": [
          {
            "title": "Usability-Tested Interactive App Prototype",
            "summary": "Build a clickable high-fidelity Figma prototype, run 5 usability test sessions, and iterate based on findings."
          }
        ],
        "topics": [
          {
            "title": "High-Fidelity Prototyping",
            "subtopics": [
              "Smart Animate micro-transitions, overlays, and sticky headers",
              "Interactive component states (toggles, tabs, dropdowns)",
              "Simulating end-to-end mobile/web product flows"
            ]
          },
          {
            "title": "Usability Testing & Heuristics",
            "subtopics": [
              "Running 5-user moderated usability sessions",
              "Evaluating products with Nielsen's 10 Usability Heuristics",
              "Turning test observations into prioritized UI iterations"
            ]
          }
        ]
      },
      {
        "stage": 6,
        "shortTitle": "Responsive Web, Mobile & Dev Handoff",
        "stageHeading": "STAGE 6: RESPONSIVE WEB, MOBILE & DEV HANDOFF",
        "phase": "Practical Skills",
        "stageIcon": "fa-solid fa-mobile-screen-button",
        "description": "Adapt interfaces cleanly across iOS, Android, and responsive web, and prepare organized files for developers.",
        "techIcons": [
          {
            "name": "iOS / Android HIG",
            "icon": "fa-solid fa-mobile-screen-button"
          },
          {
            "name": "Dev Handoff",
            "icon": "fa-solid fa-code"
          },
          {
            "name": "AI UI Tools",
            "icon": "fa-solid fa-wand-magic-sparkles"
          }
        ],
        "skills": [
          "Adapting layouts across iOS HIG, Material guidelines, and web breakpoints",
          "Preparing clean developer handoff specs, redlines, and SVG assets",
          "Accelerating ideation and copy exploration ethically with AI UI tools"
        ],
        "projects": [
          {
            "title": "Responsive Web + Mobile Dev Handoff Package",
            "summary": "Deliver inspected Figma frames across desktop/tablet/mobile with documented spacing tokens and interaction specs."
          }
        ],
        "topics": [
          {
            "title": "Platform Guidelines & Breakpoints",
            "subtopics": [
              "Apple Human Interface Guidelines vs Material Design 3",
              "Adapting desktop SaaS tables cleanly for mobile touch targets",
              "Using AI design assistants effectively for copy and ideation"
            ]
          },
          {
            "title": "Developer Handoff Best Practices",
            "subtopics": [
              "Annotating specs, states, and edge cases cleanly in Figma Dev Mode",
              "Exporting optimized SVG icons and WebP assets",
              "Collaborating smoothly in Agile engineering sprints"
            ]
          }
        ]
      },
      {
        "stage": 7,
        "shortTitle": "UX Case Studies & Career Prep",
        "stageHeading": "STAGE 7: UX CASE STUDIES & CAREER PREP",
        "phase": "Career Ready",
        "stageIcon": "fa-solid fa-briefcase",
        "description": "Author compelling problem-to-outcome UX case studies and prepare for portfolio reviews and whiteboard challenges.",
        "techIcons": [
          {
            "name": "Case Studies",
            "icon": "fa-solid fa-book-open"
          },
          {
            "name": "Portfolio",
            "icon": "fa-solid fa-palette"
          },
          {
            "name": "Interviews",
            "icon": "fa-solid fa-user-tie"
          }
        ],
        "skills": [
          "Crafting persuasive problem-to-impact UX case studies",
          "Defending design trade-offs clearly in portfolio walkthroughs",
          "Excelling in whiteboard and app-critique design interviews"
        ],
        "projects": [
          {
            "title": "2 End-to-End Product Case Studies",
            "summary": "Publish two comprehensive UX/UI case studies (e.g., EdTech portal & FinTech mobile app) showcasing research through final UI."
          },
          {
            "title": "Personal Design Portfolio & Critique Deck",
            "summary": "Curate a clean portfolio showcase with interactive Figma prototypes and presentation decks for hiring managers."
          }
        ],
        "topics": [
          {
            "title": "2 End-to-End Case Studies",
            "subtopics": [
              "Mobile App UX Redesign (Research -> Wireframes -> Tested Figma Prototype)",
              "Responsive SaaS Analytics Dashboard + Full Figma Design System",
              "Documenting problem statement, research insights, and measurable impact"
            ]
          },
          {
            "title": "Portfolio Review & Design Interviews",
            "subtopics": [
              "Publishing polished work on Behance, Dribbble, and personal site",
              "Practicing whiteboard design challenges and app critiques",
              "Structuring UX Designer resumes concisely"
            ]
          }
        ]
      }
    ],
    "finalOutcome": {
      "title": "Product-Focused UI/UX Designer",
      "summary": "Learners can take digital products from user research and information architecture through scalable Figma design systems, interactive prototyping, usability testing, and developer handoff.",
      "capabilities": [
        "Conduct qualitative user research, card sorting, journey mapping, and heuristic evaluations",
        "Design intuitive wireframes, task flows, and accessible WCAG-compliant visual interfaces",
        "Build Auto-Layout Figma design systems with reusable variants, tokens, and prototypes",
        "Present structured end-to-end UX case studies ready for product teams and interviews"
      ],
      "careerRoles": [
        "UI/UX Designer",
        "Product Designer",
        "Interaction Designer",
        "Figma Design Systems Specialist"
      ]
    }
  };
})(window);
