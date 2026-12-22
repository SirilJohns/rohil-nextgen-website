(function (window) {
  "use strict";

  window.ROHIL_ROADMAP_COURSE_DATA = {
    "slug": "data-science",
    "courseName": "Data Science",
    "title": "Data Science Roadmap",
    "subtitle": "Master Python Scientific Computing, Applied Math, Statistical Modeling, Machine Learning, and Production Deployment.",
    "heroIcon": "fa-solid fa-flask",
    "bannerImage": "New folder/data_science.webp",
    "bannerAlt": "Data Science Roadmap banner featuring data science globe, algorithms, and analytical charts",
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
        "label": "Python · Stats · ML · MLOps"
      },
      {
        "icon": "fas fa-briefcase",
        "label": "Career Preparation"
      }
    ],
    "stages": [
      {
        "stage": 1,
        "shortTitle": "Python & Scientific Notebooks",
        "stageHeading": "STAGE 1: PYTHON & SCIENTIFIC NOTEBOOKS",
        "phase": "Beginner",
        "stageIcon": "fa-brands fa-python",
        "description": "Set up reproducible Python data environments and learn vectorized scientific computing with NumPy and Pandas.",
        "techIcons": [
          {
            "name": "Python",
            "icon": "fa-brands fa-python"
          },
          {
            "name": "NumPy",
            "icon": "fa-solid fa-calculator"
          },
          {
            "name": "Jupyter",
            "icon": "fa-solid fa-book-open"
          }
        ],
        "skills": [
          "Managing reproducible Python environments and clean Jupyter notebooks",
          "Performing vectorized numerical computing with NumPy arrays",
          "Transforming, merging, and summarizing complex tables with Pandas"
        ],
        "projects": [
          {
            "title": "Reproducible Pandas Research Repository",
            "summary": "Create a structured data notebook pipeline ingesting multi-source CSV/JSON files into tidy analytical datasets."
          }
        ],
        "topics": [
          {
            "title": "Python Core & Reproducible Environments",
            "subtopics": [
              "JupyterLab, Conda/venv, and Git for notebooks",
              "Lists, dictionaries, comprehensions, and modular scripts",
              "Vectorized array broadcasting with NumPy"
            ]
          },
          {
            "title": "Data Manipulation with Pandas",
            "subtopics": [
              "Loading SQL, Parquet, JSON, and CSV datasets",
              "GroupBy transformations, merges, and time-series resampling",
              "Memory optimization with categorical/numeric dtypes"
            ]
          }
        ]
      },
      {
        "stage": 2,
        "shortTitle": "Probability & Mathematical Foundations",
        "stageHeading": "STAGE 2: PROBABILITY & MATHEMATICAL FOUNDATIONS",
        "phase": "Fundamentals",
        "stageIcon": "fa-solid fa-square-root-variable",
        "description": "Build deep mathematical intuition for linear algebra, calculus gradients, Bayes theorem, and statistical inference.",
        "techIcons": [
          {
            "name": "Linear Algebra",
            "icon": "fa-solid fa-table-cells"
          },
          {
            "name": "Probability",
            "icon": "fa-solid fa-dice"
          },
          {
            "name": "Inference",
            "icon": "fa-solid fa-chart-area"
          }
        ],
        "skills": [
          "Applying vectors, matrices, eigenvalues, and gradients intuitively",
          "Computing conditional probability and Bayes theorem in modeling",
          "Conducting hypothesis tests and confidence interval estimation"
        ],
        "projects": [
          {
            "title": "Statistical Inference & Simulation Lab",
            "summary": "Simulate sampling distributions, Bayesian updates, and hypothesis tests on real survey data in Python."
          }
        ],
        "topics": [
          {
            "title": "Linear Algebra & Multivariable Calculus",
            "subtopics": [
              "Vectors, matrices, dot products, eigenvalues, and SVD",
              "Partial derivatives, gradients, and chain rule intuition",
              "Cost functions and gradient descent convergence"
            ]
          },
          {
            "title": "Probability & Statistical Inference",
            "subtopics": [
              "Bayes' rule, Binomial, Poisson, and Gaussian distributions",
              "Central Limit Theorem, bootstrap confidence intervals, and A/B tests",
              "p-hacking awareness and statistical power"
            ]
          }
        ]
      },
      {
        "stage": 3,
        "shortTitle": "Exploratory Data Analysis & Visualization",
        "stageHeading": "STAGE 3: EXPLORATORY DATA ANALYSIS & VISUALIZATION",
        "phase": "Fundamentals",
        "stageIcon": "fa-solid fa-chart-column",
        "description": "Reveal hidden patterns, seasonal signals, and multivariate correlations using Matplotlib, Seaborn, and Plotly.",
        "techIcons": [
          {
            "name": "Seaborn",
            "icon": "fa-solid fa-chart-column"
          },
          {
            "name": "Plotly",
            "icon": "fa-solid fa-chart-line"
          },
          {
            "name": "EDA",
            "icon": "fa-solid fa-magnifying-glass-chart"
          }
        ],
        "skills": [
          "Detecting multivariate correlations, outliers, and seasonality via Seaborn/Plotly",
          "Decomposing time-series trends and seasonality components",
          "Formulating testable modeling hypotheses from visual patterns"
        ],
        "projects": [
          {
            "title": "Interactive Time-Series & Churn EDA Story",
            "summary": "Produce interactive Plotly visualizations uncovering demand seasonality and churn drivers."
          }
        ],
        "topics": [
          {
            "title": "Visual Diagnostics & Hypothesis Generation",
            "subtopics": [
              "Univariate KDE plots, violins, and boxplots",
              "Correlation matrices, pairplots, and interactive Plotly visuals",
              "Detecting data leakage and target drift early"
            ]
          },
          {
            "title": "Time-Series Decomposition",
            "subtopics": [
              "Trend, seasonality, and residual decomposition",
              "Rolling averages and autocorrelation checks"
            ]
          }
        ]
      },
      {
        "stage": 4,
        "shortTitle": "Data Preprocessing & Feature Engineering",
        "stageHeading": "STAGE 4: DATA PREPROCESSING & FEATURE ENGINEERING",
        "phase": "Intermediate",
        "stageIcon": "fa-solid fa-sliders",
        "description": "Transform raw domain columns cleanly into high-signal features using Scikit-Learn pipelines without leakage.",
        "techIcons": [
          {
            "name": "Feature Craft",
            "icon": "fa-solid fa-gears"
          },
          {
            "name": "Pipelines",
            "icon": "fa-solid fa-filter"
          },
          {
            "name": "Imbalanced Data",
            "icon": "fa-solid fa-scale-balanced"
          }
        ],
        "skills": [
          "Building leakage-free Scikit-Learn ColumnTransformer pipelines",
          "Handling missing values, high-cardinality encoding, and target leakage",
          "Addressing imbalanced classification datasets using SMOTE and class weights"
        ],
        "projects": [
          {
            "title": "Leakage-Free Feature Pipeline Module",
            "summary": "Engineer domain-specific lag, ratio, and interaction features wrapped inside reusable Scikit-Learn transformers."
          }
        ],
        "topics": [
          {
            "title": "Clean Encoding, Scaling & Imputation",
            "subtopics": [
              "Iterative/KNN imputation vs simple median filling",
              "StandardScaler, RobustScaler, One-Hot, and Target Encoding",
              "Preventing train/test leakage with ColumnTransformer & Pipeline"
            ]
          },
          {
            "title": "Feature Creation & Imbalance Handling",
            "subtopics": [
              "Polynomial interactions, date/geo features, and TF-IDF text features",
              "Class weighting, SMOTE, and threshold tuning for rare fraud/churn events"
            ]
          }
        ]
      },
      {
        "stage": 5,
        "shortTitle": "Classical & Ensemble Machine Learning",
        "stageHeading": "STAGE 5: CLASSICAL & ENSEMBLE MACHINE LEARNING",
        "phase": "Intermediate",
        "stageIcon": "fa-solid fa-robot",
        "description": "Build, compare, and interpret regression, classification, clustering, and gradient-boosted tabular models.",
        "techIcons": [
          {
            "name": "Scikit-Learn",
            "icon": "fa-solid fa-cubes"
          },
          {
            "name": "XGBoost / LGBM",
            "icon": "fa-solid fa-sitemap"
          },
          {
            "name": "SHAP",
            "icon": "fa-solid fa-magnifying-glass"
          }
        ],
        "skills": [
          "Training linear, tree-based, and gradient-boosted models (XGBoost/LightGBM)",
          "Interpreting feature importance cleanly using SHAP explainability",
          "Applying K-Means/DBSCAN clustering and PCA dimensionality reduction"
        ],
        "projects": [
          {
            "title": "Explainable Classification & Segmentation Study",
            "summary": "Benchmark gradient-boosted classifiers with SHAP plots alongside K-Means customer segments."
          }
        ],
        "topics": [
          {
            "title": "Regression, Trees & Ensemble Boosters",
            "subtopics": [
              "Linear, Ridge, Lasso, Logistic Regression, and SVMs",
              "Decision Trees, Random Forests, XGBoost, LightGBM, and CatBoost",
              "Explaining predictions clearly using SHAP values"
            ]
          },
          {
            "title": "Clustering & Dimensionality Reduction",
            "subtopics": [
              "K-Means, Hierarchical, DBSCAN clustering",
              "PCA and UMAP visualization for high-dimensional data"
            ]
          }
        ]
      },
      {
        "stage": 6,
        "shortTitle": "Evaluation, Tuning & Big Data Intro",
        "stageHeading": "STAGE 6: EVALUATION, TUNING & BIG DATA INTRO",
        "phase": "Advanced",
        "stageIcon": "fa-solid fa-gauge-high",
        "description": "Optimize hyperparameters rigorously, pick domain-aligned metrics, and scale preprocessing with SQL & PySpark.",
        "techIcons": [
          {
            "name": "Cross-Validation",
            "icon": "fa-solid fa-check-double"
          },
          {
            "name": "Optuna Tuning",
            "icon": "fa-solid fa-sliders"
          },
          {
            "name": "PySpark Intro",
            "icon": "fa-solid fa-fire"
          }
        ],
        "skills": [
          "Validating models with stratified, group, and time-series CV",
          "Optimizing hyperparameters systematically with Optuna",
          "Processing larger-than-RAM datasets with SQL and PySpark DataFrames"
        ],
        "projects": [
          {
            "title": "Optuna-Tuned PySpark Modeling Pipeline",
            "summary": "Prepare large behavioral records with PySpark and optimize predictive F1/PR-AUC using stratified Optuna search."
          }
        ],
        "topics": [
          {
            "title": "Validation Metrics & Hyperparameter Search",
            "subtopics": [
              "Stratified K-Fold, TimeSeriesSplit, ROC-AUC, PR-AUC, F1, and RMSE",
              "GridSearch, RandomizedSearch, and Bayesian Optuna optimization",
              "Analyzing bias-variance learning curves"
            ]
          },
          {
            "title": "Large Dataset SQL & PySpark",
            "subtopics": [
              "Feature extraction via analytical SQL queries",
              "Distributed DataFrames and feature prep with PySpark basics"
            ]
          }
        ]
      },
      {
        "stage": 7,
        "shortTitle": "Model Serving, MLflow & Monitoring",
        "stageHeading": "STAGE 7: MODEL SERVING, MLFLOW & MONITORING",
        "phase": "Practical Skills",
        "stageIcon": "fa-solid fa-rocket",
        "description": "Package models cleanly as REST services using FastAPI, track experiments in MLflow, and monitor drift.",
        "techIcons": [
          {
            "name": "FastAPI",
            "icon": "fa-solid fa-bolt"
          },
          {
            "name": "MLflow",
            "icon": "fa-solid fa-clock-rotate-left"
          },
          {
            "name": "Docker",
            "icon": "fa-brands fa-docker"
          }
        ],
        "skills": [
          "Tracking experiments, parameters, and artifacts in MLflow",
          "Serving trained Scikit-Learn/XGBoost models via FastAPI and Docker",
          "Detecting feature drift and model performance decay in production"
        ],
        "projects": [
          {
            "title": "Dockerized FastAPI Model Server + MLflow",
            "summary": "Log experiments to MLflow, package the winning model in Docker, and expose a FastAPI `/predict` endpoint."
          }
        ],
        "topics": [
          {
            "title": "Experiment Tracking & FastAPI Serving",
            "subtopics": [
              "Logging params, metrics, and artifacts cleanly with MLflow",
              "Wrapping Scikit-Learn / XGBoost models inside FastAPI schemas",
              "Dockerizing inference APIs reproducibly"
            ]
          },
          {
            "title": "Production Data & Concept Drift",
            "subtopics": [
              "Detecting schema breaks and input distribution shifts",
              "Automated model retraining triggers"
            ]
          }
        ]
      },
      {
        "stage": 8,
        "shortTitle": "End-to-End Data Science Projects & Prep",
        "stageHeading": "STAGE 8: END-TO-END DATA SCIENCE PROJECTS & PREP",
        "phase": "Career Ready",
        "stageIcon": "fa-solid fa-briefcase",
        "description": "Ship deployed data science applications and prepare thoroughly for Data Scientist technical & case interviews.",
        "techIcons": [
          {
            "name": "Capstone ML",
            "icon": "fa-solid fa-flask"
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
          "Delivering end-to-end data science solutions from raw data to deployed API",
          "Quantifying business impact and ROI of predictive models",
          "Handling statistics, ML theory, and SQL/Python coding interviews"
        ],
        "projects": [
          {
            "title": "Demand Forecasting & Credit Risk Modeling",
            "summary": "End-to-end time-series and risk scoring systems featuring cross-validation, SHAP explainability, and FastAPI deployment."
          },
          {
            "title": "Customer Lifetime Value & Churn Engine",
            "summary": "Full ML pipeline predicting customer retention risk and triggering actionable retention segments."
          }
        ],
        "topics": [
          {
            "title": "Demand Forecasting & Credit Risk Modeling",
            "subtopics": [
              "Time-series inventory demand predictor with error intervals",
              "Imbalanced loan default classifier with SHAP explanations",
              "Live FastAPI + Streamlit/Web demo deployed online"
            ]
          },
          {
            "title": "Data Science Interview Preparation",
            "subtopics": [
              "Probability, A/B experimentation, SQL, and ML tradeoff discussions",
              "Explaining business impact cleanly alongside model metrics",
              "Resume and Kaggle/GitHub portfolio curation"
            ]
          }
        ]
      }
    ],
    "finalOutcome": {
      "title": "End-to-End Applied Data Scientist",
      "summary": "Learners can formulate analytical problems, validate statistical hypotheses, engineer leak-free features, train explainable ML models, and deploy monitored scoring APIs.",
      "capabilities": [
        "Manipulate, clean, and visualize complex datasets in Python, Pandas, NumPy, and Plotly",
        "Apply probability, statistical inference, and time-series analysis accurately",
        "Build and tune high-performing XGBoost, LightGBM, and Scikit-Learn models with SHAP explainability",
        "Track experiments with MLflow and deploy containerized inference services using FastAPI and Docker"
      ],
      "careerRoles": [
        "Data Scientist",
        "Applied ML Scientist",
        "Quantitative Analyst",
        "Decision Science Engineer"
      ]
    }
  };
})(window);
