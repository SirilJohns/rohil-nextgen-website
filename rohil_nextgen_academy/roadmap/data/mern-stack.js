(function (window) {
  "use strict";

  window.ROHIL_ROADMAP_COURSE_DATA = {
    "slug": "mern-stack",
    "courseName": "MERN Stack Development",
    "title": "MERN Stack Development Roadmap",
    "subtitle": "Build Modern Full-Stack JavaScript Web Apps with MongoDB, Express.js, React, and Node.js.",
    "heroIcon": "fa-solid fa-layer-group",
    "bannerImage": "banner images/mern_stack.webp",
    "bannerAlt": "MERN Stack Development Roadmap banner featuring MongoDB and full-stack coding workstation",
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
        "label": "MongoDB · Express · React · Node"
      },
      {
        "icon": "fas fa-briefcase",
        "label": "Career Preparation"
      }
    ],
    "stages": [
      {
        "stage": 1,
        "shortTitle": "Web & Modern JavaScript",
        "stageHeading": "STAGE 1: WEB & MODERN JAVASCRIPT",
        "phase": "Beginner",
        "stageIcon": "fa-brands fa-js",
        "description": "Master HTML5, CSS3 Flexbox/Grid, modern ES6+ JavaScript, asynchronous Promises, and Git version control.",
        "techIcons": [
          {
            "name": "HTML5 & CSS3",
            "icon": "fa-brands fa-html5"
          },
          {
            "name": "JavaScript ES6+",
            "icon": "fa-brands fa-js"
          },
          {
            "name": "Git",
            "icon": "fa-brands fa-git-alt"
          }
        ],
        "skills": [
          "Building responsive layouts with semantic HTML5 and modern CSS3",
          "Writing clean ES6+ JavaScript, closures, and async/await flows",
          "Managing branches and commits cleanly with Git and GitHub"
        ],
        "projects": [
          {
            "title": "Interactive Movie & Weather Explorer",
            "summary": "Build an ES6+ vanilla web app fetching live API data with responsive Flexbox/Grid cards and debounced search."
          }
        ],
        "topics": [
          {
            "title": "HTML5 & Responsive CSS3",
            "subtopics": [
              "Semantic tags, Flexbox, CSS Grid, and mobile queries",
              "Tailwind / utility CSS styling basics",
              "Accessible form patterns"
            ]
          },
          {
            "title": "ES6+ JavaScript Mastery",
            "subtopics": [
              "let/const, destructuring, spread/rest, and arrow functions",
              "map, filter, reduce, and immutable data updates",
              "Closures, modules (import/export), and this binding"
            ]
          },
          {
            "title": "Async JS & Browser APIs",
            "subtopics": [
              "Call stack, Event Loop, and Promises",
              "async/await error handling with try/catch",
              "Fetch API, JSON, and LocalStorage"
            ]
          }
        ]
      },
      {
        "stage": 2,
        "shortTitle": "React.js Core",
        "stageHeading": "STAGE 2: REACT.JS CORE",
        "phase": "Fundamentals",
        "stageIcon": "fa-brands fa-react",
        "description": "Build component-driven reactive UIs with JSX, hooks, React Router, and controlled forms.",
        "techIcons": [
          {
            "name": "React",
            "icon": "fa-brands fa-react"
          },
          {
            "name": "Vite",
            "icon": "fa-solid fa-bolt"
          },
          {
            "name": "React Router",
            "icon": "fa-solid fa-route"
          }
        ],
        "skills": [
          "Composing reusable JSX components with props and React Hooks",
          "Managing form inputs and side effects cleanly in React",
          "Implementing multi-page SPA navigation with React Router"
        ],
        "projects": [
          {
            "title": "SPA Task & Habit Board in React",
            "summary": "Build a routed React application with component composition, persistent state hooks, and filterable views."
          }
        ],
        "topics": [
          {
            "title": "Components, JSX & Props",
            "subtopics": [
              "Setting up apps cleanly with Vite",
              "Functional components, JSX composition, and props",
              "Conditional rendering and keyed lists"
            ]
          },
          {
            "title": "React Hooks Essentials",
            "subtopics": [
              "Managing component state with useState",
              "Side effects and cleanup with useEffect",
              "Controlled inputs, form validation, and useRef"
            ]
          },
          {
            "title": "Client-Side Routing",
            "subtopics": [
              "Single Page App navigation using React Router",
              "Dynamic route params, nested layouts, and protected routes",
              "404 fallbacks and search query params"
            ]
          }
        ]
      },
      {
        "stage": 3,
        "shortTitle": "Advanced React & State Architecture",
        "stageHeading": "STAGE 3: ADVANCED REACT & STATE ARCHITECTURE",
        "phase": "Intermediate",
        "stageIcon": "fa-solid fa-diagram-project",
        "description": "Scale frontend state cleanly using Context API, Redux Toolkit, custom hooks, and render optimization.",
        "techIcons": [
          {
            "name": "Redux Toolkit",
            "icon": "fa-solid fa-cubes"
          },
          {
            "name": "Custom Hooks",
            "icon": "fa-solid fa-code"
          },
          {
            "name": "React Query",
            "icon": "fa-solid fa-arrows-rotate"
          }
        ],
        "skills": [
          "Managing shared application state with Redux Toolkit and React Query",
          "Writing custom hooks and preventing unnecessary re-renders",
          "Structuring scalable feature-based React folder architectures"
        ],
        "projects": [
          {
            "title": "Optimistic Kanban & Cart State App",
            "summary": "Develop a multi-view React interface backed by Redux Toolkit slices, cached queries, and custom hooks."
          }
        ],
        "topics": [
          {
            "title": "Global State with Context & Redux Toolkit",
            "subtopics": [
              "Avoiding prop drilling with Context Provider",
              "Slices, async thunks, and store setup in Redux Toolkit",
              "Handling loading, error, and optimistic UI states"
            ]
          },
          {
            "title": "Performance & Reusable Patterns",
            "subtopics": [
              "Extracting custom hooks (useDebounce, useFetch)",
              "React.memo, useMemo, useCallback, and code splitting",
              "Lazy route loading cleanly"
            ]
          }
        ]
      },
      {
        "stage": 4,
        "shortTitle": "Node.js & Express.js Backends",
        "stageHeading": "STAGE 4: NODE.JS & EXPRESS.JS BACKENDS",
        "phase": "Intermediate",
        "stageIcon": "fa-brands fa-node-js",
        "description": "Build structured REST APIs using Node.js modules, Express routing, custom middleware, and validation.",
        "techIcons": [
          {
            "name": "Node.js",
            "icon": "fa-brands fa-node-js"
          },
          {
            "name": "Express.js",
            "icon": "fa-solid fa-server"
          },
          {
            "name": "REST APIs",
            "icon": "fa-solid fa-plug"
          }
        ],
        "skills": [
          "Understanding the Node.js event loop and module architecture",
          "Designing RESTful Express routers, controllers, and error middleware",
          "Validating incoming request payloads consistently"
        ],
        "projects": [
          {
            "title": "Express REST API Service",
            "summary": "Create a structured Node/Express API server with custom validation middleware, logging, and modular routes."
          }
        ],
        "topics": [
          {
            "title": "Node.js Runtime Architecture",
            "subtopics": [
              "CommonJS vs ES Modules, npm scripts, and streams",
              "File system, path, events, and environment config",
              "Non-blocking asynchronous I/O model"
            ]
          },
          {
            "title": "Express Middleware & REST Routes",
            "subtopics": [
              "Express Router modular controllers and services",
              "CORS, Helmet, rate limiting, and custom error middleware",
              "Input schema validation with Zod or Joi"
            ]
          }
        ]
      },
      {
        "stage": 5,
        "shortTitle": "MongoDB & Mongoose ODM",
        "stageHeading": "STAGE 5: MONGODB & MONGOOSE ODM",
        "phase": "Database",
        "stageIcon": "fa-solid fa-database",
        "description": "Model flexible NoSQL document schemas, aggregation pipelines, and Mongoose queries on MongoDB Atlas.",
        "techIcons": [
          {
            "name": "MongoDB",
            "icon": "fa-solid fa-database"
          },
          {
            "name": "Mongoose",
            "icon": "fa-solid fa-link"
          },
          {
            "name": "Aggregation",
            "icon": "fa-solid fa-filter"
          }
        ],
        "skills": [
          "Designing document schemas and relationships in MongoDB",
          "Writing Mongoose models, hooks, and schema validation",
          "Building analytics queries with MongoDB aggregation pipelines"
        ],
        "projects": [
          {
            "title": "MongoDB Inventory & Analytics Engine",
            "summary": "Design indexed Mongoose collections and aggregation reports for sales totals, top categories, and stock alerts."
          }
        ],
        "topics": [
          {
            "title": "NoSQL Schema Design",
            "subtopics": [
              "Embedded documents vs ObjectId references",
              "CRUD queries, projection, sorting, and pagination",
              "Compound and text indexes in MongoDB Atlas"
            ]
          },
          {
            "title": "Mongoose & Aggregation Pipelines",
            "subtopics": [
              "Schemas, validators, pre-save hooks, and virtuals",
              "Populating referenced collections cleanly",
              "Analytics pipelines using $match, $group, and $lookup"
            ]
          }
        ]
      },
      {
        "stage": 6,
        "shortTitle": "Authentication, Security & Real-Time",
        "stageHeading": "STAGE 6: AUTHENTICATION, SECURITY & REAL-TIME",
        "phase": "Advanced",
        "stageIcon": "fa-solid fa-shield-halved",
        "description": "Implement JWT token auth, HttpOnly cookies, role-based access control, file uploads, and Socket.io live updates.",
        "techIcons": [
          {
            "name": "JWT Auth",
            "icon": "fa-solid fa-key"
          },
          {
            "name": "Bcrypt",
            "icon": "fa-solid fa-shield-halved"
          },
          {
            "name": "Socket.io",
            "icon": "fa-solid fa-comments"
          }
        ],
        "skills": [
          "Securing APIs with bcrypt hashing, JWT access/refresh tokens, and RBAC",
          "Handling media uploads safely and CORS/helmet hardening",
          "Implementing live notifications and chat using Socket.io"
        ],
        "projects": [
          {
            "title": "Authenticated Real-Time Notification Hub",
            "summary": "Add JWT login, protected role routes, and live Socket.io updates to a Node + MongoDB backend."
          }
        ],
        "topics": [
          {
            "title": "JWT & Role-Based Security",
            "subtopics": [
              "Hashing passwords cleanly with bcryptjs",
              "Issuing and verifying access/refresh JWT tokens",
              "Protecting Express routes and React role guards"
            ]
          },
          {
            "title": "Uploads & Real-Time Socket.io",
            "subtopics": [
              "Handling image uploads via Multer and Cloudinary",
              "Bi-directional Socket.io rooms for live notifications/chat",
              "Graceful disconnect and error recovery"
            ]
          }
        ]
      },
      {
        "stage": 7,
        "shortTitle": "Testing, Optimization & Deployment",
        "stageHeading": "STAGE 7: TESTING, OPTIMIZATION & DEPLOYMENT",
        "phase": "Practical Skills",
        "stageIcon": "fa-solid fa-rocket",
        "description": "Test API endpoints cleanly, optimize React bundles, and deploy full MERN applications online.",
        "techIcons": [
          {
            "name": "Postman",
            "icon": "fa-solid fa-paper-plane"
          },
          {
            "name": "Vercel",
            "icon": "fa-solid fa-cloud"
          },
          {
            "name": "GitHub",
            "icon": "fa-brands fa-github"
          }
        ],
        "skills": [
          "Testing API endpoints with Postman collections and Vitest/Jest",
          "Optimizing frontend Vite bundles and API response times",
          "Deploying MERN frontends and backends with environment secrets"
        ],
        "projects": [
          {
            "title": "Automated API Test & Deployment Pipeline",
            "summary": "Create a tested Postman/Vitest suite and deploy a connected React + Express + MongoDB app cleanly."
          }
        ],
        "topics": [
          {
            "title": "API & UI Verification",
            "subtopics": [
              "Writing Express integration checks with Jest/Supertest",
              "Postman automated test collections",
              "React bundle analysis and lazy rendering"
            ]
          },
          {
            "title": "Production Hosting",
            "subtopics": [
              "Deploying React client on Vercel / Netlify",
              "Hosting Node/Express API on Render / Railway + MongoDB Atlas",
              "CORS allowlists and environment secret safety"
            ]
          }
        ]
      },
      {
        "stage": 8,
        "shortTitle": "MERN Projects & Career Preparation",
        "stageHeading": "STAGE 8: MERN PROJECTS & CAREER PREPARATION",
        "phase": "Career Ready",
        "stageIcon": "fa-solid fa-briefcase",
        "description": "Ship full-stack MERN capstone projects and prepare for technical interviews on React, Node, Express, and MongoDB.",
        "techIcons": [
          {
            "name": "Full-Stack Apps",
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
          "Architecting end-to-end MERN applications with clean separation of concerns",
          "Debugging full-stack state, auth, and database bottlenecks",
          "Presenting live full-stack architecture in technical interviews"
        ],
        "projects": [
          {
            "title": "MERN E-Commerce Store & Admin Panel",
            "summary": "Full-stack storefront with product filtering, cart persistence, checkout orders, JWT auth, and admin analytics."
          },
          {
            "title": "Real-Time Team Chat & Project Workspace",
            "summary": "Collaborative task board and instant messaging app powered by React, Redux Toolkit, Node, MongoDB, and Socket.io."
          }
        ],
        "topics": [
          {
            "title": "MERN E-Commerce Store & Admin Panel",
            "subtopics": [
              "Product search, filters, Redux cart, orders, and JWT login",
              "MongoDB inventory management dashboard",
              "Deployed full-stack production store"
            ]
          },
          {
            "title": "Real-Time Team Chat / Task Workspace",
            "subtopics": [
              "Kanban task boards + Socket.io instant messaging",
              "Role-based team workspaces and live status badges",
              "Clean responsive mobile & desktop UI"
            ]
          },
          {
            "title": "MERN Interview Readiness",
            "subtopics": [
              "JavaScript event loop, React reconciliation, and Node streams questions",
              "MongoDB schema trade-offs and REST API design scenarios",
              "Portfolio walkthrough and resume polish"
            ]
          }
        ]
      }
    ],
    "finalOutcome": {
      "title": "Full-Stack MERN JavaScript Developer",
      "summary": "Graduates can engineer single-page React applications integrated with secure Node.js, Express.js, and MongoDB backends including real-time WebSocket workflows.",
      "capabilities": [
        "Build modular React SPAs using hooks, React Router, Redux Toolkit, and React Query",
        "Create scalable Express REST APIs backed by indexed MongoDB and Mongoose models",
        "Implement JWT authentication, role authorization, and real-time Socket.io features",
        "Test, optimize, and deploy production full-stack JavaScript applications"
      ],
      "careerRoles": [
        "MERN Stack Developer",
        "Full Stack JS Developer",
        "React Frontend Developer",
        "Node.js Backend Developer"
      ]
    }
  };
})(window);
