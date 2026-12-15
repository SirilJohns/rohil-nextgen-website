(function (window) {
  "use strict";

  window.ROHIL_ROADMAP_COURSE_DATA = {
    "slug": "software-testing",
    "courseName": "Software Testing",
    "title": "Software Testing Roadmap",
    "subtitle": "Master Manual QA, Bug Lifecycle, SQL Validation, Selenium & Playwright Automation, API Testing, and CI/CD.",
    "heroIcon": "fa-solid fa-check-double",
    "bannerImage": "banner images/software testing fundamentals.png",
    "bannerAlt": "Software Testing Roadmap banner illustrating automated QA testing, bug tracking, and verification metrics",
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
        "label": "Manual · Selenium · API · CI/CD"
      },
      {
        "icon": "fas fa-briefcase",
        "label": "QA Automation Prep"
      }
    ],
    "stages": [
      {
        "stage": 1,
        "shortTitle": "Software Quality & STLC Foundations",
        "stageHeading": "STAGE 1: SOFTWARE QUALITY & STLC FOUNDATIONS",
        "phase": "Beginner",
        "stageIcon": "fa-solid fa-check-double",
        "description": "Understand software quality assurance fundamentals, SDLC vs STLC phases, and core testing principles.",
        "techIcons": [
          {
            "name": "SDLC & STLC",
            "icon": "fa-solid fa-diagram-project"
          },
          {
            "name": "QA Principles",
            "icon": "fa-solid fa-check-double"
          },
          {
            "name": "Agile QA",
            "icon": "fa-solid fa-arrows-rotate"
          }
        ],
        "skills": [
          "Aligning QA activities cleanly across Agile SDLC and STLC phases",
          "Applying core testing principles (defect clustering, early testing, coverage)",
          "Distinguishing functional, regression, smoke, sanity, and UAT checks accurately"
        ],
        "projects": [
          {
            "title": "Sample App Test Strategy & STLC Plan",
            "summary": "Author a structured QA test plan defining entry/exit criteria, scope, and risk areas for an e-commerce app."
          }
        ],
        "topics": [
          {
            "title": "Quality Assurance Core Concepts",
            "subtopics": [
              "Verification vs Validation and Testing Pyramid overview",
              "Error, Defect/Bug, and Failure lifecycle in Agile Scrum teams",
              "Static reviews vs Dynamic functional & non-functional testing"
            ]
          },
          {
            "title": "Testing Levels & Types",
            "subtopics": [
              "Unit, Integration, System, and User Acceptance Testing (UAT)",
              "Smoke, Sanity, Regression, Usability, and Compatibility testing"
            ]
          }
        ]
      },
      {
        "stage": 2,
        "shortTitle": "Manual Testing, Test Cases & Jira",
        "stageHeading": "STAGE 2: MANUAL TESTING, TEST CASES & JIRA",
        "phase": "Fundamentals",
        "stageIcon": "fa-solid fa-clipboard-check",
        "description": "Author thorough test plans, apply boundary test techniques cleanly, and track defects rigorously in Jira.",
        "techIcons": [
          {
            "name": "Test Cases",
            "icon": "fa-solid fa-clipboard-check"
          },
          {
            "name": "Jira Bugs",
            "icon": "fa-solid fa-bug"
          },
          {
            "name": "RTM Matrix",
            "icon": "fa-solid fa-table"
          }
        ],
        "skills": [
          "Designing thorough test cases via Equivalence Partitioning & Boundary Value Analysis",
          "Writing reproducible defect reports with logs and severity/priority in Jira",
          "Maintaining Requirements Traceability Matrices (RTM) cleanly"
        ],
        "projects": [
          {
            "title": "E-Commerce Manual Suite & Jira Defect Log",
            "summary": "Execute manual test cases across signup, cart, and checkout, logging structured defects and an RTM."
          }
        ],
        "topics": [
          {
            "title": "Black-Box Test Design Techniques",
            "subtopics": [
              "Equivalence Partitioning, Boundary Value Analysis, and Decision Tables",
              "State Transition and Use-Case exploratory test charters",
              "Requirement Traceability Matrix (RTM) coverage"
            ]
          },
          {
            "title": "Defect Reporting & Jira Workflows",
            "subtopics": [
              "Writing clear reproducible steps, severity vs priority, and logs/screenshots",
              "Managing defect lifecycle (New -> Open -> Fixed -> Retest -> Closed) in Jira"
            ]
          }
        ]
      },
      {
        "stage": 3,
        "shortTitle": "DOM Inspection & SQL Database Validation",
        "stageHeading": "STAGE 3: DOM INSPECTION & SQL DATABASE VALIDATION",
        "phase": "Fundamentals",
        "stageIcon": "fa-solid fa-database",
        "description": "Inspect browser DOM elements accurately with XPath/CSS selectors and verify backend data state using SQL.",
        "techIcons": [
          {
            "name": "XPath & CSS",
            "icon": "fa-solid fa-code"
          },
          {
            "name": "DevTools",
            "icon": "fa-solid fa-globe"
          },
          {
            "name": "SQL Checks",
            "icon": "fa-solid fa-database"
          }
        ],
        "skills": [
          "Writing resilient CSS Selectors and relative XPath expressions in DevTools",
          "Inspecting Network requests, console logs, and local storage for root causes",
          "Writing SQL SELECT/JOIN queries to verify backend database state"
        ],
        "projects": [
          {
            "title": "DevTools Locator Pack & SQL Verification Lab",
            "summary": "Craft stable XPath/CSS locators for dynamic UI forms and validate order tables via SQL assertions."
          }
        ],
        "topics": [
          {
            "title": "Chrome DevTools & Resilient Locators",
            "subtopics": [
              "Inspecting DOM nodes, Network XHR responses, and Console errors",
              "Writing maintainable CSS Selectors and relative XPath axes cleanly"
            ]
          },
          {
            "title": "SQL Queries for Backend QA Verification",
            "subtopics": [
              "Verifying saved UI registrations and orders via SELECT/WHERE/JOIN",
              "Checking null constraints and rollback consistency"
            ]
          }
        ]
      },
      {
        "stage": 4,
        "shortTitle": "Programming Foundations for Automation",
        "stageHeading": "STAGE 4: PROGRAMMING FOUNDATIONS FOR AUTOMATION",
        "phase": "Intermediate",
        "stageIcon": "fa-brands fa-java",
        "description": "Build clean Core Java (or Python) programming and OOP skills tailored for scalable test automation frameworks.",
        "techIcons": [
          {
            "name": "Java / Python",
            "icon": "fa-brands fa-java"
          },
          {
            "name": "OOP Reuse",
            "icon": "fa-solid fa-cubes"
          },
          {
            "name": "Data Parsing",
            "icon": "fa-solid fa-file-code"
          }
        ],
        "skills": [
          "Writing clean Java or Python OOP classes and Collections for QA utilities",
          "Reading external JSON, Excel, and properties files cleanly for data-driven runs",
          "Structuring reusable helper libraries cleanly"
        ],
        "projects": [
          {
            "title": "Data-Driven Test Configuration Reader",
            "summary": "Build a reusable Java/Python utility reading test credentials and spreadsheet datasets cleanly."
          }
        ],
        "topics": [
          {
            "title": "Core Language, OOP & Collections",
            "subtopics": [
              "Conditionals, loops, strings, Lists/Maps, and Exception Handling",
              "Encapsulation, Inheritance, and Interfaces for clean test drivers"
            ]
          },
          {
            "title": "Test Data Utilities",
            "subtopics": [
              "Reading test fixtures cleanly from JSON, Properties, and Excel/CSV files"
            ]
          }
        ]
      },
      {
        "stage": 5,
        "shortTitle": "UI Test Automation (Selenium & Playwright)",
        "stageHeading": "STAGE 5: UI TEST AUTOMATION (SELENIUM & PLAYWRIGHT)",
        "phase": "Intermediate",
        "stageIcon": "fa-solid fa-robot",
        "description": "Automate complex browser workflows reliably without flaky sleeps using Selenium WebDriver, POM, and Playwright.",
        "techIcons": [
          {
            "name": "Selenium",
            "icon": "fa-solid fa-robot"
          },
          {
            "name": "Page Object Model",
            "icon": "fa-solid fa-layer-group"
          },
          {
            "name": "Playwright",
            "icon": "fa-solid fa-masks-theater"
          }
        ],
        "skills": [
          "Automating cross-browser flows using Selenium WebDriver explicit waits",
          "Architecting maintainable Page Object Model (POM) test suites",
          "Writing fast auto-waiting UI and network tests with Playwright"
        ],
        "projects": [
          {
            "title": "Page Object Model UI Regression Suite",
            "summary": "Automate login, search, filtering, and cart flows using Selenium POM and a parallel Playwright spec."
          }
        ],
        "topics": [
          {
            "title": "Selenium WebDriver & Synchronization",
            "subtopics": [
              "Browser drivers, forms, dropdowns, alerts, iframes, and window handles",
              "Eliminating flaky sleeps via Explicit & Fluent WebDriverWait",
              "Capturing failure screenshots automatically"
            ]
          },
          {
            "title": "Page Object Model (POM) & Modern Playwright",
            "subtopics": [
              "Structuring maintainable Page Classes cleanly separated from test assertions",
              "Auto-waiting, network interception, and fast parallel checks in Playwright"
            ]
          }
        ]
      },
      {
        "stage": 6,
        "shortTitle": "API, Performance & Mobile Testing",
        "stageHeading": "STAGE 6: API, PERFORMANCE & MOBILE TESTING",
        "phase": "Advanced",
        "stageIcon": "fa-solid fa-plug",
        "description": "Validate REST API contracts with Postman & RestAssured, check load behavior in JMeter, and explore Appium.",
        "techIcons": [
          {
            "name": "Postman",
            "icon": "fa-solid fa-paper-plane"
          },
          {
            "name": "RestAssured",
            "icon": "fa-solid fa-plug"
          },
          {
            "name": "JMeter Load",
            "icon": "fa-solid fa-gauge-high"
          }
        ],
        "skills": [
          "Testing REST status codes, schemas, and auth headers via Postman & RestAssured",
          "Simulating concurrent user loads cleanly with Apache JMeter",
          "Understanding Android/iOS mobile Appium testing workflows"
        ],
        "projects": [
          {
            "title": "RestAssured API Suite & JMeter Load Report",
            "summary": "Automate CRUD API assertions in RestAssured/Postman and benchmark throughput in JMeter."
          }
        ],
        "topics": [
          {
            "title": "REST API Testing (Postman & RestAssured)",
            "subtopics": [
              "Validating HTTP status codes, JSON schemas, headers, and Bearer auth",
              "Chaining API tokens cleanly inside Postman & RestAssured test suites"
            ]
          },
          {
            "title": "Performance Load & Mobile QA Overview",
            "subtopics": [
              "Simulating concurrent virtual users and response times in Apache JMeter",
              "Cross-device mobile inspection and Appium basics"
            ]
          }
        ]
      },
      {
        "stage": 7,
        "shortTitle": "TestNG Frameworks, Reports & CI/CD",
        "stageHeading": "STAGE 7: TESTNG FRAMEWORKS, REPORTS & CI/CD",
        "phase": "Practical Skills",
        "stageIcon": "fa-solid fa-infinity",
        "description": "Run parallel cross-browser regression suites in TestNG with rich HTML reports and automated Jenkins/GitHub CI.",
        "techIcons": [
          {
            "name": "TestNG",
            "icon": "fa-solid fa-vial"
          },
          {
            "name": "Allure Reports",
            "icon": "fa-solid fa-chart-bar"
          },
          {
            "name": "CI/CD Runs",
            "icon": "fa-solid fa-infinity"
          }
        ],
        "skills": [
          "Orchestrating parallel TestNG suites with retries and Allure HTML reports",
          "Integrating automated regression checks cleanly into GitHub Actions / Jenkins",
          "Enforcing automated quality gates before code merges"
        ],
        "projects": [
          {
            "title": "CI-Triggered Allure Regression Pipeline",
            "summary": "Run a parameterized TestNG Selenium + API suite automatically in CI with archived Allure reports."
          }
        ],
        "topics": [
          {
            "title": "TestNG Execution & Rich Reporting",
            "subtopics": [
              "Annotations, DataProviders, soft/hard assertions, and parallel XML suites",
              "Generating Allure / Extent HTML execution reports cleanly"
            ]
          },
          {
            "title": "Automated CI/CD Quality Gates",
            "subtopics": [
              "Running headless browser + API regression suites in GitHub Actions / Jenkins",
              "Versioning clean test repositories via Git"
            ]
          }
        ]
      },
      {
        "stage": 8,
        "shortTitle": "QA Automation Projects & Career Prep",
        "stageHeading": "STAGE 8: QA AUTOMATION PROJECTS & CAREER PREP",
        "phase": "Career Ready",
        "stageIcon": "fa-solid fa-briefcase",
        "description": "Publish hybrid UI + API automation frameworks and prepare thoroughly for Manual & SDET/Automation QA interviews.",
        "techIcons": [
          {
            "name": "POM Suite",
            "icon": "fa-solid fa-laptop-code"
          },
          {
            "name": "GitHub QA",
            "icon": "fa-brands fa-github"
          },
          {
            "name": "Interviews",
            "icon": "fa-solid fa-user-tie"
          }
        ],
        "skills": [
          "Designing hybrid UI + API automation frameworks from scratch",
          "Debugging flaky locators, race conditions, and backend mismatches quickly",
          "Succeeding in Manual QA, Automation Engineer, and SDET interviews"
        ],
        "projects": [
          {
            "title": "E-Commerce Hybrid Selenium + RestAssured Framework",
            "summary": "Complete POM automation suite combining UI tests, API setup/validation, SQL checks, Allure reports, and CI execution."
          },
          {
            "title": "Playwright Modern Web & API Test Suite",
            "summary": "Fast cross-browser Playwright regression repository verifying UI workflows, network mocks, and visual states."
          }
        ],
        "topics": [
          {
            "title": "E-Commerce Hybrid Selenium + RestAssured Framework",
            "subtopics": [
              "Page Object Model UI checkout suite + REST API smoke suite",
              "Data-driven CSV/JSON scenarios + automated CI HTML reports",
              "Complete Jira bug report & RTM test documentation package"
            ]
          },
          {
            "title": "QA & SDET Interview Preparation",
            "subtopics": [
              "Test scenario brainstorming, SQL queries, Selenium stale-element fixes, and API status cases",
              "Explaining framework architecture cleanly on resumes"
            ]
          }
        ]
      }
    ],
    "finalOutcome": {
      "title": "Full-Stack QA & Test Automation Engineer (SDET)",
      "summary": "Graduates can ensure software reliability end-to-end through structured manual test design, SQL verification, Postman/RestAssured API automation, Selenium/Playwright UI frameworks, and CI quality gates.",
      "capabilities": [
        "Author thorough test plans, BVA/EP test cases, RTM matrices, and clear Jira defect reports",
        "Inspect DOM/Network state in DevTools and validate persisted backend data with SQL",
        "Build maintainable Page Object Model UI suites using Selenium WebDriver and Playwright",
        "Automate REST API checks with Postman/RestAssured, run TestNG/Allure reports, and wire CI/CD gates"
      ],
      "careerRoles": [
        "Software Test Engineer (QA)",
        "Automation Test Engineer",
        "SDET",
        "API & Performance QA Engineer"
      ]
    }
  };
})(window);
