(function (window) {
  "use strict";

  window.ROHIL_ROADMAP_COURSE_DATA = {
    "slug": "backend-development",
    "courseName": "Backend Development",
    "title": "Backend Development Roadmap",
    "subtitle": "Architect Scalable APIs, High-Speed Databases, Security Controls, and Distributed Backend Services.",
    "heroIcon": "fa-solid fa-server",
    "bannerImage": "banner images/rest api.webp",
    "bannerAlt": "Backend Development Roadmap banner highlighting REST API, HTTP methods, JSON, and CRUD architecture",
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
        "label": "APIs · DBs · Microservices"
      },
      {
        "icon": "fas fa-briefcase",
        "label": "Career Preparation"
      }
    ],
    "stages": [
      {
        "stage": 1,
        "shortTitle": "Server, HTTP & OS Foundations",
        "stageHeading": "STAGE 1: SERVER, HTTP & OS FOUNDATIONS",
        "phase": "Beginner",
        "stageIcon": "fa-solid fa-terminal",
        "description": "Understand how servers communicate over the network, manage Linux processes, and serialize structured data.",
        "techIcons": [
          {
            "name": "HTTP / DNS",
            "icon": "fa-solid fa-network-wired"
          },
          {
            "name": "Linux CLI",
            "icon": "fa-brands fa-linux"
          },
          {
            "name": "Git",
            "icon": "fa-brands fa-git-alt"
          }
        ],
        "skills": [
          "Diagnosing HTTP/TLS handshakes, DNS lookups, and status codes",
          "Navigating Linux servers, processes, ports, and logs via CLI",
          "Managing branches cleanly with Git workflows"
        ],
        "projects": [
          {
            "title": "Linux Service & HTTP Diagnostic Script",
            "summary": "Write a shell utility inspecting open ports, HTTP headers, DNS resolution, and process health logs."
          }
        ],
        "topics": [
          {
            "title": "Networking & HTTP Internals",
            "subtopics": [
              "TCP/IP, DNS resolution, ports, and TLS encryption",
              "HTTP methods, headers, status codes, and caching headers",
              "cURL and HTTP traffic debugging"
            ]
          },
          {
            "title": "Linux CLI & Server Tooling",
            "subtopics": [
              "Shell navigation, permissions, processes, and systemd basics",
              "Environment variables and secrets management",
              "Git branching, pull requests, and release tags"
            ]
          }
        ]
      },
      {
        "stage": 2,
        "shortTitle": "Core Server Programming",
        "stageHeading": "STAGE 2: CORE SERVER PROGRAMMING",
        "phase": "Fundamentals",
        "stageIcon": "fa-solid fa-code",
        "description": "Master server-side runtime concepts, asynchronous concurrency, modular code organization, and structured logging.",
        "techIcons": [
          {
            "name": "Node / Java / Python",
            "icon": "fa-solid fa-code"
          },
          {
            "name": "Concurrency",
            "icon": "fa-solid fa-gears"
          },
          {
            "name": "Logging",
            "icon": "fa-solid fa-file-lines"
          }
        ],
        "skills": [
          "Structuring clean controller-service-repository backend layers",
          "Handling non-blocking I/O, connection pools, and graceful errors",
          "Adding structured JSON logging with correlation IDs"
        ],
        "projects": [
          {
            "title": "Layered Server Core Starter Kit",
            "summary": "Build a clean backend service template featuring structured logger, centralized error handler, and health checks."
          }
        ],
        "topics": [
          {
            "title": "Layered Backend Architecture",
            "subtopics": [
              "Separating routes, controllers, services, and repositories",
              "Dependency injection and configuration loading",
              "Handling JSON, streams, and file uploads cleanly"
            ]
          },
          {
            "title": "Async Concurrency & Error Handling",
            "subtopics": [
              "Event loops, worker threads, and thread pools",
              "Centralized error handlers and graceful shutdown",
              "Structured JSON logging and correlation IDs"
            ]
          }
        ]
      },
      {
        "stage": 3,
        "shortTitle": "REST & GraphQL API Design",
        "stageHeading": "STAGE 3: REST & GRAPHQL API DESIGN",
        "phase": "Intermediate",
        "stageIcon": "fa-solid fa-plug",
        "description": "Design intuitive, backward-compatible REST and GraphQL APIs with strict validation and Swagger docs.",
        "techIcons": [
          {
            "name": "REST APIs",
            "icon": "fa-solid fa-plug"
          },
          {
            "name": "GraphQL",
            "icon": "fa-solid fa-diagram-project"
          },
          {
            "name": "OpenAPI",
            "icon": "fa-solid fa-book"
          }
        ],
        "skills": [
          "Designing resource-oriented REST APIs with versioning and OpenAPI specs",
          "Building GraphQL schemas, resolvers, and avoiding N+1 queries",
          "Implementing WebSockets and SSE for real-time feeds"
        ],
        "projects": [
          {
            "title": "OpenAPI-Documented REST & GraphQL Service",
            "summary": "Expose versioned REST endpoints alongside a GraphQL query layer documented in Swagger/OpenAPI."
          }
        ],
        "topics": [
          {
            "title": "Production REST Standards",
            "subtopics": [
              "Resource naming, filtering, cursor/offset pagination, and versioning",
              "Schema validation, rate limiting, and idempotency keys",
              "Documenting contracts using OpenAPI / Swagger"
            ]
          },
          {
            "title": "GraphQL & Real-Time APIs",
            "subtopics": [
              "Schemas, queries, mutations, and N+1 DataLoader fixes",
              "WebSockets and Server-Sent Events (SSE)",
              "Webhook verification with HMAC signatures"
            ]
          }
        ]
      },
      {
        "stage": 4,
        "shortTitle": "Relational, NoSQL & Redis Caching",
        "stageHeading": "STAGE 4: RELATIONAL, NOSQL & REDIS CACHING",
        "phase": "Database",
        "stageIcon": "fa-solid fa-database",
        "description": "Master SQL query performance, ACID transactions, MongoDB document modeling, and low-latency Redis caching.",
        "techIcons": [
          {
            "name": "PostgreSQL",
            "icon": "fa-solid fa-database"
          },
          {
            "name": "Redis",
            "icon": "fa-solid fa-bolt"
          },
          {
            "name": "MongoDB",
            "icon": "fa-solid fa-layer-group"
          }
        ],
        "skills": [
          "Modeling relational schemas, indexes, and ACID transactions in PostgreSQL",
          "Designing high-speed Redis caching and rate-limiting strategies",
          "Choosing MongoDB vs SQL structures based on access patterns"
        ],
        "projects": [
          {
            "title": "Redis-Cached PostgreSQL Query Engine",
            "summary": "Implement cache-aside reads, sliding-window rate limiting in Redis, and indexed transaction tables in Postgres."
          }
        ],
        "topics": [
          {
            "title": "SQL Modeling, Joins & Tuning",
            "subtopics": [
              "Normalization, B-Tree indexes, and EXPLAIN ANALYZE",
              "ACID transactions, locks, and isolation levels",
              "Safe schema migrations without downtime"
            ]
          },
          {
            "title": "NoSQL & Redis Patterns",
            "subtopics": [
              "Cache-aside, TTL expiry, and cache invalidation",
              "Distributed locks and sliding-window rate limiters in Redis",
              "Choosing PostgreSQL vs MongoDB per workload"
            ]
          }
        ]
      },
      {
        "stage": 5,
        "shortTitle": "Authentication & API Security",
        "stageHeading": "STAGE 5: AUTHENTICATION & API SECURITY",
        "phase": "Advanced",
        "stageIcon": "fa-solid fa-shield-halved",
        "description": "Protect user identities and backend data using OAuth 2.0, JWTs, Argon2/Bcrypt hashing, and OWASP defenses.",
        "techIcons": [
          {
            "name": "OAuth 2.0 / JWT",
            "icon": "fa-solid fa-key"
          },
          {
            "name": "OWASP API",
            "icon": "fa-solid fa-shield-halved"
          },
          {
            "name": "RBAC",
            "icon": "fa-solid fa-user-lock"
          }
        ],
        "skills": [
          "Implementing JWT + refresh rotation, OAuth 2.0, and RBAC guards",
          "Hardening APIs against OWASP API Top 10 threats",
          "Safely hashing credentials and managing rotation secrets"
        ],
        "projects": [
          {
            "title": "Multi-Role Auth & RBAC Gateway",
            "summary": "Build an authentication service with JWT rotation, password reset tokens, and fine-grained role middleware."
          }
        ],
        "topics": [
          {
            "title": "Sessions, JWT & OAuth 2.0",
            "subtopics": [
              "Stateful server sessions vs stateless signed JWT tokens",
              "Refresh token rotation and revocation strategies",
              "Role-Based & Attribute-Based Access Control (RBAC)"
            ]
          },
          {
            "title": "OWASP API Hardening",
            "subtopics": [
              "Preventing SQLi, BOLA/IDOR, SSRF, and mass assignment",
              "Password hashing with Bcrypt/Argon2 and TLS enforcement",
              "Managing API keys cleanly via secret vaults"
            ]
          }
        ]
      },
      {
        "stage": 6,
        "shortTitle": "Microservices & Message Queues",
        "stageHeading": "STAGE 6: MICROSERVICES & MESSAGE QUEUES",
        "phase": "Advanced",
        "stageIcon": "fa-solid fa-sitemap",
        "description": "Decouple long-running workloads with message brokers, event queues, API gateways, and retry policies.",
        "techIcons": [
          {
            "name": "RabbitMQ / Kafka",
            "icon": "fa-solid fa-envelope-open-text"
          },
          {
            "name": "API Gateway",
            "icon": "fa-solid fa-sitemap"
          },
          {
            "name": "Background Jobs",
            "icon": "fa-solid fa-gears"
          }
        ],
        "skills": [
          "Decoupling workflows using RabbitMQ or Kafka message queues",
          "Applying idempotency keys, retries, and dead-letter queues",
          "Preventing cascading failures using circuit breakers and timeouts"
        ],
        "projects": [
          {
            "title": "Async Email & Webhook Retry Worker",
            "summary": "Implement a queue-backed worker processing webhook events with exponential backoff and dead-letter handling."
          }
        ],
        "topics": [
          {
            "title": "Asynchronous Messaging & Queues",
            "subtopics": [
              "Producers, consumers, dead-letter queues, and retries",
              "Event-driven notifications with RabbitMQ or Kafka",
              "Idempotent message processing"
            ]
          },
          {
            "title": "Service Communication & Resilience",
            "subtopics": [
              "API gateways, reverse proxies (Nginx), and load balancing",
              "Timeouts, circuit breakers, and health checks",
              "When to stay modular monolith vs split microservices"
            ]
          }
        ]
      },
      {
        "stage": 7,
        "shortTitle": "Testing, Docker & CI/CD Monitoring",
        "stageHeading": "STAGE 7: TESTING, DOCKER & CI/CD MONITORING",
        "phase": "Practical Skills",
        "stageIcon": "fa-brands fa-docker",
        "description": "Verify backend reliability with automated tests, Docker Compose containers, CI checks, and observability.",
        "techIcons": [
          {
            "name": "Docker",
            "icon": "fa-brands fa-docker"
          },
          {
            "name": "CI/CD",
            "icon": "fa-solid fa-infinity"
          },
          {
            "name": "Monitoring",
            "icon": "fa-solid fa-chart-area"
          }
        ],
        "skills": [
          "Writing integration tests and containerizing services with Docker",
          "Setting up CI pipelines and Prometheus/Grafana observability",
          "Configuring structured alerts on latency and error budgets"
        ],
        "projects": [
          {
            "title": "Containerized Service with Metrics & CI",
            "summary": "Package a backend service in Docker with GitHub Actions integration tests and Prometheus metrics."
          }
        ],
        "topics": [
          {
            "title": "Backend Testing & Containers",
            "subtopics": [
              "Unit tests vs Testcontainers integration suites",
              "Multi-container setups with Docker Compose (API + Postgres + Redis)",
              "Zero-downtime rolling deploys"
            ]
          },
          {
            "title": "Metrics, Logs & Alerts",
            "subtopics": [
              "Tracking latency p95/p99, throughput, and error rates",
              "Prometheus/Grafana dashboards and alert thresholds",
              "Diagnosing slow queries in production"
            ]
          }
        ]
      },
      {
        "stage": 8,
        "shortTitle": "Backend Projects & Career Preparation",
        "stageHeading": "STAGE 8: BACKEND PROJECTS & CAREER PREPARATION",
        "phase": "Career Ready",
        "stageIcon": "fa-solid fa-briefcase",
        "description": "Ship production-ready backend systems and prepare confidently for Backend Engineer system design & API interviews.",
        "techIcons": [
          {
            "name": "Backend Systems",
            "icon": "fa-solid fa-server"
          },
          {
            "name": "System Design",
            "icon": "fa-solid fa-diagram-project"
          },
          {
            "name": "Interviews",
            "icon": "fa-solid fa-user-tie"
          }
        ],
        "skills": [
          "Designing distributed systems for scalability and reliability",
          "Profiling database locks, memory leaks, and tail latency",
          "Justifying architectural trade-offs in system design interviews"
        ],
        "projects": [
          {
            "title": "Scalable URL Shortener & Analytics Service",
            "summary": "High-throughput redirect engine using Redis caching, rate limits, Postgres storage, and click metrics."
          },
          {
            "title": "Multi-Tenant Order & Notification Engine",
            "summary": "Event-driven order backend with idempotent payments, queue workers, RBAC auth, and Docker deployment."
          }
        ],
        "topics": [
          {
            "title": "Scalable URL Shortener & Analytics Service",
            "subtopics": [
              "Redis caching, Postgres persistence, and rate limiting",
              "Click event queue worker and custom OpenAPI docs",
              "Dockerized deployment with load-test metrics"
            ]
          },
          {
            "title": "Multi-Tenant Order & Notification Engine",
            "subtopics": [
              "ACID inventory transactions + webhook event consumers",
              "JWT + RBAC authorization and audit logging",
              "Automated integration tests on every PR"
            ]
          },
          {
            "title": "Backend System Design & Interviews",
            "subtopics": [
              "Scaling databases, caching, queues, and rate limiters",
              "Debugging concurrency & N+1 bottlenecks",
              "Developer resume and mock engineering interviews"
            ]
          }
        ]
      }
    ],
    "finalOutcome": {
      "title": "Scalable Systems & Backend Engineer",
      "summary": "Graduates can architect, secure, test, and operate fault-tolerant APIs, relational/NoSQL databases, caching layers, and event-driven microservices.",
      "capabilities": [
        "Design production REST and GraphQL APIs with clean layered architecture and OpenAPI specs",
        "Optimize PostgreSQL transactions, MongoDB collections, and Redis cache/rate-limit pipelines",
        "Secure services with OAuth 2.0, JWT rotation, RBAC, and OWASP API defenses",
        "Build asynchronous queue workers, Dockerized deployments, and monitored CI/CD systems"
      ],
      "careerRoles": [
        "Backend Developer",
        "API Engineer",
        "Systems Software Engineer",
        "Distributed Backend Developer"
      ]
    }
  };
})(window);
