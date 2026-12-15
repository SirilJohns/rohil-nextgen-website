(function (window) {
  "use strict";

  window.ROHIL_ROADMAP_COURSE_DATA = {
    "slug": "machine-learning",
    "courseName": "Machine Learning",
    "title": "Machine Learning Roadmap",
    "subtitle": "Build, Evaluate, Tune, and Deploy Accurate Predictive Machine Learning Systems on Real Data.",
    "heroIcon": "fa-solid fa-robot",
    "bannerImage": "optimized-images/ml.webp",
    "bannerAlt": "Machine Learning Roadmap banner showing regression curves, linear algebra, and gradient optimization",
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
        "label": "Algorithms · Tuning · MLOps"
      },
      {
        "icon": "fas fa-briefcase",
        "label": "Production Projects"
      }
    ],
    "stages": [
      {
        "stage": 1,
        "shortTitle": "ML Foundations & Math Intuition",
        "stageHeading": "STAGE 1: ML FOUNDATIONS & MATH INTUITION",
        "phase": "Beginner",
        "stageIcon": "fa-solid fa-square-root-variable",
        "description": "Learn how machines learn from data, core Python matrix math, optimization gradients, and loss functions.",
        "techIcons": [
          {
            "name": "Python / NumPy",
            "icon": "fa-brands fa-python"
          },
          {
            "name": "Linear Algebra",
            "icon": "fa-solid fa-table-cells"
          },
          {
            "name": "Gradients",
            "icon": "fa-solid fa-chart-line"
          }
        ],
        "skills": [
          "Distinguishing supervised, unsupervised, and online ML formulations",
          "Calculating gradients, partial derivatives, and loss surfaces",
          "Writing vectorized NumPy optimization loops cleanly"
        ],
        "projects": [
          {
            "title": "From-Scratch Gradient Descent Lab",
            "summary": "Implement linear and logistic regression with NumPy gradient descent and visualize convergence."
          }
        ],
        "topics": [
          {
            "title": "Types of ML & Optimization Calculus",
            "subtopics": [
              "Supervised, unsupervised, and reinforcement learning",
              "Loss landscapes, MSE, Log-Loss, and gradient descent steps",
              "Matrix dot products and NumPy broadcasting"
            ]
          },
          {
            "title": "Probability & Statistical Thinking",
            "subtopics": [
              "Conditional probability, variance, and covariance matrices",
              "Maximum Likelihood Estimation (MLE) intuition"
            ]
          }
        ]
      },
      {
        "stage": 2,
        "shortTitle": "Feature Engineering & Data Pipelines",
        "stageHeading": "STAGE 2: FEATURE ENGINEERING & DATA PIPELINES",
        "phase": "Fundamentals",
        "stageIcon": "fa-solid fa-filter",
        "description": "Prepare noisy real-world tabular datasets cleanly using Scikit-Learn pipelines without data leakage.",
        "techIcons": [
          {
            "name": "Pandas",
            "icon": "fa-solid fa-table-columns"
          },
          {
            "name": "SKLearn Pipelines",
            "icon": "fa-solid fa-filter"
          },
          {
            "name": "Feature Craft",
            "icon": "fa-solid fa-sliders"
          }
        ],
        "skills": [
          "Building leakage-proof Scikit-Learn ColumnTransformer pipelines",
          "Crafting domain, polynomial, and target-encoded features cleanly",
          "Persisting reproducible preprocessing + model artifacts"
        ],
        "projects": [
          {
            "title": "Reusable Tabular Preprocessing Pipeline",
            "summary": "Construct an end-to-end Scikit-Learn pipeline preventing train/test leakage with custom transformers."
          }
        ],
        "topics": [
          {
            "title": "Leakage-Free Preprocessing Pipelines",
            "subtopics": [
              "Train/Validation/Test stratified & temporal splits",
              "ColumnTransformer imputation, scaling, and encoding",
              "Handling high-cardinality categories and skewed targets"
            ]
          },
          {
            "title": "Feature Selection & Engineering",
            "subtopics": [
              "Variance thresholds, mutual information, and RFE",
              "Extracting domain ratios, aggregations, and date/cyclical features"
            ]
          }
        ]
      },
      {
        "stage": 3,
        "shortTitle": "Supervised Learning Algorithms",
        "stageHeading": "STAGE 3: SUPERVISED LEARNING ALGORITHMS",
        "phase": "Intermediate",
        "stageIcon": "fa-solid fa-robot",
        "description": "Master regression, classification, kernel SVMs, decision trees, bagging, and gradient boosting deeply.",
        "techIcons": [
          {
            "name": "Scikit-Learn",
            "icon": "fa-solid fa-cubes"
          },
          {
            "name": "XGBoost",
            "icon": "fa-solid fa-sitemap"
          },
          {
            "name": "LightGBM",
            "icon": "fa-solid fa-bolt"
          }
        ],
        "skills": [
          "Tuning Lasso, Ridge, ElasticNet, and SVM decision boundaries",
          "Training Random Forests, XGBoost, and LightGBM on tabular data",
          "Diagnosing bias vs variance systematically with learning curves"
        ],
        "projects": [
          {
            "title": "Tabular Model Benchmark & SHAP Report",
            "summary": "Compare regularized linear models vs XGBoost/LightGBM on real tabular benchmarks with error analysis."
          }
        ],
        "topics": [
          {
            "title": "Linear Models, Regularization & SVMs",
            "subtopics": [
              "OLS Linear Regression, Ridge (L2), Lasso (L1), and ElasticNet",
              "Logistic Regression odds, decision boundaries, and SVM RBF kernels",
              "KNN distance metrics and Naive Bayes"
            ]
          },
          {
            "title": "Tree Ensembles & Gradient Boosting",
            "subtopics": [
              "Gini/Entropy splits, pruning, and Random Forest bagging",
              "Gradient Boosting internals: XGBoost, LightGBM, and CatBoost",
              "Model interpretability via feature importance and SHAP"
            ]
          }
        ]
      },
      {
        "stage": 4,
        "shortTitle": "Unsupervised ML & Recommenders",
        "stageHeading": "STAGE 4: UNSUPERVISED ML & RECOMMENDERS",
        "phase": "Intermediate",
        "stageIcon": "fa-solid fa-circle-nodes",
        "description": "Discover hidden segments, compress high-dimensional data, spot anomalies, and build recommender engines.",
        "techIcons": [
          {
            "name": "Clustering",
            "icon": "fa-solid fa-circle-nodes"
          },
          {
            "name": "PCA / UMAP",
            "icon": "fa-solid fa-compress"
          },
          {
            "name": "Recommenders",
            "icon": "fa-solid fa-star"
          }
        ],
        "skills": [
          "Segmenting high-dimensional data with K-Means, HDBSCAN, and GMM",
          "Reducing dimensions cleanly with PCA and UMAP projections",
          "Building collaborative and content-based recommender engines"
        ],
        "projects": [
          {
            "title": "Customer Segmentation & Recommender Prototype",
            "summary": "Cluster buyer cohorts via PCA + K-Means and generate top-N product recommendations."
          }
        ],
        "topics": [
          {
            "title": "Clustering & Dimensionality Reduction",
            "subtopics": [
              "K-Means Elbow/Silhouette selection, Agglomerative, and DBSCAN",
              "PCA orthogonal projections and explained variance",
              "Isolation Forest and One-Class SVM anomaly detection"
            ]
          },
          {
            "title": "Collaborative & Content Filtering",
            "subtopics": [
              "User-item cosine similarity and matrix factorization (SVD)",
              "Cold-start handling in hybrid recommenders"
            ]
          }
        ]
      },
      {
        "stage": 5,
        "shortTitle": "Model Validation, Tuning & Deep Basics",
        "stageHeading": "STAGE 5: MODEL VALIDATION, TUNING & DEEP BASICS",
        "phase": "Advanced",
        "stageIcon": "fa-solid fa-sliders",
        "description": "Eliminate overfitting with rigorous cross-validation, Bayesian hyperparameter tuning, and neural net basics.",
        "techIcons": [
          {
            "name": "Cross-Validation",
            "icon": "fa-solid fa-check-double"
          },
          {
            "name": "Optuna",
            "icon": "fa-solid fa-sliders"
          },
          {
            "name": "PyTorch Intro",
            "icon": "fa-solid fa-network-wired"
          }
        ],
        "skills": [
          "Optimizing ROC-AUC, PR-AUC, F1, and probability calibration curves",
          "Running Bayesian hyperparameter optimization cleanly with Optuna",
          "Building foundational PyTorch neural layers for tabular/unstructured inputs"
        ],
        "projects": [
          {
            "title": "Calibrated Optuna + PyTorch Hybrid Classifier",
            "summary": "Optimize model thresholds and hyperparameters with Optuna and compare against a PyTorch MLP."
          }
        ],
        "topics": [
          {
            "title": "Metrics, Calibration & Optuna Search",
            "subtopics": [
              "Precision/Recall tradeoffs, ROC/PR curves, and calibration",
              "K-Fold, GroupKFold, and Bayesian Optuna search",
              "Diagnosing high bias vs high variance systematically"
            ]
          },
          {
            "title": "Transition to Neural Networks",
            "subtopics": [
              "Tabular vs unstructured data (when ML beats Deep Learning)",
              "Multi-Layer Perceptrons and embeddings overview"
            ]
          }
        ]
      },
      {
        "stage": 6,
        "shortTitle": "MLOps & Production Model Deployment",
        "stageHeading": "STAGE 6: MLOPS & PRODUCTION MODEL DEPLOYMENT",
        "phase": "Practical Skills",
        "stageIcon": "fa-solid fa-rocket",
        "description": "Deploy reproducible ML pipelines via FastAPI, Docker, experiment tracking, and drift monitoring.",
        "techIcons": [
          {
            "name": "FastAPI",
            "icon": "fa-solid fa-bolt"
          },
          {
            "name": "Docker",
            "icon": "fa-brands fa-docker"
          },
          {
            "name": "MLflow",
            "icon": "fa-solid fa-clock-rotate-left"
          }
        ],
        "skills": [
          "Tracking runs, artifacts, and model registries in MLflow",
          "Containerizing reproducible ML inference APIs with FastAPI and Docker",
          "Monitoring data drift and automating retraining triggers"
        ],
        "projects": [
          {
            "title": "Containerized MLflow + FastAPI Predictor",
            "summary": "Serve a registered Optuna-tuned ML model behind a FastAPI REST API packaged with Docker."
          }
        ],
        "topics": [
          {
            "title": "Serving & Containerizing ML Pipelines",
            "subtopics": [
              "Serializing end-to-end Scikit-Learn pipelines safely (joblib/ONNX)",
              "Building validated FastAPI prediction APIs",
              "Docker containers and CI/CD test checks for model contracts"
            ]
          },
          {
            "title": "Monitoring & Continuous Retraining",
            "subtopics": [
              "Tracking feature drift and prediction latency",
              "Shadow deployments and model registry versioning in MLflow"
            ]
          }
        ]
      },
      {
        "stage": 7,
        "shortTitle": "ML Capstone Projects & Career Prep",
        "stageHeading": "STAGE 7: ML CAPSTONE PROJECTS & CAREER PREP",
        "phase": "Career Ready",
        "stageIcon": "fa-solid fa-briefcase",
        "description": "Publish end-to-end production ML projects and master Machine Learning Engineer technical interviews.",
        "techIcons": [
          {
            "name": "ML Portfolio",
            "icon": "fa-solid fa-robot"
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
          "Owning the complete ML lifecycle from framing to live monitoring",
          "Communicating model metrics, calibration, and business trade-offs cleanly",
          "Solving ML coding, math, and system design interviews"
        ],
        "projects": [
          {
            "title": "Churn Predictor & Hybrid Recommender",
            "summary": "Dual ML capstone featuring calibrated churn scoring and hybrid item recommendations with live FastAPI serving."
          },
          {
            "title": "Automated Drift-Monitored Scoring Service",
            "summary": "Production-style Dockerized ML pipeline logging predictions, feature drift alerts, and model versions in MLflow."
          }
        ],
        "topics": [
          {
            "title": "Churn Predictor & Hybrid Recommender",
            "subtopics": [
              "End-to-end XGBoost churn API with SHAP reason codes",
              "Product recommendation microservice on FastAPI + Docker",
              "Clean benchmark docs and automated tests"
            ]
          },
          {
            "title": "ML Engineering Interview Prep",
            "subtopics": [
              "Algorithm internals (trees, SVM, boosting, regularization)",
              "Scenario questions: cold-start, imbalanced labels, drift debugging",
              "Resume optimization for ML Engineer roles"
            ]
          }
        ]
      }
    ],
    "finalOutcome": {
      "title": "Production Machine Learning Engineer",
      "summary": "Students can engineer reliable supervised and unsupervised ML pipelines, calibrate and tune models rigorously, and deploy reproducible inference APIs with MLOps monitoring.",
      "capabilities": [
        "Build leak-free feature engineering pipelines in Pandas and Scikit-Learn",
        "Train, calibrate, and optimize XGBoost, LightGBM, SVM, and PyTorch models",
        "Design clustering, dimensionality reduction, and personalized recommendation engines",
        "Serve, version, and monitor production ML models using FastAPI, Docker, and MLflow"
      ],
      "careerRoles": [
        "Machine Learning Engineer",
        "Applied ML Developer",
        "MLOps Engineer",
        "Predictive Modeling Engineer"
      ]
    }
  };
})(window);
