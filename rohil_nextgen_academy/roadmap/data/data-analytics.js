(function (window) {
  "use strict";

  window.ROHIL_ROADMAP_COURSE_DATA = {
    "slug": "data-analytics",
    "courseName": "Data Analytics",
    "title": "Data Analytics Roadmap",
    "subtitle": "Turn Raw Business Data into Clear Insights Using Excel, SQL, Statistics, Python, Power BI, and Tableau.",
    "heroIcon": "fa-solid fa-chart-line",
    "bannerImage": "New folder/data_analysis.webp",
    "bannerAlt": "Data Analytics Roadmap banner showing analytics workflows and data visualization streams",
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
        "label": "Excel · SQL · Python · Power BI"
      },
      {
        "icon": "fas fa-briefcase",
        "label": "Business Case Studies"
      }
    ],
    "stages": [
      {
        "stage": 1,
        "shortTitle": "Analytics & Excel Foundations",
        "stageHeading": "STAGE 1: ANALYTICS & EXCEL FOUNDATIONS",
        "phase": "Beginner",
        "stageIcon": "fa-solid fa-file-excel",
        "description": "Master spreadsheet data cleaning, lookup formulas, Pivot Tables, and core analytical problem framing.",
        "techIcons": [
          {
            "name": "Microsoft Excel",
            "icon": "fa-solid fa-table"
          },
          {
            "name": "Pivot Tables",
            "icon": "fa-solid fa-chart-pie"
          },
          {
            "name": "Power Query",
            "icon": "fa-solid fa-broom"
          }
        ],
        "skills": [
          "Cleaning messy spreadsheets using Excel formulas (XLOOKUP, INDEX/MATCH)",
          "Building interactive Pivot Tables, slicers, and KPI scorecards",
          "Automating repeatable data imports using Power Query"
        ],
        "projects": [
          {
            "title": "Sales & Inventory Excel KPI Tracker",
            "summary": "Transform raw multi-sheet retail exports with Power Query into an interactive Pivot dashboard."
          }
        ],
        "topics": [
          {
            "title": "Excel Formulas & Cleaning",
            "subtopics": [
              "XLOOKUP, VLOOKUP, INDEX-MATCH, SUMIFS, COUNTIFS, and IF logic",
              "Trimming, deduplicating, text splitting, and date functions",
              "Conditional formatting for instant anomaly spotting"
            ]
          },
          {
            "title": "Pivot Tables, Slicers & Power Query",
            "subtopics": [
              "Summarizing multi-thousand row sheets with Pivot Tables",
              "Automated CSV/folder ingestion via Power Query",
              "Building clean Excel executive KPI summaries"
            ]
          }
        ]
      },
      {
        "stage": 2,
        "shortTitle": "SQL for Data Analysis",
        "stageHeading": "STAGE 2: SQL FOR DATA ANALYSIS",
        "phase": "Fundamentals",
        "stageIcon": "fa-solid fa-database",
        "description": "Extract, join, slice, and calculate cohort/ranking metrics directly from relational databases with SQL.",
        "techIcons": [
          {
            "name": "SQL",
            "icon": "fa-solid fa-database"
          },
          {
            "name": "MySQL / Postgres",
            "icon": "fa-solid fa-server"
          },
          {
            "name": "Window Functions",
            "icon": "fa-solid fa-ranking-star"
          }
        ],
        "skills": [
          "Querying multi-table relational datasets using SQL JOINs and CTEs",
          "Writing ranking, rolling-average, and cohort Window Functions",
          "Aggregating clean business metrics cleanly for reporting"
        ],
        "projects": [
          {
            "title": "E-Commerce Cohort & Revenue SQL Case Study",
            "summary": "Write structured SQL queries answering retention, top-SKU, and regional revenue questions."
          }
        ],
        "topics": [
          {
            "title": "Querying, Grouping & Multi-Table Joins",
            "subtopics": [
              "SELECT, WHERE, DISTINCT, ORDER BY, LIMIT, and CASE WHEN",
              "INNER, LEFT, and self-joins across sales/order tables",
              "GROUP BY, HAVING, and distinct customer counts"
            ]
          },
          {
            "title": "CTEs, Subqueries & Window Functions",
            "subtopics": [
              "Readable multi-step analysis with WITH Common Table Expressions",
              "ROW_NUMBER, RANK, DENSE_RANK, LAG, and LEAD",
              "Running totals, MoM growth %, and cohort retention queries"
            ]
          }
        ]
      },
      {
        "stage": 3,
        "shortTitle": "Applied Statistics & Business KPIs",
        "stageHeading": "STAGE 3: APPLIED STATISTICS & BUSINESS KPIS",
        "phase": "Intermediate",
        "stageIcon": "fa-solid fa-square-root-variable",
        "description": "Apply probability, statistical testing, and domain KPI frameworks to make trustworthy business recommendations.",
        "techIcons": [
          {
            "name": "Statistics",
            "icon": "fa-solid fa-percent"
          },
          {
            "name": "A/B Testing",
            "icon": "fa-solid fa-flask"
          },
          {
            "name": "Business KPIs",
            "icon": "fa-solid fa-bullseye"
          }
        ],
        "skills": [
          "Interpreting distributions, variance, percentiles, and outliers accurately",
          "Designing and evaluating statistically valid A/B experiments",
          "Translating stakeholder goals into measurable AARRR/revenue KPIs"
        ],
        "projects": [
          {
            "title": "A/B Experiment & Funnel Conversion Report",
            "summary": "Evaluate conversion lift, p-values, and segment performance across a product checkout funnel."
          }
        ],
        "topics": [
          {
            "title": "Descriptive Stats & Distributions",
            "subtopics": [
              "Mean vs median vs mode, percentiles, IQR, and standard deviation",
              "Normal distribution, skewness, and spotting outliers",
              "Correlation vs causation pitfalls in business metrics"
            ]
          },
          {
            "title": "Hypothesis Testing & Funnel Metrics",
            "subtopics": [
              "p-values, confidence intervals, t-tests, and chi-square tests",
              "Designing clean e-commerce A/B tests",
              "Tracking CAC, LTV, churn, conversion rate, and ARPU"
            ]
          }
        ]
      },
      {
        "stage": 4,
        "shortTitle": "Python for Data Wrangling & EDA",
        "stageHeading": "STAGE 4: PYTHON FOR DATA WRANGLING & EDA",
        "phase": "Intermediate",
        "stageIcon": "fa-brands fa-python",
        "description": "Clean large messy datasets automatically and uncover patterns using Python, Pandas, NumPy, and Seaborn.",
        "techIcons": [
          {
            "name": "Python",
            "icon": "fa-brands fa-python"
          },
          {
            "name": "Pandas / NumPy",
            "icon": "fa-solid fa-table-columns"
          },
          {
            "name": "Visualization",
            "icon": "fa-solid fa-chart-column"
          }
        ],
        "skills": [
          "Cleaning large datasets efficiently using Pandas and NumPy",
          "Generating diagnostic charts with Matplotlib and Seaborn cleanly",
          "Automating repeatable scheduled data-cleaning pipelines in Python"
        ],
        "projects": [
          {
            "title": "Automated Python EDA Insights Notebook",
            "summary": "Ingest messy customer transaction logs, clean anomalies in Pandas, and generate visual churn findings."
          }
        ],
        "topics": [
          {
            "title": "Pandas DataFrames & Cleaning",
            "subtopics": [
              "Reading CSV, Excel, JSON, and SQL tables cleanly in Jupyter",
              "Filtering, groupby aggregations, merge/concat, and pivot_table",
              "Handling missing values, dirty types, and time-series dates"
            ]
          },
          {
            "title": "Exploratory Data Analysis (EDA)",
            "subtopics": [
              "Plotting distributions, boxplots, heatmaps, and trends with Seaborn/Matplotlib",
              "Automating repeatable scheduled cleaning scripts",
              "Summarizing analytical insights cleanly for stakeholders"
            ]
          }
        ]
      },
      {
        "stage": 5,
        "shortTitle": "Business Intelligence: Power BI & Tableau",
        "stageHeading": "STAGE 5: BUSINESS INTELLIGENCE: POWER BI & TABLEAU",
        "phase": "Advanced",
        "stageIcon": "fa-solid fa-chart-pie",
        "description": "Design interactive self-service executive dashboards using Power BI DAX modeling and Tableau visuals.",
        "techIcons": [
          {
            "name": "Power BI",
            "icon": "fa-solid fa-chart-bar"
          },
          {
            "name": "DAX",
            "icon": "fa-solid fa-calculator"
          },
          {
            "name": "Tableau",
            "icon": "fa-solid fa-chart-area"
          }
        ],
        "skills": [
          "Modeling Star Schema relationships inside Power BI",
          "Writing time-intelligence and dynamic DAX measures cleanly",
          "Designing intuitive Tableau dashboards for rapid decision-making"
        ],
        "projects": [
          {
            "title": "Interactive Executive Power BI & Tableau Suite",
            "summary": "Build drill-through sales and regional performance dashboards with custom DAX YTD/MoM KPIs."
          }
        ],
        "topics": [
          {
            "title": "Power BI Star Schema & DAX",
            "subtopics": [
              "Fact vs dimension star-schema relationships",
              "Calculated columns vs DAX measures (CALCULATE, SAMEPERIODLASTYEAR)",
              "Drill-through pages, bookmarks, and row-level security"
            ]
          },
          {
            "title": "Tableau Dashboards & Data Storytelling",
            "subtopics": [
              "Dual-axis charts, maps, parameters, and calculated fields",
              "Designing uncluttered executive visual layouts",
              "Choosing the right chart per business question"
            ]
          }
        ]
      },
      {
        "stage": 6,
        "shortTitle": "Automated Reporting & Stakeholder Insights",
        "stageHeading": "STAGE 6: AUTOMATED REPORTING & STAKEHOLDER INSIGHTS",
        "phase": "Practical Skills",
        "stageIcon": "fa-solid fa-display",
        "description": "Connect live SQL sources to scheduled BI refreshes and present concise data narratives to leadership.",
        "techIcons": [
          {
            "name": "Live ETL",
            "icon": "fa-solid fa-arrows-rotate"
          },
          {
            "name": "Storytelling",
            "icon": "fa-solid fa-comments"
          },
          {
            "name": "Data Quality",
            "icon": "fa-solid fa-check-double"
          }
        ],
        "skills": [
          "Scheduling clean ETL refreshes and validating data quality rules",
          "Structuring executive narratives that link data visuals to actions",
          "Communicating uncertainty and limitations clearly to non-technical leads"
        ],
        "projects": [
          {
            "title": "Automated BI Pipeline & Executive Brief",
            "summary": "Deliver a validated reporting workflow paired with a concise 5-slide stakeholder recommendation deck."
          }
        ],
        "topics": [
          {
            "title": "Pipeline Automation & Validation",
            "subtopics": [
              "Connecting Power BI directly to MySQL/PostgreSQL sources",
              "Scheduling refresh gates and metric sanity checks",
              "Documenting metric definitions cleanly in a data dictionary"
            ]
          },
          {
            "title": "Executive Storytelling",
            "subtopics": [
              "Structuring decks: Insight -> Evidence -> Business Recommendation",
              "Highlighting ROI and actionable next steps"
            ]
          }
        ]
      },
      {
        "stage": 7,
        "shortTitle": "Analytics Capstones & Career Prep",
        "stageHeading": "STAGE 7: ANALYTICS CAPSTONES & CAREER PREP",
        "phase": "Career Ready",
        "stageIcon": "fa-solid fa-briefcase",
        "description": "Publish end-to-end analytics dashboards and conquer SQL, Excel, and Power BI analyst interviews.",
        "techIcons": [
          {
            "name": "BI Portfolio",
            "icon": "fa-solid fa-chart-line"
          },
          {
            "name": "SQL Challenges",
            "icon": "fa-solid fa-database"
          },
          {
            "name": "Interviews",
            "icon": "fa-solid fa-user-tie"
          }
        ],
        "skills": [
          "Solving real-world SQL + case-study analytics interviews confidently",
          "Presenting interactive BI portfolios cleanly on GitHub and Tableau Public",
          "Connecting business context directly to quantitative findings"
        ],
        "projects": [
          {
            "title": "Retail Revenue & Customer Churn Dashboards",
            "summary": "End-to-end analytics project combining SQL extraction, Python cleaning, and interactive Power BI storytelling."
          },
          {
            "title": "Operations & Marketing Attribution Workbook",
            "summary": "Multi-source BI workbook tracking campaign ROI, fulfillment SLAs, and customer lifetime metrics."
          }
        ],
        "topics": [
          {
            "title": "Retail Revenue & Customer Churn Dashboards",
            "subtopics": [
              "SQL cohort retention queries + Power BI interactive sales report",
              "Python EDA customer segmentation findings",
              "Published interactive portfolio with clean executive takeaways"
            ]
          },
          {
            "title": "Data Analyst Interview Readiness",
            "subtopics": [
              "Live SQL window function and join problem solving",
              "Product/metrics case questions (why did metric X drop?)",
              "Resume optimization highlighting measurable business insights"
            ]
          }
        ]
      }
    ],
    "finalOutcome": {
      "title": "Business-Ready Data Analyst",
      "summary": "Graduates can extract, clean, statistically analyze, and visualize business datasets using Excel, SQL, Python, Power BI, and Tableau to drive measurable decisions.",
      "capabilities": [
        "Automate spreadsheet cleaning and executive Pivot reporting in Excel and Power Query",
        "Write analytical SQL queries with JOINs, CTEs, and window functions",
        "Clean data and perform exploratory visual analysis in Python (Pandas/Seaborn)",
        "Design Star Schema Power BI and Tableau dashboards backed by DAX and data storytelling"
      ],
      "careerRoles": [
        "Data Analyst",
        "Business Intelligence Analyst",
        "Power BI / Tableau Developer",
        "Product Operations Analyst"
      ]
    }
  };
})(window);
