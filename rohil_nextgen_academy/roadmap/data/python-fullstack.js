(function (window) {
  "use strict";

  window.ROHIL_ROADMAP_COURSE_DATA = {
    "slug": "python-fullstack",
    "courseName": "Python Full Stack Development",
    "title": "Python Full Stack Development Roadmap",
    "subtitle": "Master Python, Modern Web UI, Django, FastAPI, Databases, and Cloud Deployment Step by Step.",
    "heroIcon": "fa-brands fa-python",
    "bannerImage": "banner images/django.webp",
    "bannerAlt": "Python Full Stack Development Roadmap banner with Python and Django full-stack icons",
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
        "label": "Python + Django Stack"
      },
      {
        "icon": "fas fa-briefcase",
        "label": "Career Preparation"
      }
    ],
    "stages": [
      {
        "stage": 1,
        "shortTitle": "Python & Coding Foundations",
        "stageHeading": "STAGE 1: PYTHON & CODING FOUNDATIONS",
        "phase": "Beginner",
        "stageIcon": "fa-brands fa-python",
        "description": "Start coding cleanly with Python syntax, problem-solving logic, data structures, and terminal tooling.",
        "techIcons": [
          {
            "name": "Python 3",
            "icon": "fa-brands fa-python"
          },
          {
            "name": "VS Code",
            "icon": "fa-solid fa-code"
          },
          {
            "name": "CLI Basics",
            "icon": "fa-solid fa-terminal"
          }
        ],
        "skills": [
          "Setting up isolated Python virtual environments cleanly",
          "Writing Pythonic control flow, comprehensions, and modular functions",
          "Manipulating lists, dictionaries, sets, and tuples effectively"
        ],
        "projects": [
          {
            "title": "CLI Expense & Task Tracker",
            "summary": "Build a menu-driven Python command-line utility that tracks categorized daily expenses and generates clean summaries."
          }
        ],
        "topics": [
          {
            "title": "Python Setup & Syntax",
            "subtopics": [
              "Installing Python 3 and virtual environments (venv)",
              "Indentation rules, variables, and dynamic typing",
              "Running scripts interactively and from terminal"
            ]
          },
          {
            "title": "Control Flow & Loops",
            "subtopics": [
              "Conditional branching (if/elif/else) and boolean logic",
              "for and while loops with range() and enumerate()",
              "List comprehensions and clean iteration"
            ]
          },
          {
            "title": "Core Data Structures",
            "subtopics": [
              "Lists, tuples, sets, and dictionaries",
              "String formatting, slicing, and parsing",
              "Choosing optimal collections for fast lookups"
            ]
          },
          {
            "title": "Functions & Modules",
            "subtopics": [
              "Parameters, *args/**kwargs, and lambda expressions",
              "Creating reusable Python modules and pip packages",
              "Error handling with try/except/finally"
            ]
          }
        ]
      },
      {
        "stage": 2,
        "shortTitle": "Web Frontend Foundations",
        "stageHeading": "STAGE 2: WEB FRONTEND FOUNDATIONS",
        "phase": "Frontend",
        "stageIcon": "fa-solid fa-globe",
        "description": "Build clean, mobile-friendly user interfaces with HTML5, CSS3, Bootstrap, and JavaScript.",
        "techIcons": [
          {
            "name": "HTML5",
            "icon": "fa-brands fa-html5"
          },
          {
            "name": "CSS3",
            "icon": "fa-brands fa-css3-alt"
          },
          {
            "name": "JavaScript",
            "icon": "fa-brands fa-js"
          }
        ],
        "skills": [
          "Authoring accessible HTML5 forms and responsive CSS3/Bootstrap layouts",
          "Handling client-side interactions with ES6+ JavaScript",
          "Fetching and rendering JSON payloads from backend endpoints"
        ],
        "projects": [
          {
            "title": "Interactive Course Explorer UI",
            "summary": "Create a responsive multi-device frontend with Bootstrap cards, search filtering, and async JavaScript rendering."
          }
        ],
        "topics": [
          {
            "title": "Semantic HTML5",
            "subtopics": [
              "Accessible landmarks, forms, and input validation",
              "Responsive tables and multimedia embedding",
              "SEO metadata and clean page hierarchy"
            ]
          },
          {
            "title": "Modern CSS3 & Bootstrap",
            "subtopics": [
              "Flexbox, CSS Grid, and responsive breakpoints",
              "Bootstrap 5 grid, navbars, modals, and cards",
              "Custom theming with CSS variables"
            ]
          },
          {
            "title": "JavaScript & Fetch API",
            "subtopics": [
              "DOM events, dynamic rendering, and client validation",
              "ES6 modules, async/await, and JSON payloads",
              "Connecting browser UI to Python REST APIs"
            ]
          }
        ]
      },
      {
        "stage": 3,
        "shortTitle": "Object-Oriented Python & Testing",
        "stageHeading": "STAGE 3: OBJECT-ORIENTED PYTHON & TESTING",
        "phase": "Fundamentals",
        "stageIcon": "fa-solid fa-cubes",
        "description": "Write maintainable, modular Python software using OOP, decorators, file I/O, and automated pytest checks.",
        "techIcons": [
          {
            "name": "Python OOP",
            "icon": "fa-solid fa-cubes"
          },
          {
            "name": "File & JSON I/O",
            "icon": "fa-solid fa-file-code"
          },
          {
            "name": "pytest",
            "icon": "fa-solid fa-vial"
          }
        ],
        "skills": [
          "Structuring maintainable OOP class hierarchies and dataclasses",
          "Using decorators, generators, and file/JSON parsers cleanly",
          "Writing automated unit tests and fixtures using pytest"
        ],
        "projects": [
          {
            "title": "Tested CSV/JSON Data Processor Package",
            "summary": "Develop an object-oriented file parsing library verified with isolated pytest suites and mock inputs."
          }
        ],
        "topics": [
          {
            "title": "Classes, Inheritance & Magic Methods",
            "subtopics": [
              "__init__, instance vs class attributes, and @property",
              "Inheritance, super(), and polymorphism",
              "Dataclasses and __str__/__repr__ conventions"
            ]
          },
          {
            "title": "Decorators & Generators",
            "subtopics": [
              "Closures and reusable function decorators",
              "Memory-efficient iterators and yield generators",
              "Context managers with the with statement"
            ]
          },
          {
            "title": "File Processing & Unit Testing",
            "subtopics": [
              "Reading and writing CSV, JSON, and text files",
              "Writing isolated unit tests using pytest",
              "Mocking external calls and fixtures"
            ]
          }
        ]
      },
      {
        "stage": 4,
        "shortTitle": "Relational Databases & SQL",
        "stageHeading": "STAGE 4: RELATIONAL DATABASES & SQL",
        "phase": "Database",
        "stageIcon": "fa-solid fa-database",
        "description": "Design normalized PostgreSQL and MySQL schemas and master SQL queries for full-stack Python backends.",
        "techIcons": [
          {
            "name": "PostgreSQL",
            "icon": "fa-solid fa-database"
          },
          {
            "name": "MySQL",
            "icon": "fa-solid fa-table"
          },
          {
            "name": "Schema Design",
            "icon": "fa-solid fa-diagram-project"
          }
        ],
        "skills": [
          "Designing normalized PostgreSQL and MySQL tables with constraints",
          "Writing JOINs, CTEs, subqueries, and indexed lookups",
          "Integrating relational queries safely into Python code"
        ],
        "projects": [
          {
            "title": "Analytics & Student Records DB Layer",
            "summary": "Design a multi-table PostgreSQL database with EXPLAIN-tuned queries and a Python query helper module."
          }
        ],
        "topics": [
          {
            "title": "SQL DDL & DML Operations",
            "subtopics": [
              "Creating schemas, keys, and constraints",
              "Inserting, updating, and querying normalized records",
              "Aggregations, GROUP BY, HAVING, and sorting"
            ]
          },
          {
            "title": "Joins, Subqueries & Indexing",
            "subtopics": [
              "INNER, LEFT, and multi-table joins",
              "Indexes and query EXPLAIN plans for performance",
              "Connecting Python using psycopg2 / mysqlclient"
            ]
          }
        ]
      },
      {
        "stage": 5,
        "shortTitle": "Django Full Stack Framework",
        "stageHeading": "STAGE 5: DJANGO FULL STACK FRAMEWORK",
        "phase": "Intermediate",
        "stageIcon": "fa-solid fa-layer-group",
        "description": "Build database-driven full-stack applications rapidly with Django MTV architecture, ORM, templates, and Auth.",
        "techIcons": [
          {
            "name": "Django",
            "icon": "fa-solid fa-layer-group"
          },
          {
            "name": "Django ORM",
            "icon": "fa-solid fa-database"
          },
          {
            "name": "Django Auth",
            "icon": "fa-solid fa-lock"
          }
        ],
        "skills": [
          "Building full-stack MTV web apps with Django views and templates",
          "Modeling relational data and queries with Django ORM and Admin",
          "Implementing CSRF-safe forms, user authentication, and role access"
        ],
        "projects": [
          {
            "title": "Django Role-Based Course Dashboard",
            "summary": "Create a full-stack Django portal featuring user registration, profile management, custom admin views, and PostgreSQL storage."
          }
        ],
        "topics": [
          {
            "title": "Django Project & App Structure",
            "subtopics": [
              "URL routing, function/class-based views, and settings",
              "Django Template Language (DTL), blocks, and static media",
              "Environment secrets with python-dotenv"
            ]
          },
          {
            "title": "Django ORM & Migrations",
            "subtopics": [
              "Models, ForeignKey/ManyToMany relations, and QuerySets",
              "makemigrations, migrate, and query optimization (select_related)",
              "Customizing Django Admin dashboards cleanly"
            ]
          },
          {
            "title": "Forms, Sessions & Authentication",
            "subtopics": [
              "ModelForms, CSRF protection, and flash messages",
              "User registration, login/logout, and role permissions",
              "Password reset and profile uploads"
            ]
          }
        ]
      },
      {
        "stage": 6,
        "shortTitle": "Django REST Framework & FastAPI",
        "stageHeading": "STAGE 6: DJANGO REST FRAMEWORK & FASTAPI",
        "phase": "Advanced",
        "stageIcon": "fa-solid fa-bolt",
        "description": "Design high-performance JSON APIs using DRF, FastAPI, Pydantic validation, Flask, and JWT security.",
        "techIcons": [
          {
            "name": "DRF",
            "icon": "fa-solid fa-plug"
          },
          {
            "name": "FastAPI",
            "icon": "fa-solid fa-bolt"
          },
          {
            "name": "JWT Security",
            "icon": "fa-solid fa-shield-halved"
          }
        ],
        "skills": [
          "Designing paginated, throttled REST APIs with Django REST Framework",
          "Building high-speed async endpoints with FastAPI and Pydantic",
          "Securing API routes with JWT authentication and Swagger specs"
        ],
        "projects": [
          {
            "title": "DRF + FastAPI Microservice Gateway",
            "summary": "Expose documented JWT-secured REST endpoints in DRF alongside a fast async FastAPI notification/reporting service."
          }
        ],
        "topics": [
          {
            "title": "Django REST Framework (DRF)",
            "subtopics": [
              "ModelSerializers, nested serializers, and ViewSets",
              "Pagination, filtering, searching, and throttling",
              "Token & SimpleJWT authentication for React/SPA frontends"
            ]
          },
          {
            "title": "FastAPI & Flask Microservices",
            "subtopics": [
              "Async Python APIs with FastAPI and Pydantic models",
              "Automatic interactive OpenAPI / Swagger docs",
              "Lightweight Flask routes, Blueprints, and SQLAlchemy basics"
            ]
          }
        ]
      },
      {
        "stage": 7,
        "shortTitle": "Async Workers, Docker & Deployment",
        "stageHeading": "STAGE 7: ASYNC WORKERS, DOCKER & DEPLOYMENT",
        "phase": "Practical Skills",
        "stageIcon": "fa-solid fa-cloud-arrow-up",
        "description": "Containerize and ship Python web applications reliably with Redis caching, Celery tasks, Git, and cloud hosting.",
        "techIcons": [
          {
            "name": "Git & GitHub",
            "icon": "fa-brands fa-github"
          },
          {
            "name": "Docker",
            "icon": "fa-brands fa-docker"
          },
          {
            "name": "Redis / Celery",
            "icon": "fa-solid fa-server"
          }
        ],
        "skills": [
          "Offloading long-running tasks using Celery and Redis queues",
          "Containerizing Django/FastAPI stacks with Docker and Gunicorn",
          "Managing Git workflows, CI checks, and cloud deployments"
        ],
        "projects": [
          {
            "title": "Dockerized Async Mail & Report Worker",
            "summary": "Containerize a Django + Redis + Celery stack that generates background PDF/CSV reports cleanly."
          }
        ],
        "topics": [
          {
            "title": "Caching & Background Tasks",
            "subtopics": [
              "Speeding responses using Redis caching",
              "Running async email/report jobs with Celery workers",
              "Serving media files safely in production"
            ]
          },
          {
            "title": "Docker & Cloud Hosting",
            "subtopics": [
              "Writing Dockerfiles for Django/Gunicorn + Nginx",
              "Managing Git workflows and CI test checks",
              "Deploying full-stack Python apps on Render or AWS EC2"
            ]
          }
        ]
      },
      {
        "stage": 8,
        "shortTitle": "Full Stack Projects & Career Prep",
        "stageHeading": "STAGE 8: FULL STACK PROJECTS & CAREER PREP",
        "phase": "Career Ready",
        "stageIcon": "fa-solid fa-briefcase",
        "description": "Deliver real-world Python web platforms and sharpen your portfolio, resume, and technical interview readiness.",
        "techIcons": [
          {
            "name": "Portfolio Apps",
            "icon": "fa-solid fa-laptop-code"
          },
          {
            "name": "Resume Prep",
            "icon": "fa-solid fa-file-lines"
          },
          {
            "name": "Interviews",
            "icon": "fa-solid fa-user-tie"
          }
        ],
        "skills": [
          "Shipping complete full-stack Python applications to cloud hosts",
          "Optimizing database queries and API reliability",
          "Solving Python, SQL, and Django interview scenarios confidently"
        ],
        "projects": [
          {
            "title": "Learning Management / Job Portal App",
            "summary": "Production-style platform with candidate profiles, job matching, application tracking, and email workflows."
          },
          {
            "title": "DRF E-Commerce Storefront & API",
            "summary": "Complete product catalog, cart, order lifecycle, and payment-ready backend with responsive frontend integration."
          }
        ],
        "topics": [
          {
            "title": "Learning Management / Job Portal App",
            "subtopics": [
              "Role-based student/employer dashboards with Django & PostgreSQL",
              "Search, applications workflow, and email notifications",
              "Automated tests and clean responsive layout"
            ]
          },
          {
            "title": "E-Commerce API & Storefront",
            "subtopics": [
              "Product catalog, cart sessions, checkout orders, and inventory tracking",
              "RESTful endpoints with DRF + Fetch/Bootstrap frontend",
              "Live deployment with seeded showcase data"
            ]
          },
          {
            "title": "Python Full Stack Interview Preparation",
            "subtopics": [
              "Python internals, GIL, OOP, SQL joins, and Django ORM challenges",
              "Structuring GitHub repositories and ATS developer resumes",
              "System walkthroughs and mock HR/technical interviews"
            ]
          }
        ]
      }
    ],
    "finalOutcome": {
      "title": "Production-Ready Python Full Stack Engineer",
      "summary": "Students can build, test, containerize, and deploy complete web applications using Python, Django, Django REST Framework, FastAPI, PostgreSQL, Redis, and responsive web frontends.",
      "capabilities": [
        "Write clean, object-oriented, pytest-verified Python modules and data utilities",
        "Develop full-stack Django applications with authentication, ORM, and Admin workflows",
        "Design documented REST APIs with DRF, FastAPI, Pydantic, and JWT security",
        "Package and deploy scalable Python stacks using Docker, Redis, and cloud platforms"
      ],
      "careerRoles": [
        "Python Full Stack Developer",
        "Django Backend Developer",
        "FastAPI Engineer",
        "Python Software Developer"
      ]
    }
  };
})(window);
