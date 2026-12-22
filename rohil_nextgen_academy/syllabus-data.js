(function (window, document) {
  "use strict";

  var courses = [
    {
      "id": 1,
      "title": "C Programming",
      "category": "programming-core-it",
      "detailsUrl": "c-programming.html",
      "syllabusPath": "./syllabus/C.png",
      "downloadFilename": "c-programming-syllabus.png"
    },
    {
      "id": 2,
      "title": "C++ Programming",
      "category": "programming-core-it",
      "detailsUrl": "c-plus-plus.html",
      "syllabusPath": "./syllabus/C%2B%2B%20%20Course.png",
      "downloadFilename": "cpp-programming-syllabus.png"
    },
    {
      "id": 3,
      "title": "Java Programming",
      "category": "programming-core-it",
      "detailsUrl": "java.html",
      "syllabusPath": "./syllabus/Java.png",
      "downloadFilename": "java-programming-syllabus.png"
    },
    {
      "id": 4,
      "title": "Python Programming",
      "category": "programming-core-it",
      "detailsUrl": "python.html",
      "syllabusPath": "./syllabus/Python.jpeg",
      "downloadFilename": "python-programming-syllabus.jpeg"
    },
    {
      "id": 5,
      "title": "JavaScript Programming",
      "category": "programming-core-it",
      "detailsUrl": "javascript-programming.html",
      "syllabusPath": "./syllabus/JavaScript.png",
      "downloadFilename": "javascript-programming-syllabus.png"
    },
    {
      "id": 6,
      "title": "TypeScript",
      "category": "programming-core-it",
      "detailsUrl": "typescript.html",
      "syllabusPath": "./syllabus/TypeScript.png",
      "downloadFilename": "typescript-syllabus.png"
    },
    {
      "id": 7,
      "title": "C# Programming",
      "category": "programming-core-it",
      "detailsUrl": "csharp-programming.html",
      "syllabusPath": "./syllabus/c_sharp.png",
      "downloadFilename": "csharp-programming-syllabus.png"
    },
    {
      "id": 8,
      "title": "PHP Programming",
      "category": "programming-core-it",
      "detailsUrl": "php.html",
      "syllabusPath": "./syllabus/PHP.png",
      "downloadFilename": "php-programming-syllabus.png"
    },
    {
      "id": 9,
      "title": "Go Programming",
      "category": "programming-core-it",
      "detailsUrl": "go-programming.html",
      "syllabusPath": "./syllabus/GO.png",
      "downloadFilename": "go-programming-syllabus.png"
    },
    {
      "id": 10,
      "title": "Rust Programming",
      "category": "programming-core-it",
      "detailsUrl": "rust-programming.html",
      "syllabusPath": "./syllabus/Rust.png",
      "downloadFilename": "rust-programming-syllabus.png"
    },
    {
      "id": 11,
      "title": "R Programming",
      "category": "programming-core-it",
      "detailsUrl": "r-programming.html",
      "syllabusPath": "./syllabus/R.png",
      "downloadFilename": "r-programming-syllabus.png"
    },
    {
      "id": 12,
      "title": "Kotlin",
      "category": "programming-core-it",
      "detailsUrl": "kotlin.html",
      "syllabusPath": "./syllabus/Kotlin.png",
      "downloadFilename": "kotlin-syllabus.png"
    },
    {
      "id": 13,
      "title": "Swift",
      "category": "programming-core-it",
      "detailsUrl": "swift.html",
      "syllabusPath": "./syllabus/Swift.png",
      "downloadFilename": "swift-syllabus.png"
    },
    {
      "id": 14,
      "title": "Data Structures and Algorithms",
      "category": "programming-core-it",
      "detailsUrl": "data-structures-and-algorithms.html",
      "syllabusPath": "./syllabus/Data%20Structure.png",
      "downloadFilename": "data-structures-and-algorithms-syllabus.png"
    },
    {
      "id": 15,
      "title": "Object-Oriented Programming",
      "category": "programming-core-it",
      "detailsUrl": "object-oriented-programming.html",
      "syllabusPath": "./syllabus/OOP's.png",
      "downloadFilename": "object-oriented-programming-syllabus.png"
    },
    {
      "id": 16,
      "title": "Problem Solving",
      "category": "programming-core-it",
      "detailsUrl": "problem-solving.html",
      "syllabusPath": "./syllabus/Problem%20Solving.png",
      "downloadFilename": "problem-solving-syllabus.png"
    },
    {
      "id": 17,
      "title": "Competitive Programming",
      "category": "programming-core-it",
      "detailsUrl": "competitive-programming.html",
      "syllabusPath": "./syllabus/Competitive.png",
      "downloadFilename": "competitive-programming-syllabus.png"
    },
    {
      "id": 18,
      "title": "Algorithms",
      "category": "programming-core-it",
      "detailsUrl": "algorithms.html",
      "syllabusPath": "./syllabus/Algorithms%20Course.png",
      "downloadFilename": "algorithms-syllabus.png"
    },
    {
      "id": 19,
      "title": "Design Patterns",
      "category": "programming-core-it",
      "detailsUrl": "design-patterns.html",
      "syllabusPath": "./syllabus/Design%20Pattern.png",
      "downloadFilename": "design-patterns-syllabus.png"
    },
    {
      "id": 20,
      "title": "Software Development Fundamentals",
      "category": "programming-core-it",
      "detailsUrl": "software-development-fundamentals.html",
      "syllabusPath": "./syllabus/Software%20Development.png",
      "downloadFilename": "software-development-fundamentals-syllabus.png"
    },
    {
      "id": 21,
      "title": "HTML5",
      "category": "full-stack",
      "detailsUrl": "html5.html",
      "syllabusPath": "./syllabus/html.png",
      "downloadFilename": "html5-syllabus.png"
    },
    {
      "id": 22,
      "title": "CSS3",
      "category": "full-stack",
      "detailsUrl": "css3.html",
      "syllabusPath": "./syllabus/CSS3.png",
      "downloadFilename": "css3-syllabus.png"
    },
    {
      "id": 23,
      "title": "JavaScript",
      "category": "full-stack",
      "detailsUrl": "javascript.html",
      "syllabusPath": "./syllabus/javascript_syllabus.png",
      "downloadFilename": "javascript-syllabus.png"
    },
    {
      "id": 24,
      "title": "Advanced JavaScript",
      "category": "full-stack",
      "detailsUrl": "advanced-javascript.html",
      "syllabusPath": "./syllabus/Advanced%20JavaScript.png",
      "downloadFilename": "advanced-javascript-syllabus.png"
    },
    {
      "id": 25,
      "title": "TypeScript",
      "category": "full-stack",
      "detailsUrl": "typescript-25.html",
      "syllabusPath": "./syllabus/TypeScript-fsd.png",
      "downloadFilename": "typescript-fullstack-syllabus.png"
    },
    {
      "id": 26,
      "title": "Bootstrap",
      "category": "full-stack",
      "detailsUrl": "bootstrap.html",
      "syllabusPath": "./syllabus/Bootstrap.png",
      "downloadFilename": "bootstrap-syllabus.png"
    },
    {
      "id": 27,
      "title": "Tailwind CSS",
      "category": "full-stack",
      "detailsUrl": "tailwind-css.html",
      "syllabusPath": "./syllabus/tailwind%20css.png",
      "downloadFilename": "tailwind-css-syllabus.png"
    },
    {
      "id": 28,
      "title": "React.js",
      "category": "full-stack",
      "detailsUrl": "react.html",
      "syllabusPath": "./syllabus/React.JS.png",
      "downloadFilename": "react-syllabus.png"
    },
    {
      "id": 29,
      "title": "Next.js",
      "category": "full-stack",
      "detailsUrl": "next-js.html",
      "syllabusPath": "./syllabus/Next.JS.png",
      "downloadFilename": "next-js-syllabus.png"
    },
    {
      "id": 30,
      "title": "Angular",
      "category": "full-stack",
      "detailsUrl": "angular.html",
      "syllabusPath": "./syllabus/Angular.png",
      "downloadFilename": "angular-syllabus.png"
    },
    {
      "id": 31,
      "title": "Vue.js",
      "category": "full-stack",
      "detailsUrl": "vue-js.html",
      "syllabusPath": "./syllabus/vue.js",
      "downloadFilename": "vue-js-syllabus.png"
    },
    {
      "id": 32,
      "title": "Node.js",
      "category": "full-stack",
      "detailsUrl": "node-js.html",
      "syllabusPath": "./syllabus/Node.JS.png",
      "downloadFilename": "node-js-syllabus.png"
    },
    {
      "id": 33,
      "title": "Express.js",
      "category": "full-stack",
      "detailsUrl": "express-js.html",
      "syllabusPath": "./syllabus/Express.JS.png",
      "downloadFilename": "express-js-syllabus.png"
    },
    {
      "id": 34,
      "title": "Python Full Stack",
      "category": "full-stack",
      "detailsUrl": "python-full-stack.html",
      "syllabusPath": "./syllabus/Python%20Full%20Stack.png",
      "downloadFilename": "python-full-stack-syllabus.png"
    },
    {
      "id": 35,
      "title": "Django",
      "category": "full-stack",
      "detailsUrl": "django.html",
      "syllabusPath": "./syllabus/django.png",
      "downloadFilename": "django-syllabus.png"
    },
    {
      "id": 36,
      "title": "Flask",
      "category": "full-stack",
      "detailsUrl": "flask.html",
      "syllabusPath": "./syllabus/Flask.png",
      "downloadFilename": "flask-syllabus.png"
    },
    {
      "id": 37,
      "title": "FastAPI",
      "category": "full-stack",
      "detailsUrl": "fastapi.html",
      "syllabusPath": "./syllabus/FastAPI.png",
      "downloadFilename": "fastapi-syllabus.png"
    },
    {
      "id": 38,
      "title": "Java Full Stack",
      "category": "full-stack",
      "detailsUrl": "java-full-stack.html",
      "syllabusPath": "./syllabus/Java%20Full%20Stack.png",
      "downloadFilename": "java-full-stack-syllabus.png"
    },
    {
      "id": 39,
      "title": "Core Java",
      "category": "full-stack",
      "detailsUrl": "core-java.html",
      "syllabusPath": "./syllabus/Core%20Java.png",
      "downloadFilename": "core-java-syllabus.png"
    },
    {
      "id": 40,
      "title": "Advanced Java",
      "category": "full-stack",
      "detailsUrl": "advanced-java.html",
      "syllabusPath": "./syllabus/Advanced%20Java.png",
      "downloadFilename": "advanced-java-syllabus.png"
    },
    {
      "id": 41,
      "title": "Spring Framework",
      "category": "full-stack",
      "detailsUrl": "spring-framework.html",
      "syllabusPath": "./syllabus/Spring%20Framework.png",
      "downloadFilename": "spring-framework-syllabus.png"
    },
    {
      "id": 42,
      "title": "Spring Boot",
      "category": "full-stack",
      "detailsUrl": "spring-boot.html",
      "syllabusPath": "./syllabus/springboot.png",
      "downloadFilename": "spring-boot-syllabus.png"
    },
    {
      "id": 43,
      "title": "Microservices Architecture",
      "category": "full-stack",
      "detailsUrl": "microservices-architecture.html",
      "syllabusPath": "./syllabus/Microservice%20Architecture.png",
      "downloadFilename": "microservices-architecture-syllabus.png"
    },
    {
      "id": 44,
      "title": "PHP Development",
      "category": "full-stack",
      "detailsUrl": "php-development.html",
      "syllabusPath": "./syllabus/PHP%20Development.png",
      "downloadFilename": "php-development-syllabus.png"
    },
    {
      "id": 45,
      "title": "Laravel",
      "category": "full-stack",
      "detailsUrl": "laravel.html",
      "syllabusPath": "./syllabus/Laravel.png",
      "downloadFilename": "laravel-syllabus.png"
    },
    {
      "id": 46,
      "title": "C# Development",
      "category": "full-stack",
      "detailsUrl": "csharp-development.html",
      "syllabusPath": "./syllabus/c_sharp_development.png",
      "downloadFilename": "csharp-development-syllabus.png"
    },
    {
      "id": 47,
      "title": "ASP.NET Core",
      "category": "full-stack",
      "detailsUrl": "asp-net-core.html",
      "syllabusPath": "./syllabus/ASP.NET%20Core.png",
      "downloadFilename": "asp-net-core-syllabus.png"
    },
    {
      "id": 48,
      "title": "Ruby on Rails",
      "category": "full-stack",
      "detailsUrl": "ruby-on-rails.html",
      "syllabusPath": "./syllabus/Ruby%20On%20Rails.png",
      "downloadFilename": "ruby-on-rails-syllabus.png"
    },
    {
      "id": 49,
      "title": "REST API Development",
      "category": "full-stack",
      "detailsUrl": "rest-api-development.html",
      "syllabusPath": "./syllabus/REST%20API%20Development.png",
      "downloadFilename": "rest-api-development-syllabus.png"
    },
    {
      "id": 50,
      "title": "GraphQL",
      "category": "full-stack",
      "detailsUrl": "graphql.html",
      "syllabusPath": "./syllabus/GraphQL.png",
      "downloadFilename": "graphql-syllabus.png"
    },
    {
      "id": 51,
      "title": "Web Application Development",
      "category": "full-stack",
      "detailsUrl": "web-application-development.html",
      "syllabusPath": "./syllabus/Web%20Application%20Development.png",
      "downloadFilename": "web-application-development-syllabus.png"
    },
    {
      "id": 52,
      "title": "Progressive Web Applications (PWA)",
      "category": "full-stack",
      "detailsUrl": "progressive-web-applications-pwa.html",
      "syllabusPath": "./syllabus/Progressive%20Web%20Application.png",
      "downloadFilename": "progressive-web-applications-pwa-syllabus.png"
    },
    {
      "id": 53,
      "title": "Software Architecture",
      "category": "full-stack",
      "detailsUrl": "software-architecture.html",
      "syllabusPath": "./syllabus/Software%20Architecture.png",
      "downloadFilename": "software-architecture-syllabus.png"
    },
    {
      "id": 54,
      "title": "Git and GitHub",
      "category": "full-stack",
      "detailsUrl": "git-and-github.html",
      "syllabusPath": "./syllabus/Git%20and%20GitHub.png",
      "downloadFilename": "git-and-github-syllabus.png"
    },
    {
      "id": 55,
      "title": "Android Development",
      "category": "mobile-app",
      "detailsUrl": "android.html",
      "syllabusPath": "./syllabus/Andriod%20Development%20Course.png",
      "downloadFilename": "android-development-syllabus.png"
    },
    {
      "id": 56,
      "title": "Kotlin Development",
      "category": "mobile-app",
      "detailsUrl": "kotlin-development.html",
      "syllabusPath": "./syllabus/Kotlin%20Development%20Course.png",
      "downloadFilename": "kotlin-development-syllabus.png"
    },
    {
      "id": 57,
      "title": "Java Android Development",
      "category": "mobile-app",
      "detailsUrl": "java-android-development.html",
      "syllabusPath": "./syllabus/Java%20Andriod%20Development.png",
      "downloadFilename": "java-android-development-syllabus.png"
    },
    {
      "id": 58,
      "title": "Flutter Development",
      "category": "mobile-app",
      "detailsUrl": "flutter-development.html",
      "syllabusPath": "./syllabus/Flutter%20Development%20Course.png",
      "downloadFilename": "flutter-development-syllabus.png"
    },
    {
      "id": 59,
      "title": "Dart Programming",
      "category": "mobile-app",
      "detailsUrl": "dart-programming.html",
      "syllabusPath": "./syllabus/Dart%20Programming.png",
      "downloadFilename": "dart-programming-syllabus.png"
    },
    {
      "id": 60,
      "title": "React Native",
      "category": "mobile-app",
      "detailsUrl": "react-native.html",
      "syllabusPath": "./syllabus/React%20Native%20Development.png",
      "downloadFilename": "react-native-syllabus.png"
    },
    {
      "id": 61,
      "title": "iOS Development",
      "category": "mobile-app",
      "detailsUrl": "ios-development.html",
      "syllabusPath": "./syllabus/IOS%20Development%20course.png",
      "downloadFilename": "ios-development-syllabus.png"
    },
    {
      "id": 62,
      "title": "Swift Programming",
      "category": "mobile-app",
      "detailsUrl": "swift-programming.html",
      "syllabusPath": "./syllabus/Swift%20Programming%20Course.png",
      "downloadFilename": "swift-programming-syllabus.png"
    },
    {
      "id": 63,
      "title": "Cross Platform App Development",
      "category": "mobile-app",
      "detailsUrl": "cross-platform-app-development.html",
      "syllabusPath": "./syllabus/cross%20platform%20app%20development%20course.png",
      "downloadFilename": "cross-platform-app-development-syllabus.png"
    },
    {
      "id": 64,
      "title": "AI Mobile App Development",
      "category": "mobile-app",
      "detailsUrl": "ai-mobile-app-development.html",
      "syllabusPath": "./syllabus/AI%20Mobile%20App%20Development.png",
      "downloadFilename": "ai-mobile-app-development-syllabus.png"
    },
    {
      "id": 65,
      "title": "E-commerce Application Development",
      "category": "mobile-app",
      "detailsUrl": "e-commerce-application-development.html",
      "syllabusPath": "./syllabus/E-Commrce%20Application%20Development.png",
      "downloadFilename": "e-commerce-application-development-syllabus.png"
    },
    {
      "id": 66,
      "title": "Manual Testing",
      "category": "testing-qa",
      "detailsUrl": "manual-testing.html",
      "syllabusPath": "./syllabus/Manual%20Testing.png",
      "downloadFilename": "manual-testing-syllabus.png"
    },
    {
      "id": 67,
      "title": "Software Testing Fundamentals",
      "category": "testing-qa",
      "detailsUrl": "software-testing-fundamentals.html",
      "syllabusPath": "./syllabus/Software%20Testing%20Fundamentals%20Course.png",
      "downloadFilename": "software-testing-fundamentals-syllabus.png"
    },
    {
      "id": 68,
      "title": "Automation Testing",
      "category": "testing-qa",
      "detailsUrl": "automation-testing.html",
      "syllabusPath": "./syllabus/Automation%20testing.png",
      "downloadFilename": "automation-testing-syllabus.png"
    },
    {
      "id": 69,
      "title": "Selenium",
      "category": "testing-qa",
      "detailsUrl": "selenium.html",
      "syllabusPath": "./syllabus/Selenium%20course.png",
      "downloadFilename": "selenium-syllabus.png"
    },
    {
      "id": 70,
      "title": "Playwright",
      "category": "testing-qa",
      "detailsUrl": "playwright.html",
      "syllabusPath": "./syllabus/playwright%20course.png",
      "downloadFilename": "playwright-syllabus.png"
    },
    {
      "id": 71,
      "title": "Cypress",
      "category": "testing-qa",
      "detailsUrl": "cypress.html",
      "syllabusPath": "./syllabus/cypress%20course.png",
      "downloadFilename": "cypress-syllabus.png"
    },
    {
      "id": 72,
      "title": "API Testing",
      "category": "testing-qa",
      "detailsUrl": "api-testing.html",
      "syllabusPath": "./syllabus/API%20Testing%20Course.png",
      "downloadFilename": "api-testing-syllabus.png"
    },
    {
      "id": 73,
      "title": "Postman",
      "category": "testing-qa",
      "detailsUrl": "postman.html",
      "syllabusPath": "./syllabus/Postman%20Course.png",
      "downloadFilename": "postman-syllabus.png"
    },
    {
      "id": 74,
      "title": "JMeter",
      "category": "testing-qa",
      "detailsUrl": "jmeter.html",
      "syllabusPath": "./syllabus/jmeter%20course.png",
      "downloadFilename": "jmeter-syllabus.png"
    },
    {
      "id": 75,
      "title": "Performance Testing",
      "category": "testing-qa",
      "detailsUrl": "performance-testing.html",
      "syllabusPath": "./syllabus/performance%20Testing%20Course.png",
      "downloadFilename": "performance-testing-syllabus.png"
    },
    {
      "id": 76,
      "title": "Load Testing",
      "category": "testing-qa",
      "detailsUrl": "load-testing.html",
      "syllabusPath": "./syllabus/load%20Testing%20course.png",
      "downloadFilename": "load-testing-syllabus.png"
    },
    {
      "id": 77,
      "title": "Security Testing",
      "category": "testing-qa",
      "detailsUrl": "security-testing.html",
      "syllabusPath": "./syllabus/security%20Testing%20%20course.png",
      "downloadFilename": "security-testing-syllabus.png"
    },
    {
      "id": 78,
      "title": "Mobile Application Testing",
      "category": "testing-qa",
      "detailsUrl": "mobile-application-testing.html",
      "syllabusPath": "./syllabus/mobile_application_testing.jpeg",
      "downloadFilename": "mobile-application-testing-syllabus.jpeg"
    },
    {
      "id": 79,
      "title": "Appium",
      "category": "testing-qa",
      "detailsUrl": "appium.html",
      "syllabusPath": "./syllabus/Appium%20course.png",
      "downloadFilename": "appium-syllabus.png"
    },
    {
      "id": 80,
      "title": "TestNG",
      "category": "testing-qa",
      "detailsUrl": "testng.html",
      "syllabusPath": "./syllabus/TestNg%20course.png",
      "downloadFilename": "testng-syllabus.png"
    },
    {
      "id": 81,
      "title": "JUnit",
      "category": "testing-qa",
      "detailsUrl": "junit.html",
      "syllabusPath": "./syllabus/Junit%20course.png",
      "downloadFilename": "junit-syllabus.png"
    },
    {
      "id": 82,
      "title": "BDD Testing",
      "category": "testing-qa",
      "detailsUrl": "bdd-testing.html",
      "syllabusPath": "./syllabus/BDD%20Testing%20course.png",
      "downloadFilename": "bdd-testing-syllabus.png"
    },
    {
      "id": 83,
      "title": "Cucumber",
      "category": "testing-qa",
      "detailsUrl": "cucumber.html",
      "syllabusPath": "./syllabus/Cucumber%20Course.png",
      "downloadFilename": "cucumber-syllabus.png"
    },
    {
      "id": 84,
      "title": "CI/CD Testing",
      "category": "testing-qa",
      "detailsUrl": "ci-cd-testing.html",
      "syllabusPath": "./syllabus/CI-CD%20COurse.webp",
      "downloadFilename": "ci-cd-testing-syllabus.webp"
    },
    {
      "id": 85,
      "title": "AI-powered Software Testing",
      "category": "testing-qa",
      "detailsUrl": "ai-powered-software-testing.html",
      "syllabusPath": "./syllabus/AI-Powered%20Software%20Testing%20Course.png",
      "downloadFilename": "ai-powered-software-testing-syllabus.png"
    },
    {
      "id": 86,
      "title": "Data Analytics",
      "category": "data-science-analytics",
      "detailsUrl": "data-analytics.html",
      "syllabusPath": "./syllabus/data_analytics.png",
      "downloadFilename": "data-analytics-syllabus.png"
    },
    {
      "id": 87,
      "title": "Data Science",
      "category": "data-science-analytics",
      "detailsUrl": "data-science.html",
      "syllabusPath": "./syllabus/data_science.png",
      "downloadFilename": "data-science-syllabus.png"
    },
    {
      "id": 88,
      "title": "Advanced Data Science",
      "category": "data-science-analytics",
      "detailsUrl": "advanced-data-science.html",
      "syllabusPath": "./syllabus/advanced_data_science.png",
      "downloadFilename": "advanced-data-science-syllabus.png"
    },
    {
      "id": 89,
      "title": "Python for Data Science",
      "category": "data-science-analytics",
      "detailsUrl": "python-for-data-science.html",
      "syllabusPath": "./syllabus/python_for_data_science.png",
      "downloadFilename": "python-for-data-science-syllabus.png"
    },
    {
      "id": 90,
      "title": "Statistics for Data Science",
      "category": "data-science-analytics",
      "detailsUrl": "statistics-for-data-science.html",
      "syllabusPath": "./syllabus/statistics_for_data_science.png",
      "downloadFilename": "statistics-for-data-science-syllabus.png"
    },
    {
      "id": 91,
      "title": "Mathematics for Machine Learning",
      "category": "data-science-analytics",
      "detailsUrl": "mathematics-for-machine-learning.html",
      "syllabusPath": "./syllabus/mathematics_for_machine_learning.png",
      "downloadFilename": "mathematics-for-machine-learning-syllabus.png"
    },
    {
      "id": 92,
      "title": "SQL",
      "category": "data-science-analytics",
      "detailsUrl": "sql.html",
      "syllabusPath": "./syllabus/sql.png",
      "downloadFilename": "sql-syllabus.png"
    },
    {
      "id": 93,
      "title": "Advanced SQL",
      "category": "data-science-analytics",
      "detailsUrl": "advanced-sql.html",
      "syllabusPath": "./syllabus/advanced_sql.png",
      "downloadFilename": "advanced-sql-syllabus.png"
    },
    {
      "id": 94,
      "title": "MySQL",
      "category": "data-science-analytics",
      "detailsUrl": "mysql.html",
      "syllabusPath": "./syllabus/mysql.png",
      "downloadFilename": "mysql-syllabus.png"
    },
    {
      "id": 95,
      "title": "PostgreSQL",
      "category": "data-science-analytics",
      "detailsUrl": "postgresql.html",
      "syllabusPath": "./syllabus/postgre_sql.png",
      "downloadFilename": "postgresql-syllabus.png"
    },
    {
      "id": 96,
      "title": "MongoDB",
      "category": "data-science-analytics",
      "detailsUrl": "mongodb.html",
      "syllabusPath": "./syllabus/mongodb.png",
      "downloadFilename": "mongodb-syllabus.png"
    },
    {
      "id": 97,
      "title": "Microsoft Excel",
      "category": "data-science-analytics",
      "detailsUrl": "microsoft-excel.html",
      "syllabusPath": "./syllabus/microsoft_excel.png",
      "downloadFilename": "microsoft-excel-syllabus.png"
    },
    {
      "id": 98,
      "title": "Advanced Excel",
      "category": "data-science-analytics",
      "detailsUrl": "advanced-excel.html",
      "syllabusPath": "./syllabus/advanced_excel.png",
      "downloadFilename": "advanced-excel-syllabus.png"
    },
    {
      "id": 99,
      "title": "Power BI",
      "category": "data-science-analytics",
      "detailsUrl": "power-bi.html",
      "syllabusPath": "./syllabus/power-bi.png",
      "downloadFilename": "power-bi-syllabus.png"
    },
    {
      "id": 100,
      "title": "Tableau",
      "category": "data-science-analytics",
      "detailsUrl": "tableau.html",
      "syllabusPath": "./syllabus/tableau.png",
      "downloadFilename": "tableau-syllabus.png"
    },
    {
      "id": 101,
      "title": "Looker Studio",
      "category": "data-science-analytics",
      "detailsUrl": "looker-studio.html",
      "syllabusPath": "./syllabus/looker_studio.png",
      "downloadFilename": "looker-studio-syllabus.png"
    },
    {
      "id": 102,
      "title": "Data Visualization",
      "category": "data-science-analytics",
      "detailsUrl": "data-visualization.html",
      "syllabusPath": "./syllabus/data_visualization.png",
      "downloadFilename": "data-visualization-syllabus.png"
    },
    {
      "id": 103,
      "title": "Predictive Analytics",
      "category": "data-science-analytics",
      "detailsUrl": "predictive-analytics.html",
      "syllabusPath": "./syllabus/predictive_analytics.png",
      "downloadFilename": "predictive-analytics-syllabus.png"
    },
    {
      "id": 104,
      "title": "Business Analytics",
      "category": "data-science-analytics",
      "detailsUrl": "business-analytics.html",
      "syllabusPath": "./syllabus/business_analytics.png",
      "downloadFilename": "business-analytics-syllabus.png"
    },
    {
      "id": 105,
      "title": "Big Data Analytics",
      "category": "data-science-analytics",
      "detailsUrl": "big-data-analytics.html",
      "syllabusPath": "./syllabus/bigdata_analytics.png",
      "downloadFilename": "big-data-analytics-syllabus.png"
    },
    {
      "id": 106,
      "title": "Apache Spark",
      "category": "data-science-analytics",
      "detailsUrl": "apache-spark.html",
      "syllabusPath": "./syllabus/apache_spark.png",
      "downloadFilename": "apache-spark-syllabus.png"
    },
    {
      "id": 107,
      "title": "Hadoop",
      "category": "data-science-analytics",
      "detailsUrl": "hadoop.html",
      "syllabusPath": "./syllabus/hadoop.png",
      "downloadFilename": "hadoop-syllabus.png"
    },
    {
      "id": 108,
      "title": "Data Engineering",
      "category": "data-science-analytics",
      "detailsUrl": "data-engineering.html",
      "syllabusPath": "./syllabus/data_engineering.png",
      "downloadFilename": "data-engineering-syllabus.png"
    },
    {
      "id": 109,
      "title": "ETL Pipeline Development",
      "category": "data-science-analytics",
      "detailsUrl": "etl-pipeline-development.html",
      "syllabusPath": "./syllabus/etl_pipeline.png",
      "downloadFilename": "etl-pipeline-development-syllabus.png"
    },
    {
      "id": 110,
      "title": "Data Warehousing",
      "category": "data-science-analytics",
      "detailsUrl": "data-warehousing.html",
      "syllabusPath": "./syllabus/data_warehousing.png",
      "downloadFilename": "data-warehousing-syllabus.png"
    },
    {
      "id": 111,
      "title": "Snowflake",
      "category": "data-science-analytics",
      "detailsUrl": "snowflake.html",
      "syllabusPath": "./syllabus/snowflake.png",
      "downloadFilename": "snowflake-syllabus.png"
    },
    {
      "id": 112,
      "title": "Databricks",
      "category": "data-science-analytics",
      "detailsUrl": "databricks.html",
      "syllabusPath": "./syllabus/databricks.png",
      "downloadFilename": "databricks-syllabus.png"
    },
    {
      "id": 113,
      "title": "Apache Airflow",
      "category": "data-science-analytics",
      "detailsUrl": "apache-airflow.html",
      "syllabusPath": "./syllabus/apache_airflow.png",
      "downloadFilename": "apache-airflow-syllabus.png"
    },
    {
      "id": 114,
      "title": "Real-Time Data Processing",
      "category": "data-science-analytics",
      "detailsUrl": "real-time-data-processing.html",
      "syllabusPath": "./syllabus/real-time_data_processing.png",
      "downloadFilename": "real-time-data-processing-syllabus.png"
    },
    {
      "id": 115,
      "title": "Data Governance",
      "category": "data-science-analytics",
      "detailsUrl": "data-governance.html",
      "syllabusPath": "./syllabus/data_governance.png",
      "downloadFilename": "data-governance-syllabus.png"
    },
    {
      "id": 116,
      "title": "AI",
      "category": "ai-ml",
      "detailsUrl": "ai.html",
      "syllabusPath": "./syllabus/Ai%20Course.png",
      "downloadFilename": "ai-syllabus.png"
    },
    {
      "id": 117,
      "title": "ML",
      "category": "ai-ml",
      "detailsUrl": "ml.html",
      "syllabusPath": "./syllabus/Machine%20Learning%20Course.png",
      "downloadFilename": "ml-syllabus.png"
    },
    {
      "id": 118,
      "title": "Generative AI",
      "category": "ai-ml",
      "detailsUrl": "generative-ai.html",
      "syllabusPath": "./syllabus/Generatve%20AI.png",
      "downloadFilename": "generative-ai-syllabus.png"
    },
    {
      "id": 119,
      "title": "Agentic AI Development",
      "category": "ai-ml",
      "detailsUrl": "agentic-ai-development.html",
      "syllabusPath": "./syllabus/Agentic%20Ai%20Course.png",
      "downloadFilename": "agentic-ai-development-syllabus.png"
    },
    {
      "id": 120,
      "title": "AI Agent Development",
      "category": "ai-ml",
      "detailsUrl": "ai-agent-development.html",
      "syllabusPath": "./syllabus/AI%20Agent%20Develpment%20Course.png",
      "downloadFilename": "ai-agent-development-syllabus.png"
    },
    {
      "id": 121,
      "title": "Large Language Models (LLM)",
      "category": "ai-ml",
      "detailsUrl": "large-language-models-llm.html",
      "syllabusPath": "./syllabus/Large%20Language%20Models(LLM).png",
      "downloadFilename": "large-language-models-llm-syllabus.png"
    },
    {
      "id": 122,
      "title": "Natural Language Processing (NLP)",
      "category": "ai-ml",
      "detailsUrl": "natural-language-processing-nlp.html",
      "syllabusPath": "./syllabus/nlp.png",
      "downloadFilename": "natural-language-processing-nlp-syllabus.png"
    },
    {
      "id": 123,
      "title": "Computer Vision",
      "category": "ai-ml",
      "detailsUrl": "computer-vision.html",
      "syllabusPath": "./syllabus/Compuer%20Vision%20Course.png",
      "downloadFilename": "computer-vision-syllabus.png"
    },
    {
      "id": 124,
      "title": "Prompt Engineering",
      "category": "ai-ml",
      "detailsUrl": "prompt-engineering.html",
      "syllabusPath": "./syllabus/Prompt%20Engineering.png",
      "downloadFilename": "prompt-engineering-syllabus.png"
    },
    {
      "id": 125,
      "title": "Retrieval-Augmented Generation (RAG)",
      "category": "ai-ml",
      "detailsUrl": "retrieval-augmented-generation-rag.html",
      "syllabusPath": "./syllabus/Retrivel%20Augumented%20Generation%20(RAG).png",
      "downloadFilename": "retrieval-augmented-generation-rag-syllabus.png"
    },
    {
      "id": 126,
      "title": "LangChain Development",
      "category": "ai-ml",
      "detailsUrl": "langchain-development.html",
      "syllabusPath": "./syllabus/Langchain%20Development.png",
      "downloadFilename": "langchain-development-syllabus.png"
    },
    {
      "id": 127,
      "title": "LangGraph Development",
      "category": "ai-ml",
      "detailsUrl": "langgraph-development.html",
      "syllabusPath": "./syllabus/LangGraph%20Development.png",
      "downloadFilename": "langgraph-development-syllabus.png"
    },
    {
      "id": 128,
      "title": "AI Chatbot Development",
      "category": "ai-ml",
      "detailsUrl": "ai-chatbot-development.html",
      "syllabusPath": "./syllabus/AI%20Chat%20Bot%20Development.png",
      "downloadFilename": "ai-chatbot-development-syllabus.png"
    },
    {
      "id": 129,
      "title": "AI Voice Assistant Development",
      "category": "ai-ml",
      "detailsUrl": "ai-voice-assistant-development.html",
      "syllabusPath": "./syllabus/AI%20Voice%20Assistant%20Development.png",
      "downloadFilename": "ai-voice-assistant-development-syllabus.png"
    },
    {
      "id": 130,
      "title": "AI Automation",
      "category": "ai-ml",
      "detailsUrl": "ai-automation.html",
      "syllabusPath": "./syllabus/AI%20Automation.png",
      "downloadFilename": "ai-automation-syllabus.png"
    },
    {
      "id": 131,
      "title": "AI API Integration",
      "category": "ai-ml",
      "detailsUrl": "ai-api-integration.html",
      "syllabusPath": "./syllabus/AI%20API%20Integeration.png",
      "downloadFilename": "ai-api-integration-syllabus.png"
    },
    {
      "id": 132,
      "title": "AI Application Development",
      "category": "ai-ml",
      "detailsUrl": "ai-application-development.html",
      "syllabusPath": "./syllabus/Ai%20Application%20Development.png",
      "downloadFilename": "ai-application-development-syllabus.png"
    },
    {
      "id": 133,
      "title": "AI Model Training",
      "category": "ai-ml",
      "detailsUrl": "ai-model-training.html",
      "syllabusPath": "./syllabus/AI%20Model%20Training%20Course.png",
      "downloadFilename": "ai-model-training-syllabus.png"
    },
    {
      "id": 134,
      "title": "AI Model Fine-Tuning",
      "category": "ai-ml",
      "detailsUrl": "ai-model-fine-tuning.html",
      "syllabusPath": "./syllabus/AI-model_fine_tuning.png",
      "downloadFilename": "ai-model-fine-tuning-syllabus.png"
    },
    {
      "id": 135,
      "title": "MLOps",
      "category": "ai-ml",
      "detailsUrl": "mlops.html",
      "syllabusPath": "./syllabus/mlops.png",
      "downloadFilename": "mlops-syllabus.png"
    },
    {
      "id": 136,
      "title": "AI Deployment",
      "category": "ai-ml",
      "detailsUrl": "ai-deployment.html",
      "syllabusPath": "./syllabus/Ai%20Deployment%20Course.png",
      "downloadFilename": "ai-deployment-syllabus.png"
    },
    {
      "id": 137,
      "title": "AI for Business Automation",
      "category": "ai-ml",
      "detailsUrl": "ai-for-business-automation.html",
      "syllabusPath": "./syllabus/AI%20for%20Business%20Automation.png",
      "downloadFilename": "ai-for-business-automation-syllabus.png"
    },
    {
      "id": 138,
      "title": "AI-Powered Web Application",
      "category": "ai-ml",
      "detailsUrl": "ai-powered-web-application.html",
      "syllabusPath": "./syllabus/Ai%20Powerd%20We%20Appication.png",
      "downloadFilename": "ai-powered-web-application-syllabus.png"
    },
    {
      "id": 139,
      "title": "AI-Powered Mobile Application",
      "category": "ai-ml",
      "detailsUrl": "ai-powered-mobile-application.html",
      "syllabusPath": "./syllabus/AI%20Powered%20Mobile%20Application.png",
      "downloadFilename": "ai-powered-mobile-application-syllabus.png"
    },
    {
      "id": 140,
      "title": "AI Coding Assistants",
      "category": "ai-ml",
      "detailsUrl": "ai-coding-assistants.html",
      "syllabusPath": "./syllabus/AI%20%20Coding%20Assistants.png",
      "downloadFilename": "ai-coding-assistants-syllabus.png"
    },
    {
      "id": 141,
      "title": "Multimodal AI",
      "category": "ai-ml",
      "detailsUrl": "multimodal-ai.html",
      "syllabusPath": "./syllabus/Multi%20Model%20Ai%20Couse.png",
      "downloadFilename": "multimodal-ai-syllabus.png"
    },
    {
      "id": 142,
      "title": "AI Security and Responsibility",
      "category": "ai-ml",
      "detailsUrl": "ai-security-and-responsibility.html",
      "syllabusPath": "./syllabus/Ai%20security%20and%20%20responsibility.png",
      "downloadFilename": "ai-security-and-responsibility-syllabus.png"
    },
    {
      "id": 254,
      "title": "AI Video Generation",
      "category": "ai-ml",
      "detailsUrl": "ai-video-generation.html",
      "syllabusPath": "./syllabus/Ai_video_generation.png",
      "downloadFilename": "ai-video-generation-syllabus.png"
    },
    {
      "id": 143,
      "title": "Cloud Computing Fundamentals",
      "category": "cloud-devops",
      "detailsUrl": "cloud-computing-fundamentals.html",
      "syllabusPath": "./syllabus/cloud_computing_fundamendals.png",
      "downloadFilename": "cloud-computing-fundamentals-syllabus.png"
    },
    {
      "id": 144,
      "title": "Amazon Web Services (AWS)",
      "category": "cloud-devops",
      "detailsUrl": "amazon-web-services-aws.html",
      "syllabusPath": "./syllabus/aws.png",
      "downloadFilename": "amazon-web-services-aws-syllabus.png"
    },
    {
      "id": 145,
      "title": "Microsoft Azure",
      "category": "cloud-devops",
      "detailsUrl": "microsoft-azure.html",
      "syllabusPath": "./syllabus/microsoft_azure.png",
      "downloadFilename": "microsoft-azure-syllabus.png"
    },
    {
      "id": 146,
      "title": "Google Cloud Platform (GCP)",
      "category": "cloud-devops",
      "detailsUrl": "google-cloud-platform-gcp.html",
      "syllabusPath": "./syllabus/google_cloud_platform.png",
      "downloadFilename": "google-cloud-platform-gcp-syllabus.png"
    },
    {
      "id": 147,
      "title": "Cloud Architecture",
      "category": "cloud-devops",
      "detailsUrl": "cloud-architecture.html",
      "syllabusPath": "./syllabus/cloud_architech.png",
      "downloadFilename": "cloud-architecture-syllabus.png"
    },
    {
      "id": 148,
      "title": "Cloud Administration",
      "category": "cloud-devops",
      "detailsUrl": "cloud-administration.html",
      "syllabusPath": "./syllabus/cloud_administration.png",
      "downloadFilename": "cloud-administration-syllabus.png"
    },
    {
      "id": 149,
      "title": "Cloud Security",
      "category": "cloud-devops",
      "detailsUrl": "cloud-security.html",
      "syllabusPath": "./syllabus/cloud_security.png",
      "downloadFilename": "cloud-security-syllabus.png"
    },
    {
      "id": 150,
      "title": "DevOps Engineering",
      "category": "cloud-devops",
      "detailsUrl": "devops-engineering.html",
      "syllabusPath": "./syllabus/devops_engineering.png",
      "downloadFilename": "devops-engineering-syllabus.png"
    },
    {
      "id": 151,
      "title": "Docker",
      "category": "cloud-devops",
      "detailsUrl": "docker.html",
      "syllabusPath": "./syllabus/docker.png",
      "downloadFilename": "docker-syllabus.png"
    },
    {
      "id": 152,
      "title": "Kubernetes",
      "category": "cloud-devops",
      "detailsUrl": "kubernetes.html",
      "syllabusPath": "./syllabus/kubernets.png",
      "downloadFilename": "kubernetes-syllabus.png"
    },
    {
      "id": 153,
      "title": "Jenkins",
      "category": "cloud-devops",
      "detailsUrl": "jenkins.html",
      "syllabusPath": "./syllabus/jenkins.png",
      "downloadFilename": "jenkins-syllabus.png"
    },
    {
      "id": 154,
      "title": "GitLab CI/CD",
      "category": "cloud-devops",
      "detailsUrl": "gitlab-ci-cd.html",
      "syllabusPath": "./syllabus/gitlab.png",
      "downloadFilename": "gitlab-ci-cd-syllabus.png"
    },
    {
      "id": 155,
      "title": "GitHub Actions",
      "category": "cloud-devops",
      "detailsUrl": "github-actions.html",
      "syllabusPath": "./syllabus/github_actions.png",
      "downloadFilename": "github-actions-syllabus.png"
    },
    {
      "id": 156,
      "title": "Terraform",
      "category": "cloud-devops",
      "detailsUrl": "terraform.html",
      "syllabusPath": "./syllabus/terraform.png",
      "downloadFilename": "terraform-syllabus.png"
    },
    {
      "id": 157,
      "title": "Ansible",
      "category": "cloud-devops",
      "detailsUrl": "ansible.html",
      "syllabusPath": "./syllabus/ansible.png",
      "downloadFilename": "ansible-syllabus.png"
    },
    {
      "id": 158,
      "title": "Linux Administration",
      "category": "cloud-devops",
      "detailsUrl": "linux-administration.html",
      "syllabusPath": "./syllabus/linux_administration.png",
      "downloadFilename": "linux-administration-syllabus.png"
    },
    {
      "id": 159,
      "title": "Shell Scripting",
      "category": "cloud-devops",
      "detailsUrl": "shell-scripting.html",
      "syllabusPath": "./syllabus/shell%20scripting.png",
      "downloadFilename": "shell-scripting-syllabus.png"
    },
    {
      "id": 160,
      "title": "Infrastructure as Code",
      "category": "cloud-devops",
      "detailsUrl": "infrastructure-as-code.html",
      "syllabusPath": "./syllabus/infrastructure_as_code.png",
      "downloadFilename": "infrastructure-as-code-syllabus.png"
    },
    {
      "id": 161,
      "title": "Site Reliability Engineering (SRE)",
      "category": "cloud-devops",
      "detailsUrl": "site-reliability-engineering-sre.html",
      "syllabusPath": "./syllabus/sre.png",
      "downloadFilename": "site-reliability-engineering-sre-syllabus.png"
    },
    {
      "id": 162,
      "title": "Monitoring and Logging",
      "category": "cloud-devops",
      "detailsUrl": "monitoring-and-logging.html",
      "syllabusPath": "./syllabus/monitoring_and_logging.png",
      "downloadFilename": "monitoring-and-logging-syllabus.png"
    },
    {
      "id": 163,
      "title": "Microservices Deployment",
      "category": "cloud-devops",
      "detailsUrl": "microservices-deployment.html",
      "syllabusPath": "./syllabus/microservices_deployment.png",
      "downloadFilename": "microservices-deployment-syllabus.png"
    },
    {
      "id": 164,
      "title": "Serverless Computing",
      "category": "cloud-devops",
      "detailsUrl": "serverless-computing.html",
      "syllabusPath": "./syllabus/serverless_computing.png",
      "downloadFilename": "serverless-computing-syllabus.png"
    },
    {
      "id": 165,
      "title": "Cloud-Native Development",
      "category": "cloud-devops",
      "detailsUrl": "cloud-native-development.html",
      "syllabusPath": "./syllabus/cloud-native_development.png",
      "downloadFilename": "cloud-native-development-syllabus.png"
    },
    {
      "id": 166,
      "title": "Multi-Cloud Management",
      "category": "cloud-devops",
      "detailsUrl": "multi-cloud-management.html",
      "syllabusPath": "./syllabus/multi-cloud_management.png",
      "downloadFilename": "multi-cloud-management-syllabus.png"
    },
    {
      "id": 167,
      "title": "Platform Engineering",
      "category": "cloud-devops",
      "detailsUrl": "platform-engineering.html",
      "syllabusPath": "./syllabus/platform_engineering.png",
      "downloadFilename": "platform-engineering-syllabus.png"
    },
    {
      "id": 168,
      "title": "Cyber Security Fundamentals",
      "category": "cyber-security",
      "detailsUrl": "cybersecurity.html",
      "syllabusPath": "./syllabus/Cyber%20Security%20Fundamentals.png",
      "downloadFilename": "cyber-security-fundamentals-syllabus.png"
    },
    {
      "id": 169,
      "title": "Ethical Hacking",
      "category": "cyber-security",
      "detailsUrl": "ethical-hacking.html",
      "syllabusPath": "./syllabus/Ethical%20Hacking.png",
      "downloadFilename": "ethical-hacking-syllabus.png"
    },
    {
      "id": 170,
      "title": "Network Security",
      "category": "cyber-security",
      "detailsUrl": "network-security.html",
      "syllabusPath": "./syllabus/Network%20security.png",
      "downloadFilename": "network-security-syllabus.png"
    },
    {
      "id": 171,
      "title": "Web Application Security",
      "category": "cyber-security",
      "detailsUrl": "web-application-security.html",
      "syllabusPath": "./syllabus/Web%20Application%20security.png",
      "downloadFilename": "web-application-security-syllabus.png"
    },
    {
      "id": 172,
      "title": "Penetration Testing",
      "category": "cyber-security",
      "detailsUrl": "penetration-testing.html",
      "syllabusPath": "./syllabus/Penetration%20Testing.png",
      "downloadFilename": "penetration-testing-syllabus.png"
    },
    {
      "id": 173,
      "title": "Vulnerability Assessment",
      "category": "cyber-security",
      "detailsUrl": "vulnerability-assessment.html",
      "syllabusPath": "./syllabus/Vulnerability%20Assessment.png",
      "downloadFilename": "vulnerability-assessment-syllabus.png"
    },
    {
      "id": 174,
      "title": "Security Operations Center (SOC)",
      "category": "cyber-security",
      "detailsUrl": "security-operations-center-soc.html",
      "syllabusPath": "./syllabus/Security%20Operation%20Center.png",
      "downloadFilename": "security-operations-center-soc-syllabus.png"
    },
    {
      "id": 175,
      "title": "SIEM Tools",
      "category": "cyber-security",
      "detailsUrl": "siem-tools.html",
      "syllabusPath": "./syllabus/SIEM%20Tools.png",
      "downloadFilename": "siem-tools-syllabus.png"
    },
    {
      "id": 176,
      "title": "Digital Forensics",
      "category": "cyber-security",
      "detailsUrl": "digital-forensics.html",
      "syllabusPath": "./syllabus/Digital%20Forensics.png",
      "downloadFilename": "digital-forensics-syllabus.png"
    },
    {
      "id": 177,
      "title": "Incident Response",
      "category": "cyber-security",
      "detailsUrl": "incident-response.html",
      "syllabusPath": "./syllabus/Incident%20Response.png",
      "downloadFilename": "incident-response-syllabus.png"
    },
    {
      "id": 178,
      "title": "Malware Analysis",
      "category": "cyber-security",
      "detailsUrl": "malware-analysis.html",
      "syllabusPath": "./syllabus/Malware%20analysis.png",
      "downloadFilename": "malware-analysis-syllabus.png"
    },
    {
      "id": 179,
      "title": "Linux Security",
      "category": "cyber-security",
      "detailsUrl": "linux-security.html",
      "syllabusPath": "./syllabus/Linux%20Security.png",
      "downloadFilename": "linux-security-syllabus.png"
    },
    {
      "id": 180,
      "title": "Cloud Security",
      "category": "cyber-security",
      "detailsUrl": "cloud-security-180.html",
      "syllabusPath": "./syllabus/Cloud%20Security.png",
      "downloadFilename": "cloud-security-cybersecurity-syllabus.png"
    },
    {
      "id": 181,
      "title": "Application Security",
      "category": "cyber-security",
      "detailsUrl": "application-security.html",
      "syllabusPath": "./syllabus/Application%20Security.png",
      "downloadFilename": "application-security-syllabus.png"
    },
    {
      "id": 182,
      "title": "API Security",
      "category": "cyber-security",
      "detailsUrl": "api-security.html",
      "syllabusPath": "./syllabus/API%20Security.png",
      "downloadFilename": "api-security-syllabus.png"
    },
    {
      "id": 183,
      "title": "Identity and Access Management",
      "category": "cyber-security",
      "detailsUrl": "identity-and-access-management.html",
      "syllabusPath": "./syllabus/Identity%20and%20Access%20Management.png",
      "downloadFilename": "identity-and-access-management-syllabus.png"
    },
    {
      "id": 184,
      "title": "Information Security",
      "category": "cyber-security",
      "detailsUrl": "information-security.html",
      "syllabusPath": "./syllabus/Information%20Security.png",
      "downloadFilename": "information-security-syllabus.png"
    },
    {
      "id": 185,
      "title": "Cryptography",
      "category": "cyber-security",
      "detailsUrl": "cryptography.html",
      "syllabusPath": "./syllabus/Cryptography.png",
      "downloadFilename": "cryptography-syllabus.png"
    },
    {
      "id": 186,
      "title": "Security Auditing",
      "category": "cyber-security",
      "detailsUrl": "security-auditing.html",
      "syllabusPath": "./syllabus/Security%20auditing.png",
      "downloadFilename": "security-auditing-syllabus.png"
    },
    {
      "id": 187,
      "title": "DevSecOps",
      "category": "cyber-security",
      "detailsUrl": "devsecops.html",
      "syllabusPath": "./syllabus/DevSecOps.png",
      "downloadFilename": "devsecops-syllabus.png"
    },
    {
      "id": 188,
      "title": "AI Security",
      "category": "cyber-security",
      "detailsUrl": "ai-security.html",
      "syllabusPath": "./syllabus/AI%20Security.png",
      "downloadFilename": "ai-security-syllabus.png"
    },
    {
      "id": 189,
      "title": "Network Penetration Testing",
      "category": "cyber-security",
      "detailsUrl": "network-penetration-testing.html",
      "syllabusPath": "./syllabus/Network%20penetration%20testing.png",
      "downloadFilename": "network-penetration-testing-syllabus.png"
    },
    {
      "id": 190,
      "title": "Mobile Application Security",
      "category": "cyber-security",
      "detailsUrl": "mobile-application-security.html",
      "syllabusPath": "./syllabus/Mobile%20Application%20Security.png",
      "downloadFilename": "mobile-application-security-syllabus.png"
    },
    {
      "id": 191,
      "title": "Security Compliance and Governance",
      "category": "cyber-security",
      "detailsUrl": "security-compliance-and-governance.html",
      "syllabusPath": "./syllabus/Security%20Compliance%20%26%20Governance.png",
      "downloadFilename": "security-compliance-and-governance-syllabus.png"
    },
    {
      "id": 192,
      "title": "Digital Risk Management",
      "category": "cyber-security",
      "detailsUrl": "digital-risk-management.html",
      "syllabusPath": "./syllabus/Digital%20Risk%20Management.png",
      "downloadFilename": "digital-risk-management-syllabus.png"
    },
    {
      "id": 193,
      "title": "UI Design",
      "category": "uiux-graphic-design",
      "detailsUrl": "ui-design.html",
      "syllabusPath": "./syllabus/UI%20design.png",
      "downloadFilename": "ui-design-syllabus.png"
    },
    {
      "id": 194,
      "title": "UX Design",
      "category": "uiux-graphic-design",
      "detailsUrl": "ux-design.html",
      "syllabusPath": "./syllabus/UX%20design.png",
      "downloadFilename": "ux-design-syllabus.png"
    },
    {
      "id": 195,
      "title": "UI/UX Design",
      "category": "uiux-graphic-design",
      "detailsUrl": "uxui.html",
      "syllabusPath": "./syllabus/UI%20%26%20UX%20Design.png",
      "downloadFilename": "ui-ux-design-syllabus.png"
    },
    {
      "id": 196,
      "title": "Figma",
      "category": "uiux-graphic-design",
      "detailsUrl": "figma.html",
      "syllabusPath": "./syllabus/Figma.png",
      "downloadFilename": "figma-syllabus.png"
    },
    {
      "id": 197,
      "title": "Adobe Photoshop",
      "category": "uiux-graphic-design",
      "detailsUrl": "adobe-photoshop.html",
      "syllabusPath": "./syllabus/Adobe%20Photoshop.png",
      "downloadFilename": "adobe-photoshop-syllabus.png"
    },
    {
      "id": 198,
      "title": "Adobe Illustrator",
      "category": "uiux-graphic-design",
      "detailsUrl": "adobe-illustrator.html",
      "syllabusPath": "./syllabus/Adobe%20Illustrator.png",
      "downloadFilename": "adobe-illustrator-syllabus.png"
    },
    {
      "id": 199,
      "title": "Adobe XD",
      "category": "uiux-graphic-design",
      "detailsUrl": "adobe-xd.html",
      "syllabusPath": "./syllabus/adobe_xd.png",
      "downloadFilename": "adobe-xd-syllabus.png"
    },
    {
      "id": 200,
      "title": "Canva Design",
      "category": "uiux-graphic-design",
      "detailsUrl": "canva-design.html",
      "syllabusPath": "./syllabus/Canva.png",
      "downloadFilename": "canva-design-syllabus.png"
    },
    {
      "id": 201,
      "title": "Graphic Design",
      "category": "uiux-graphic-design",
      "detailsUrl": "graphic-design.html",
      "syllabusPath": "./syllabus/Graphic%20design.png",
      "downloadFilename": "graphic-design-syllabus.png"
    },
    {
      "id": 202,
      "title": "Web Design",
      "category": "uiux-graphic-design",
      "detailsUrl": "web-design.html",
      "syllabusPath": "./syllabus/Web%20Design.png",
      "downloadFilename": "web-design-syllabus.png"
    },
    {
      "id": 203,
      "title": "Responsive Web Design",
      "category": "uiux-graphic-design",
      "detailsUrl": "responsive-web-design.html",
      "syllabusPath": "./syllabus/Responsive%20Web%20design.png",
      "downloadFilename": "responsive-web-design-syllabus.png"
    },
    {
      "id": 204,
      "title": "Logo Design",
      "category": "uiux-graphic-design",
      "detailsUrl": "logo-design.html",
      "syllabusPath": "./syllabus/Creating_logo_design_poster_topics_c6046115.png",
      "downloadFilename": "logo-design-syllabus.png"
    },
    {
      "id": 205,
      "title": "Branding and Identity Design",
      "category": "uiux-graphic-design",
      "detailsUrl": "branding-and-identity-design.html",
      "syllabusPath": "./syllabus/Branding%20%26%20Identity%20course.png",
      "downloadFilename": "branding-and-identity-design-syllabus.png"
    },
    {
      "id": 206,
      "title": "Video Editing",
      "category": "uiux-graphic-design",
      "detailsUrl": "video-editing.html",
      "syllabusPath": "./syllabus/Video%20editing.png",
      "downloadFilename": "video-editing-syllabus.png"
    },
    {
      "id": 207,
      "title": "Adobe Premiere Pro",
      "category": "uiux-graphic-design",
      "detailsUrl": "adobe-premiere-pro.html",
      "syllabusPath": "./syllabus/Adobe%20Premiere%20Pro.png",
      "downloadFilename": "adobe-premiere-pro-syllabus.png"
    },
    {
      "id": 208,
      "title": "After Effects",
      "category": "uiux-graphic-design",
      "detailsUrl": "after-effects.html",
      "syllabusPath": "./syllabus/After%20Effects.png",
      "downloadFilename": "after-effects-syllabus.png"
    },
    {
      "id": 209,
      "title": "Motion Graphics",
      "category": "uiux-graphic-design",
      "detailsUrl": "motion-graphics.html",
      "syllabusPath": "./syllabus/Motion%20Graphics.png",
      "downloadFilename": "motion-graphics-syllabus.png"
    },
    {
      "id": 210,
      "title": "2D Animation",
      "category": "uiux-graphic-design",
      "detailsUrl": "2d-animation.html",
      "syllabusPath": "./syllabus/2D%20Animation.png",
      "downloadFilename": "2d-animation-syllabus.png"
    },
    {
      "id": 211,
      "title": "3D Design",
      "category": "uiux-graphic-design",
      "detailsUrl": "3d-design.html",
      "syllabusPath": "./syllabus/3D%20Design.png",
      "downloadFilename": "3d-design-syllabus.png"
    },
    {
      "id": 212,
      "title": "Blender",
      "category": "uiux-graphic-design",
      "detailsUrl": "blender.html",
      "syllabusPath": "./syllabus/Blender.png",
      "downloadFilename": "blender-syllabus.png"
    },
    {
      "id": 213,
      "title": "3D Animation",
      "category": "uiux-graphic-design",
      "detailsUrl": "3d-animation.html",
      "syllabusPath": "./syllabus/3D%20Animation.png",
      "downloadFilename": "3d-animation-syllabus.png"
    },
    {
      "id": 214,
      "title": "Product Design",
      "category": "uiux-graphic-design",
      "detailsUrl": "product-design.html",
      "syllabusPath": "./syllabus/Product%20Design.png",
      "downloadFilename": "product-design-syllabus.png"
    },
    {
      "id": 215,
      "title": "Design Systems",
      "category": "uiux-graphic-design",
      "detailsUrl": "design-systems.html",
      "syllabusPath": "./syllabus/Design%20Systems.png",
      "downloadFilename": "design-systems-syllabus.png"
    },
    {
      "id": 216,
      "title": "AI-powered Design",
      "category": "uiux-graphic-design",
      "detailsUrl": "ai-powered-design.html",
      "syllabusPath": "./syllabus/AI-Powered%20design.png",
      "downloadFilename": "ai-powered-design-syllabus.png"
    },
    {
      "id": 217,
      "title": "SAP Fundamentals",
      "category": "erp-crm-enterprise",
      "detailsUrl": "sap-fundamentals.html",
      "syllabusPath": "./syllabus/sap_fundamentals.png",
      "downloadFilename": "sap-fundamentals-syllabus.png"
    },
    {
      "id": 218,
      "title": "SAP ABAP",
      "category": "erp-crm-enterprise",
      "detailsUrl": "sap-abap.html",
      "syllabusPath": "./syllabus/sap_abap.png",
      "downloadFilename": "sap-abap-syllabus.png"
    },
    {
      "id": 219,
      "title": "SAP FICO",
      "category": "erp-crm-enterprise",
      "detailsUrl": "sap-fico.html",
      "syllabusPath": "./syllabus/sap_fico.png",
      "downloadFilename": "sap-fico-syllabus.png"
    },
    {
      "id": 220,
      "title": "SAP MM",
      "category": "erp-crm-enterprise",
      "detailsUrl": "sap-mm.html",
      "syllabusPath": "./syllabus/sap_mm.png",
      "downloadFilename": "sap-mm-syllabus.png"
    },
    {
      "id": 221,
      "title": "SAP SD",
      "category": "erp-crm-enterprise",
      "detailsUrl": "sap-sd.html",
      "syllabusPath": "./syllabus/sap_sd.png",
      "downloadFilename": "sap-sd-syllabus.png"
    },
    {
      "id": 222,
      "title": "SAP HCM",
      "category": "erp-crm-enterprise",
      "detailsUrl": "sap-hcm.html",
      "syllabusPath": "./syllabus/sap_hcm.png",
      "downloadFilename": "sap-hcm-syllabus.png"
    },
    {
      "id": 223,
      "title": "SAP S/4HANA",
      "category": "erp-crm-enterprise",
      "detailsUrl": "sap-s-4hana.html",
      "syllabusPath": "./syllabus/sap_4hana.png",
      "downloadFilename": "sap-s-4hana-syllabus.png"
    },
    {
      "id": 224,
      "title": "Salesforce Administration",
      "category": "erp-crm-enterprise",
      "detailsUrl": "salesforce-administration.html",
      "syllabusPath": "./syllabus/salesforce_administration.png",
      "downloadFilename": "salesforce-administration-syllabus.png"
    },
    {
      "id": 225,
      "title": "Salesforce Development",
      "category": "erp-crm-enterprise",
      "detailsUrl": "salesforce-development.html",
      "syllabusPath": "./syllabus/salesforce_development.png",
      "downloadFilename": "salesforce-development-syllabus.png"
    },
    {
      "id": 226,
      "title": "Salesforce CRM",
      "category": "erp-crm-enterprise",
      "detailsUrl": "salesforce-crm.html",
      "syllabusPath": "./syllabus/salesforce_crm.png",
      "downloadFilename": "salesforce-crm-syllabus.png"
    },
    {
      "id": 227,
      "title": "Microsoft Dynamics 365",
      "category": "erp-crm-enterprise",
      "detailsUrl": "microsoft-dynamics-365.html",
      "syllabusPath": "./syllabus/microsoft_dynamics_365.png",
      "downloadFilename": "microsoft-dynamics-365-syllabus.png"
    },
    {
      "id": 228,
      "title": "Odoo ERP Development",
      "category": "erp-crm-enterprise",
      "detailsUrl": "odoo-erp-development.html",
      "syllabusPath": "./syllabus/oodo_erp_development.png",
      "downloadFilename": "odoo-erp-development-syllabus.png"
    },
    {
      "id": 229,
      "title": "Odoo Functional Training",
      "category": "erp-crm-enterprise",
      "detailsUrl": "odoo-functional-training.html",
      "syllabusPath": "./syllabus/odoo_functional_training.png",
      "downloadFilename": "odoo-functional-training-syllabus.png"
    },
    {
      "id": 230,
      "title": "Frappe Framework",
      "category": "erp-crm-enterprise",
      "detailsUrl": "frappe-framework.html",
      "syllabusPath": "./syllabus/frappe_framework.png",
      "downloadFilename": "frappe-framework-syllabus.png"
    },
    {
      "id": 231,
      "title": "ERPNext Development",
      "category": "erp-crm-enterprise",
      "detailsUrl": "erpnext-development.html",
      "syllabusPath": "./syllabus/erp_next_development.png",
      "downloadFilename": "erpnext-development-syllabus.png"
    },
    {
      "id": 232,
      "title": "CRM Development",
      "category": "erp-crm-enterprise",
      "detailsUrl": "crm-development.html",
      "syllabusPath": "./syllabus/crm_development.png",
      "downloadFilename": "crm-development-syllabus.png"
    },
    {
      "id": 233,
      "title": "HRMS Development",
      "category": "erp-crm-enterprise",
      "detailsUrl": "hrms-development.html",
      "syllabusPath": "./syllabus/hrms_development.png",
      "downloadFilename": "hrms-development-syllabus.png"
    },
    {
      "id": 234,
      "title": "Payroll Software Development",
      "category": "erp-crm-enterprise",
      "detailsUrl": "payroll-software-development.html",
      "syllabusPath": "./syllabus/payroll_software_development.png",
      "downloadFilename": "payroll-software-development-syllabus.png"
    },
    {
      "id": 235,
      "title": "Inventory Management Software",
      "category": "erp-crm-enterprise",
      "detailsUrl": "inventory-management-software.html",
      "syllabusPath": "./syllabus/inventory_management_software.png",
      "downloadFilename": "inventory-management-software-syllabus.png"
    },
    {
      "id": 236,
      "title": "Billing and POS Software",
      "category": "erp-crm-enterprise",
      "detailsUrl": "billing-and-pos-software.html",
      "syllabusPath": "./syllabus/billing_and_pos_software.png",
      "downloadFilename": "billing-and-pos-software-syllabus.png"
    },
    {
      "id": 237,
      "title": "Business Process Automation",
      "category": "erp-crm-enterprise",
      "detailsUrl": "business-process-automation.html",
      "syllabusPath": "./syllabus/business_process_automation.png",
      "downloadFilename": "business-process-automation-syllabus.png"
    },
    {
      "id": 238,
      "title": "Workflow Automation",
      "category": "erp-crm-enterprise",
      "detailsUrl": "workflow-automation.html",
      "syllabusPath": "./syllabus/workflow_automation.png",
      "downloadFilename": "workflow-automation-syllabus.png"
    },
    {
      "id": 239,
      "title": "Digital Marketing Fundamentals",
      "category": "digital-marketing",
      "detailsUrl": "digitalmarket.html",
      "syllabusPath": "./syllabus/digital_marketing_fundamentals.png",
      "downloadFilename": "digital-marketing-fundamentals-syllabus.png"
    },
    {
      "id": 240,
      "title": "Search Engine Optimization (SEO)",
      "category": "digital-marketing",
      "detailsUrl": "search-engine-optimization-seo.html",
      "syllabusPath": "./syllabus/seo.png",
      "downloadFilename": "search-engine-optimization-seo-syllabus.png"
    },
    {
      "id": 241,
      "title": "Social Media Marketing",
      "category": "digital-marketing",
      "detailsUrl": "social-media-marketing.html",
      "syllabusPath": "./syllabus/social_media_marketing.png",
      "downloadFilename": "social-media-marketing-syllabus.png"
    },
    {
      "id": 242,
      "title": "Paid Advertising & Performance Marketing",
      "category": "digital-marketing",
      "detailsUrl": "paid-advertising-and-performance-marketing.html",
      "syllabusPath": "./syllabus/paid_advertising.png",
      "downloadFilename": "paid-advertising-and-performance-marketing-syllabus.png"
    },
    {
      "id": 243,
      "title": "Content Marketing & Copywriting",
      "category": "digital-marketing",
      "detailsUrl": "content-marketing-and-copywriting.html",
      "syllabusPath": "./syllabus/content_marketing_and_copywriting.png",
      "downloadFilename": "content-marketing-and-copywriting-syllabus.png"
    },
    {
      "id": 244,
      "title": "AI-Powered Digital Marketing",
      "category": "digital-marketing",
      "detailsUrl": "ai-powered-digital-marketing.html",
      "syllabusPath": "./syllabus/AI_powered_digital_marketing.png",
      "downloadFilename": "ai-powered-digital-marketing-syllabus.png"
    },
    {
      "id": 245,
      "title": "Website Development & Landing Page Marketing",
      "category": "digital-marketing",
      "detailsUrl": "website-development-and-landing-page-marketing.html",
      "syllabusPath": "./syllabus/website_development.png",
      "downloadFilename": "website-development-and-landing-page-marketing-syllabus.png"
    },
    {
      "id": 246,
      "title": "Video Production, Editing & Reels Marketing",
      "category": "digital-marketing",
      "detailsUrl": "video-production-editing-and-reels-marketing.html",
      "syllabusPath": "./syllabus/video_production_and_editing.png",
      "downloadFilename": "video-production-editing-and-reels-marketing-syllabus.png"
    },
    {
      "id": 247,
      "title": "Email, WhatsApp & Marketing Automation",
      "category": "digital-marketing",
      "detailsUrl": "email-whatsapp-and-marketing-automation.html",
      "syllabusPath": "./syllabus/email_whatsapp_marketing.png",
      "downloadFilename": "email-whatsapp-and-marketing-automation-syllabus.png"
    },
    {
      "id": 248,
      "title": "Graphic Design & Creative Advertising",
      "category": "digital-marketing",
      "detailsUrl": "graphic-design-and-creative-advertising.html",
      "syllabusPath": "./syllabus/graphics_design_and_creative_advertising.png",
      "downloadFilename": "graphic-design-and-creative-advertising-syllabus.png"
    },
    {
      "id": 249,
      "title": "E-commerce & Marketplace Marketing",
      "category": "digital-marketing",
      "detailsUrl": "e-commerce-and-marketplace-marketing.html",
      "syllabusPath": "./syllabus/ecommerce_and_marketplace_marketing.png",
      "downloadFilename": "e-commerce-and-marketplace-marketing-syllabus.png"
    },
    {
      "id": 250,
      "title": "Affiliate, Influencer & Creator Marketing",
      "category": "digital-marketing",
      "detailsUrl": "affiliate-influencer-and-creator-marketing.html",
      "syllabusPath": "./syllabus/affiliate_influencer_creator_marketing.png",
      "downloadFilename": "affiliate-influencer-and-creator-marketing-syllabus.png"
    },
    {
      "id": 251,
      "title": "Digital Marketing Analytics & Tracking",
      "category": "digital-marketing",
      "detailsUrl": "digital-marketing-analytics-and-tracking.html",
      "syllabusPath": "./syllabus/digital_marketing_analytics_and_tracking.png",
      "downloadFilename": "digital-marketing-analytics-and-tracking-syllabus.png"
    },
    {
      "id": 252,
      "title": "Advanced Digital Marketing & Emerging Specializations",
      "category": "digital-marketing",
      "detailsUrl": "advanced-digital-marketing-and-emerging-specializations.html",
      "syllabusPath": "./syllabus/advanced_digital_marketing_and_emerging_specializations.png",
      "downloadFilename": "advanced-digital-marketing-and-emerging-specializations-syllabus.png"
    },
    {
      "id": 253,
      "title": "Freelancing, Agency Management & Business Development",
      "category": "digital-marketing",
      "detailsUrl": "freelancing-agency-management-and-business-development.html",
      "syllabusPath": "./syllabus/Freelancing_Agency%20Management.png",
      "downloadFilename": "freelancing-agency-management-and-business-development-syllabus.png"
    },
    {
      "id": 255,
      "title": "Unity Game Development",
      "category": "game-development",
      "detailsUrl": "unity-game-development.html",
      "syllabusPath": "./syllabus/Unity_Game_Development_course.png",
      "downloadFilename": "unity-game-development-syllabus.png"
    },
    {
      "id": 256,
      "title": "Unreal Engine Development",
      "category": "game-development",
      "detailsUrl": "unreal-engine-development.html",
      "syllabusPath": "./syllabus/Unreal_Engine_development_course.png",
      "downloadFilename": "unreal-engine-development-syllabus.png"
    },
    {
      "id": 257,
      "title": "2D Game Development",
      "category": "game-development",
      "detailsUrl": "2d-game-development.html",
      "syllabusPath": "./syllabus/2D_Game_Development_Course_Topics.png",
      "downloadFilename": "2d-game-development-syllabus.png"
    },
    {
      "id": 258,
      "title": "3D Game Development",
      "category": "game-development",
      "detailsUrl": "3d-game-development.html",
      "syllabusPath": "./syllabus/3D_Game_Development_course.png",
      "downloadFilename": "3d-game-development-syllabus.png"
    },
    {
      "id": 259,
      "title": "Mobile Game Development",
      "category": "game-development",
      "detailsUrl": "mobile-game-development.html",
      "syllabusPath": "./syllabus/Mobile_game_development_course.png",
      "downloadFilename": "mobile-game-development-syllabus.png"
    },
    {
      "id": 260,
      "title": "Game Art & Animation",
      "category": "game-development",
      "detailsUrl": "game-art-and-animation.html",
      "syllabusPath": "./syllabus/Game_Art_Animation_Course.png",
      "downloadFilename": "game-art-and-animation-syllabus.png"
    },
    {
      "id": 261,
      "title": "AI in Game Development",
      "category": "game-development",
      "detailsUrl": "ai-in-game-development.html",
      "syllabusPath": "./syllabus/AI_in_Game_Development_course.png",
      "downloadFilename": "ai-in-game-development-syllabus.png"
    }
  ];

  var byPage = {};
  var byId = {};
  courses.forEach(function (item) {
    byPage[item.detailsUrl.toLowerCase()] = item;
    byPage[("expert-" + item.detailsUrl).toLowerCase()] = item;
    byId[item.id] = item;
  });
  if (byId[3]) {
    byPage["expert-java.html"] = byId[3];
  }

  function getCourseSyllabus(identifier) {
    if (typeof identifier === "number") return byId[identifier] || null;
    if (typeof identifier === "string") {
      var key = identifier.split("/").pop().split("?")[0].split("#")[0].toLowerCase();
      if (!key) return null;
      return byPage[key] || (key.indexOf(".") === -1 ? byPage[key + ".html"] : null) || null;
    }
    return null;
  }

  function showNotice(wrapper, text) {
    var existing = wrapper.nextElementSibling;
    if (existing && existing.classList && existing.classList.contains("syllabus-unavailable-msg")) {
      existing.textContent = text;
      return;
    }
    var note = document.createElement("p");
    note.className = "syllabus-unavailable-msg";
    note.setAttribute("role", "status");
    note.style.cssText =
      "text-align:center;margin:14px auto 0;max-width:600px;font-size:0.95rem;color:#A50D28;font-weight:500;";
    note.textContent = text;
    wrapper.parentNode.insertBefore(note, wrapper.nextSibling);
  }

  function wireSyllabusButton() {
    var currentFile = (window.location.pathname || "").split("/").pop().toLowerCase();
    var entry = getCourseSyllabus(currentFile);
    if (!entry) return;

    var btn = document.querySelector(".btn-download-syllabus");
    var wrapper = document.querySelector(".syllabus-download-wrapper");
    if (!btn || !wrapper) return;

    btn.removeAttribute("target");

    if (entry.syllabusPath && entry.downloadFilename) {
      btn.setAttribute("href", entry.syllabusPath);
      btn.setAttribute("download", entry.downloadFilename);
      btn.setAttribute("data-syllabus-available", "true");
    } else {
      btn.setAttribute("href", "javascript:void(0)");
      btn.removeAttribute("download");
      btn.setAttribute("data-syllabus-available", "false");
      btn.setAttribute("aria-disabled", "true");
      btn.setAttribute("title", "Syllabus will be available soon.");
      if (!btn.dataset.syllabusBound) {
        btn.dataset.syllabusBound = "true";
        btn.addEventListener("click", function (e) {
          e.preventDefault();
          e.stopPropagation();
          showNotice(wrapper, "Syllabus will be available soon.");
        });
      }
    }
  }

  window.ROHIL_SYLLABUS_MAP = {
    courses: courses,
    byPage: byPage,
    byId: byId,
    getCourseSyllabus: getCourseSyllabus
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", wireSyllabusButton);
  } else {
    wireSyllabusButton();
  }
})(window, document);
