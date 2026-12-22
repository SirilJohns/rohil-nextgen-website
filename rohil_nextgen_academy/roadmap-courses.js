(function (window) {
  "use strict";

  var categories = [
    { id: "all", label: "All Courses" },
    { id: "development", label: "Development" },
    { id: "design", label: "Design" },
    { id: "data-ai", label: "Data & AI" },
    { id: "cyber-security", label: "Cyber Security" },
    { id: "digital-marketing", label: "Digital Marketing" },
    { id: "cloud-devops", label: "Cloud & DevOps" },
    { id: "game-development", label: "Game Development" }
  ];

  var courses = [
    {
      id: 1,
      slug: "java-fullstack",
      title: "Java Full Stack Development",
      category: "development",
      categoryLabel: "Development",
      icon: "fa-brands fa-java",
      description: "Build enterprise web applications with Core Java, Spring Boot, databases, and modern frontends.",
      roadmapUrl: "roadmap/roadmap.html?course=java-fullstack"
    },
    {
      id: 2,
      slug: "python-fullstack",
      title: "Python Full Stack Development",
      category: "development",
      categoryLabel: "Development",
      icon: "fa-brands fa-python",
      description: "Create scalable full-stack web apps with Python, Django, FastAPI, REST APIs, and SQL.",
      roadmapUrl: "roadmap/roadmap.html?course=python-fullstack"
    },
    {
      id: 3,
      slug: "mern-stack",
      title: "MERN Stack Development",
      category: "development",
      categoryLabel: "Development",
      icon: "fa-solid fa-layer-group",
      description: "Develop dynamic single-page web applications using MongoDB, Express.js, React, and Node.js.",
      roadmapUrl: "roadmap/roadmap.html?course=mern-stack"
    },
    {
      id: 4,
      slug: "web-development",
      title: "Web Development",
      category: "development",
      categoryLabel: "Development",
      icon: "fa-solid fa-globe",
      description: "Master HTML5, CSS3, JavaScript, responsive frameworks, and end-to-end website deployment.",
      roadmapUrl: "roadmap/roadmap.html?course=web-development"
    },
    {
      id: 5,
      slug: "backend-development",
      title: "Backend Development",
      category: "development",
      categoryLabel: "Development",
      icon: "fa-solid fa-server",
      description: "Design secure APIs, relational and NoSQL databases, authentication flows, and server architecture.",
      roadmapUrl: "roadmap/roadmap.html?course=backend-development"
    },
    {
      id: 6,
      slug: "android-development",
      title: "Android App Development",
      category: "development",
      categoryLabel: "Development",
      icon: "fa-brands fa-android",
      description: "Build native Android mobile applications using Kotlin, Jetpack Compose, Room, and Retrofit.",
      roadmapUrl: "roadmap/roadmap.html?course=android-development"
    },
    {
      id: 7,
      slug: "flutter-development",
      title: "Flutter Development",
      category: "development",
      categoryLabel: "Development",
      icon: "fa-solid fa-mobile-screen-button",
      description: "Ship cross-platform Android and iOS apps from a single Dart codebase with Flutter widgets.",
      roadmapUrl: "roadmap/roadmap.html?course=flutter-development"
    },
    {
      id: 8,
      slug: "ui-ux-design",
      title: "UI/UX Design",
      category: "design",
      categoryLabel: "Design",
      icon: "fa-solid fa-pen-ruler",
      description: "Design user-centered digital products with research, wireframing, Figma prototyping, and design systems.",
      roadmapUrl: "roadmap/roadmap.html?course=ui-ux-design"
    },
    {
      id: 9,
      slug: "graphic-design",
      title: "Graphic Design",
      category: "design",
      categoryLabel: "Design",
      icon: "fa-solid fa-palette",
      description: "Master visual branding, typography, Adobe Illustrator, Photoshop compositing, and print craft.",
      roadmapUrl: "roadmap/roadmap.html?course=graphic-design"
    },
    {
      id: 10,
      slug: "data-analytics",
      title: "Data Analytics",
      category: "data-ai",
      categoryLabel: "Data & AI",
      icon: "fa-solid fa-chart-line",
      description: "Turn raw business datasets into actionable dashboards using Excel, SQL, Python, and Power BI.",
      roadmapUrl: "roadmap/roadmap.html?course=data-analytics"
    },
    {
      id: 11,
      slug: "data-science",
      title: "Data Science",
      category: "data-ai",
      categoryLabel: "Data & AI",
      icon: "fa-solid fa-flask",
      description: "Combine statistics, Python data modeling, visualization, and machine learning for predictive insights.",
      roadmapUrl: "roadmap/roadmap.html?course=data-science"
    },
    {
      id: 12,
      slug: "artificial-intelligence",
      title: "Artificial Intelligence",
      category: "data-ai",
      categoryLabel: "Data & AI",
      icon: "fa-solid fa-brain",
      description: "Build intelligent systems covering search algorithms, deep neural networks, vision, and NLP.",
      roadmapUrl: "roadmap/roadmap.html?course=artificial-intelligence"
    },
    {
      id: 13,
      slug: "machine-learning",
      title: "Machine Learning",
      category: "data-ai",
      categoryLabel: "Data & AI",
      icon: "fa-solid fa-robot",
      description: "Train, evaluate, tune, and deploy supervised and unsupervised ML models on real datasets.",
      roadmapUrl: "roadmap/roadmap.html?course=machine-learning"
    },
    {
      id: 14,
      slug: "generative-ai",
      title: "Generative AI",
      category: "data-ai",
      categoryLabel: "Data & AI",
      icon: "fa-solid fa-wand-magic-sparkles",
      description: "Build LLM applications with prompt engineering, RAG workflows, LangChain, LangGraph, and AI agents.",
      roadmapUrl: "roadmap/roadmap.html?course=generative-ai"
    },
    {
      id: 15,
      slug: "cyber-security",
      title: "Cyber Security",
      category: "cyber-security",
      categoryLabel: "Cyber Security",
      icon: "fa-solid fa-shield-halved",
      description: "Protect networks and web apps with ethical hacking, OWASP testing, SIEM monitoring, and cloud security.",
      roadmapUrl: "roadmap/roadmap.html?course=cyber-security"
    },
    {
      id: 16,
      slug: "cloud-computing",
      title: "Cloud Computing",
      category: "cloud-devops",
      categoryLabel: "Cloud & DevOps",
      icon: "fa-solid fa-cloud",
      description: "Architect, secure, and scale resilient cloud infrastructure using AWS, VPCs, serverless, and Terraform.",
      roadmapUrl: "roadmap/roadmap.html?course=cloud-computing"
    },
    {
      id: 17,
      slug: "devops",
      title: "DevOps",
      category: "cloud-devops",
      categoryLabel: "Cloud & DevOps",
      icon: "fa-solid fa-infinity",
      description: "Automate builds and releases using Linux, Git, Docker, Kubernetes, CI/CD, Terraform, and Prometheus.",
      roadmapUrl: "roadmap/roadmap.html?course=devops"
    },
    {
      id: 18,
      slug: "digital-marketing",
      title: "Digital Marketing",
      category: "digital-marketing",
      categoryLabel: "Digital Marketing",
      icon: "fa-solid fa-bullhorn",
      description: "Grow online reach and conversions with SEO, content marketing, Google & Meta ads, and GA4 analytics.",
      roadmapUrl: "roadmap/roadmap.html?course=digital-marketing"
    },
    {
      id: 19,
      slug: "salesforce-development",
      title: "Salesforce Development",
      category: "development",
      categoryLabel: "Development",
      icon: "fa-brands fa-salesforce",
      description: "Customize enterprise CRM workflows with Salesforce Admin tools, Flows, Apex, and Lightning Web Components.",
      roadmapUrl: "roadmap/roadmap.html?course=salesforce-development"
    },
    {
      id: 20,
      slug: "software-testing",
      title: "Software Testing",
      category: "development",
      categoryLabel: "Development",
      icon: "fa-solid fa-check-double",
      description: "Ensure software quality with manual test design, SQL checks, Selenium automation, API testing, and CI/CD.",
      roadmapUrl: "roadmap/roadmap.html?course=software-testing"
    },
    {
      id: 21,
      slug: "game-development",
      title: "Game Development Roadmap",
      category: "game-development",
      categoryLabel: "Game Development",
      icon: "fa-solid fa-gamepad",
      description: "Complete 7-stage path covering Game Design, C# Programming, Unity, Unreal Engine, 2D & 3D Games, AI, VFX, multiplayer & publishing.",
      roadmapUrl: "roadmap/roadmap.html?course=game-development",
      courseUrl: "browsecourse.html"
    }
  ];

  window.ROHIL_ROADMAP_DATA = {
    categories: categories,
    courses: courses
  };
})(window);
