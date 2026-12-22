(function (window) {
  "use strict";

  window.ROHIL_ROADMAP_COURSE_DATA = {
    "slug": "game-development",
    "courseName": "Game Development",
    "title": "Game Development Roadmap",
    "subtitle": "One Complete Learning Path Covering Game Design, C# Programming, Unity & Unreal, 2D & 3D Games, AI, Multiplayer & Career Prep.",
    "heroIcon": "fa-solid fa-gamepad",
    "bannerImage": "banner images/game development.png",
    "bannerAlt": "Game Development Roadmap banner",
    "bannerPosition": "center center",
    "courseUrl": "../browsecourse.html",
    "highlights": [
      { "icon": "fas fa-signal", "label": "Beginner to Advanced" },
      { "icon": "fas fa-route", "label": "7 Learning Stages" },
      { "icon": "fas fa-layer-group", "label": "C# · Unity · Unreal · 2D & 3D" },
      { "icon": "fas fa-briefcase", "label": "Career Preparation" }
    ],
    "stages": [
      {
        "stage": 1,
        "shortTitle": "Game Development Fundamentals",
        "stageHeading": "STAGE 1: GAME DEVELOPMENT FUNDAMENTALS",
        "phase": "Beginner",
        "stageIcon": "fa-solid fa-compass-drafting",
        "description": "Understand how games are conceived, structured, designed, and developed from idea to playable prototype.",
        "techIcons": [
          { "name": "Game Design", "icon": "fa-solid fa-compass-drafting" },
          { "name": "Game Loops", "icon": "fa-solid fa-rotate" },
          { "name": "Logic Flow", "icon": "fa-solid fa-diagram-project" }
        ],
        "skills": [
          "Planning game ideas using structured Game Design Documents (GDD)",
          "Breaking down core gameplay loops, rules, and player feedback",
          "Thinking systematically about game state, logic, and win/loss conditions"
        ],
        "projects": [
          {
            "title": "One-Page Game Concept & Design Document",
            "summary": "Document a playable game idea defining genre, target players, core mechanics, progression loop, and controls."
          }
        ],
        "topics": [
          {
            "title": "Introduction to Game Development & Genres",
            "subtopics": [
              "Introduction to Game Development",
              "Types of Games",
              "Game Development Life Cycle"
            ]
          },
          {
            "title": "Design, Mechanics & Core Logic",
            "subtopics": [
              "Game Design Fundamentals",
              "Game Mechanics",
              "Game Logic"
            ]
          }
        ]
      },
      {
        "stage": 2,
        "shortTitle": "Programming Fundamentals",
        "stageHeading": "STAGE 2: PROGRAMMING FUNDAMENTALS",
        "phase": "Fundamentals",
        "stageIcon": "fa-solid fa-code",
        "description": "Build strong C# programming foundations, object-oriented architecture, and core data structures for games.",
        "techIcons": [
          { "name": "C#", "icon": "fa-solid fa-code" },
          { "name": "OOP", "icon": "fa-solid fa-cubes" },
          { "name": "Data Structures", "icon": "fa-solid fa-sitemap" }
        ],
        "skills": [
          "Writing clean, readable C# scripts for gameplay systems",
          "Structuring characters, items, and enemies with OOP principles",
          "Applying lists, dictionaries, queues, and stacks to game state logic"
        ],
        "projects": [
          {
            "title": "C# Console Inventory & Battle Prototype",
            "summary": "Build a mini text-based RPG practicing variables, loops, methods, classes, and inventory data structures."
          }
        ],
        "topics": [
          {
            "title": "C# Core Syntax & Control Flow",
            "subtopics": [
              "C# Programming",
              "Variables and Data Types",
              "Conditions and Loops",
              "Functions and Methods"
            ]
          },
          {
            "title": "OOP, Data Structures & Game Logic",
            "subtopics": [
              "Object-Oriented Programming",
              "Data Structures",
              "Game Programming Logic"
            ]
          }
        ]
      },
      {
        "stage": 3,
        "shortTitle": "Game Engines",
        "stageHeading": "STAGE 3: GAME ENGINES",
        "phase": "Fundamentals",
        "stageIcon": "fa-solid fa-cubes",
        "description": "Get hands-on with both Unity and Unreal Engine workspaces, visual scripting, and scene management.",
        "techIcons": [
          { "name": "Unity", "icon": "fa-solid fa-gamepad" },
          { "name": "Unreal Engine", "icon": "fa-solid fa-cubes" },
          { "name": "Blueprints", "icon": "fa-solid fa-diagram-project" }
        ],
        "skills": [
          "Navigating Unity and Unreal Engine editors comfortably",
          "Building reusable scenes, GameObjects, Components, and Prefabs",
          "Prototyping interactive logic using Unreal Blueprints"
        ],
        "projects": [
          {
            "title": "Interactive Starter Level in Unity & Unreal",
            "summary": "Create a navigable starter scene with spawn points, interactive triggers, basic UI, and scene transitions."
          }
        ],
        "topics": [
          {
            "title": "Unity Workspace & Core Objects",
            "subtopics": [
              "Unity Fundamentals",
              "Unity Interface and Workspace",
              "GameObjects and Components"
            ]
          },
          {
            "title": "Unreal Engine & Scene Management",
            "subtopics": [
              "Unreal Engine Fundamentals",
              "Blueprints",
              "Scene Management"
            ]
          }
        ]
      },
      {
        "stage": 4,
        "shortTitle": "2D Game Development",
        "stageHeading": "STAGE 4: 2D GAME DEVELOPMENT",
        "phase": "Intermediate",
        "stageIcon": "fa-solid fa-chess-board",
        "description": "Design and program responsive 2D games featuring sprites, tilemaps, physics, collision detection, and UI.",
        "techIcons": [
          { "name": "2D Sprites", "icon": "fa-solid fa-film" },
          { "name": "2D Physics", "icon": "fa-solid fa-bolt" },
          { "name": "UI Canvas", "icon": "fa-solid fa-display" }
        ],
        "skills": [
          "Slicing sprite sheets and driving 2D animation states",
          "Implementing rigidbody physics, triggers, and collision detection",
          "Connecting player controls, HUD score/health, and gameplay mechanics"
        ],
        "projects": [
          {
            "title": "2D Game Project (Playable Platformer / Arcade)",
            "summary": "Develop a multi-screen 2D game featuring animated hero movement, collectibles, hazards, HUD UI, and win/loss flow."
          }
        ],
        "topics": [
          {
            "title": "2D Visuals, Physics & Controls",
            "subtopics": [
              "2D Game Design",
              "Sprites and Animations",
              "Physics and Collision Detection",
              "Player Controls"
            ]
          },
          {
            "title": "UI, Mechanics & 2D Project",
            "subtopics": [
              "UI and Game Mechanics",
              "2D Game Project"
            ]
          }
        ]
      },
      {
        "stage": 5,
        "shortTitle": "3D Game Development",
        "stageHeading": "STAGE 5: 3D GAME DEVELOPMENT",
        "phase": "Intermediate",
        "stageIcon": "fa-solid fa-cube",
        "description": "Create immersive 3D worlds covering modelling fundamentals, materials, lighting, physics, and character controllers.",
        "techIcons": [
          { "name": "Blender 3D", "icon": "fa-solid fa-cube" },
          { "name": "Lighting & Cam", "icon": "fa-solid fa-sun" },
          { "name": "3D Physics", "icon": "fa-solid fa-bolt" }
        ],
        "skills": [
          "Modelling and texturing clean, engine-ready 3D assets and environments",
          "Configuring scene lighting, cameras, and PBR materials",
          "Engineering responsive 3D character controllers and physics interactions"
        ],
        "projects": [
          {
            "title": "3D Game Project (Interactive 3D Level)",
            "summary": "Build a playable 3D environment combining textured assets, lighting, smooth camera tracking, and character movement."
          }
        ],
        "topics": [
          {
            "title": "3D Art, Materials & Lighting",
            "subtopics": [
              "3D Modelling Fundamentals",
              "Materials and Textures",
              "Lighting and Cameras"
            ]
          },
          {
            "title": "3D Systems, Environments & Project",
            "subtopics": [
              "3D Physics",
              "Character Controllers",
              "Environment Design",
              "3D Game Project"
            ]
          }
        ]
      },
      {
        "stage": 6,
        "shortTitle": "Advanced Game Development",
        "stageHeading": "STAGE 6: ADVANCED GAME DEVELOPMENT",
        "phase": "Advanced",
        "stageIcon": "fa-solid fa-brain",
        "description": "Level up gameplay systems with AI, animations, VFX particles, audio, multiplayer basics, and optimization.",
        "techIcons": [
          { "name": "Game AI", "icon": "fa-solid fa-brain" },
          { "name": "VFX & Audio", "icon": "fa-solid fa-wand-magic-sparkles" },
          { "name": "Multiplayer", "icon": "fa-solid fa-network-wired" }
        ],
        "skills": [
          "Designing smart NPC behaviour, pathfinding, and AI agents",
          "Polishing game feel with animation systems, particles, and spatial audio",
          "Profiling performance, debugging edge cases, and planning multiplayer architecture"
        ],
        "projects": [
          {
            "title": "AI-Powered Polished Combat / Arena Demo",
            "summary": "Enhance a playable level with smart patrolling/chasing enemies, particle FX, sound mixing, and profiled frame rates."
          }
        ],
        "topics": [
          {
            "title": "AI, Animation, VFX & Audio",
            "subtopics": [
              "AI in Games",
              "Animation Systems",
              "Particle Systems",
              "Audio Integration"
            ]
          },
          {
            "title": "Multiplayer, Optimization & QA",
            "subtopics": [
              "Multiplayer Game Development",
              "Performance Optimization",
              "Debugging and Testing"
            ]
          }
        ]
      },
      {
        "stage": 7,
        "shortTitle": "Final Projects and Career Preparation",
        "stageHeading": "STAGE 7: FINAL PROJECTS AND CAREER PREPARATION",
        "phase": "Career Ready",
        "stageIcon": "fa-solid fa-briefcase",
        "description": "Ship complete 2D and 3D games, run structured playtesting, curate your portfolio, and prepare for game industry roles.",
        "techIcons": [
          { "name": "Portfolio", "icon": "fa-solid fa-laptop-code" },
          { "name": "Publishing", "icon": "fa-solid fa-cloud-arrow-up" },
          { "name": "Interviews", "icon": "fa-solid fa-user-tie" }
        ],
        "skills": [
          "Completing end-to-end playable 2D and 3D games independently",
          "Conducting structured game testing and resolving bugs systematically",
          "Deploying builds, presenting gameplay reels, and preparing for interviews"
        ],
        "projects": [
          {
            "title": "Complete 2D Game Capstone",
            "summary": "Ship a polished 2D game featuring tilemaps, sprite animations, collision physics, sound effects, UI, and checkpoints."
          },
          {
            "title": "Complete 3D Game Capstone",
            "summary": "Ship an optimized 3D game with character controller, lit environment, AI enemies, particle VFX, and deployable build."
          }
        ],
        "topics": [
          {
            "title": "Capstone Games & Testing",
            "subtopics": [
              "Build a complete 2D game",
              "Build a complete 3D game",
              "Game Testing"
            ]
          },
          {
            "title": "Portfolio, Publishing & Career",
            "subtopics": [
              "Build Portfolio",
              "Publish and Deploy Games",
              "Game Development Career Preparation"
            ]
          }
        ]
      }
    ],
    "finalOutcome": {
      "title": "Complete Game Developer Readiness",
      "summary": "Graduates gain end-to-end foundations across Game Design, C# Programming, Unity, Unreal Engine, 2D & 3D Game Development, AI, VFX, multiplayer basics, and portfolio deployment.",
      "capabilities": [
        "Design clear gameplay loops, mechanics, and structured Game Design Documents",
        "Program gameplay logic, physics, controls, and UI in C#, Unity, and Unreal Blueprints",
        "Build and polish both complete 2D and 3D games with AI, animation, VFX, and audio",
        "Test, optimize, package, and showcase playable games across desktop, web, and mobile portfolios"
      ],
      "careerRoles": [
        "Game Developer",
        "Unity Game Developer",
        "Unreal Engine Developer",
        "2D / 3D Game Developer",
        "Mobile Game Developer",
        "Game Designer",
        "Game AI Programmer",
        "Game Artist & Animator"
      ]
    }
  };
})(window);
