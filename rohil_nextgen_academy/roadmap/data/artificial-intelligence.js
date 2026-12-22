(function (window) {
  "use strict";

  window.ROHIL_ROADMAP_COURSE_DATA = {
    "slug": "artificial-intelligence",
    "courseName": "Artificial Intelligence",
    "title": "Artificial Intelligence Roadmap",
    "subtitle": "Master Search Algorithms, Machine Learning, Deep Neural Networks, Computer Vision, NLP, and Intelligent Agents.",
    "heroIcon": "fa-solid fa-brain",
    "bannerImage": "New folder/AI.webp",
    "bannerAlt": "Artificial Intelligence Roadmap banner illustrating AI neural network and intelligent systems",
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
        "label": "Deep Learning · CV · NLP · Agents"
      },
      {
        "icon": "fas fa-briefcase",
        "label": "Career Preparation"
      }
    ],
    "stages": [
      {
        "stage": 1,
        "shortTitle": "AI Foundations & Python Stack",
        "stageHeading": "STAGE 1: AI FOUNDATIONS & PYTHON STACK",
        "phase": "Beginner",
        "stageIcon": "fa-solid fa-brain",
        "description": "Understand intelligent agent architectures, AI problem formulation, and essential Python matrix/vector tooling.",
        "techIcons": [
          {
            "name": "AI Agents",
            "icon": "fa-solid fa-brain"
          },
          {
            "name": "Python / NumPy",
            "icon": "fa-brands fa-python"
          },
          {
            "name": "Math Core",
            "icon": "fa-solid fa-square-root-variable"
          }
        ],
        "skills": [
          "Mapping intelligent agent environments, states, and rewards cleanly",
          "Performing tensor/matrix math and probability updates in NumPy",
          "Setting up clean GPU/CPU Python AI workspaces"
        ],
        "projects": [
          {
            "title": "Intelligent Grid-Agent Simulator",
            "summary": "Build a Python environment simulating goal-seeking agents with configurable obstacles and sensors."
          }
        ],
        "topics": [
          {
            "title": "Foundations of Intelligent Systems",
            "subtopics": [
              "Symbolic AI vs Statistical ML vs Deep Neural AI",
              "PEAS agent formulation and deterministic vs stochastic environments",
              "Python NumPy tensor operations"
            ]
          },
          {
            "title": "Applied Vectors, Matrices & Probability",
            "subtopics": [
              "Vector spaces, matrix multiplication, and dot-product similarity",
              "Partial derivatives and conditional probability"
            ]
          }
        ]
      },
      {
        "stage": 2,
        "shortTitle": "Search, Heuristic & Game Algorithms",
        "stageHeading": "STAGE 2: SEARCH, HEURISTIC & GAME ALGORITHMS",
        "phase": "Fundamentals",
        "stageIcon": "fa-solid fa-diagram-project",
        "description": "Solve pathfinding, planning, constraint satisfaction, and multi-agent strategy problems algorithmically.",
        "techIcons": [
          {
            "name": "A* Search",
            "icon": "fa-solid fa-route"
          },
          {
            "name": "Minimax",
            "icon": "fa-solid fa-chess"
          },
          {
            "name": "Logic AI",
            "icon": "fa-solid fa-code-branch"
          }
        ],
        "skills": [
          "Implementing BFS, DFS, Uniform-Cost, and A* heuristic search",
          "Designing adversarial Minimax + Alpha-Beta pruning game solvers",
          "Representing uncertain inference using Bayesian networks"
        ],
        "projects": [
          {
            "title": "A* Pathfinding & Adversarial Game AI",
            "summary": "Visualize A* shortest-path routing and an unbeatable Minimax strategy agent in Python."
          }
        ],
        "topics": [
          {
            "title": "Uninformed & Informed Search",
            "subtopics": [
              "BFS, DFS, Uniform-Cost Search, and backtracking constraints",
              "Admissible heuristics with A* optimal pathfinding",
              "Hill climbing and simulated annealing basics"
            ]
          },
          {
            "title": "Adversarial Games & Uncertainty",
            "subtopics": [
              "Minimax and Alpha-Beta pruning for turn-based AI",
              "Markov Decision Processes (MDPs) and Bellman intuition"
            ]
          }
        ]
      },
      {
        "stage": 3,
        "shortTitle": "Supervised & Unsupervised ML Core",
        "stageHeading": "STAGE 3: SUPERVISED & UNSUPERVISED ML CORE",
        "phase": "Intermediate",
        "stageIcon": "fa-solid fa-robot",
        "description": "Train classical regression, classification, and clustering models cleanly using Scikit-Learn.",
        "techIcons": [
          {
            "name": "Scikit-Learn",
            "icon": "fa-solid fa-cubes"
          },
          {
            "name": "Supervised ML",
            "icon": "fa-solid fa-chart-line"
          },
          {
            "name": "Clustering",
            "icon": "fa-solid fa-circle-nodes"
          }
        ],
        "skills": [
          "Training and evaluating supervised classifiers and regressors reliably",
          "Detecting anomalies and clusters in unlabeled datasets cleanly",
          "Preventing overfitting with cross-validation and regularization"
        ],
        "projects": [
          {
            "title": "Predictive Anomaly & Classification Suite",
            "summary": "Compare Scikit-Learn classifiers and Isolation Forest anomaly detectors on sensor data."
          }
        ],
        "topics": [
          {
            "title": "Core Predictive Modeling",
            "subtopics": [
              "Linear/Logistic Regression, Decision Trees, and Random Forests",
              "Feature scaling, encoding, and generalization validation",
              "Error analysis and cross-validation"
            ]
          },
          {
            "title": "Clustering & Anomaly Detection",
            "subtopics": [
              "K-Means, DBSCAN, and Isolation Forest anomaly spotting",
              "Dimensionality reduction for sensor/feature data"
            ]
          }
        ]
      },
      {
        "stage": 4,
        "shortTitle": "Neural Networks & Deep Learning",
        "stageHeading": "STAGE 4: NEURAL NETWORKS & DEEP LEARNING",
        "phase": "Intermediate",
        "stageIcon": "fa-solid fa-network-wired",
        "description": "Design, train, regularize, and debug multi-layer neural networks from first principles using PyTorch.",
        "techIcons": [
          {
            "name": "PyTorch",
            "icon": "fa-solid fa-fire"
          },
          {
            "name": "Neural Nets",
            "icon": "fa-solid fa-network-wired"
          },
          {
            "name": "GPU Training",
            "icon": "fa-solid fa-microchip"
          }
        ],
        "skills": [
          "Implementing forward/backpropagation, loss functions, and Adam optimizers",
          "Building custom neural architectures cleanly in PyTorch",
          "Training deep nets with batch norm, dropout, and checkpointing"
        ],
        "projects": [
          {
            "title": "PyTorch Deep Neural Classifier",
            "summary": "Train a multi-layer PyTorch neural network with learning-rate scheduling and TensorBoard/metric tracking."
          }
        ],
        "topics": [
          {
            "title": "Perceptrons, Backpropagation & Optimizers",
            "subtopics": [
              "Forward pass, loss functions (CrossEntropy/MSE), and autograd",
              "ReLU, GELU, Sigmoid, Softmax, SGD, and AdamW optimizers",
              "Preventing overfitting with Dropout, Weight Decay, and BatchNorm"
            ]
          },
          {
            "title": "Building Neural Nets in PyTorch",
            "subtopics": [
              "Dataset, DataLoader batches, and GPU device pipelines",
              "Training loops, checkpointing, and learning rate schedulers"
            ]
          }
        ]
      },
      {
        "stage": 5,
        "shortTitle": "Computer Vision Systems",
        "stageHeading": "STAGE 5: COMPUTER VISION SYSTEMS",
        "phase": "Advanced",
        "stageIcon": "fa-solid fa-eye",
        "description": "Teach AI systems to understand images and live video using CNNs, Transfer Learning, YOLO, and OpenCV.",
        "techIcons": [
          {
            "name": "CNNs",
            "icon": "fa-solid fa-eye"
          },
          {
            "name": "OpenCV",
            "icon": "fa-solid fa-camera"
          },
          {
            "name": "Object Detection",
            "icon": "fa-solid fa-vector-square"
          }
        ],
        "skills": [
          "Applying transfer learning with ResNet/EfficientNet CNNs cleanly",
          "Processing live frames, edges, and contours with OpenCV",
          "Running real-time object detection workflows (YOLO/Vision)"
        ],
        "projects": [
          {
            "title": "Live OpenCV Quality Inspection Detector",
            "summary": "Run transfer-learned vision classification and bounding-box detection on real image/video streams."
          }
        ],
        "topics": [
          {
            "title": "Convolutional Nets & Transfer Learning",
            "subtopics": [
              "Convolution filters, pooling, ResNet, and Vision Transformers (ViT)",
              "Image augmentation and fine-tuning pretrained ImageNet models",
              "Medical/industrial classification pipelines"
            ]
          },
          {
            "title": "Real-Time Detection & OpenCV",
            "subtopics": [
              "Bounding boxes, IoU, and object detection using YOLO",
              "Image preprocessing, OCR extraction, and video frame pipelines"
            ]
          }
        ]
      },
      {
        "stage": 6,
        "shortTitle": "Natural Language Processing & Transformers",
        "stageHeading": "STAGE 6: NATURAL LANGUAGE PROCESSING & TRANSFORMERS",
        "phase": "Advanced",
        "stageIcon": "fa-solid fa-language",
        "description": "Master tokenization, word embeddings, self-attention mechanisms, and Hugging Face Transformer pipelines.",
        "techIcons": [
          {
            "name": "Transformers",
            "icon": "fa-solid fa-microchip"
          },
          {
            "name": "NLP",
            "icon": "fa-solid fa-language"
          },
          {
            "name": "Embeddings",
            "icon": "fa-solid fa-comments"
          }
        ],
        "skills": [
          "Generating and querying dense text embeddings cleanly",
          "Understanding self-attention and Transformer encoder/decoder blocks",
          "Fine-tuning pretrained Hugging Face NLP transformers for classification/NER"
        ],
        "projects": [
          {
            "title": "Semantic Search & Transformer Classifier",
            "summary": "Build a semantic document search index paired with a fine-tuned Hugging Face text classifier."
          }
        ],
        "topics": [
          {
            "title": "Embeddings & Sequence Foundations",
            "subtopics": [
              "BPE/WordPiece tokenization and dense vector embeddings",
              "RNN/LSTM evolution into parallel self-attention"
            ]
          },
          {
            "title": "Transformers & Semantic NLP",
            "subtopics": [
              "Encoder (BERT) vs Decoder (GPT) transformer architectures",
              "Fine-tuning text classifiers, NER, and semantic similarity search"
            ]
          }
        ]
      },
      {
        "stage": 7,
        "shortTitle": "Generative AI, RAG & Tool Agents",
        "stageHeading": "STAGE 7: GENERATIVE AI, RAG & TOOL AGENTS",
        "phase": "Practical Skills",
        "stageIcon": "fa-solid fa-wand-magic-sparkles",
        "description": "Connect LLMs to private documents with vector RAG pipelines and build safe tool-calling AI workflows.",
        "techIcons": [
          {
            "name": "LLM APIs",
            "icon": "fa-solid fa-wand-magic-sparkles"
          },
          {
            "name": "Vector RAG",
            "icon": "fa-solid fa-database"
          },
          {
            "name": "Safety Guardrails",
            "icon": "fa-solid fa-shield-halved"
          }
        ],
        "skills": [
          "Designing Retrieval-Augmented Generation (RAG) and tool-calling agents",
          "Adding safety guardrails, input validation, and hallucination checks",
          "Benchmarking latency, token cost, and accuracy systematically"
        ],
        "projects": [
          {
            "title": "Function-Calling Technical Copilot",
            "summary": "Build a grounded AI assistant combining vector retrieval, structured tool calls, and safety checks."
          }
        ],
        "topics": [
          {
            "title": "RAG Pipelines & Function Calling",
            "subtopics": [
              "Chunking documents, vector indexes, and grounded Q&A",
              "Orchestrating multi-step tool calls cleanly"
            ]
          },
          {
            "title": "AI Safety, Latency & Evaluation",
            "subtopics": [
              "Prompt injection prevention and output schema validation",
              "Benchmarking accuracy vs inference cost"
            ]
          }
        ]
      },
      {
        "stage": 8,
        "shortTitle": "Applied AI Projects & Career Prep",
        "stageHeading": "STAGE 8: APPLIED AI PROJECTS & CAREER PREP",
        "phase": "Career Ready",
        "stageIcon": "fa-solid fa-briefcase",
        "description": "Deploy multimodal vision and language AI applications and prepare cleanly for AI Engineer roles.",
        "techIcons": [
          {
            "name": "Vision + LLM Apps",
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
          "Combining computer vision, NLP, and agentic AI into cohesive products",
          "Deploying evaluated multimodal AI services cleanly",
          "Demonstrating deep learning and LLM system design in interviews"
        ],
        "projects": [
          {
            "title": "Real-Time Vision Inspector & Document Assistant",
            "summary": "Multimodal AI application pairing visual defect detection with a grounded document Q&A assistant."
          },
          {
            "title": "Autonomous Research & Triage Agent",
            "summary": "Tool-using agent system that searches knowledge bases, summarizes findings, and cites verified sources."
          }
        ],
        "topics": [
          {
            "title": "Real-Time Vision Inspector & Document Assistant",
            "subtopics": [
              "YOLO/ResNet image analyzer API with FastAPI",
              "Multimodal document Q&A assistant with citation grounding",
              "Live web interface hosted online"
            ]
          },
          {
            "title": "AI Engineer Interview Prep",
            "subtopics": [
              "Backpropagation, CNN/Transformer architectures, and deployment questions",
              "Designing scalable inference APIs",
              "Research-to-production portfolio presentation"
            ]
          }
        ]
      }
    ],
    "finalOutcome": {
      "title": "Applied Artificial Intelligence Engineer",
      "summary": "Graduates can engineer intelligent software spanning classical search, PyTorch deep learning, computer vision, NLP Transformers, and safe RAG/agentic LLM systems.",
      "capabilities": [
        "Implement search algorithms, probabilistic reasoning, and classical Scikit-Learn ML",
        "Train and optimize custom deep neural networks in PyTorch",
        "Build real-time OpenCV/CNN computer vision and Hugging Face NLP Transformer solutions",
        "Architect grounded RAG pipelines and function-calling AI agents with safety guardrails"
      ],
      "careerRoles": [
        "AI Engineer",
        "Computer Vision Engineer",
        "NLP / Deep Learning Engineer",
        "Applied AI Developer"
      ]
    }
  };
})(window);
