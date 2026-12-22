(function (window) {
  "use strict";

  window.ROHIL_ROADMAP_COURSE_DATA = {
    "slug": "java-fullstack",
    "courseName": "Java Full Stack Development",
    "title": "Java Full Stack Development Roadmap",
    "subtitle": "Your Complete Journey from Programming Beginner to Full Stack Java Developer.",
    "heroIcon": "fa-brands fa-java",
    "bannerImage": "banner images/java programming.webp",
    "bannerAlt": "Java Full Stack Development Roadmap banner showing Java emblem and code architecture",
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
        "label": "Technology Stack"
      },
      {
        "icon": "fas fa-briefcase",
        "label": "Career Preparation"
      }
    ],
    "stages": [
      {
        "stage": 1,
        "shortTitle": "Programming Fundamentals",
        "stageHeading": "STAGE 1: PROGRAMMING FUNDAMENTALS",
        "phase": "Beginner",
        "stageIcon": "fa-solid fa-lightbulb",
        "description": "Build a strong analytical foundation in problem-solving, algorithmic thinking, and core computer science principles before writing full-scale code.",
        "techIcons": [
          {
            "name": "Logic Building",
            "icon": "fa-solid fa-brain"
          },
          {
            "name": "Flowcharts",
            "icon": "fa-solid fa-diagram-project"
          },
          {
            "name": "Algorithms",
            "icon": "fa-solid fa-code-branch"
          }
        ],
        "skills": [
          "Structured problem decomposition and dry-run tracing",
          "Writing clear pseudocode and logical flowcharts",
          "Implementing core number, array, and search algorithms"
        ],
        "projects": [
          {
            "title": "Logic & Algorithm Problem Bank",
            "summary": "Solve foundational number-series, pattern, sorting, and searching exercises using flowcharts and dry-run trace tables."
          }
        ],
        "topics": [
          {
            "title": "Introduction to Programming",
            "subtopics": [
              "What programming languages do and how programs run",
              "Compilers vs interpreters and source-to-machine translation",
              "Writing structured, readable first programs"
            ]
          },
          {
            "title": "Computer Fundamentals",
            "subtopics": [
              "CPU, RAM, storage, and operating system basics",
              "Binary, hexadecimal, and character encoding (ASCII / UTF-8)",
              "File systems, terminal navigation, and environment setup"
            ]
          },
          {
            "title": "Logic Building",
            "subtopics": [
              "Breaking real-world problems into step-by-step inputs and outputs",
              "Dry-running variable states and tracing execution paths",
              "Pattern-thinking with conditions and iteration logic"
            ]
          },
          {
            "title": "Flowcharts",
            "subtopics": [
              "Standard flowchart symbols (start/end, process, decision, input/output)",
              "Drawing branching and looping program flows visually",
              "Validating edge cases before translating logic into code"
            ]
          },
          {
            "title": "Algorithms",
            "subtopics": [
              "Characteristics of clear, finite, step-by-step algorithms",
              "Searching, counting, swapping, and number-problem algorithms",
              "Introduction to time and space efficiency"
            ]
          }
        ]
      },
      {
        "stage": 2,
        "shortTitle": "Web Fundamentals",
        "stageHeading": "STAGE 2: WEB FUNDAMENTALS",
        "phase": "Frontend",
        "stageIcon": "fa-solid fa-globe",
        "description": "Design responsive, interactive user interfaces that connect seamlessly to your Java backend APIs.",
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
          },
          {
            "name": "Bootstrap",
            "icon": "fa-brands fa-bootstrap"
          }
        ],
        "skills": [
          "Structuring accessible semantic HTML5 pages and forms",
          "Designing responsive layouts with CSS3 Flexbox, Grid, and Bootstrap",
          "Manipulating the DOM and handling form validation with JavaScript"
        ],
        "projects": [
          {
            "title": "Responsive Coaching Portal Landing Page",
            "summary": "Build a multi-section responsive academy portal page featuring Bootstrap cards, course enquiry validation, and interactive DOM tabs."
          }
        ],
        "topics": [
          {
            "title": "HTML5",
            "subtopics": [
              "Semantic page structure (header, nav, main, section, footer)",
              "Forms, validation attributes, tables, and accessible media",
              "SEO-friendly headings and metadata fundamentals"
            ]
          },
          {
            "title": "CSS3",
            "subtopics": [
              "Box model, selectors, specificity, and CSS custom properties",
              "Modern Flexbox and CSS Grid page layouts",
              "Media queries, responsive typography, and smooth transitions"
            ]
          },
          {
            "title": "JavaScript",
            "subtopics": [
              "Variables, functions, arrays, objects, and ES6+ syntax",
              "DOM manipulation, event handling, and form validation",
              "Asynchronous Fetch API calls to consume REST endpoints"
            ]
          },
          {
            "title": "Bootstrap",
            "subtopics": [
              "12-column responsive grid system and spacing utilities",
              "Pre-built navbars, cards, modals, alerts, and form controls",
              "Rapid responsive prototyping with consistent UI components"
            ]
          }
        ]
      },
      {
        "stage": 3,
        "shortTitle": "Core Java",
        "stageHeading": "STAGE 3: CORE JAVA",
        "phase": "Core Language",
        "stageIcon": "fa-brands fa-java",
        "description": "Master Java syntax, object-oriented design principles, robust exception handling, collections, concurrency, and file I/O.",
        "techIcons": [
          {
            "name": "Java JDK",
            "icon": "fa-brands fa-java"
          },
          {
            "name": "OOP Architecture",
            "icon": "fa-solid fa-cubes"
          },
          {
            "name": "Collections & Threads",
            "icon": "fa-solid fa-gears"
          }
        ],
        "skills": [
          "Designing modular Java classes with inheritance and polymorphism",
          "Writing safe, fault-tolerant code using exception handling and collections",
          "Handling concurrent tasks with threads and file I/O streams"
        ],
        "projects": [
          {
            "title": "Console Banking & Inventory Ledger",
            "summary": "Create a Core Java OOP application managing accounts, transaction logs stored in files, and custom exception validation."
          }
        ],
        "topics": [
          {
            "title": "Java Introduction",
            "subtopics": [
              "JDK, JRE, and JVM architecture & platform independence",
              "Bytecode compilation (javac) and execution lifecycle",
              "Package structure and IDE workflow setup"
            ]
          },
          {
            "title": "Variables and Data Types",
            "subtopics": [
              "Primitive data types (byte, short, int, long, float, double, char, boolean)",
              "Type casting (widening and narrowing) and Wrapper classes",
              "Local, instance, static variables, and final constants"
            ]
          },
          {
            "title": "Operators",
            "subtopics": [
              "Arithmetic, relational, logical, and assignment operators",
              "Unary, ternary, and bitwise operators",
              "Operator precedence and expression evaluation rules"
            ]
          },
          {
            "title": "Conditional Statements",
            "subtopics": [
              "if, else if, else, and nested decision blocks",
              "switch statements and enhanced switch expressions",
              "Clean branching patterns and guard clauses"
            ]
          },
          {
            "title": "Loops",
            "subtopics": [
              "for, while, do-while, and enhanced for-each loops",
              "break and continue loop flow controls",
              "Nested loops for matrices, grids, and pattern problems"
            ]
          },
          {
            "title": "Arrays",
            "subtopics": [
              "Single-dimensional and multi-dimensional arrays",
              "Array traversal, sorting, searching, and java.util.Arrays utilities",
              "Common boundary checks and memory layout concepts"
            ]
          },
          {
            "title": "Strings",
            "subtopics": [
              "String immutability and the String Constant Pool",
              "Core String methods (slicing, formatting, comparison, splitting)",
              "Mutable text handling with StringBuilder and StringBuffer"
            ]
          },
          {
            "title": "OOPS Concepts",
            "subtopics": [
              "Why object-oriented programming solves large-scale software complexity",
              "Four pillars of OOP and real-world domain modeling",
              "Cohesion, coupling, and clean modular design"
            ]
          },
          {
            "title": "Classes and Objects",
            "subtopics": [
              "Declaring fields, methods, and object instantiation with new",
              "this keyword, stack vs heap references, and access modifiers",
              "Static members vs instance state and toString() / equals()"
            ]
          },
          {
            "title": "Constructors",
            "subtopics": [
              "Default, no-argument, and parameterized constructors",
              "Constructor overloading and this() constructor chaining",
              "Initialization order in classes"
            ]
          },
          {
            "title": "Inheritance",
            "subtopics": [
              "Single, multilevel, and hierarchical inheritance with extends",
              "super keyword for parent constructors and methods",
              "Method overriding and IS-A vs HAS-A composition design"
            ]
          },
          {
            "title": "Polymorphism",
            "subtopics": [
              "Compile-time polymorphism via method overloading",
              "Runtime polymorphism via dynamic method dispatch",
              "Upcasting, downcasting, and flexible API contracts"
            ]
          },
          {
            "title": "Abstraction",
            "subtopics": [
              "Abstract classes vs concrete subclasses",
              "Interfaces, multiple interface implementation, and default/static methods",
              "Decoupling business contracts from implementation details"
            ]
          },
          {
            "title": "Encapsulation",
            "subtopics": [
              "Information hiding with private fields and controlled getters/setters",
              "Enforcing domain validation inside setters",
              "Designing immutable Java classes cleanly"
            ]
          },
          {
            "title": "Exception Handling",
            "subtopics": [
              "Checked vs unchecked exceptions and the Throwable hierarchy",
              "try, catch, finally, throw, and throws blocks",
              "Try-with-resources and custom business exception classes"
            ]
          },
          {
            "title": "Collections Framework",
            "subtopics": [
              "List (ArrayList, LinkedList), Set (HashSet, TreeSet), and Map (HashMap, TreeMap)",
              "Generics (<T>), Iterator, and sorting with Comparable & Comparator",
              "Introduction to Java Streams (filter, map, collect)"
            ]
          },
          {
            "title": "Multithreading",
            "subtopics": [
              "Thread class vs Runnable interface and thread lifecycle",
              "Synchronization, race-condition prevention, and ExecutorService thread pools",
              "Inter-thread coordination essentials"
            ]
          },
          {
            "title": "File Handling",
            "subtopics": [
              "File / Path management with java.io and NIO.2 (Files)",
              "Byte streams and character streams (BufferedReader, BufferedWriter)",
              "Safe resource closing and CSV/text file processing"
            ]
          }
        ]
      },
      {
        "stage": 4,
        "shortTitle": "Database Management",
        "stageHeading": "STAGE 4: DATABASE MANAGEMENT",
        "phase": "Database",
        "stageIcon": "fa-solid fa-database",
        "description": "Model normalized relational schemas and write fast, reliable SQL queries with MySQL for backend applications.",
        "techIcons": [
          {
            "name": "SQL",
            "icon": "fa-solid fa-database"
          },
          {
            "name": "MySQL",
            "icon": "fa-solid fa-table"
          },
          {
            "name": "Schema Design",
            "icon": "fa-solid fa-diagram-next"
          }
        ],
        "skills": [
          "Designing normalized 3NF relational database schemas in MySQL",
          "Writing DDL, DML, multi-table JOINs, and nested subqueries",
          "Enforcing integrity using primary keys, foreign keys, and constraints"
        ],
        "projects": [
          {
            "title": "University & Enrollment Relational Schema",
            "summary": "Model courses, batches, students, and grades in MySQL with reporting SQL queries using JOINs and aggregations."
          }
        ],
        "topics": [
          {
            "title": "SQL Fundamentals",
            "subtopics": [
              "Relational database concepts: tables, rows, columns, and schemas",
              "SQL data types (numeric, text, date/time, boolean)",
              "Filtering, sorting, grouping, and aggregate functions"
            ]
          },
          {
            "title": "MySQL",
            "subtopics": [
              "Installing and using MySQL Server & MySQL Workbench / CLI",
              "Managing databases, users, privileges, and transactions",
              "Running multi-table queries on realistic datasets"
            ]
          },
          {
            "title": "DDL, DML and DQL",
            "subtopics": [
              "DDL: CREATE, ALTER, DROP, and TRUNCATE schema commands",
              "DML: INSERT, UPDATE, and DELETE record operations",
              "DQL: SELECT, WHERE, GROUP BY, HAVING, and ORDER BY"
            ]
          },
          {
            "title": "Joins",
            "subtopics": [
              "INNER JOIN, LEFT JOIN, RIGHT JOIN, and CROSS JOIN",
              "Self-joins and joining three or more normalized tables",
              "Choosing the right join strategy for accurate reporting"
            ]
          },
          {
            "title": "Subqueries",
            "subtopics": [
              "Single-row and multi-row subqueries with IN, ANY, and EXISTS",
              "Correlated subqueries inside SELECT and WHERE clauses",
              "Comparing subqueries vs joins for clarity and speed"
            ]
          },
          {
            "title": "Constraints",
            "subtopics": [
              "PRIMARY KEY, FOREIGN KEY, and referential integrity actions",
              "UNIQUE, NOT NULL, CHECK, and DEFAULT rules",
              "AUTO_INCREMENT and basic index usage"
            ]
          },
          {
            "title": "Database Design",
            "subtopics": [
              "Entity-Relationship (ER) modeling: 1:1, 1:N, and M:N relationships",
              "Normalization forms (1NF, 2NF, 3NF) to avoid data anomalies",
              "Designing clean production schemas for Java backend apps"
            ]
          }
        ]
      },
      {
        "stage": 5,
        "shortTitle": "Advanced Java",
        "stageHeading": "STAGE 5: ADVANCED JAVA",
        "phase": "Server-Side",
        "stageIcon": "fa-solid fa-server",
        "description": "Connect Java applications directly to databases, build server-side web components, manage build dependencies, and deploy on Tomcat.",
        "techIcons": [
          {
            "name": "JDBC",
            "icon": "fa-solid fa-plug"
          },
          {
            "name": "Servlets & JSP",
            "icon": "fa-solid fa-server"
          },
          {
            "name": "Maven",
            "icon": "fa-solid fa-box-open"
          },
          {
            "name": "Tomcat",
            "icon": "fa-solid fa-feather-pointed"
          }
        ],
        "skills": [
          "Connecting Java applications to MySQL via JDBC cleanly",
          "Handling HTTP request/response lifecycles with Servlets and JSP",
          "Managing user sessions and packaging Maven builds for Tomcat"
        ],
        "projects": [
          {
            "title": "Servlet + JSP Session Portal",
            "summary": "Develop a Maven-built Servlet/JSP web app backed by JDBC and MySQL with login session tracking on Apache Tomcat."
          }
        ],
        "topics": [
          {
            "title": "JDBC",
            "subtopics": [
              "Connecting Java apps to MySQL using Connection, Statement, and ResultSet",
              "PreparedStatement for SQL-injection protection and parameterized queries",
              "Batch updates and transaction handling (commit, rollback)"
            ]
          },
          {
            "title": "JDBC Architecture",
            "subtopics": [
              "JDBC API layer vs JDBC Driver Manager",
              "JDBC driver types and Type 4 Thin Driver internals",
              "Connection pooling concepts for scalable applications"
            ]
          },
          {
            "title": "Servlets",
            "subtopics": [
              "HTTP request/response lifecycle (init, service, destroy)",
              "HttpServlet, doGet, doPost, request parameters, and headers",
              "ServletContext, ServletConfig, filters, and MVC request routing"
            ]
          },
          {
            "title": "JSP",
            "subtopics": [
              "JSP lifecycle and translation into Servlets",
              "Directives, Expression Language (EL), and JSTL tags",
              "Separating business logic from HTML view templates"
            ]
          },
          {
            "title": "Session Management",
            "subtopics": [
              "Why HTTP is stateless and how state is preserved",
              "URL rewriting, Hidden Form Fields, Cookies, and HttpSession",
              "Secure login state handling and session invalidation"
            ]
          },
          {
            "title": "Maven",
            "subtopics": [
              "Standard Maven directory layout and pom.xml dependencies",
              "Build lifecycle goals (clean, compile, test, package)",
              "Managing local/central repositories and plugins cleanly"
            ]
          },
          {
            "title": "Apache Tomcat",
            "subtopics": [
              "Servlet container architecture and directory layout",
              "Configuring web.xml / annotations and packaging .war files",
              "Deploying, running, and reading server logs in Tomcat"
            ]
          }
        ]
      },
      {
        "stage": 6,
        "shortTitle": "Hibernate & JPA",
        "stageHeading": "STAGE 6: HIBERNATE & JPA",
        "phase": "Persistence",
        "stageIcon": "fa-solid fa-layer-group",
        "description": "Eliminate repetitive boilerplate SQL by mapping Java domain objects seamlessly to database tables using ORM, Hibernate, and JPA.",
        "techIcons": [
          {
            "name": "Hibernate ORM",
            "icon": "fa-solid fa-layer-group"
          },
          {
            "name": "Entity Mapping",
            "icon": "fa-solid fa-link"
          },
          {
            "name": "JPA",
            "icon": "fa-solid fa-database"
          }
        ],
        "skills": [
          "Mapping Java entities and relationships with Hibernate and JPA",
          "Executing type-safe CRUD operations and JPQL queries",
          "Optimizing lazy/eager fetching and entity lifecycle states"
        ],
        "projects": [
          {
            "title": "Hibernate ORM Catalog Persistence Module",
            "summary": "Replace manual SQL boilerplate with JPA-annotated entities for products, categories, and orders with relational cascade mappings."
          }
        ],
        "topics": [
          {
            "title": "ORM Concepts",
            "subtopics": [
              "Object-Relational impedance mismatch and why ORM solves it",
              "Mapping Java classes/fields cleanly to relational tables/columns",
              "Comparing manual JDBC vs ORM productivity and maintainability"
            ]
          },
          {
            "title": "Hibernate Architecture",
            "subtopics": [
              "Core components: Configuration, SessionFactory, Session, Transaction",
              "Entity states: Transient, Persistent, and Detached lifecycle",
              "First-level vs second-level caching fundamentals"
            ]
          },
          {
            "title": "Entity Mapping",
            "subtopics": [
              "@Entity, @Table, @Id, @GeneratedValue, and @Column annotations",
              "Primary key generation strategies (IDENTITY, SEQUENCE, AUTO)",
              "Configuring SQL dialects and schema generation safely"
            ]
          },
          {
            "title": "CRUD Operations",
            "subtopics": [
              "Persisting, reading, updating, and removing entities cleanly",
              "Writing JPQL / HQL object queries and named parameters",
              "Pagination, sorting, and transactional boundaries"
            ]
          },
          {
            "title": "Relationship Mapping",
            "subtopics": [
              "@OneToOne, @OneToMany, @ManyToOne, and @ManyToMany associations",
              "Unidirectional vs bidirectional mapping & owning side management",
              "FetchType.LAZY vs EAGER and Cascade types"
            ]
          },
          {
            "title": "JPA Fundamentals",
            "subtopics": [
              "JPA specification vs Hibernate as a provider implementation",
              "EntityManager, PersistenceContext, and dirty checking",
              "Preparing seamlessly for Spring Data JPA repositories"
            ]
          }
        ]
      },
      {
        "stage": 7,
        "shortTitle": "Spring Framework & Spring Boot",
        "stageHeading": "STAGE 7: SPRING FRAMEWORK & SPRING BOOT",
        "phase": "Enterprise Stack",
        "stageIcon": "fa-solid fa-leaf",
        "description": "Build production-grade Java backend microservices and REST APIs rapidly with Spring Boot, Spring Data JPA, Security, and MySQL.",
        "techIcons": [
          {
            "name": "Spring Core",
            "icon": "fa-solid fa-leaf"
          },
          {
            "name": "Spring Boot",
            "icon": "fa-solid fa-power-off"
          },
          {
            "name": "REST APIs",
            "icon": "fa-solid fa-cloud-arrow-up"
          },
          {
            "name": "Spring Security",
            "icon": "fa-solid fa-shield-halved"
          }
        ],
        "skills": [
          "Bootstrapping RESTful services with Spring Boot and Spring Data JPA",
          "Implementing layered MVC controllers, services, and DTO validation",
          "Securing endpoints with Spring Security and role-based access"
        ],
        "projects": [
          {
            "title": "Spring Boot Secure REST Backend",
            "summary": "Build an authenticated Spring Boot API connected to MySQL with Spring Data JPA repositories and exception handlers."
          }
        ],
        "topics": [
          {
            "title": "Spring Core",
            "subtopics": [
              "Inversion of Control (IoC) container and ApplicationContext",
              "Spring Beans, scopes (Singleton, Prototype), and bean lifecycle",
              "Annotation-based configuration (@Component, @Service, @Repository)"
            ]
          },
          {
            "title": "Dependency Injection",
            "subtopics": [
              "Constructor injection vs setter and field injection",
              "@Autowired, @Qualifier, and resolving multiple implementations",
              "Writing loosely coupled, easily unit-testable Java components"
            ]
          },
          {
            "title": "Spring MVC",
            "subtopics": [
              "DispatcherServlet front controller and request flow",
              "@Controller, @RestController, request mappings, and path/query binding",
              "Global exception handling with @ControllerAdvice and DTO validation"
            ]
          },
          {
            "title": "Spring Boot",
            "subtopics": [
              "Starter dependencies, auto-configuration, and Spring Initializr",
              "Environment profiles (application.properties / YAML) and embedded Tomcat",
              "Layered architecture: Controller -> Service -> Repository"
            ]
          },
          {
            "title": "REST API Development",
            "subtopics": [
              "RESTful HTTP methods (GET, POST, PUT, PATCH, DELETE) and status codes",
              "JSON serialization with Jackson and ResponseEntity patterns",
              "Testing and documenting endpoints using Postman / OpenAPI"
            ]
          },
          {
            "title": "Spring Data JPA",
            "subtopics": [
              "JpaRepository and derived query method conventions",
              "Custom @Query JPQL queries, pagination (Pageable), and sorting",
              "Managing database transactions cleanly with @Transactional"
            ]
          },
          {
            "title": "Spring Security",
            "subtopics": [
              "Security filter chain, authentication, and role-based authorization",
              "Password hashing with BCryptPasswordEncoder",
              "Securing REST endpoints with JWT token-based stateless auth"
            ]
          },
          {
            "title": "MySQL Integration",
            "subtopics": [
              "Configuring DataSource and HikariCP connection pools for MySQL",
              "Mapping environment credentials safely and managing schema migrations",
              "End-to-end persistence testing against MySQL tables"
            ]
          }
        ]
      },
      {
        "stage": 8,
        "shortTitle": "Projects & Career Preparation",
        "stageHeading": "STAGE 8: PROJECTS & CAREER PREPARATION",
        "phase": "Career Ready",
        "stageIcon": "fa-solid fa-briefcase",
        "description": "Assemble portfolio-ready Java Full Stack applications, collaborate via Git & GitHub, deploy live builds, and prepare for technical interviews.",
        "techIcons": [
          {
            "name": "Real Projects",
            "icon": "fa-solid fa-laptop-code"
          },
          {
            "name": "Git & GitHub",
            "icon": "fa-brands fa-github"
          },
          {
            "name": "Deployment",
            "icon": "fa-solid fa-rocket"
          },
          {
            "name": "Interviews",
            "icon": "fa-solid fa-user-tie"
          }
        ],
        "skills": [
          "Integrating full-stack frontends with Spring Boot APIs",
          "Version controlling and collaborating via Git and GitHub workflows",
          "Deploying production Java apps and presenting architecture in interviews"
        ],
        "projects": [
          {
            "title": "Student Management System",
            "summary": "End-to-end Java Full Stack platform managing admissions, attendance, course modules, and performance reports."
          },
          {
            "title": "Full-Stack E-Commerce Web Application",
            "summary": "Complete storefront and admin catalog powered by Spring Boot, Spring Security, JPA, MySQL, and responsive frontend UI."
          }
        ],
        "topics": [
          {
            "title": "Student Management System",
            "subtopics": [
              "Designing relational student, course, and attendance schemas in MySQL",
              "Building RESTful CRUD endpoints with Spring Boot and Spring Data JPA",
              "Connecting responsive web dashboards with search and role access"
            ]
          },
          {
            "title": "Employee Management System",
            "subtopics": [
              "Implementing department mapping, leave requests, and payroll records",
              "Adding validation, pagination, and secure admin/employee roles",
              "Exporting structured reports and handling backend exceptions cleanly"
            ]
          },
          {
            "title": "E-Commerce Application",
            "subtopics": [
              "Catalog browsing, cart persistence, checkout flow, and order history",
              "Spring Security JWT login + role-based admin inventory dashboard",
              "End-to-end integration of React/Bootstrap frontend with Spring Boot APIs"
            ]
          },
          {
            "title": "Git & GitHub",
            "subtopics": [
              "Branching, committing, pull requests, and resolving merge conflicts",
              "Managing .gitignore safely so credentials stay out of repositories",
              "Writing clear README documentation for every portfolio project"
            ]
          },
          {
            "title": "Application Deployment",
            "subtopics": [
              "Building production .jar / .war artifacts with Maven",
              "Environment variables, production logging, and database configuration",
              "Hosting frontend, Spring Boot API, and MySQL instances online"
            ]
          },
          {
            "title": "Resume Preparation",
            "subtopics": [
              "Structuring a crisp developer resume focused on measurable project outcomes",
              "Highlighting Java, Spring Boot, SQL, and REST skills cleanly for ATS",
              "Linking GitHub repositories and deployed demos clearly"
            ]
          },
          {
            "title": "Interview Preparation",
            "subtopics": [
              "Core Java, OOP, Collections, SQL queries, and Spring Boot mock interviews",
              "Explaining project architecture, trade-offs, and debugging steps confidently",
              "Coding practice and HR communication readiness"
            ]
          }
        ]
      }
    ],
    "finalOutcome": {
      "title": "Career-Ready Java Full Stack Developer",
      "summary": "Graduates can architect, build, secure, and deploy database-backed enterprise Java web applications from responsive frontend interfaces to scalable Spring Boot REST backends.",
      "capabilities": [
        "Build responsive web interfaces using HTML5, CSS3, Bootstrap, and modern JavaScript",
        "Design object-oriented Core Java business logic and normalized MySQL schemas",
        "Develop production REST APIs with Spring Boot, Hibernate/JPA, and Spring Security",
        "Deploy full-stack Java projects with Git/GitHub and clear system architecture documentation"
      ],
      "careerRoles": [
        "Java Full Stack Developer",
        "Java Backend Developer",
        "Spring Boot Engineer",
        "Associate Software Engineer"
      ]
    }
  };
})(window);
