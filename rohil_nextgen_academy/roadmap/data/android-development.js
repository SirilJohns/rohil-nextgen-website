(function (window) {
  "use strict";

  window.ROHIL_ROADMAP_COURSE_DATA = {
    "slug": "android-development",
    "courseName": "Android App Development",
    "title": "Android App Development Roadmap",
    "subtitle": "Build Modern Native Android Mobile Apps Using Kotlin, Jetpack Compose, Room, Retrofit, and Firebase.",
    "heroIcon": "fa-brands fa-android",
    "bannerImage": "New folder/mobile_app_development.webp",
    "bannerAlt": "Android App Development Roadmap banner showing Kotlin and Android developer workstation",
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
        "label": "Kotlin · Compose · Jetpack"
      },
      {
        "icon": "fas fa-briefcase",
        "label": "Career Preparation"
      }
    ],
    "stages": [
      {
        "stage": 1,
        "shortTitle": "Kotlin & Programming Foundations",
        "stageHeading": "STAGE 1: KOTLIN & PROGRAMMING FOUNDATIONS",
        "phase": "Beginner",
        "stageIcon": "fa-solid fa-code",
        "description": "Master Kotlin syntax, null safety, OOP concepts, functional lambdas, and asynchronous coroutines.",
        "techIcons": [
          {
            "name": "Kotlin",
            "icon": "fa-solid fa-code"
          },
          {
            "name": "Null Safety",
            "icon": "fa-solid fa-shield-halved"
          },
          {
            "name": "Coroutines",
            "icon": "fa-solid fa-bolt"
          }
        ],
        "skills": [
          "Writing concise null-safe Kotlin with data classes and sealed types",
          "Using higher-order functions, collections, and extension helpers",
          "Managing async operations safely using Kotlin Coroutines and Flow"
        ],
        "projects": [
          {
            "title": "Kotlin Coroutines Console Quiz Engine",
            "summary": "Build an async Kotlin console app handling timed quiz questions, score streams, and sealed state results."
          }
        ],
        "topics": [
          {
            "title": "Kotlin Syntax & Null Safety",
            "subtopics": [
              "val vs var, type inference, and expressions",
              "Nullable types (?), safe calls (?.), and Elvis (?:) operator",
              "Smart casts and sealed classes"
            ]
          },
          {
            "title": "Kotlin OOP & Collections",
            "subtopics": [
              "Data classes, companion objects, and extension functions",
              "Higher-order functions, lambdas, and scope functions (let, apply)",
              "Lists, maps, filter, and map collection operators"
            ]
          },
          {
            "title": "Coroutines & Structured Concurrency",
            "subtopics": [
              "suspend functions and Dispatchers (Main, IO, Default)",
              "launch vs async/await concurrency",
              "Flow streams for reactive UI updates"
            ]
          }
        ]
      },
      {
        "stage": 2,
        "shortTitle": "Android Studio & Core Lifecycle",
        "stageHeading": "STAGE 2: ANDROID STUDIO & CORE LIFECYCLE",
        "phase": "Fundamentals",
        "stageIcon": "fa-brands fa-android",
        "description": "Navigate Android Studio, Gradle builds, App Manifests, Activities, Intents, and Logcat debugging.",
        "techIcons": [
          {
            "name": "Android Studio",
            "icon": "fa-brands fa-android"
          },
          {
            "name": "Gradle",
            "icon": "fa-solid fa-box-open"
          },
          {
            "name": "Logcat",
            "icon": "fa-solid fa-bug"
          }
        ],
        "skills": [
          "Configuring Gradle dependencies, build variants, and Android manifests",
          "Handling Activity/Fragment lifecycles without state loss",
          "Inspecting crashes and memory usage via Android Studio Logcat"
        ],
        "projects": [
          {
            "title": "Multi-Screen Intent & Lifecycle Utility",
            "summary": "Create an Android app demonstrating deep-link intents, configuration change preservation, and lifecycle logging."
          }
        ],
        "topics": [
          {
            "title": "Project Structure & Gradle",
            "subtopics": [
              "AndroidManifest.xml permissions and app icons",
              "Managing dependencies cleanly with build.gradle.kts",
              "Testing on emulators and physical USB devices"
            ]
          },
          {
            "title": "Activities, Intents & Lifecycle",
            "subtopics": [
              "onCreate, onStart, onResume, onPause, and onDestroy callbacks",
              "Explicit and implicit Intents with data passing",
              "Handling configuration changes cleanly"
            ]
          }
        ]
      },
      {
        "stage": 3,
        "shortTitle": "Jetpack Compose & Material 3 UI",
        "stageHeading": "STAGE 3: JETPACK COMPOSE & MATERIAL 3 UI",
        "phase": "Intermediate",
        "stageIcon": "fa-solid fa-mobile-screen-button",
        "description": "Craft fluid declarative mobile screens using Jetpack Compose, Material Design 3, lists, and Navigation.",
        "techIcons": [
          {
            "name": "Jetpack Compose",
            "icon": "fa-solid fa-mobile-screen-button"
          },
          {
            "name": "Material 3",
            "icon": "fa-solid fa-palette"
          },
          {
            "name": "Compose Nav",
            "icon": "fa-solid fa-route"
          }
        ],
        "skills": [
          "Building reactive declarative UIs with Jetpack Compose layouts",
          "Applying Material 3 dynamic themes, typography, and motion",
          "Implementing type-safe screen flows with Compose Navigation"
        ],
        "projects": [
          {
            "title": "Material 3 Course & Habit Browser UI",
            "summary": "Build a responsive Compose UI with adaptive grids, bottom navigation, search bar, and dark/light theming."
          }
        ],
        "topics": [
          {
            "title": "Declarative UI & Layouts",
            "subtopics": [
              "Composable functions, Column, Row, Box, and Modifiers",
              "LazyColumn and LazyRow high-performance scrolling lists",
              "XML ConstraintLayout interoperability overview"
            ]
          },
          {
            "title": "Material 3 Theming & Navigation",
            "subtopics": [
              "ColorScheme, dark/light themes, and typography scales",
              "Navigation Compose multi-screen routes and arguments",
              "Bottom bars, TopAppBar, Snackbars, and animations"
            ]
          }
        ]
      },
      {
        "stage": 4,
        "shortTitle": "MVVM Architecture & Dependency Injection",
        "stageHeading": "STAGE 4: MVVM ARCHITECTURE & DEPENDENCY INJECTION",
        "phase": "Intermediate",
        "stageIcon": "fa-solid fa-sitemap",
        "description": "Structure testable Android apps cleanly with MVVM, ViewModel, StateFlow, Repositories, and Hilt DI.",
        "techIcons": [
          {
            "name": "MVVM",
            "icon": "fa-solid fa-sitemap"
          },
          {
            "name": "ViewModel",
            "icon": "fa-solid fa-layer-group"
          },
          {
            "name": "Hilt DI",
            "icon": "fa-solid fa-plug"
          }
        ],
        "skills": [
          "Implementing unidirectional data flow with ViewModel and StateFlow",
          "Separating UI, domain, and repository layers cleanly",
          "Wiring automatic dependency graphs using Hilt DI"
        ],
        "projects": [
          {
            "title": "MVVM Notes App with Hilt Injection",
            "summary": "Refactor state management into testable ViewModels injected cleanly with Hilt repositories."
          }
        ],
        "topics": [
          {
            "title": "State Hoisting & ViewModel",
            "subtopics": [
              "Unidirectional Data Flow (UDF) and immutable UiState classes",
              "Preserving screen state with ViewModel & StateFlow",
              "Clean UI event handling"
            ]
          },
          {
            "title": "Clean Repositories & Hilt DI",
            "subtopics": [
              "Separating UI, Domain, and Data repository layers",
              "Setting up Hilt (@HiltAndroidApp, @Inject, @Module)",
              "Testing ViewModels cleanly without Android framework mocks"
            ]
          }
        ]
      },
      {
        "stage": 5,
        "shortTitle": "Local Persistence & Background Work",
        "stageHeading": "STAGE 5: LOCAL PERSISTENCE & BACKGROUND WORK",
        "phase": "Database",
        "stageIcon": "fa-solid fa-database",
        "description": "Store offline user data with Room SQLite, DataStore preferences, and schedule reliable background tasks.",
        "techIcons": [
          {
            "name": "Room DB",
            "icon": "fa-solid fa-database"
          },
          {
            "name": "DataStore",
            "icon": "fa-solid fa-sliders"
          },
          {
            "name": "WorkManager",
            "icon": "fa-solid fa-clock"
          }
        ],
        "skills": [
          "Persisting structured offline data using Room DAO and migrations",
          "Saving lightweight user preferences cleanly via DataStore",
          "Scheduling battery-friendly sync tasks with WorkManager"
        ],
        "projects": [
          {
            "title": "Offline-First Journal with Room & Sync",
            "summary": "Store entries locally in Room database, remember theme settings in DataStore, and schedule periodic sync."
          }
        ],
        "topics": [
          {
            "title": "Room Database & DataStore",
            "subtopics": [
              "Room @Entity, @Dao, @Database, and reactive Flow queries",
              "Database migrations and foreign key relations",
              "Storing key-value user settings via Jetpack DataStore"
            ]
          },
          {
            "title": "Permissions & WorkManager",
            "subtopics": [
              "Runtime permissions (Camera, Location, Notifications)",
              "Deferrable background sync jobs with WorkManager",
              "Offline-first caching strategies"
            ]
          }
        ]
      },
      {
        "stage": 6,
        "shortTitle": "Networking & Firebase Integration",
        "stageHeading": "STAGE 6: NETWORKING & FIREBASE INTEGRATION",
        "phase": "Advanced",
        "stageIcon": "fa-solid fa-cloud-arrow-up",
        "description": "Consume REST APIs via Retrofit, load images smoothly with Coil, and integrate Firebase Auth, Firestore, and FCM.",
        "techIcons": [
          {
            "name": "Retrofit",
            "icon": "fa-solid fa-plug"
          },
          {
            "name": "Firebase",
            "icon": "fa-solid fa-fire"
          },
          {
            "name": "Coil Images",
            "icon": "fa-solid fa-image"
          }
        ],
        "skills": [
          "Consuming REST APIs cleanly with Retrofit, OkHttp, and Kotlin serialization",
          "Rendering remote images smoothly using Coil",
          "Adding Firebase Auth, Firestore real-time sync, and FCM alerts"
        ],
        "projects": [
          {
            "title": "Live News & Cloud Bookmarks Client",
            "summary": "Combine Retrofit API pagination, Room offline caching, Coil image loading, and Firebase user sync."
          }
        ],
        "topics": [
          {
            "title": "Retrofit, OkHttp & JSON Parsing",
            "subtopics": [
              "Defining typed Retrofit interfaces and OkHttp interceptors",
              "Kotlinx Serialization / Gson mapping and error wrappers",
              "Async image loading and caching via Coil"
            ]
          },
          {
            "title": "Firebase Auth, Firestore & FCM",
            "subtopics": [
              "Email/Google Sign-In with Firebase Authentication",
              "Real-time Firestore sync and security rules basics",
              "Push notifications using Firebase Cloud Messaging (FCM)"
            ]
          }
        ]
      },
      {
        "stage": 7,
        "shortTitle": "Testing, Profiling & Play Store Release",
        "stageHeading": "STAGE 7: TESTING, PROFILING & PLAY STORE RELEASE",
        "phase": "Practical Skills",
        "stageIcon": "fa-solid fa-rocket",
        "description": "Verify reliability with automated tests, memory/performance profiling, code shrinking, and Play Store publishing.",
        "techIcons": [
          {
            "name": "JUnit / Compose Test",
            "icon": "fa-solid fa-vial"
          },
          {
            "name": "Profiler",
            "icon": "fa-solid fa-gauge-high"
          },
          {
            "name": "Play Console",
            "icon": "fa-brands fa-google-play"
          }
        ],
        "skills": [
          "Writing JUnit ViewModel tests and Compose UI assertions",
          "Diagnosing frame drops and memory leaks in Android Profiler",
          "Signing R8-shrunk App Bundles (.aab) for Google Play Console"
        ],
        "projects": [
          {
            "title": "Profiled & Play-Ready Release Build",
            "summary": "Add automated unit/UI tests, run Android Profiler checks, and generate a release-signed AAB bundle."
          }
        ],
        "topics": [
          {
            "title": "Automated Testing & Profiling",
            "subtopics": [
              "JUnit unit tests for ViewModels/Repositories",
              "Compose UI tests and Espresso assertions",
              "Detecting memory leaks and frame jank via Android Profiler"
            ]
          },
          {
            "title": "Release Builds & Play Store Launch",
            "subtopics": [
              "ProGuard / R8 obfuscation and keystore signing",
              "Generating release Android App Bundles (.aab)",
              "Store listing screenshots, data safety form, and closed testing"
            ]
          }
        ]
      },
      {
        "stage": 8,
        "shortTitle": "Android Projects & Career Preparation",
        "stageHeading": "STAGE 8: ANDROID PROJECTS & CAREER PREPARATION",
        "phase": "Career Ready",
        "stageIcon": "fa-solid fa-briefcase",
        "description": "Complete native Android portfolio apps and prepare thoroughly for mobile engineering interviews.",
        "techIcons": [
          {
            "name": "Native Apps",
            "icon": "fa-brands fa-android"
          },
          {
            "name": "GitHub Portfolio",
            "icon": "fa-brands fa-github"
          },
          {
            "name": "Interviews",
            "icon": "fa-solid fa-user-tie"
          }
        ],
        "skills": [
          "Shipping polished offline-capable native Android applications",
          "Applying clean MVVM architecture on real mobile hardware",
          "Confidently tackling Android lifecycle and Compose interviews"
        ],
        "projects": [
          {
            "title": "Offline-First Expense Tracker (Room + Compose)",
            "summary": "Full personal finance Android app with Room categories, interactive charts, CSV export, and WorkManager reminders."
          },
          {
            "title": "Service Booking Client (Retrofit + Firebase)",
            "summary": "Real-time booking app supporting authentication, search filters, order tracking, and push notifications."
          }
        ],
        "topics": [
          {
            "title": "Offline-First Expense Tracker (Room + Compose)",
            "subtopics": [
              "Monthly analytics charts, category filters, and CSV export",
              "MVVM + Hilt + Room offline architecture",
              "Dark mode Material 3 polish"
            ]
          },
          {
            "title": "Food / Service Booking Client (Retrofit + Firebase)",
            "subtopics": [
              "Live menu browsing, cart state, Auth, and order updates",
              "Push notifications on booking status change",
              "Published APK / showcase README on GitHub"
            ]
          },
          {
            "title": "Android Technical Interview Prep",
            "subtopics": [
              "Activity/Compose recomposition, Coroutines, and Memory management questions",
              "Architecture trade-offs (MVVM, MVI, Clean Architecture)",
              "Resume optimization for Android Developer roles"
            ]
          }
        ]
      }
    ],
    "finalOutcome": {
      "title": "Native Android Engineer (Kotlin + Compose)",
      "summary": "Learners can architect, test, optimize, and publish modern native Android applications built with Kotlin, Jetpack Compose, MVVM, Hilt, Room, Retrofit, and Firebase.",
      "capabilities": [
        "Write clean, coroutine-driven Kotlin code following modern Android lifecycle best practices",
        "Build accessible Material 3 interfaces with Jetpack Compose and Compose Navigation",
        "Engineer testable offline-first apps using MVVM, Hilt DI, Room, DataStore, and WorkManager",
        "Integrate REST APIs and Firebase services and ship signed bundles to Google Play"
      ],
      "careerRoles": [
        "Android Developer",
        "Kotlin Mobile Engineer",
        "Jetpack Compose Developer",
        "Mobile App Engineer"
      ]
    }
  };
})(window);
