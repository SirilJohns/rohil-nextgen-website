(function (window) {
  "use strict";

  window.ROHIL_ROADMAP_COURSE_DATA = {
    "slug": "web-development",
    "courseName": "Web Development",
    "title": "Web Development Roadmap",
    "subtitle": "Learn to Design, Build, Optimize, and Launch Responsive Modern Websites from Scratch.",
    "heroIcon": "fa-solid fa-globe",
    "bannerImage": "New folder/web_application_development.webp",
    "bannerAlt": "Web Development Roadmap banner displaying HTML5, CSS3, JavaScript, and web application icons",
    "bannerPosition": "center center",
    "highlights": [
      {
        "icon": "fas fa-signal",
        "label": "Beginner to Advanced"
      },
      {
        "icon": "fas fa-route",
        "label": "8 Learning Stages"
      },
      {
        "icon": "fas fa-layer-group",
        "label": "HTML · CSS · JS · React · APIs"
      },
      {
        "icon": "fas fa-briefcase",
        "label": "Career Preparation"
      }
    ],
    "stages": [
      {
        "stage": 1,
        "shortTitle": "Internet & HTML5 Foundations",
        "stageHeading": "STAGE 1: INTERNET & HTML5 FOUNDATIONS",
        "phase": "Beginner",
        "stageIcon": "fa-brands fa-html5",
        "description": "Understand how browsers load websites and build clean, semantic, accessible HTML5 pages.",
        "techIcons": [
          {
            "name": "HTML5",
            "icon": "fa-brands fa-html5"
          },
          {
            "name": "Browsers & HTTP",
            "icon": "fa-solid fa-globe"
          },
          {
            "name": "Accessibility",
            "icon": "fa-solid fa-universal-access"
          }
        ],
        "skills": [
          "Structuring accessible semantic HTML5 documents and forms",
          "Understanding HTTP requests, status codes, and browser rendering",
          "Organizing clean assets and link hierarchies"
        ],
        "projects": [
          {
            "title": "Accessible Personal Bio & Resume Site",
            "summary": "Build a semantic HTML5 multi-section personal profile page with validated contact form fields and ARIA landmarks."
          }
        ],
        "topics": [
          {
            "title": "How the Web Works",
            "subtopics": [
              "DNS lookup, HTTP requests/responses, and hosting",
              "Document structure: DOCTYPE, head, and body",
              "DevTools DOM and Network panel basics"
            ]
          },
          {
            "title": "Semantic HTML5 & Forms",
            "subtopics": [
              "header, nav, main, article, section, and footer landmarks",
              "Accessible forms with labels, input types, and validation",
              "Responsive images, SVG icons, and tables"
            ]
          }
        ]
      },
      {
        "stage": 2,
        "shortTitle": "Modern CSS3 & Responsive Design",
        "stageHeading": "STAGE 2: MODERN CSS3 & RESPONSIVE DESIGN",
        "phase": "Fundamentals",
        "stageIcon": "fa-brands fa-css3-alt",
        "description": "Craft fluid layouts for mobile, tablet, and desktop screens using Flexbox, CSS Grid, and smooth animations.",
        "techIcons": [
          {
            "name": "CSS3",
            "icon": "fa-brands fa-css3-alt"
          },
          {
            "name": "Flexbox & Grid",
            "icon": "fa-solid fa-table-cells"
          },
          {
            "name": "Responsive",
            "icon": "fa-solid fa-mobile-screen-button"
          }
        ],
        "skills": [
          "Styling layouts cleanly with CSS3 Box Model, Flexbox, and Grid",
          "Building mobile-first breakpoints and reusable CSS custom properties",
          "Crafting smooth hover transitions and responsive typography"
        ],
        "projects": [
          {
            "title": "Responsive Restaurant & Showcase Site",
            "summary": "Design a responsive multi-device website using CSS Grid galleries, sticky navigation, and custom theme variables."
          }
        ],
        "topics": [
          {
            "title": "CSS Box Model & Custom Variables",
            "subtopics": [
              "Box sizing, margins, padding, specificity, and cascade",
              "Reusable color and font tokens with :root variables",
              "Web fonts, typography scale, and contrast"
            ]
          },
          {
            "title": "Flexbox, Grid & Media Queries",
            "subtopics": [
              "1D navigation & card alignment using Flexbox",
              "2D responsive page grids with CSS Grid auto-fit",
              "Mobile-first media queries and transitions"
            ]
          }
        ]
      },
      {
        "stage": 3,
        "shortTitle": "Interactive JavaScript",
        "stageHeading": "STAGE 3: INTERACTIVE JAVASCRIPT",
        "phase": "Intermediate",
        "stageIcon": "fa-brands fa-js",
        "description": "Add rich user interactivity, DOM manipulation, client storage, and dynamic API requests to websites.",
        "techIcons": [
          {
            "name": "JavaScript",
            "icon": "fa-brands fa-js"
          },
          {
            "name": "DOM Events",
            "icon": "fa-solid fa-bolt"
          },
          {
            "name": "Fetch & JSON",
            "icon": "fa-solid fa-plug"
          }
        ],
        "skills": [
          "Manipulating the DOM dynamically and delegating UI events",
          "Fetching API JSON cleanly and persisting client data in Web Storage",
          "Writing clean, bug-free interactive JavaScript modules"
        ],
        "projects": [
          {
            "title": "Interactive Filterable Product Catalog",
            "summary": "Build a dynamic catalog page with live search, category pills, wishlist storage, and modal previews."
          }
        ],
        "topics": [
          {
            "title": "Core JavaScript & DOM Manipulation",
            "subtopics": [
              "Variables, functions, arrays, and objects",
              "Event delegation, modals, tabs, and accordions",
              "Real-time form validation and error feedback"
            ]
          },
          {
            "title": "Async Fetch & Web Storage",
            "subtopics": [
              "Fetching live data with async/await and JSON",
              "Saving user preferences with localStorage",
              "Handling loading spinners and network errors"
            ]
          }
        ]
      },
      {
        "stage": 4,
        "shortTitle": "UI Frameworks & Modern Tooling",
        "stageHeading": "STAGE 4: UI FRAMEWORKS & MODERN TOOLING",
        "phase": "Intermediate",
        "stageIcon": "fa-brands fa-bootstrap",
        "description": "Speed up frontend builds using Bootstrap 5, Tailwind CSS, NPM scripts, and Git version control.",
        "techIcons": [
          {
            "name": "Bootstrap 5",
            "icon": "fa-brands fa-bootstrap"
          },
          {
            "name": "Tailwind CSS",
            "icon": "fa-solid fa-wind"
          },
          {
            "name": "Git & GitHub",
            "icon": "fa-brands fa-github"
          }
        ],
        "skills": [
          "Speeding up UI delivery using Bootstrap 5 and Tailwind CSS",
          "Bundling and managing packages cleanly with NPM and Vite",
          "Collaborating on code safely using Git and GitHub"
        ],
        "projects": [
          {
            "title": "Tailwind / Bootstrap SaaS Marketing UI",
            "summary": "Develop a modern multi-page UI using Tailwind utilities or Bootstrap components bundled through Vite."
          }
        ],
        "topics": [
          {
            "title": "Bootstrap 5 & Tailwind CSS",
            "subtopics": [
              "Rapid grids, utility classes, and responsive navbars",
              "Customizing themes without bloating styles",
              "Component consistency across breakpoints"
            ]
          },
          {
            "title": "NPM, Vite & Git Workflows",
            "subtopics": [
              "Installing packages and running dev/build scripts",
              "Git commits, branching, and GitHub collaboration",
              "Linting and formatting cleanly"
            ]
          }
        ]
      },
      {
        "stage": 5,
        "shortTitle": "React.js Frontend Development",
        "stageHeading": "STAGE 5: REACT.JS FRONTEND DEVELOPMENT",
        "phase": "React Framework",
        "stageIcon": "fa-brands fa-react",
        "description": "Build modern, component-driven Single Page Applications using React.js, Hooks, Routing, Forms, and API state management.",
        "techIcons": [
          {
            "name": "React.js",
            "icon": "fa-brands fa-react"
          },
          {
            "name": "Hooks & Context",
            "icon": "fa-solid fa-diagram-project"
          },
          {
            "name": "React Router",
            "icon": "fa-solid fa-route"
          }
        ],
        "skills": [
          "Structuring scalable Single Page Applications with reusable functional components and JSX",
          "Managing interactive UI state cleanly using Props, State, and React Hooks (useState, useEffect, useContext)",
          "Implementing multi-page navigation with React Router and shared Context API state management",
          "Integrating live REST APIs with Fetch/Axios and building validated user forms",
          "Shipping real-world React projects with clean event handling, conditional rendering, and keyed lists"
        ],
        "projects": [
          {
            "title": "Interactive React Task & Expense Tracker",
            "summary": "Build a stateful React dashboard featuring controlled forms with validation, dynamic filtering, lists with unique keys, and conditional UI states."
          },
          {
            "title": "Multi-Page React SPA with API & Context Store",
            "summary": "Develop a React Router application consuming live REST data via Fetch/Axios, with shared Context API state for user preferences and data caching."
          }
        ],
        "topics": [
          {
            "title": "React Introduction, Components & JSX",
            "subtopics": [
              "React Introduction: SPA architecture, Virtual DOM, and Vite + React project setup",
              "Components: Building modular functional components and composing UI hierarchies",
              "JSX: Embedding expressions, attributes, Fragments, and semantic markup rules"
            ]
          },
          {
            "title": "Props, State, Events & Dynamic Rendering",
            "subtopics": [
              "Props and State: Passing immutable props vs managing local interactive state",
              "Event Handling: Handling synthetic events (onClick, onChange, onSubmit) cleanly",
              "Conditional Rendering: Rendering loading, empty, error, and dynamic UI views",
              "Lists and Keys: Rendering dynamic arrays with map() and stable key props"
            ]
          },
          {
            "title": "React Hooks (useState, useEffect, useContext)",
            "subtopics": [
              "useState for interactive local state and functional state updates",
              "useEffect for data fetching, subscriptions, timers, and effect cleanup",
              "useContext for consuming shared application values without prop drilling"
            ]
          },
          {
            "title": "React Router, Forms & API Integration",
            "subtopics": [
              "React Router: BrowserRouter, Routes, Route, Link navigation, and dynamic params",
              "API Integration using Fetch/Axios: Async requests, headers, loading indicators, and error handling",
              "Forms and Validation: Controlled form inputs, custom validation feedback, and clean submission"
            ]
          },
          {
            "title": "Context API, State Management & React Projects",
            "subtopics": [
              "Context API: Creating Providers and sharing global theme, cart, or auth state",
              "State Management: Lifting state up, useReducer workflows, and predictable data flow",
              "React Projects: Building, debugging, and optimizing interactive React applications"
            ]
          }
        ]
      },
      {
        "stage": 6,
        "shortTitle": "Backend Integration & Auth Basics",
        "stageHeading": "STAGE 6: BACKEND INTEGRATION & AUTH BASICS",
        "phase": "Advanced",
        "stageIcon": "fa-solid fa-server",
        "description": "Connect HTML/JS and React frontend applications to Node/Express APIs, databases, contact handlers, and user authentication.",
        "techIcons": [
          {
            "name": "Node & Express",
            "icon": "fa-brands fa-node-js"
          },
          {
            "name": "Databases",
            "icon": "fa-solid fa-database"
          },
          {
            "name": "REST APIs",
            "icon": "fa-solid fa-cloud-arrow-up"
          }
        ],
        "skills": [
          "Connecting frontend forms and React SPAs to Node/Express REST endpoints",
          "Storing records in databases and understanding login session flows",
          "Handling API loading, empty, and error states gracefully"
        ],
        "projects": [
          {
            "title": "Full-Stack Enquiry & Booking Portal",
            "summary": "Connect a responsive frontend and React booking UI to an Express API endpoint with stored submissions."
          }
        ],
        "topics": [
          {
            "title": "REST Endpoints & Forms Backend",
            "subtopics": [
              "Building clean GET/POST JSON routes with Express",
              "Connecting PostgreSQL, MySQL, or MongoDB stores",
              "Handling form emails and spam protection"
            ]
          },
          {
            "title": "Sessions & User Login Flows",
            "subtopics": [
              "Hashing passwords and verifying credentials",
              "Token/cookie authentication for protected dashboards",
              "Role guards on API routes"
            ]
          }
        ]
      },
      {
        "stage": 7,
        "shortTitle": "Performance, SEO & Web Deployment",
        "stageHeading": "STAGE 7: PERFORMANCE, SEO & WEB DEPLOYMENT",
        "phase": "Practical Skills",
        "stageIcon": "fa-solid fa-gauge-high",
        "description": "Make sites fast, discoverable on Google, secure over HTTPS, and hosted cleanly on custom domains.",
        "techIcons": [
          {
            "name": "PageSpeed / CWV",
            "icon": "fa-solid fa-gauge-high"
          },
          {
            "name": "SEO Meta",
            "icon": "fa-solid fa-magnifying-glass"
          },
          {
            "name": "Netlify / Vercel",
            "icon": "fa-solid fa-rocket"
          }
        ],
        "skills": [
          "Improving Core Web Vitals (LCP, CLS, INP) and image optimization",
          "Implementing technical SEO metadata, canonical tags, and sitemaps",
          "Deploying fast static, React SPA, and full-stack sites on Netlify/Cloudflare"
        ],
        "projects": [
          {
            "title": "High-Lighthouse SEO Audit & Hosting Launch",
            "summary": "Optimize assets to WebP, configure canonical/OG tags, and deploy with verified PageSpeed checks."
          }
        ],
        "topics": [
          {
            "title": "Web Performance & Technical SEO",
            "subtopics": [
              "WebP/AVIF image sizing, lazy loading, and LCP optimization",
              "Canonical URLs, Open Graph, sitemaps, and robots.txt",
              "Structured headings and Lighthouse auditing"
            ]
          },
          {
            "title": "Cloudflare, Netlify & Hosting",
            "subtopics": [
              "Deploying static and React Vite builds continuously from Git",
              "Custom domains, SSL/TLS, SPA routing rewrites, and security headers",
              "Monitoring uptime and broken links"
            ]
          }
        ]
      },
      {
        "stage": 8,
        "shortTitle": "Portfolio Websites & Career Prep",
        "stageHeading": "STAGE 8: PORTFOLIO WEBSITES & CAREER PREP",
        "phase": "Career Ready",
        "stageIcon": "fa-solid fa-briefcase",
        "description": "Publish impressive live websites and React web applications while preparing cleanly for Web and Frontend Developer interviews.",
        "techIcons": [
          {
            "name": "Live Sites",
            "icon": "fa-solid fa-laptop-code"
          },
          {
            "name": "Resume",
            "icon": "fa-solid fa-file-lines"
          },
          {
            "name": "Interviews",
            "icon": "fa-solid fa-user-tie"
          }
        ],
        "skills": [
          "Shipping client-ready responsive websites and React web applications independently",
          "Maintaining clean cross-browser compatibility and accessibility",
          "Demonstrating live deployed HTML, JS, and React work cleanly in interviews"
        ],
        "projects": [
          {
            "title": "Responsive Business & SaaS Landing Sites",
            "summary": "Deliver two polished multi-page business websites tuned for mobile performance, accessibility, and SEO."
          },
          {
            "title": "Interactive React & Full-Stack Web App Capstone",
            "summary": "Complete React SPA web application combining responsive UI, Context/Hook state management, persistent backend API integration, and live cloud hosting."
          }
        ],
        "topics": [
          {
            "title": "Responsive Business & SaaS Landing Sites",
            "subtopics": [
              "Multi-page navigation, enquiry forms, and animations",
              "95+ Lighthouse mobile performance and accessibility",
              "Clean cross-browser compatibility"
            ]
          },
          {
            "title": "React Web App Capstone & Interviews",
            "subtopics": [
              "API-powered React dashboard or booking app deployed live",
              "HTML/CSS/JS and React coding challenges, Hooks, and layout debugging",
              "Portfolio presentation and developer resume tips"
            ]
          }
        ]
      }
    ],
    "finalOutcome": {
      "title": "Modern Frontend, React & Web Developer",
      "summary": "Learners can design, build, optimize, and deploy responsive, accessible, SEO-ready websites and interactive Single Page Applications using HTML5, CSS3, JavaScript, React.js, and backend REST APIs.",
      "capabilities": [
        "Craft responsive mobile-first layouts using semantic HTML5, CSS3, Flexbox, Grid, Tailwind, and Bootstrap",
        "Build dynamic browser features with modern JavaScript, DOM APIs, and async Fetch",
        "Develop scalable React.js applications with Components, JSX, Props/State, Hooks, React Router, Context API, Forms, and Fetch/Axios",
        "Connect UIs to REST backends and handle user sessions and form submissions cleanly",
        "Audit Core Web Vitals, technical SEO, and launch live sites on modern cloud hosts"
      ],
      "careerRoles": [
        "Web Developer",
        "Frontend Developer",
        "React Developer",
        "UI Developer",
        "Junior Full Stack Developer"
      ]
    }
  };
})(window);
