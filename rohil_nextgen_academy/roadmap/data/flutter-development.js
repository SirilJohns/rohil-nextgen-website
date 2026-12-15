(function (window) {
  "use strict";

  window.ROHIL_ROADMAP_COURSE_DATA = {
    "slug": "flutter-development",
    "courseName": "Flutter Development",
    "title": "Flutter Development Roadmap",
    "subtitle": "Build Fast, Expressive Cross-Platform Android & iOS Apps from a Single Dart Codebase.",
    "heroIcon": "fa-solid fa-mobile-screen-button",
    "bannerImage": "optimized-images/flutter.webp",
    "bannerAlt": "Flutter Development Roadmap banner featuring the Flutter cross-platform emblem",
    "bannerPosition": "center center",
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
        "label": "Dart · Flutter · Firebase"
      },
      {
        "icon": "fas fa-briefcase",
        "label": "Career Preparation"
      }
    ],
    "stages": [
      {
        "stage": 1,
        "shortTitle": "Dart Language Foundations",
        "stageHeading": "STAGE 1: DART LANGUAGE FOUNDATIONS",
        "phase": "Beginner",
        "stageIcon": "fa-solid fa-code",
        "description": "Learn Dart programming, strong sound null safety, object-oriented design, and asynchronous Futures/Streams.",
        "techIcons": [
          {
            "name": "Dart SDK",
            "icon": "fa-solid fa-code"
          },
          {
            "name": "Null Safety",
            "icon": "fa-solid fa-shield-halved"
          },
          {
            "name": "Async / Streams",
            "icon": "fa-solid fa-bolt"
          }
        ],
        "skills": [
          "Writing clean, sound-null-safe Dart code with mixins and generics",
          "Handling asynchronous Futures and reactive Streams",
          "Applying OOP patterns cleanly for cross-platform modules"
        ],
        "projects": [
          {
            "title": "Dart CLI Habit & Budget Calculator",
            "summary": "Build an async Dart console tool reading JSON feeds, aggregating goals, and streaming milestone updates."
          }
        ],
        "topics": [
          {
            "title": "Dart Syntax & Sound Null Safety",
            "subtopics": [
              "final vs const vs var, records, and pattern matching",
              "Nullable types (?), late variables, and null assertions cleanly",
              "Collections (List, Set, Map) and spread operators"
            ]
          },
          {
            "title": "Dart OOP & Async Programming",
            "subtopics": [
              "Classes, named constructors, mixins, and abstract interfaces",
              "Futures, async/await, and FutureBuilder patterns",
              "Broadcast Streams and error handling"
            ]
          }
        ]
      },
      {
        "stage": 2,
        "shortTitle": "Flutter Widget Tree & Responsive UI",
        "stageHeading": "STAGE 2: FLUTTER WIDGET TREE & RESPONSIVE UI",
        "phase": "Fundamentals",
        "stageIcon": "fa-solid fa-mobile-screen-button",
        "description": "Understand how Flutter renders pixels cleanly with Stateless/Stateful widgets, layouts, and animations.",
        "techIcons": [
          {
            "name": "Flutter UI",
            "icon": "fa-solid fa-mobile-screen-button"
          },
          {
            "name": "Material / Cupertino",
            "icon": "fa-solid fa-palette"
          },
          {
            "name": "Animations",
            "icon": "fa-solid fa-wand-magic-sparkles"
          }
        ],
        "skills": [
          "Composing responsive widget trees for Android, iOS, and Web viewports",
          "Customizing Material 3 and Cupertino adaptive components",
          "Creating smooth Hero and implicit UI transitions"
        ],
        "projects": [
          {
            "title": "Adaptive Travel & Academy Showcase UI",
            "summary": "Build a multi-screen Flutter UI with responsive layouts, animated cards, and validated user forms."
          }
        ],
        "topics": [
          {
            "title": "Core Layout Widgets & Themes",
            "subtopics": [
              "Scaffold, AppBar, Row, Column, Stack, Expanded, and ListView.builder",
              "Material 3 ColorScheme, custom fonts, and responsive MediaQuery / LayoutBuilder",
              "Stateless vs Stateful lifecycle (initState, setState, dispose)"
            ]
          },
          {
            "title": "Forms, Hero & Implicit Animations",
            "subtopics": [
              "TextFormField validation and FocusNodes",
              "AnimatedContainer, AnimatedOpacity, and Hero transitions",
              "Custom sliver scrolling layouts"
            ]
          }
        ]
      },
      {
        "stage": 3,
        "shortTitle": "Navigation & State Management",
        "stageHeading": "STAGE 3: NAVIGATION & STATE MANAGEMENT",
        "phase": "Intermediate",
        "stageIcon": "fa-solid fa-diagram-project",
        "description": "Manage multi-screen navigation and predictable app-wide state using GoRouter, Provider, Riverpod, or BLoC.",
        "techIcons": [
          {
            "name": "GoRouter",
            "icon": "fa-solid fa-route"
          },
          {
            "name": "Riverpod / Provider",
            "icon": "fa-solid fa-cubes"
          },
          {
            "name": "BLoC Pattern",
            "icon": "fa-solid fa-diagram-project"
          }
        ],
        "skills": [
          "Managing declarative deep-linked routes cleanly with GoRouter",
          "Structuring predictable app state with Riverpod, Provider, or BLoC",
          "Decoupling UI widgets cleanly from business controllers"
        ],
        "projects": [
          {
            "title": "Riverpod Shopping Cart & Deep-Link App",
            "summary": "Implement stateful cart management, category filtering, and GoRouter route guards cleanly."
          }
        ],
        "topics": [
          {
            "title": "Routing & Deep Linking",
            "subtopics": [
              "Declarative navigation and bottom tabs using GoRouter",
              "Passing typed route params and handling auth redirects",
              "Modal bottom sheets and dialogs cleanly"
            ]
          },
          {
            "title": "Provider, Riverpod & BLoC Architecture",
            "subtopics": [
              "Separating UI widgets from business logic",
              "Reactive Providers / AsyncNotifier in Riverpod",
              "Events, States, and Cubit/BLoC testability"
            ]
          }
        ]
      },
      {
        "stage": 4,
        "shortTitle": "REST APIs, Local Storage & Device Plugins",
        "stageHeading": "STAGE 4: REST APIS, LOCAL STORAGE & DEVICE PLUGINS",
        "phase": "Intermediate",
        "stageIcon": "fa-solid fa-plug",
        "description": "Connect Flutter apps to HTTP APIs via Dio, persist offline data locally, and access native device hardware.",
        "techIcons": [
          {
            "name": "Dio / HTTP",
            "icon": "fa-solid fa-plug"
          },
          {
            "name": "Hive / SQLite",
            "icon": "fa-solid fa-database"
          },
          {
            "name": "Native Plugins",
            "icon": "fa-solid fa-location-dot"
          }
        ],
        "skills": [
          "Connecting Flutter apps to REST backends via Dio and interceptors",
          "Persisting offline records cleanly with Hive or SQLite",
          "Using device camera, permissions, and file picker plugins safely"
        ],
        "projects": [
          {
            "title": "Offline Document & Receipt Vault",
            "summary": "Capture/import receipt images, cache metadata locally in Hive/SQLite, and sync when online via Dio."
          }
        ],
        "topics": [
          {
            "title": "Networking & JSON Serialization",
            "subtopics": [
              "Interceptors, retries, and cancel tokens with Dio",
              "Typed model parsing using json_serializable / Freezed",
              "Pull-to-refresh and infinite scroll pagination"
            ]
          },
          {
            "title": "Offline DB & Hardware Access",
            "subtopics": [
              "Fast local key-value persistence with Hive / SharedPreferences & sqflite",
              "Camera/Gallery picker, Google Maps, and Geolocation plugins",
              "Handling Android & iOS permissions cleanly"
            ]
          }
        ]
      },
      {
        "stage": 5,
        "shortTitle": "Firebase & Real-Time Features",
        "stageHeading": "STAGE 5: FIREBASE & REAL-TIME FEATURES",
        "phase": "Advanced",
        "stageIcon": "fa-solid fa-fire",
        "description": "Power authentication, live cloud databases, file uploads, and push notifications using FlutterFire.",
        "techIcons": [
          {
            "name": "Firebase Auth",
            "icon": "fa-solid fa-key"
          },
          {
            "name": "Cloud Firestore",
            "icon": "fa-solid fa-fire"
          },
          {
            "name": "Push Alerts",
            "icon": "fa-solid fa-bell"
          }
        ],
        "skills": [
          "Integrating Firebase Auth, Cloud Firestore streams, and Storage",
          "Implementing push notifications cleanly across platforms",
          "Designing real-time reactive UI updates from Firestore snapshots"
        ],
        "projects": [
          {
            "title": "Real-Time Community Helpdesk App",
            "summary": "Build a live ticket & chat mobile app powered by Firebase Auth, Firestore real-time streams, and Storage."
          }
        ],
        "topics": [
          {
            "title": "FlutterFire Setup & Authentication",
            "subtopics": [
              "Configuring FlutterFire CLI for Android & iOS",
              "Email, OTP, and Google Sign-In flows",
              "Persisting user sessions across app restarts"
            ]
          },
          {
            "title": "Firestore Sync, Storage & Messaging",
            "subtopics": [
              "StreamBuilder real-time queries and offline Firestore cache",
              "Uploading profile/product media to Firebase Storage",
              "Foreground & background push notifications via FCM"
            ]
          }
        ]
      },
      {
        "stage": 6,
        "shortTitle": "Testing, Performance & Store Publishing",
        "stageHeading": "STAGE 6: TESTING, PERFORMANCE & STORE PUBLISHING",
        "phase": "Practical Skills",
        "stageIcon": "fa-solid fa-rocket",
        "description": "Profile frame rendering, write automated widget tests, and prepare signed Android/iOS production builds.",
        "techIcons": [
          {
            "name": "Widget Tests",
            "icon": "fa-solid fa-vial"
          },
          {
            "name": "Flutter DevTools",
            "icon": "fa-solid fa-gauge-high"
          },
          {
            "name": "App Releases",
            "icon": "fa-solid fa-rocket"
          }
        ],
        "skills": [
          "Writing unit, widget, and integration tests cleanly",
          "Profiling 60/120fps shader/jank metrics in Flutter DevTools",
          "Preparing signed Android AAB and iOS IPA release builds"
        ],
        "projects": [
          {
            "title": "DevTools-Profiled Tested App Release",
            "summary": "Achieve smooth frame budgets, verify key flows with widget tests, and prepare store icons/splash assets."
          }
        ],
        "topics": [
          {
            "title": "Automated Testing & Profiling",
            "subtopics": [
              "Unit tests, WidgetTester interaction tests, and mocking",
              "Eliminating unnecessary rebuilds using DevTools",
              "Analyzing app size and deferred assets"
            ]
          },
          {
            "title": "Cross-Platform Production Releases",
            "subtopics": [
              "App icons, splash screens, flavors (dev/prod)",
              "Building signed Android .aab & iOS Xcode archives cleanly",
              "Store screenshots and compliance checks"
            ]
          }
        ]
      },
      {
        "stage": 7,
        "shortTitle": "Flutter Capstone Apps & Career Prep",
        "stageHeading": "STAGE 7: FLUTTER CAPSTONE APPS & CAREER PREP",
        "phase": "Career Ready",
        "stageIcon": "fa-solid fa-briefcase",
        "description": "Publish cross-platform mobile apps and prepare cleanly for Flutter Developer technical interviews.",
        "techIcons": [
          {
            "name": "Portfolio Apps",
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
          "Delivering production-quality cross-platform apps from one codebase",
          "Managing state, offline sync, and store compliance independently",
          "Presenting Flutter architecture decisions clearly in interviews"
        ],
        "projects": [
          {
            "title": "Habit Tracker / Expense App (Offline + Charts)",
            "summary": "Cross-platform personal tracker with interactive analytics charts, Hive persistence, reminders, and dark theme."
          },
          {
            "title": "Multi-Vendor Commerce / Booking App",
            "summary": "Full mobile app featuring auth, product/slot search, live Firestore updates, and clean Riverpod/BLoC state."
          }
        ],
        "topics": [
          {
            "title": "Habit Tracker / Expense App (Offline + Charts)",
            "subtopics": [
              "Riverpod/BLoC state + Hive local storage",
              "Smooth custom animations and dark/light themes",
              "Clean responsive UI across phones and tablets"
            ]
          },
          {
            "title": "Multi-Vendor Commerce / Booking App",
            "subtopics": [
              "REST/Firebase integration, search filters, cart, and order tracking",
              "Push notifications and user profile management",
              "GitHub portfolio walkthrough + Flutter interview questions"
            ]
          }
        ]
      }
    ],
    "finalOutcome": {
      "title": "Cross-Platform Flutter Mobile Developer",
      "summary": "Graduates can build, test, profile, and publish fast cross-platform Android and iOS applications from a unified Dart and Flutter codebase.",
      "capabilities": [
        "Architect responsive Material and Cupertino Flutter interfaces with custom animations",
        "Manage scalable app state and deep-linking using Riverpod, BLoC, and GoRouter",
        "Integrate REST APIs, offline SQLite/Hive databases, and Firebase real-time services",
        "Profile UI performance in Flutter DevTools and package releases for Play Store and App Store"
      ],
      "careerRoles": [
        "Flutter Developer",
        "Cross-Platform Mobile Engineer",
        "Dart Application Developer",
        "Mobile UI Engineer"
      ]
    }
  };
})(window);
