(function (window, document) {
  "use strict";

  var JAVA_ROADMAP_STAGES = [
    {
      stage: 1,
      shortTitle: "Programming Fundamentals",
      stageHeading: "STAGE 1: PROGRAMMING FUNDAMENTALS",
      phase: "Beginner",
      stageIcon: "fa-solid fa-lightbulb",
      description:
        "Build a strong analytical foundation in problem-solving, algorithmic thinking, and core computer science principles before writing full-scale code.",
      techIcons: [
        { name: "Logic Building", icon: "fa-solid fa-brain" },
        { name: "Flowcharts", icon: "fa-solid fa-diagram-project" },
        { name: "Algorithms", icon: "fa-solid fa-code-branch" }
      ],
      pin: { xPct: 36.3636, yPct: 9.9432, side: "left" },
      topics: [
        {
          title: "Introduction to Programming",
          subtopics: [
            "What programming languages do and how programs run",
            "Compilers vs interpreters and source-to-machine translation",
            "Writing structured, readable first programs"
          ]
        },
        {
          title: "Computer Fundamentals",
          subtopics: [
            "CPU, RAM, storage, and operating system basics",
            "Binary, hexadecimal, and character encoding (ASCII / UTF-8)",
            "File systems, terminal navigation, and environment setup"
          ]
        },
        {
          title: "Logic Building",
          subtopics: [
            "Breaking real-world problems into step-by-step inputs and outputs",
            "Dry-running variable states and tracing execution paths",
            "Pattern-thinking with conditions and iteration logic"
          ]
        },
        {
          title: "Flowcharts",
          subtopics: [
            "Standard flowchart symbols (start/end, process, decision, input/output)",
            "Drawing branching and looping program flows visually",
            "Validating edge cases before translating logic into code"
          ]
        },
        {
          title: "Algorithms",
          subtopics: [
            "Characteristics of clear, finite, step-by-step algorithms",
            "Searching, counting, swapping, and number-problem algorithms",
            "Introduction to time and space efficiency"
          ]
        }
      ]
    },
    {
      stage: 2,
      shortTitle: "Web Fundamentals",
      stageHeading: "STAGE 2: WEB FUNDAMENTALS",
      phase: "Frontend",
      stageIcon: "fa-solid fa-globe",
      description:
        "Design responsive, interactive user interfaces that connect seamlessly to your Java backend APIs.",
      techIcons: [
        { name: "HTML5", icon: "fa-brands fa-html5" },
        { name: "CSS3", icon: "fa-brands fa-css3-alt" },
        { name: "JavaScript", icon: "fa-brands fa-js" },
        { name: "Bootstrap", icon: "fa-brands fa-bootstrap" }
      ],
      pin: { xPct: 63.6364, yPct: 21.875, side: "right" },
      topics: [
        {
          title: "HTML5",
          subtopics: [
            "Semantic page structure (header, nav, main, section, footer)",
            "Forms, validation attributes, tables, and accessible media",
            "SEO-friendly headings and metadata fundamentals"
          ]
        },
        {
          title: "CSS3",
          subtopics: [
            "Box model, selectors, specificity, and CSS custom properties",
            "Modern Flexbox and CSS Grid page layouts",
            "Media queries, responsive typography, and smooth transitions"
          ]
        },
        {
          title: "JavaScript",
          subtopics: [
            "Variables, functions, arrays, objects, and ES6+ syntax",
            "DOM manipulation, event handling, and form validation",
            "Asynchronous Fetch API calls to consume REST endpoints"
          ]
        },
        {
          title: "Bootstrap",
          subtopics: [
            "12-column responsive grid system and spacing utilities",
            "Pre-built navbars, cards, modals, alerts, and form controls",
            "Rapid responsive prototyping with consistent UI components"
          ]
        }
      ]
    },
    {
      stage: 3,
      shortTitle: "Core Java",
      stageHeading: "STAGE 3: CORE JAVA",
      phase: "Core Language",
      stageIcon: "fa-brands fa-java",
      description:
        "Master Java syntax, object-oriented design principles, robust exception handling, collections, concurrency, and file I/O.",
      techIcons: [
        { name: "Java JDK", icon: "fa-brands fa-java" },
        { name: "OOP Architecture", icon: "fa-solid fa-cubes" },
        { name: "Collections & Threads", icon: "fa-solid fa-gears" }
      ],
      pin: { xPct: 36.3636, yPct: 33.8068, side: "left" },
      topics: [
        {
          title: "Java Introduction",
          subtopics: [
            "JDK, JRE, and JVM architecture & platform independence",
            "Bytecode compilation (`javac`) and execution lifecycle",
            "Package structure and IDE workflow setup"
          ]
        },
        {
          title: "Variables and Data Types",
          subtopics: [
            "Primitive data types (byte, short, int, long, float, double, char, boolean)",
            "Type casting (widening and narrowing) and Wrapper classes",
            "Local, instance, static variables, and `final` constants"
          ]
        },
        {
          title: "Operators",
          subtopics: [
            "Arithmetic, relational, logical, and assignment operators",
            "Unary, ternary, and bitwise operators",
            "Operator precedence and expression evaluation rules"
          ]
        },
        {
          title: "Conditional Statements",
          subtopics: [
            "`if`, `else if`, `else`, and nested decision blocks",
            "`switch` statements and enhanced switch expressions",
            "Clean branching patterns and guard clauses"
          ]
        },
        {
          title: "Loops",
          subtopics: [
            "`for`, `while`, `do-while`, and enhanced `for-each` loops",
            "`break` and `continue` loop flow controls",
            "Nested loops for matrices, grids, and pattern problems"
          ]
        },
        {
          title: "Arrays",
          subtopics: [
            "Single-dimensional and multi-dimensional arrays",
            "Array traversal, sorting, searching, and `java.util.Arrays` utilities",
            "Common boundary checks and memory layout concepts"
          ]
        },
        {
          title: "Strings",
          subtopics: [
            "String immutability and the String Constant Pool",
            "Core `String` methods (slicing, formatting, comparison, splitting)",
            "Mutable text handling with `StringBuilder` and `StringBuffer`"
          ]
        },
        {
          title: "OOPS Concepts",
          subtopics: [
            "Why object-oriented programming solves large-scale software complexity",
            "Four pillars of OOP and real-world domain modeling",
            "Cohesion, coupling, and clean modular design"
          ]
        },
        {
          title: "Classes and Objects",
          subtopics: [
            "Declaring fields, methods, and object instantiation with `new`",
            "`this` keyword, stack vs heap references, and access modifiers",
            "Static members vs instance state and `toString()` / `equals()`"
          ]
        },
        {
          title: "Constructors",
          subtopics: [
            "Default, no-argument, and parameterized constructors",
            "Constructor overloading and `this()` constructor chaining",
            "Initialization order in classes"
          ]
        },
        {
          title: "Inheritance",
          subtopics: [
            "Single, multilevel, and hierarchical inheritance with `extends`",
            "`super` keyword for parent constructors and methods",
            "Method overriding and IS-A vs HAS-A composition design"
          ]
        },
        {
          title: "Polymorphism",
          subtopics: [
            "Compile-time polymorphism via method overloading",
            "Runtime polymorphism via dynamic method dispatch",
            "Upcasting, downcasting, and flexible API contracts"
          ]
        },
        {
          title: "Abstraction",
          subtopics: [
            "Abstract classes vs concrete subclasses",
            "Interfaces, multiple interface implementation, and `default`/`static` methods",
            "Decoupling business contracts from implementation details"
          ]
        },
        {
          title: "Encapsulation",
          subtopics: [
            "Information hiding with `private` fields and controlled getters/setters",
            "Enforcing domain validation inside setters",
            "Designing immutable Java classes cleanly"
          ]
        },
        {
          title: "Exception Handling",
          subtopics: [
            "Checked vs unchecked exceptions and the `Throwable` hierarchy",
            "`try`, `catch`, `finally`, `throw`, and `throws` blocks",
            "Try-with-resources and custom business exception classes"
          ]
        },
        {
          title: "Collections Framework",
          subtopics: [
            "`List` (`ArrayList`, `LinkedList`), `Set` (`HashSet`, `TreeSet`), and `Map` (`HashMap`, `TreeMap`)",
            "Generics (`<T>`), `Iterator`, and sorting with `Comparable` & `Comparator`",
            "Introduction to Java Streams (`filter`, `map`, `collect`)"
          ]
        },
        {
          title: "Multithreading",
          subtopics: [
            "`Thread` class vs `Runnable` interface and thread lifecycle",
            "Synchronization, race-condition prevention, and `ExecutorService` thread pools",
            "Inter-thread coordination essentials"
          ]
        },
        {
          title: "File Handling",
          subtopics: [
            "`File` / `Path` management with `java.io` and NIO.2 (`Files`)",
            "Byte streams and character streams (`BufferedReader`, `BufferedWriter`)",
            "Safe resource closing and CSV/text file processing"
          ]
        }
      ]
    },
    {
      stage: 4,
      shortTitle: "Database Management",
      stageHeading: "STAGE 4: DATABASE MANAGEMENT",
      phase: "Database",
      stageIcon: "fa-solid fa-database",
      description:
        "Model normalized relational schemas and write fast, reliable SQL queries with MySQL for backend applications.",
      techIcons: [
        { name: "SQL", icon: "fa-solid fa-database" },
        { name: "MySQL", icon: "fa-solid fa-table" },
        { name: "Schema Design", icon: "fa-solid fa-diagram-next" }
      ],
      pin: { xPct: 63.6364, yPct: 45.7386, side: "right" },
      topics: [
        {
          title: "SQL Fundamentals",
          subtopics: [
            "Relational database concepts: tables, rows, columns, and schemas",
            "SQL data types (numeric, text, date/time, boolean)",
            "Filtering, sorting, grouping, and aggregate functions"
          ]
        },
        {
          title: "MySQL",
          subtopics: [
            "Installing and using MySQL Server & MySQL Workbench / CLI",
            "Managing databases, users, privileges, and transactions",
            "Running multi-table queries on realistic datasets"
          ]
        },
        {
          title: "DDL, DML and DQL",
          subtopics: [
            "DDL: `CREATE`, `ALTER`, `DROP`, and `TRUNCATE` schema commands",
            "DML: `INSERT`, `UPDATE`, and `DELETE` record operations",
            "DQL: `SELECT`, `WHERE`, `GROUP BY`, `HAVING`, and `ORDER BY`"
          ]
        },
        {
          title: "Joins",
          subtopics: [
            "`INNER JOIN`, `LEFT JOIN`, `RIGHT JOIN`, and `CROSS JOIN`",
            "Self-joins and joining three or more normalized tables",
            "Choosing the right join strategy for accurate reporting"
          ]
        },
        {
          title: "Subqueries",
          subtopics: [
            "Single-row and multi-row subqueries with `IN`, `ANY`, and `EXISTS`",
            "Correlated subqueries inside `SELECT` and `WHERE` clauses",
            "Comparing subqueries vs joins for clarity and speed"
          ]
        },
        {
          title: "Constraints",
          subtopics: [
            "`PRIMARY KEY`, `FOREIGN KEY`, and referential integrity actions",
            "`UNIQUE`, `NOT NULL`, `CHECK`, and `DEFAULT` rules",
            "`AUTO_INCREMENT` and basic index usage"
          ]
        },
        {
          title: "Database Design",
          subtopics: [
            "Entity-Relationship (ER) modeling: 1:1, 1:N, and M:N relationships",
            "Normalization forms (1NF, 2NF, 3NF) to avoid data anomalies",
            "Designing clean production schemas for Java backend apps"
          ]
        }
      ]
    },
    {
      stage: 5,
      shortTitle: "Advanced Java",
      stageHeading: "STAGE 5: ADVANCED JAVA",
      phase: "Server-Side",
      stageIcon: "fa-solid fa-server",
      description:
        "Connect Java applications directly to databases, build server-side web components, manage build dependencies, and deploy on Tomcat.",
      techIcons: [
        { name: "JDBC", icon: "fa-solid fa-plug" },
        { name: "Servlets & JSP", icon: "fa-solid fa-server" },
        { name: "Maven", icon: "fa-solid fa-box-open" },
        { name: "Tomcat", icon: "fa-solid fa-feather-pointed" }
      ],
      pin: { xPct: 36.3636, yPct: 57.6705, side: "left" },
      topics: [
        {
          title: "JDBC",
          subtopics: [
            "Connecting Java apps to MySQL using `Connection`, `Statement`, and `ResultSet`",
            "`PreparedStatement` for SQL-injection protection and parameterized queries",
            "Batch updates and transaction handling (`commit`, `rollback`)"
          ]
        },
        {
          title: "JDBC Architecture",
          subtopics: [
            "JDBC API layer vs JDBC Driver Manager",
            "JDBC driver types and Type 4 Thin Driver internals",
            "Connection pooling concepts for scalable applications"
          ]
        },
        {
          title: "Servlets",
          subtopics: [
            "HTTP request/response lifecycle (`init`, `service`, `destroy`)",
            "`HttpServlet`, `doGet`, `doPost`, request parameters, and headers",
            "ServletContext, ServletConfig, filters, and MVC request routing"
          ]
        },
        {
          title: "JSP",
          subtopics: [
            "JSP lifecycle and translation into Servlets",
            "Directives, Expression Language (EL), and JSTL tags",
            "Separating business logic from HTML view templates"
          ]
        },
        {
          title: "Session Management",
          subtopics: [
            "Why HTTP is stateless and how state is preserved",
            "URL rewriting, Hidden Form Fields, Cookies, and `HttpSession`",
            "Secure login state handling and session invalidation"
          ]
        },
        {
          title: "Maven",
          subtopics: [
            "Standard Maven directory layout and `pom.xml` dependencies",
            "Build lifecycle goals (`clean`, `compile`, `test`, `package`)",
            "Managing local/central repositories and plugins cleanly"
          ]
        },
        {
          title: "Apache Tomcat",
          subtopics: [
            "Servlet container architecture and directory layout",
            "Configuring `web.xml` / annotations and packaging `.war` files",
            "Deploying, running, and reading server logs in Tomcat"
          ]
        }
      ]
    },
    {
      stage: 6,
      shortTitle: "Hibernate & JPA",
      stageHeading: "STAGE 6: HIBERNATE & JPA",
      phase: "Persistence",
      stageIcon: "fa-solid fa-layer-group",
      description:
        "Eliminate repetitive boilerplate SQL by mapping Java domain objects seamlessly to database tables using ORM, Hibernate, and JPA.",
      techIcons: [
        { name: "Hibernate ORM", icon: "fa-solid fa-layer-group" },
        { name: "Entity Mapping", icon: "fa-solid fa-link" },
        { name: "JPA", icon: "fa-solid fa-database" }
      ],
      pin: { xPct: 63.6364, yPct: 69.6023, side: "right" },
      topics: [
        {
          title: "ORM Concepts",
          subtopics: [
            "Object-Relational impedance mismatch and why ORM solves it",
            "Mapping Java classes/fields cleanly to relational tables/columns",
            "Comparing manual JDBC vs ORM productivity and maintainability"
          ]
        },
        {
          title: "Hibernate Architecture",
          subtopics: [
            "Core components: `Configuration`, `SessionFactory`, `Session`, `Transaction`",
            "Entity states: Transient, Persistent, and Detached lifecycle",
            "First-level vs second-level caching fundamentals"
          ]
        },
        {
          title: "Entity Mapping",
          subtopics: [
            "`@Entity`, `@Table`, `@Id`, `@GeneratedValue`, and `@Column` annotations",
            "Primary key generation strategies (`IDENTITY`, `SEQUENCE`, `AUTO`)",
            "Configuring SQL dialects and schema generation safely"
          ]
        },
        {
          title: "CRUD Operations",
          subtopics: [
            "Persisting, reading, updating, and removing entities cleanly",
            "Writing JPQL / HQL object queries and named parameters",
            "Pagination, sorting, and transactional boundaries"
          ]
        },
        {
          title: "Relationship Mapping",
          subtopics: [
            "`@OneToOne`, `@OneToMany`, `@ManyToOne`, and `@ManyToMany` associations",
            "Unidirectional vs bidirectional mapping & owning side management",
            "`FetchType.LAZY` vs `EAGER` and Cascade types"
          ]
        },
        {
          title: "JPA Fundamentals",
          subtopics: [
            "JPA specification vs Hibernate as a provider implementation",
            "`EntityManager`, `PersistenceContext`, and dirty checking",
            "Preparing seamlessly for Spring Data JPA repositories"
          ]
        }
      ]
    },
    {
      stage: 7,
      shortTitle: "Spring Framework & Spring Boot",
      stageHeading: "STAGE 7: SPRING FRAMEWORK & SPRING BOOT",
      phase: "Enterprise Stack",
      stageIcon: "fa-solid fa-leaf",
      description:
        "Build production-grade Java backend microservices and REST APIs rapidly with Spring Boot, Spring Data JPA, Security, and MySQL.",
      techIcons: [
        { name: "Spring Core", icon: "fa-solid fa-leaf" },
        { name: "Spring Boot", icon: "fa-solid fa-power-off" },
        { name: "REST APIs", icon: "fa-solid fa-cloud-arrow-up" },
        { name: "Spring Security", icon: "fa-solid fa-shield-halved" }
      ],
      pin: { xPct: 36.3636, yPct: 81.5341, side: "left" },
      topics: [
        {
          title: "Spring Core",
          subtopics: [
            "Inversion of Control (IoC) container and ApplicationContext",
            "Spring Beans, scopes (Singleton, Prototype), and bean lifecycle",
            "Annotation-based configuration (`@Component`, `@Service`, `@Repository`)"
          ]
        },
        {
          title: "Dependency Injection",
          subtopics: [
            "Constructor injection vs setter and field injection",
            "`@Autowired`, `@Qualifier`, and resolving multiple implementations",
            "Writing loosely coupled, easily unit-testable Java components"
          ]
        },
        {
          title: "Spring MVC",
          subtopics: [
            "`DispatcherServlet` front controller and request flow",
            "`@Controller`, `@RestController`, request mappings, and path/query binding",
            "Global exception handling with `@ControllerAdvice` and DTO validation"
          ]
        },
        {
          title: "Spring Boot",
          subtopics: [
            "Starter dependencies, auto-configuration, and Spring Initializr",
            "Environment profiles (`application.properties` / YAML) and embedded Tomcat",
            "Layered architecture: Controller -> Service -> Repository"
          ]
        },
        {
          title: "REST API Development",
          subtopics: [
            "RESTful HTTP methods (`GET`, `POST`, `PUT`, `PATCH`, `DELETE`) and status codes",
            "JSON serialization with Jackson and `ResponseEntity` patterns",
            "Testing and documenting endpoints using Postman / OpenAPI"
          ]
        },
        {
          title: "Spring Data JPA",
          subtopics: [
            "`JpaRepository` and derived query method conventions",
            "Custom `@Query` JPQL queries, pagination (`Pageable`), and sorting",
            "Managing database transactions cleanly with `@Transactional`"
          ]
        },
        {
          title: "Spring Security",
          subtopics: [
            "Security filter chain, authentication, and role-based authorization",
            "Password hashing with `BCryptPasswordEncoder`",
            "Securing REST endpoints with JWT token-based stateless auth"
          ]
        },
        {
          title: "MySQL Integration",
          subtopics: [
            "Configuring DataSource and HikariCP connection pools for MySQL",
            "Mapping environment credentials safely and managing schema migrations",
            "End-to-end persistence testing against MySQL tables"
          ]
        }
      ]
    },
    {
      stage: 8,
      shortTitle: "Projects & Career Preparation",
      stageHeading: "STAGE 8: PROJECTS & CAREER PREPARATION",
      phase: "Career Ready",
      stageIcon: "fa-solid fa-briefcase",
      description:
        "Assemble portfolio-ready Java Full Stack applications, collaborate via Git & GitHub, deploy live builds, and prepare for technical interviews.",
      techIcons: [
        { name: "Real Projects", icon: "fa-solid fa-laptop-code" },
        { name: "Git & GitHub", icon: "fa-brands fa-github" },
        { name: "Deployment", icon: "fa-solid fa-rocket" },
        { name: "Interviews", icon: "fa-solid fa-user-tie" }
      ],
      pin: { xPct: 63.6364, yPct: 91.7614, side: "right" },
      topics: [
        {
          title: "Student Management System",
          subtopics: [
            "Designing relational student, course, and attendance schemas in MySQL",
            "Building RESTful CRUD endpoints with Spring Boot and Spring Data JPA",
            "Connecting responsive web dashboards with search and role access"
          ]
        },
        {
          title: "Employee Management System",
          subtopics: [
            "Implementing department mapping, leave requests, and payroll records",
            "Adding validation, pagination, and secure admin/employee roles",
            "Exporting structured reports and handling backend exceptions cleanly"
          ]
        },
        {
          title: "E-Commerce Application",
          subtopics: [
            "Catalog browsing, cart persistence, checkout flow, and order history",
            "Spring Security JWT login + role-based admin inventory dashboard",
            "End-to-end integration of React/Bootstrap frontend with Spring Boot APIs"
          ]
        },
        {
          title: "Git & GitHub",
          subtopics: [
            "Branching, committing, pull requests, and resolving merge conflicts",
            "Managing `.gitignore` safely so credentials stay out of repositories",
            "Writing clear README documentation for every portfolio project"
          ]
        },
        {
          title: "Application Deployment",
          subtopics: [
            "Building production `.jar` / `.war` artifacts with Maven",
            "Environment variables, production logging, and database configuration",
            "Hosting frontend, Spring Boot API, and MySQL instances online"
          ]
        },
        {
          title: "Resume Preparation",
          subtopics: [
            "Structuring a crisp developer resume focused on measurable project outcomes",
            "Highlighting Java, Spring Boot, SQL, and REST skills cleanly for ATS",
            "Linking GitHub repositories and deployed demos clearly"
          ]
        },
        {
          title: "Interview Preparation",
          subtopics: [
            "Core Java, OOP, Collections, SQL queries, and Spring Boot mock interviews",
            "Explaining project architecture, trade-offs, and debugging steps confidently",
            "Coding practice and HR communication readiness"
          ]
        }
      ]
    }
  ];

  function escapeHtml(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  document.addEventListener("DOMContentLoaded", function () {
    var stages = JAVA_ROADMAP_STAGES;
    var quickNav = document.getElementById("jrStageNav");
    var walkStatusEl = document.getElementById("jrWalkStatus");
    var walkerLayerEl = document.getElementById("jrWalkerLayer");
    var walkerEl = document.getElementById("jrWalker");
    var canvas = document.getElementById("jrRoadCanvas");
    var roadShadowPath = document.getElementById("jrRoadShadow");
    var roadAsphaltPath = document.getElementById("jrRoadAsphalt");
    var roadCenterLine = document.getElementById("jrRoadCenterLine");
    var travelersGroup = document.getElementById("jrTravelers");

    var mobileRoadFill = document.getElementById("jrMobileRoadFill");
    var mobileCenterLine = document.getElementById("jrMobileCenterLine");

    var modalBackdrop = document.getElementById("jrModalBackdrop");
    var modalCloseBtn = document.getElementById("jrModalClose");
    var modalStageIcon = document.getElementById("jrModalIcon");
    var modalStageBadge = document.getElementById("jrModalBadge");
    var modalPhaseBadge = document.getElementById("jrModalPhase");
    var modalTitle = document.getElementById("jrModalTitle");
    var modalDesc = document.getElementById("jrModalDesc");
    var modalStageFocus = document.getElementById("jrModalStageFocus");
    var modalTopicCount = document.getElementById("jrModalTopicCount");
    var modalTechList = document.getElementById("jrModalTechList");
    var modalExpandAllBtn = document.getElementById("jrExpandAllBtn");
    var modalTopicsList = document.getElementById("jrTopicsList");
    var modalPrevBtn = document.getElementById("jrModalPrev");
    var modalNextBtn = document.getElementById("jrModalNext");

    var activeStageNum = 1;
    var walkerStopIndex = 0; // 0 = Beginner Start, 1..8 = Milestone 1..8, 9 = Career Ready Goal
    var currentScrollProgress = 0;
    var currentPathLen = 0;
    var scrollRafId = 0;
    var scrollIdleTimer = 0;
    var lastScrollY = window.scrollY;
    var lastTravelDir = 1;
    var lastTriggerEl = null;
    var cachedCal = null;
    var SCROLL_IDLE_MS = 130;
    var reducedMotion =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    function isMobileMode() {
      return window.innerWidth <= 860;
    }

    function getActivePathEl() {
      return isMobileMode() ? mobileRoadFill : roadAsphaltPath;
    }

    function calibrateStops() {
      var pathEl = getActivePathEl();
      if (!pathEl || typeof pathEl.getTotalLength !== "function" || !canvas) {
        return { pathEl: null, totalLen: 0, stops: [] };
      }

      var totalLen = pathEl.getTotalLength();
      var stops = [0];

      if (!isMobileMode()) {
        for (var i = 0; i < stages.length; i++) {
          var targetX = (stages[i].pin.xPct / 100) * 1100;
          var targetY = (stages[i].pin.yPct / 100) * 1760;
          var bestLen = 0;
          var bestDistSq = Infinity;

          for (var len = 0; len <= totalLen; len += 5) {
            var p = pathEl.getPointAtLength(len);
            var dx = p.x - targetX;
            var dy = p.y - targetY;
            var dSq = dx * dx + dy * dy;
            if (dSq < bestDistSq) {
              bestDistSq = dSq;
              bestLen = len;
            }
          }

          var lo = Math.max(0, bestLen - 5);
          var hi = Math.min(totalLen, bestLen + 5);
          for (var rLen = lo; rLen <= hi; rLen += 0.5) {
            var rp = pathEl.getPointAtLength(rLen);
            var rdx = rp.x - targetX;
            var rdy = rp.y - targetY;
            var rdSq = rdx * rdx + rdy * rdy;
            if (rdSq < bestDistSq) {
              bestDistSq = rdSq;
              bestLen = rLen;
            }
          }
          stops.push(bestLen);
        }
      } else {
        var canvasRect = canvas.getBoundingClientRect();
        var railHeight = Math.max(1, canvasRect.height - 52);
        for (var m = 0; m < stages.length; m++) {
          var pinEl = canvas.querySelector('.jr-pin[data-stage="' + stages[m].stage + '"]');
          if (!pinEl) {
            stops.push((totalLen * (m + 1)) / (stages.length + 1));
            continue;
          }
          var pinRect = pinEl.getBoundingClientRect();
          var pinCenterY = pinRect.top + pinRect.height / 2 - canvasRect.top;
          var svgTargetY = ((pinCenterY - 26) / railHeight) * 1200;

          var mBestLen = 0;
          var mBestDiff = Infinity;
          for (var ml = 0; ml <= totalLen; ml += 3) {
            var mp = pathEl.getPointAtLength(ml);
            var diff = Math.abs(mp.y - svgTargetY);
            if (diff < mBestDiff) {
              mBestDiff = diff;
              mBestLen = ml;
            }
          }
          stops.push(mBestLen);
        }
      }

      stops.push(totalLen); // Stop 9 = Career Ready Goal
      return { pathEl: pathEl, totalLen: totalLen, stops: stops };
    }

    function setWalkerState(mode) {
      if (!walkerEl) return;
      walkerEl.classList.remove("is-walking", "is-paused", "is-celebrating");
      if (mode === "walking") walkerEl.classList.add("is-walking");
      else if (mode === "celebrating") walkerEl.classList.add("is-celebrating");
      else walkerEl.classList.add("is-paused");
      walkerEl.setAttribute("data-walker-state", mode);
    }

    function updateRoadWalkerPin(stageNum) {
      if (!canvas) return;
      canvas.querySelectorAll(".jr-milestone").forEach(function (node) {
        var match = stageNum != null && Number(node.getAttribute("data-stage")) === stageNum;
        node.classList.toggle("is-walker-at", match);
      });
    }

    function getRenderedPointOnCanvas(pathEl, len, canvasRect) {
      var pt = pathEl.getPointAtLength(len);
      var mobile = isMobileMode();
      if (!mobile) {
        return {
          pt: pt,
          canvasX: (pt.x / 1100) * canvasRect.width,
          canvasY: (pt.y / 1760) * canvasRect.height,
          leftCss: (pt.x / 1100) * 100 + "%"
        };
      }
      var railHeight = Math.max(1, canvasRect.height - 52);
      return {
        pt: pt,
        canvasX: pt.x,
        canvasY: 26 + (pt.y / 1200) * railHeight,
        leftCss: pt.x + "px"
      };
    }

    function positionWalkerAtLength(pathEl, len, totalLen, updateOrientation, travelDir) {
      if (!walkerEl || !pathEl || !canvas) return;
      var clampedLen = Math.max(0, Math.min(totalLen, len));
      var canvasRect = canvas.getBoundingClientRect();
      var layerRect = walkerLayerEl ? walkerLayerEl.getBoundingClientRect() : canvasRect;
      var pos = getRenderedPointOnCanvas(pathEl, clampedLen, canvasRect);
      var mobile = isMobileMode();

      walkerEl.style.left = pos.leftCss;
      walkerEl.style.top = canvasRect.top + pos.canvasY - layerRect.top + "px";

      var prevLen = Math.max(0, clampedLen - 3);
      var nextLen = Math.min(totalLen, clampedLen + 3);
      var p1 = pathEl.getPointAtLength(prevLen);
      var p2 = pathEl.getPointAtLength(nextLen);
      var dirSign = travelDir === -1 ? -1 : 1;
      var vx = (p2.x - p1.x) * dirSign;
      var vy = (p2.y - p1.y) * dirSign;
      if (mobile) {
        vy = vy * (Math.max(1, canvasRect.height - 52) / 1200);
      }

      var tangentAngleDeg = Math.round((Math.atan2(vy, vx) * 180) / Math.PI);
      walkerEl.setAttribute("data-tangent-deg", String(tangentAngleDeg));

      if (updateOrientation) {
        if (vx < -0.15) {
          walkerEl.classList.add("is-facing-left");
          walkerEl.classList.remove("is-facing-right");
        } else if (vx > 0.15) {
          walkerEl.classList.remove("is-facing-left");
          walkerEl.classList.add("is-facing-right");
        }
        var tiltDeg = Math.max(
          -10,
          Math.min(10, ((Math.atan2(vx, Math.max(1, Math.abs(vy))) * 180) / Math.PI) * 0.22)
        );
        walkerEl.style.setProperty("--jr-tilt", tiltDeg.toFixed(1) + "deg");
      }

      walkerEl.setAttribute("data-path-len", String(Math.round(clampedLen)));
      walkerEl.setAttribute("data-svg-x", String(Math.round(pos.pt.x)));
      walkerEl.setAttribute("data-svg-y", String(Math.round(pos.pt.y)));
    }

    function updateWalkStatusText(text) {
      if (!walkStatusEl) return;
      var spanEl = walkStatusEl.querySelector("span");
      if (spanEl) spanEl.textContent = text;
    }

    function getScrollProgress() {
      if (!canvas || !cachedCal || !cachedCal.pathEl) return 0;
      var canvasRect = canvas.getBoundingClientRect();
      var canvasTopDoc = window.scrollY + canvasRect.top;
      var startPos = getRenderedPointOnCanvas(cachedCal.pathEl, 0, canvasRect);
      var endPos = getRenderedPointOnCanvas(cachedCal.pathEl, cachedCal.totalLen, canvasRect);

      // Anchor character near the vertical center of the viewport while scrolling through the roadmap
      var centerY = window.innerHeight * 0.5;
      var maxDocScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);

      var startScrollY = Math.max(0, canvasTopDoc + startPos.canvasY - centerY);
      var endScrollY = Math.min(maxDocScroll, canvasTopDoc + endPos.canvasY - centerY);

      if (endScrollY <= startScrollY + 40) {
        endScrollY = Math.min(maxDocScroll, canvasTopDoc + canvasRect.height - centerY);
        startScrollY = Math.max(0, Math.min(startScrollY, endScrollY - 100));
      }

      var span = Math.max(1, endScrollY - startScrollY);
      return Math.max(0, Math.min(1, (window.scrollY - startScrollY) / span));
    }

    function getMilestoneStopForLength(stops, len) {
      if (!stops || stops.length < 2) return 0;
      if (len >= stops[stops.length - 1] - 25) return stops.length - 1;
      for (var i = stages.length; i >= 1; i--) {
        if (len >= stops[i] - 45) return i;
      }
      return 0;
    }

    function applyScrollWalkerState(isMovingNow, travelDir) {
      if (!cachedCal || !cachedCal.pathEl || !cachedCal.stops.length) return;

      var prevLen = currentPathLen;
      currentScrollProgress = getScrollProgress();
      currentPathLen = currentScrollProgress * cachedCal.totalLen;
      var movedAlongRoad = Math.abs(currentPathLen - prevLen) > 0.2;
      var activelyWalking = isMovingNow && movedAlongRoad && !reducedMotion;

      walkerStopIndex = getMilestoneStopForLength(cachedCal.stops, currentPathLen);
      var goalReached = currentScrollProgress >= 0.995 || walkerStopIndex === cachedCal.stops.length - 1;
      var pctLabel = Math.round(currentScrollProgress * 100);

      positionWalkerAtLength(
        cachedCal.pathEl,
        currentPathLen,
        cachedCal.totalLen,
        activelyWalking,
        travelDir
      );

      if (walkerEl) {
        walkerEl.setAttribute("data-scroll-progress", String(pctLabel));
      }

      if (walkerStopIndex >= 1 && walkerStopIndex <= stages.length) {
        updateRoadWalkerPin(walkerStopIndex);
      } else if (goalReached) {
        updateRoadWalkerPin(stages.length);
      } else {
        updateRoadWalkerPin(null);
      }

      if (goalReached) {
        if (walkerEl) {
          walkerEl.style.setProperty("--jr-tilt", "0deg");
          walkerEl.classList.remove("is-facing-left");
          walkerEl.classList.add("is-facing-right");
        }
        setWalkerState("celebrating");
        updateWalkStatusText("Destination Reached: Career Ready! (100%)");
        return;
      }

      if (activelyWalking) {
        setWalkerState("walking");
      } else {
        if (walkerEl) walkerEl.style.setProperty("--jr-tilt", "0deg");
        setWalkerState("paused");
      }

      if (currentScrollProgress <= 0.005) {
        updateWalkStatusText("Scroll down to walk along the Java roadmap");
      } else if (walkerStopIndex >= 1 && walkerStopIndex <= stages.length) {
        updateWalkStatusText(
          "Stage " +
            walkerStopIndex +
            " of " +
            stages.length +
            ": " +
            stages[walkerStopIndex - 1].shortTitle +
            " (" +
            pctLabel +
            "%)"
        );
      } else {
        updateWalkStatusText("Walking toward Stage 1 (" + pctLabel + "%)");
      }
    }

    function initScrollLinkedJourney() {
      cachedCal = calibrateStops();
      if (!cachedCal.pathEl || !cachedCal.stops.length) return;

      lastScrollY = window.scrollY;
      // Place character stationary at Start: Beginner (or synced to initial scroll position)
      applyScrollWalkerState(false, 1);

      window.addEventListener(
        "scroll",
        function () {
          var nowY = window.scrollY;
          var dy = nowY - lastScrollY;
          if (Math.abs(dy) >= 0.5) {
            lastTravelDir = dy > 0 ? 1 : -1;
          }
          lastScrollY = nowY;

          if (!scrollRafId) {
            scrollRafId = window.requestAnimationFrame(function () {
              scrollRafId = 0;
              applyScrollWalkerState(true, lastTravelDir);
            });
          }

          if (scrollIdleTimer) {
            window.clearTimeout(scrollIdleTimer);
          }
          scrollIdleTimer = window.setTimeout(function () {
            scrollIdleTimer = 0;
            applyScrollWalkerState(false, lastTravelDir);
          }, SCROLL_IDLE_MS);
        },
        { passive: true }
      );
    }

    function animateRoadPaths() {
      var paths = [roadShadowPath, roadAsphaltPath, mobileRoadFill];
      paths.forEach(function (pathEl) {
        if (!pathEl || typeof pathEl.getTotalLength !== "function") return;
        var length = Math.ceil(pathEl.getTotalLength());
        if (reducedMotion) {
          pathEl.style.strokeDasharray = "none";
          pathEl.style.strokeDashoffset = "0";
          return;
        }
        pathEl.style.strokeDasharray = String(length);
        pathEl.style.strokeDashoffset = String(length);
        pathEl.getBoundingClientRect();
        pathEl.classList.add("is-drawn");
      });

      if (reducedMotion) {
        if (roadCenterLine) roadCenterLine.classList.add("is-reduced");
        if (mobileCenterLine) mobileCenterLine.classList.add("is-reduced");
        if (travelersGroup) travelersGroup.style.display = "none";
      } else {
        window.setTimeout(function () {
          if (roadCenterLine) roadCenterLine.classList.add("is-active");
          if (mobileCenterLine) mobileCenterLine.classList.add("is-active");
        }, 700);
      }
    }

    function renderQuickNav() {
      if (!quickNav) return;
      quickNav.innerHTML = stages
        .map(function (st) {
          var isActive = st.stage === activeStageNum;
          return (
            '<button type="button" class="jr-jump-pill' +
            (isActive ? " is-active" : "") +
            '" data-stage="' +
            st.stage +
            '" aria-pressed="' +
            (isActive ? "true" : "false") +
            '">' +
            '<span class="jr-jump-num">' + st.stage + "</span>" +
            '<span class="jr-jump-text">' + escapeHtml(st.shortTitle) + "</span>" +
            "</button>"
          );
        })
        .join("");
    }

    function renderMilestones() {
      if (!canvas) return;
      var milestonesHtml = stages
        .map(function (st, idx) {
          var isActive = st.stage === activeStageNum;
          var techHtml = st.techIcons
            .map(function (tech) {
              return (
                '<span class="jr-tech-chip" title="' +
                escapeHtml(tech.name) +
                '">' +
                '<i class="' + escapeHtml(tech.icon) + '" aria-hidden="true"></i>' +
                "<span>" + escapeHtml(tech.name) + "</span>" +
                "</span>"
              );
            })
            .join("");

          return (
            '<div class="jr-milestone jr-milestone-' +
            escapeHtml(st.pin.side) +
            (isActive ? " is-active" : "") +
            '" data-stage="' +
            st.stage +
            '" style="--jr-x: ' +
            st.pin.xPct +
            "%; --jr-y: " +
            st.pin.yPct +
            "%; --stagger: " +
            idx +
            '">' +
            '<button type="button" class="jr-pin" data-stage="' +
            st.stage +
            '" aria-label="Open Stage ' +
            st.stage +
            ": " +
            escapeHtml(st.shortTitle) +
            '">' +
            '<span class="jr-pin-ring" aria-hidden="true"></span>' +
            '<span class="jr-pin-core">' +
            '<i class="' + escapeHtml(st.stageIcon) + '" aria-hidden="true"></i>' +
            "</span>" +
            '<span class="jr-pin-number">' + st.stage + "</span>" +
            "</button>" +
            '<span class="jr-connector" aria-hidden="true"></span>' +
            '<button type="button" class="jr-card" data-stage="' +
            st.stage +
            '" aria-label="Explore Stage ' +
            st.stage +
            ": " +
            escapeHtml(st.shortTitle) +
            '">' +
            '<div class="jr-card-header">' +
            '<span class="jr-stage-pill">Stage ' + st.stage + "</span>" +
            '<span class="jr-phase-tag">' + escapeHtml(st.phase) + "</span>" +
            "</div>" +
            '<h2 class="jr-card-title">' + escapeHtml(st.shortTitle) + "</h2>" +
            '<p class="jr-card-desc">' + escapeHtml(st.description) + "</p>" +
            '<div class="jr-card-techs">' + techHtml + "</div>" +
            '<div class="jr-card-footer">' +
            '<span class="jr-card-meta">' +
            '<i class="fas fa-book-open" aria-hidden="true"></i> ' +
            "Stage " +
            st.stage +
            " &middot; " +
            st.topics.length +
            " Topics" +
            "</span>" +
            '<span class="jr-card-cta">Explore <i class="fas fa-arrow-right" aria-hidden="true"></i></span>' +
            "</div>" +
            "</button>" +
            "</div>"
          );
        })
        .join("");

      canvas.insertAdjacentHTML("beforeend", milestonesHtml);
    }

    function updateActiveVisuals(stageNum) {
      activeStageNum = stageNum;
      if (quickNav) {
        quickNav.querySelectorAll(".jr-jump-pill").forEach(function (pill) {
          var match = Number(pill.getAttribute("data-stage")) === stageNum;
          pill.classList.toggle("is-active", match);
          pill.setAttribute("aria-pressed", match ? "true" : "false");
        });
      }
      if (canvas) {
        canvas.querySelectorAll(".jr-milestone").forEach(function (node) {
          var match = Number(node.getAttribute("data-stage")) === stageNum;
          node.classList.toggle("is-active", match);
        });
      }
    }

    function updateExpandAllLabel() {
      if (!modalExpandAllBtn || !modalTopicsList) return;
      var topicBtns = modalTopicsList.querySelectorAll(".jr-topic-toggle");
      var allExpanded =
        topicBtns.length > 0 &&
        Array.prototype.every.call(topicBtns, function (btn) {
          return btn.getAttribute("aria-expanded") === "true";
        });
      modalExpandAllBtn.textContent = allExpanded ? "Collapse All Topics" : "Expand All Topics";
      modalExpandAllBtn.setAttribute("data-state", allExpanded ? "expanded" : "collapsed");
    }

    function populateStageModal(stageObj) {
      if (!stageObj) return;
      if (modalStageIcon) {
        modalStageIcon.innerHTML =
          '<i class="' + escapeHtml(stageObj.stageIcon) + '" aria-hidden="true"></i>';
      }
      if (modalStageBadge) modalStageBadge.textContent = "STAGE " + stageObj.stage + " OF " + stages.length;
      if (modalPhaseBadge) modalPhaseBadge.textContent = stageObj.phase;
      if (modalTitle) modalTitle.textContent = stageObj.stageHeading;
      if (modalDesc) modalDesc.textContent = stageObj.description;
      if (modalStageFocus) modalStageFocus.textContent = stageObj.phase;
      if (modalTopicCount) modalTopicCount.textContent = stageObj.topics.length + " Topics";

      if (modalTechList) {
        modalTechList.innerHTML = stageObj.techIcons
          .map(function (tech) {
            return (
              '<span class="jr-modal-tech-chip">' +
              '<i class="' + escapeHtml(tech.icon) + '" aria-hidden="true"></i>' +
              "<span>" + escapeHtml(tech.name) + "</span>" +
              "</span>"
            );
          })
          .join("");
      }

      if (modalTopicsList) {
        modalTopicsList.innerHTML = stageObj.topics
          .map(function (topic, index) {
            var isOpen = index === 0;
            var bodyId = "jrTopicBody-" + stageObj.stage + "-" + index;
            var subsHtml = topic.subtopics
              .map(function (sub) {
                return (
                  '<li><i class="fas fa-check-circle" aria-hidden="true"></i><span>' +
                  escapeHtml(sub) +
                  "</span></li>"
                );
              })
              .join("");

            return (
              '<div class="jr-topic-item' +
              (isOpen ? " is-open" : "") +
              '">' +
              '<button type="button" class="jr-topic-toggle" aria-expanded="' +
              (isOpen ? "true" : "false") +
              '" aria-controls="' +
              bodyId +
              '">' +
              '<span class="jr-topic-heading">' +
              '<span class="jr-topic-index">' + (index + 1) + "</span>" +
              '<span class="jr-topic-name">' + escapeHtml(topic.title) + "</span>" +
              "</span>" +
              '<i class="fas fa-chevron-down jr-topic-chevron" aria-hidden="true"></i>' +
              "</button>" +
              '<div class="jr-topic-body" id="' +
              bodyId +
              '"' +
              (isOpen ? "" : " hidden") +
              ">" +
              '<ul class="jr-subtopic-list">' + subsHtml + "</ul>" +
              "</div>" +
              "</div>"
            );
          })
          .join("");
      }

      if (modalPrevBtn) {
        modalPrevBtn.disabled = stageObj.stage <= 1;
        modalPrevBtn.setAttribute("data-target-stage", String(stageObj.stage - 1));
      }
      if (modalNextBtn) {
        modalNextBtn.disabled = stageObj.stage >= stages.length;
        modalNextBtn.setAttribute("data-target-stage", String(stageObj.stage + 1));
      }

      updateExpandAllLabel();
    }

    function openStageModal(stageNum, triggerEl) {
      var stageObj = stages.find(function (s) {
        return s.stage === Number(stageNum);
      });
      if (!stageObj || !modalBackdrop) return;

      updateActiveVisuals(stageObj.stage);
      if (triggerEl) lastTriggerEl = triggerEl;
      populateStageModal(stageObj);

      modalBackdrop.classList.add("is-open");
      modalBackdrop.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";
      if (modalTopicsList) modalTopicsList.scrollTop = 0;
      if (modalCloseBtn) modalCloseBtn.focus();
    }

    function closeStageModal() {
      if (!modalBackdrop || !modalBackdrop.classList.contains("is-open")) return;
      modalBackdrop.classList.remove("is-open");
      modalBackdrop.setAttribute("aria-hidden", "true");
      document.body.style.overflow = "";
      if (lastTriggerEl && typeof lastTriggerEl.focus === "function") {
        lastTriggerEl.focus();
      }
    }

    if (quickNav) {
      quickNav.addEventListener("click", function (e) {
        var pill = e.target.closest(".jr-jump-pill");
        if (!pill) return;
        var stNum = Number(pill.getAttribute("data-stage"));
        var targetMilestone = canvas ? canvas.querySelector('.jr-milestone[data-stage="' + stNum + '"]') : null;
        if (targetMilestone) {
          targetMilestone.scrollIntoView({
            behavior: reducedMotion ? "auto" : "smooth",
            block: "center"
          });
        }
        openStageModal(stNum, pill);
      });
    }

    if (canvas) {
      canvas.addEventListener("click", function (e) {
        var trigger = e.target.closest(".jr-pin, .jr-card");
        if (!trigger) return;
        var stageNum = Number(trigger.getAttribute("data-stage"));
        openStageModal(stageNum, trigger);
      });
    }

    if (modalTopicsList) {
      modalTopicsList.addEventListener("click", function (e) {
        var toggle = e.target.closest(".jr-topic-toggle");
        if (!toggle) return;
        var item = toggle.closest(".jr-topic-item");
        var bodyId = toggle.getAttribute("aria-controls");
        var body = bodyId ? document.getElementById(bodyId) : null;
        var willOpen = toggle.getAttribute("aria-expanded") !== "true";

        toggle.setAttribute("aria-expanded", willOpen ? "true" : "false");
        if (item) item.classList.toggle("is-open", willOpen);
        if (body) body.hidden = !willOpen;
        updateExpandAllLabel();
      });
    }

    if (modalExpandAllBtn) {
      modalExpandAllBtn.addEventListener("click", function () {
        if (!modalTopicsList) return;
        var shouldOpen = modalExpandAllBtn.getAttribute("data-state") !== "expanded";
        modalTopicsList.querySelectorAll(".jr-topic-item").forEach(function (item) {
          var toggle = item.querySelector(".jr-topic-toggle");
          var body = item.querySelector(".jr-topic-body");
          item.classList.toggle("is-open", shouldOpen);
          if (toggle) toggle.setAttribute("aria-expanded", shouldOpen ? "true" : "false");
          if (body) body.hidden = !shouldOpen;
        });
        updateExpandAllLabel();
      });
    }

    if (modalPrevBtn) {
      modalPrevBtn.addEventListener("click", function () {
        var target = Number(modalPrevBtn.getAttribute("data-target-stage"));
        if (target >= 1) {
          openStageModal(target, null);
        }
      });
    }

    if (modalNextBtn) {
      modalNextBtn.addEventListener("click", function () {
        var target = Number(modalNextBtn.getAttribute("data-target-stage"));
        if (target <= stages.length) {
          openStageModal(target, null);
        }
      });
    }

    if (modalCloseBtn) {
      modalCloseBtn.addEventListener("click", closeStageModal);
    }

    if (modalBackdrop) {
      modalBackdrop.addEventListener("click", function (e) {
        if (e.target === modalBackdrop) {
          closeStageModal();
        }
      });
    }

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        closeStageModal();
      }
    });

    var resizeTimer = 0;
    window.addEventListener("resize", function () {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(function () {
        var cal = calibrateStops();
        if (!cal.pathEl || !cal.stops.length) return;
        cachedCal = cal;
        applyScrollWalkerState(false, lastTravelDir);
      }, 120);
    });

    window.JAVA_FULLSTACK_ROADMAP_STAGES = stages;
    window.JAVA_ROADMAP_WALKER = {
      getState: function () {
        return {
          walkerStopIndex: walkerStopIndex,
          scrollProgress: currentScrollProgress,
          currentPathLen: Math.round(currentPathLen),
          walkerState: walkerEl ? walkerEl.getAttribute("data-walker-state") : null
        };
      }
    };

    renderQuickNav();
    renderMilestones();
    animateRoadPaths();
    initScrollLinkedJourney();
  });
})(window, document);
