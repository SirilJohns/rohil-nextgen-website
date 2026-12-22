(function (window) {
  "use strict";

  window.ROHIL_ROADMAP_COURSE_DATA = {
    "slug": "generative-ai",
    "courseName": "Generative AI",
    "title": "Generative AI Roadmap",
    "subtitle": "Build Production LLM Apps Using Prompt Engineering, RAG, Vector Databases, LangChain, LangGraph, and Agents.",
    "heroIcon": "fa-solid fa-wand-magic-sparkles",
    "bannerImage": "New folder/AI.webp",
    "bannerAlt": "Generative AI Roadmap banner displaying AI agent orchestration and smart tool workflows",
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
        "label": "LLMs · RAG · LangChain · Agents"
      },
      {
        "icon": "fas fa-briefcase",
        "label": "AI Engineer Readiness"
      }
    ],
    "stages": [
      {
        "stage": 1,
        "shortTitle": "LLM & Generative AI Foundations",
        "stageHeading": "STAGE 1: LLM & GENERATIVE AI FOUNDATIONS",
        "phase": "Beginner",
        "stageIcon": "fa-solid fa-wand-magic-sparkles",
        "description": "Understand how Large Language Models generate text, manage tokens and context windows, and run via APIs.",
        "techIcons": [
          {
            "name": "LLMs",
            "icon": "fa-solid fa-wand-magic-sparkles"
          },
          {
            "name": "Python SDKs",
            "icon": "fa-brands fa-python"
          },
          {
            "name": "Tokens & APIs",
            "icon": "fa-solid fa-plug"
          }
        ],
        "skills": [
          "Understanding tokenization, attention, context windows, and decoding params",
          "Calling LLM APIs safely with streaming, retries, and cost tracking",
          "Setting up clean Python GenAI SDK workspaces"
        ],
        "projects": [
          {
            "title": "Streaming LLM CLI & Token Budget Profiler",
            "summary": "Build a Python SDK client that streams completions and logs token usage, latency, and temperature behavior."
          }
        ],
        "topics": [
          {
            "title": "Transformer & LLM Core Mechanics",
            "subtopics": [
              "Pre-training, instruction tuning (SFT), and RLHF overview",
              "Tokens, context windows, temperature, top-p, and latency",
              "Open-weights (Llama/Mistral) vs hosted Gemini/OpenAI APIs"
            ]
          },
          {
            "title": "Python GenAI Environment Setup",
            "subtopics": [
              "Secure API key handling with environment variables",
              "Streaming completions cleanly in Python"
            ]
          }
        ]
      },
      {
        "stage": 2,
        "shortTitle": "Prompt Engineering & Structured Outputs",
        "stageHeading": "STAGE 2: PROMPT ENGINEERING & STRUCTURED OUTPUTS",
        "phase": "Fundamentals",
        "stageIcon": "fa-solid fa-terminal",
        "description": "Design reliable system prompts, JSON schema outputs, tool declarations, and reasoning workflows.",
        "techIcons": [
          {
            "name": "Prompt Craft",
            "icon": "fa-solid fa-terminal"
          },
          {
            "name": "JSON Schema",
            "icon": "fa-solid fa-code"
          },
          {
            "name": "Tool Calling",
            "icon": "fa-solid fa-wrench"
          }
        ],
        "skills": [
          "Applying few-shot, chain-of-thought, and system-role prompting patterns",
          "Enforcing deterministic JSON Schema / Pydantic structured outputs",
          "Connecting LLMs reliably to external functions and tools"
        ],
        "projects": [
          {
            "title": "Structured Data Extractor & Tool Router",
            "summary": "Extract validated Pydantic JSON records from unstructured resumes/invoices and route tool calls."
          }
        ],
        "topics": [
          {
            "title": "Systematic Prompt Patterns",
            "subtopics": [
              "Zero-shot, few-shot examples, and role/constraint prompting",
              "Chain-of-Thought decomposition and self-critique prompts",
              "Version-controlling prompts cleanly outside code"
            ]
          },
          {
            "title": "Structured JSON & Function Calling",
            "subtopics": [
              "Enforcing strict Pydantic / JSON Schema outputs cleanly",
              "Declaring external tool functions (DB queries, calculators, search)"
            ]
          }
        ]
      },
      {
        "stage": 3,
        "shortTitle": "Embeddings, Vectors & RAG Pipelines",
        "stageHeading": "STAGE 3: EMBEDDINGS, VECTORS & RAG PIPELINES",
        "phase": "Intermediate",
        "stageIcon": "fa-solid fa-database",
        "description": "Eliminate hallucinations by grounding LLMs on PDFs, docs, and databases with Retrieval-Augmented Generation.",
        "techIcons": [
          {
            "name": "Embeddings",
            "icon": "fa-solid fa-cubes"
          },
          {
            "name": "Vector DBs",
            "icon": "fa-solid fa-database"
          },
          {
            "name": "RAG",
            "icon": "fa-solid fa-magnifying-glass"
          }
        ],
        "skills": [
          "Chunking PDFs/HTML cleanly with overlap and metadata preservation",
          "Generating vector embeddings and indexing them in Qdrant/Chroma/FAISS",
          "Implementing hybrid dense + BM25 search with cross-encoder reranking"
        ],
        "projects": [
          {
            "title": "Citation-Backed Hybrid RAG Knowledge Search",
            "summary": "Build a document ingestion and retrieval engine returning cited source chunks with reranked relevance."
          }
        ],
        "topics": [
          {
            "title": "Document Parsing, Chunking & Embeddings",
            "subtopics": [
              "Extracting clean text/tables from PDFs, DOCX, and web docs",
              "Fixed, recursive, and semantic chunking with overlap",
              "Generating semantic vectors and cosine similarity search"
            ]
          },
          {
            "title": "Vector Stores & Hybrid RAG Retrieval",
            "subtopics": [
              "Indexing vectors cleanly in FAISS, Chroma, or Pinecone",
              "Combining BM25 keyword + dense vector hybrid search + reranking",
              "Returning inline page/source citations cleanly"
            ]
          }
        ]
      },
      {
        "stage": 4,
        "shortTitle": "LangChain, LangGraph & Agentic AI",
        "stageHeading": "STAGE 4: LANGCHAIN, LANGGRAPH & AGENTIC AI",
        "phase": "Intermediate",
        "stageIcon": "fa-solid fa-diagram-project",
        "description": "Orchestrate multi-step chains, memory, and cyclic human-in-the-loop AI agents with LangChain & LangGraph.",
        "techIcons": [
          {
            "name": "LangChain",
            "icon": "fa-solid fa-link"
          },
          {
            "name": "LangGraph",
            "icon": "fa-solid fa-diagram-project"
          },
          {
            "name": "AI Agents",
            "icon": "fa-solid fa-robot"
          }
        ],
        "skills": [
          "Composing modular LCEL chains and conversation memory in LangChain",
          "Designing stateful cyclic agent graphs with branching in LangGraph",
          "Adding human-in-the-loop checkpoints and tool error recovery"
        ],
        "projects": [
          {
            "title": "Stateful LangGraph Multi-Tool Research Flow",
            "summary": "Create a LangGraph workflow orchestrating web/doc search, synthesis, and verification loops."
          }
        ],
        "topics": [
          {
            "title": "LangChain Runnables & Conversation Memory",
            "subtopics": [
              "LCEL composable prompts, parsers, and fallback chains",
              "Windowed, summary, and database-backed session memory"
            ]
          },
          {
            "title": "Multi-Tool ReAct & LangGraph Workflows",
            "subtopics": [
              "Planning loops: Think -> Act (Tool Call) -> Observe",
              "Stateful graph nodes, conditional edges, and human approval checkpoints in LangGraph",
              "Coordinating specialized researcher/reviewer multi-agent workflows"
            ]
          }
        ]
      },
      {
        "stage": 5,
        "shortTitle": "Fine-Tuning, Local Models & Multimodal AI",
        "stageHeading": "STAGE 5: FINE-TUNING, LOCAL MODELS & MULTIMODAL AI",
        "phase": "Advanced",
        "stageIcon": "fa-solid fa-microchip",
        "description": "Customize open models using LoRA/QLoRA, run private models locally via Ollama, and work with vision/audio.",
        "techIcons": [
          {
            "name": "LoRA Fine-Tune",
            "icon": "fa-solid fa-sliders"
          },
          {
            "name": "Ollama / HF",
            "icon": "fa-solid fa-microchip"
          },
          {
            "name": "Multimodal",
            "icon": "fa-solid fa-photo-film"
          }
        ],
        "skills": [
          "Deciding systematically between prompt engineering, RAG, and LoRA fine-tuning",
          "Running parameter-efficient QLoRA fine-tuning on open-weights models",
          "Hosting private local models with Ollama and building vision-language flows"
        ],
        "projects": [
          {
            "title": "Local Ollama Copilot & LoRA Fine-Tune Notebook",
            "summary": "Fine-tune a task-specific adapter cleanly and serve a private local LLM assistant with Ollama."
          }
        ],
        "topics": [
          {
            "title": "LoRA Fine-Tuning vs RAG Selection",
            "subtopics": [
              "When to choose RAG vs supervised fine-tuning",
              "Preparing JSONL instruction datasets cleanly",
              "Memory-efficient LoRA / QLoRA tuning concepts via Hugging Face PEFT"
            ]
          },
          {
            "title": "Local LLMs & Multimodal Pipelines",
            "subtopics": [
              "Running private local models offline using Ollama",
              "Image understanding, voice transcription (Whisper), and TTS assistants"
            ]
          }
        ]
      },
      {
        "stage": 6,
        "shortTitle": "Evaluation, Security & Production GenAI",
        "stageHeading": "STAGE 6: EVALUATION, SECURITY & PRODUCTION GENAI",
        "phase": "Practical Skills",
        "stageIcon": "fa-solid fa-shield-halved",
        "description": "Measure RAG faithfulness rigorously, defend against prompt injections, optimize token costs, and deploy APIs.",
        "techIcons": [
          {
            "name": "RAGAS Evals",
            "icon": "fa-solid fa-check-double"
          },
          {
            "name": "Guardrails",
            "icon": "fa-solid fa-shield-halved"
          },
          {
            "name": "FastAPI Stream",
            "icon": "fa-solid fa-bolt"
          }
        ],
        "skills": [
          "Evaluating RAG faithfulness and context recall automatically via RAGAS",
          "Preventing prompt injection and PII leaks using output guardrails",
          "Streaming SSE responses cleanly through production FastAPI endpoints"
        ],
        "projects": [
          {
            "title": "Evaluated & Guardrailed FastAPI GenAI Backend",
            "summary": "Add automated RAGAS evaluation suites, PII/injection filters, and token streaming to an LLM service."
          }
        ],
        "topics": [
          {
            "title": "Automated Evals & Observability",
            "subtopics": [
              "Measuring faithfulness, context recall, and answer relevance (RAGAS)",
              "Tracing multi-step agent latency and token cost telemetry",
              "Model routing (fast lightweight vs heavy reasoning models)"
            ]
          },
          {
            "title": "GenAI Security & FastAPI Serving",
            "subtopics": [
              "Mitigating indirect prompt injections and PII leakage",
              "Streaming SSE responses cleanly from FastAPI backends"
            ]
          }
        ]
      },
      {
        "stage": 7,
        "shortTitle": "GenAI Portfolio Apps & Career Prep",
        "stageHeading": "STAGE 7: GENAI PORTFOLIO APPS & CAREER PREP",
        "phase": "Career Ready",
        "stageIcon": "fa-solid fa-briefcase",
        "description": "Ship production-ready RAG and Agentic AI products and ace GenAI / LLM Engineer interviews.",
        "techIcons": [
          {
            "name": "RAG Copilot",
            "icon": "fa-solid fa-laptop-code"
          },
          {
            "name": "GitHub",
            "icon": "fa-brands fa-github"
          },
          {
            "name": "Interviews",
            "icon": "fa-solid fa-user-tie"
          }
        ],
        "skills": [
          "Shipping reliable, grounded, cost-aware Generative AI applications",
          "Tracing LLM latency, hallucination rates, and tool execution cleanly",
          "Designing scalable GenAI architectures in engineering interviews"
        ],
        "projects": [
          {
            "title": "Enterprise Knowledge RAG & Research Agent",
            "summary": "Full-stack grounded copilot indexing multi-format company docs with LangGraph orchestration and source citations."
          },
          {
            "title": "Automated Support & Evaluation Workbench",
            "summary": "Production GenAI app paired with RAGAS eval dashboards, guardrails, and streaming FastAPI UI."
          }
        ],
        "topics": [
          {
            "title": "Enterprise Knowledge RAG & Research Agent",
            "subtopics": [
              "Cited multi-document RAG copilot with hybrid vector search",
              "LangGraph autonomous workflow assistant with FastAPI streaming UI",
              "Automated evaluation suite metrics documented in GitHub"
            ]
          },
          {
            "title": "GenAI Engineer Interview Preparation",
            "subtopics": [
              "Transformer attention, chunking tradeoffs, vector indexing, and agent loops",
              "Reducing hallucination and API latency cleanly",
              "Portfolio presentation and resume crafting"
            ]
          }
        ]
      }
    ],
    "finalOutcome": {
      "title": "Production Generative AI & Agent Engineer",
      "summary": "Graduates can architect, evaluate, secure, and deploy reliable LLM applications spanning structured tool calling, hybrid RAG pipelines, LangGraph agents, and fine-tuned models.",
      "capabilities": [
        "Engineer reliable prompts, Pydantic structured outputs, and function-calling workflows",
        "Build hybrid vector + keyword RAG pipelines with chunking, reranking, and citations",
        "Orchestrate stateful multi-step AI agents using LangChain and LangGraph",
        "Evaluate faithfulness with RAGAS, apply guardrails, run local/LoRA models, and deploy via FastAPI"
      ],
      "careerRoles": [
        "Generative AI Engineer",
        "LLM Application Developer",
        "RAG & AI Agent Architect",
        "Applied AI Engineer"
      ]
    }
  };
})(window);
