(function (window) {
  "use strict";

  window.ROHIL_ROADMAP_COURSE_DATA = {
    "slug": "salesforce-development",
    "courseName": "Salesforce Development",
    "title": "Salesforce Development Roadmap",
    "subtitle": "Master CRM Administration, Declarative Flows, Apex Programming, SOQL, Lightning Web Components, and SFDX.",
    "heroIcon": "fa-brands fa-salesforce",
    "bannerImage": "courses_banner_images/salesforce_development.webp",
    "bannerAlt": "Salesforce Development Roadmap banner highlighting Salesforce CRM cloud and apex code workflows",
    "bannerPosition": "center 55%",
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
        "label": "Admin · Flow · Apex · LWC"
      },
      {
        "icon": "fas fa-briefcase",
        "label": "CRM Developer Prep"
      }
    ],
    "stages": [
      {
        "stage": 1,
        "shortTitle": "CRM & Salesforce Admin Foundations",
        "stageHeading": "STAGE 1: CRM & SALESFORCE ADMIN FOUNDATIONS",
        "phase": "Beginner",
        "stageIcon": "fa-brands fa-salesforce",
        "description": "Understand multi-tenant CRM architecture, standard/custom objects, fields, relationships, and Lightning App Builder.",
        "techIcons": [
          {
            "name": "Salesforce CRM",
            "icon": "fa-brands fa-salesforce"
          },
          {
            "name": "Data Model",
            "icon": "fa-solid fa-database"
          },
          {
            "name": "Lightning UI",
            "icon": "fa-solid fa-bolt"
          }
        ],
        "skills": [
          "Navigating standard vs custom objects, lookup/master-detail schemas cleanly",
          "Configuring Lightning App Builder pages, list views, and reports",
          "Importing and deduplicating CRM records safely with Data Loader"
        ],
        "projects": [
          {
            "title": "Custom Academy & Sales CRM Data Model",
            "summary": "Configure custom Salesforce objects, lookup relationships, Lightning record pages, and executive reports."
          }
        ],
        "topics": [
          {
            "title": "Salesforce Multi-Tenant CRM & Objects",
            "subtopics": [
              "Accounts, Contacts, Leads, Opportunities, and Cases lifecycle",
              "Creating Custom Objects, Fields, Picklists, and Formula Fields",
              "Lookup vs Master-Detail vs Junction (M:N) relationships"
            ]
          },
          {
            "title": "Lightning Pages, Reports & Data Import",
            "subtopics": [
              "Customizing Record Pages with Lightning App Builder",
              "Reports, Dashboards, and bulk imports with Data Loader"
            ]
          }
        ]
      },
      {
        "stage": 2,
        "shortTitle": "Security, Sharing & Declarative Flows",
        "stageHeading": "STAGE 2: SECURITY, SHARING & DECLARATIVE FLOWS",
        "phase": "Fundamentals",
        "stageIcon": "fa-solid fa-shield-halved",
        "description": "Control enterprise record visibility cleanly and automate complex business processes declaratively with Flows.",
        "techIcons": [
          {
            "name": "Profiles & Roles",
            "icon": "fa-solid fa-user-lock"
          },
          {
            "name": "Salesforce Flow",
            "icon": "fa-solid fa-diagram-project"
          },
          {
            "name": "Approval Rules",
            "icon": "fa-solid fa-check-double"
          }
        ],
        "skills": [
          "Enforcing Profiles, Permission Sets, OWD, and Role Hierarchy sharing",
          "Building validation rules and formulas to preserve clean CRM data",
          "Automating record-triggered and screen business processes in Salesforce Flow"
        ],
        "projects": [
          {
            "title": "Automated Deal Approval & Security Setup",
            "summary": "Implement least-privilege Permission Sets, validation rules, and Record-Triggered Flows for lead routing."
          }
        ],
        "topics": [
          {
            "title": "Object, Field & Record-Level Security",
            "subtopics": [
              "Profiles vs Permission Sets & Permission Set Groups",
              "OWD defaults, Role Hierarchy, Sharing Rules, and Field-Level Security"
            ]
          },
          {
            "title": "Validation Rules & Flow Builder",
            "subtopics": [
              "Record-Triggered, Screen, and Scheduled Salesforce Flows",
              "Approval Processes and choosing declarative Flow vs Apex code"
            ]
          }
        ]
      },
      {
        "stage": 3,
        "shortTitle": "Apex Programming, SOQL & Triggers",
        "stageHeading": "STAGE 3: APEX PROGRAMMING, SOQL & TRIGGERS",
        "phase": "Intermediate",
        "stageIcon": "fa-solid fa-code",
        "description": "Write bulkified Apex server logic, database queries using SOQL/SOSL, and clean trigger handler frameworks.",
        "techIcons": [
          {
            "name": "Apex OOP",
            "icon": "fa-solid fa-code"
          },
          {
            "name": "SOQL / SOSL",
            "icon": "fa-solid fa-database"
          },
          {
            "name": "Triggers",
            "icon": "fa-solid fa-bolt"
          }
        ],
        "skills": [
          "Writing governor-limit-safe Apex classes, Lists, Sets, and Maps",
          "Authoring selective SOQL/SOSL queries with relationship traversals",
          "Building bulkified before/after Apex triggers cleanly without SOQL in loops"
        ],
        "projects": [
          {
            "title": "Bulkified Apex Trigger & Handler Framework",
            "summary": "Write a clean trigger handler framework automating invoice rollups cleanly under Salesforce governor limits."
          }
        ],
        "topics": [
          {
            "title": "Apex Syntax, Collections & Governor Limits",
            "subtopics": [
              "Classes, interfaces, Lists, Sets, and Maps in Apex",
              "Why multi-tenant Governor Limits enforce bulkified coding",
              "DML operations (insert/update/upsert) and Database.SaveResult"
            ]
          },
          {
            "title": "SOQL, SOSL & Bulkified Triggers",
            "subtopics": [
              "Parent-to-child & child-to-parent SOQL relationship queries",
              "Never putting SOQL or DML inside for loops",
              "Trigger contexts (before/after) and one-trigger-per-object handler pattern"
            ]
          }
        ]
      },
      {
        "stage": 4,
        "shortTitle": "Asynchronous Apex & External Integrations",
        "stageHeading": "STAGE 4: ASYNCHRONOUS APEX & EXTERNAL INTEGRATIONS",
        "phase": "Advanced",
        "stageIcon": "fa-solid fa-plug",
        "description": "Process high-volume records asynchronously and integrate Salesforce cleanly with external REST APIs.",
        "techIcons": [
          {
            "name": "Batch / Queueable",
            "icon": "fa-solid fa-gears"
          },
          {
            "name": "REST Callouts",
            "icon": "fa-solid fa-plug"
          },
          {
            "name": "Platform Events",
            "icon": "fa-solid fa-envelope"
          }
        ],
        "skills": [
          "Processing large record volumes via Batch, Queueable, and Schedulable Apex",
          "Calling external REST APIs securely using Named Credentials",
          "Publishing and subscribing to decoupled Platform Events cleanly"
        ],
        "projects": [
          {
            "title": "External ERP REST Sync via Queueable Apex",
            "summary": "Build an async Queueable Apex integration syncing CRM orders to an external REST endpoint cleanly."
          }
        ],
        "topics": [
          {
            "title": "Async Apex Patterns",
            "subtopics": [
              "Batchable (Database.Batchable), Queueable chaining, Future, and Schedulable",
              "Monitoring Apex Jobs and handling partial batch failures cleanly"
            ]
          },
          {
            "title": "REST Callouts, Named Credentials & Events",
            "subtopics": [
              "Making secure HTTP REST callouts with Named Credentials",
              "Exposing custom @RestResource Apex endpoints and Platform Events"
            ]
          }
        ]
      },
      {
        "stage": 5,
        "shortTitle": "Lightning Web Components (LWC)",
        "stageHeading": "STAGE 5: LIGHTNING WEB COMPONENTS (LWC)",
        "phase": "Advanced",
        "stageIcon": "fa-brands fa-js",
        "description": "Build fast, reactive modern Salesforce UI components using ES6+ JavaScript, SLDS, @wire, and Apex.",
        "techIcons": [
          {
            "name": "LWC",
            "icon": "fa-brands fa-js"
          },
          {
            "name": "SLDS UI",
            "icon": "fa-solid fa-palette"
          },
          {
            "name": "@wire & LDS",
            "icon": "fa-solid fa-link"
          }
        ],
        "skills": [
          "Building modular Lightning Web Components (LWC) with SLDS styling",
          "Wiring reactive UI data via @wire, Lightning Data Service, and Apex",
          "Communicating cleanly across components using CustomEvents and LMS"
        ],
        "projects": [
          {
            "title": "Interactive LWC Order Filter & Console Widget",
            "summary": "Build an SLDS-styled LWC dashboard fetching live SOQL records and updating records dynamically."
          }
        ],
        "topics": [
          {
            "title": "LWC Structure, Decorators & SLDS",
            "subtopics": [
              "HTML templates, JS controller classes, and metadata XML targets",
              "Reactive properties, @api public properties, and @wire data binding",
              "Salesforce Lightning Design System (SLDS) cards, datatables, and modals"
            ]
          },
          {
            "title": "Apex Calls, Events & Lightning Data Service",
            "subtopics": [
              "Imperative vs wired @AuraEnabled(cacheable=true) Apex methods",
              "Parent-child CustomEvent communication and Lightning Message Service",
              "Zero-Apex CRUD using Lightning Data Service (LDS)"
            ]
          }
        ]
      },
      {
        "stage": 6,
        "shortTitle": "Apex Testing, SFDX CLI & CI Deployment",
        "stageHeading": "STAGE 6: APEX TESTING, SFDX CLI & CI DEPLOYMENT",
        "phase": "Practical Skills",
        "stageIcon": "fa-solid fa-vial",
        "description": "Meet 75%+ production Apex coverage requirements with isolated unit tests and deploy cleanly via SFDX CLI.",
        "techIcons": [
          {
            "name": "Apex Tests",
            "icon": "fa-solid fa-vial"
          },
          {
            "name": "VS Code + SFDX",
            "icon": "fa-solid fa-terminal"
          },
          {
            "name": "Sandboxes",
            "icon": "fa-solid fa-box-open"
          }
        ],
        "skills": [
          "Writing comprehensive Apex unit tests using TestDataFactory and HttpCalloutMock",
          "Achieving high code coverage cleanly with meaningful assertions",
          "Managing source-driven SFDX CLI, VS Code, and Git sandbox deployments"
        ],
        "projects": [
          {
            "title": "SFDX Source-Tracked App with >90% Test Suite",
            "summary": "Verify all triggers and REST callouts using mocks and deploy cleanly via SFDX CLI across sandboxes."
          }
        ],
        "topics": [
          {
            "title": "Apex Unit Tests & Mock Callouts",
            "subtopics": [
              "@isTest factories, Test.startTest()/stopTest(), and System.runAs security checks",
              "Mocking external HTTP REST callouts via HttpCalloutMock"
            ]
          },
          {
            "title": "VS Code SFDX CLI & Git Source Tracking",
            "subtopics": [
              "Retrieving/deploying metadata cleanly via Salesforce CLI (sf)",
              "Developer/Partial Sandboxes, Change Sets, and Git-backed CI"
            ]
          }
        ]
      },
      {
        "stage": 7,
        "shortTitle": "Salesforce CRM Projects & Career Prep",
        "stageHeading": "STAGE 7: SALESFORCE CRM PROJECTS & CAREER PREP",
        "phase": "Career Ready",
        "stageIcon": "fa-solid fa-briefcase",
        "description": "Build end-to-end Apex + Flow + LWC solutions and prepare cleanly for Platform Developer I & Admin interviews.",
        "techIcons": [
          {
            "name": "CRM App",
            "icon": "fa-brands fa-salesforce"
          },
          {
            "name": "GitHub SFDX",
            "icon": "fa-brands fa-github"
          },
          {
            "name": "Interviews",
            "icon": "fa-solid fa-user-tie"
          }
        ],
        "skills": [
          "Combining declarative Flow with custom Apex and LWC cleanly",
          "Respecting Salesforce multi-tenant security and governor limits in every build",
          "Preparing confidently for Salesforce Platform Developer I & technical interviews"
        ],
        "projects": [
          {
            "title": "Service Operations & LWC Order Dashboard",
            "summary": "Full Salesforce CRM solution pairing Flows, bulkified Apex triggers, external REST sync, and custom LWC workspaces."
          },
          {
            "title": "Multi-Object Customer Portal Extension",
            "summary": "End-to-end SFDX-managed CRM app complete with Permission Sets, Batch jobs, and tested LWC components."
          }
        ],
        "topics": [
          {
            "title": "Service Operations & LWC Order Dashboard",
            "subtopics": [
              "Custom Objects + Security Model + Flow escalation automation",
              "Bulkified Apex Trigger + LWC interactive order management grid + REST sync",
              "85%+ test coverage pushed cleanly via SFDX"
            ]
          },
          {
            "title": "Salesforce Developer Interview & Cert Prep",
            "subtopics": [
              "Governor limits, SOQL bulkification, sharing hierarchy, and LWC lifecycle",
              "Trailhead portfolio showcase and Platform Developer I alignment"
            ]
          }
        ]
      }
    ],
    "finalOutcome": {
      "title": "Enterprise Salesforce CRM Developer",
      "summary": "Learners can configure secure Salesforce CRM data models, automate workflows with Flow, write bulkified Apex and integrations, build responsive LWC interfaces, and deploy via SFDX.",
      "capabilities": [
        "Model enterprise CRM objects, sharing rules, Permission Sets, and Salesforce Flows",
        "Develop bulkified Apex triggers, selective SOQL queries, and async Batch/Queueable jobs",
        "Build modern Lightning Web Components (LWC) backed by Apex and Lightning Data Service",
        "Author mock-tested Apex suites and ship cleanly via VS Code, SFDX CLI, and Git"
      ],
      "careerRoles": [
        "Salesforce Developer",
        "Salesforce Admin & Flow Specialist",
        "LWC Frontend Engineer",
        "CRM Platform Consultant"
      ]
    }
  };
})(window);
