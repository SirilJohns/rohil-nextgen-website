(function (window) {
  "use strict";

  window.ROHIL_ROADMAP_COURSE_DATA = {
    "slug": "devops",
    "courseName": "DevOps",
    "title": "DevOps Roadmap",
    "subtitle": "Automate Software Delivery End-to-End Using Linux, Git, Docker, Kubernetes, CI/CD, Terraform, and Observability.",
    "heroIcon": "fa-solid fa-infinity",
    "bannerImage": "optimized-images/devops.webp",
    "bannerAlt": "DevOps Roadmap banner highlighting continuous integration, delivery pipeline, testing, and monitoring",
    "bannerPosition": "center 50%",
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
        "label": "Docker · K8s · CI/CD · Terraform"
      },
      {
        "icon": "fas fa-briefcase",
        "label": "SRE & DevOps Prep"
      }
    ],
    "stages": [
      {
        "stage": 1,
        "shortTitle": "Linux, Shell Scripting & Git Mastery",
        "stageHeading": "STAGE 1: LINUX, SHELL SCRIPTING & GIT MASTERY",
        "phase": "Beginner",
        "stageIcon": "fa-brands fa-linux",
        "description": "Master Linux administration, Bash automation scripts, networking troubleshooting, and clean Git workflows.",
        "techIcons": [
          {
            "name": "Linux",
            "icon": "fa-brands fa-linux"
          },
          {
            "name": "Bash Scripts",
            "icon": "fa-solid fa-terminal"
          },
          {
            "name": "Git",
            "icon": "fa-brands fa-git-alt"
          }
        ],
        "skills": [
          "Automating server setup, log parsing, and backups with Bash scripts",
          "Managing Linux systemd services, permissions, networking, and SSH",
          "Using Git rebase, cherry-pick, tags, and team branching workflows cleanly"
        ],
        "projects": [
          {
            "title": "Bash Server Provisioner & Health Reporter",
            "summary": "Write an idempotent Bash script configuring users, firewall ports, log rotation, and disk alerts."
          }
        ],
        "topics": [
          {
            "title": "Linux Internals & Bash Automation",
            "subtopics": [
              "Process management (ps/top/systemd), cron jobs, and disk mounts",
              "Writing reliable Bash scripts with exit codes, cron, and awk/sed/grep",
              "Network debugging via ss, dig, curl, and traceroute"
            ]
          },
          {
            "title": "Advanced Git Collaboration",
            "subtopics": [
              "Branching strategies (GitFlow vs Trunk-Based), rebase vs merge",
              "Handling secrets cleanly before commit"
            ]
          }
        ]
      },
      {
        "stage": 2,
        "shortTitle": "CI/CD Pipelines (Jenkins & GitHub Actions)",
        "stageHeading": "STAGE 2: CI/CD PIPELINES (JENKINS & GITHUB ACTIONS)",
        "phase": "Fundamentals",
        "stageIcon": "fa-solid fa-infinity",
        "description": "Automate builds, unit tests, code quality gates, and artifact publishing cleanly on every code push.",
        "techIcons": [
          {
            "name": "GitHub Actions",
            "icon": "fa-brands fa-github"
          },
          {
            "name": "Jenkins",
            "icon": "fa-solid fa-gears"
          },
          {
            "name": "CI Pipelines",
            "icon": "fa-solid fa-infinity"
          }
        ],
        "skills": [
          "Designing automated lint, unit test, and artifact pipelines in GitHub Actions",
          "Authoring multi-stage Jenkins declarative Jenkinsfiles cleanly",
          "Managing encrypted CI/CD secrets and environment promotion gates"
        ],
        "projects": [
          {
            "title": "Multi-Stage CI Quality & Build Pipeline",
            "summary": "Configure GitHub Actions and Jenkins workflows running automated tests, build checks, and artifact uploads."
          }
        ],
        "topics": [
          {
            "title": "Continuous Integration Concepts",
            "subtopics": [
              "Build triggers, automated test stages, caching, and matrix runs",
              "Writing declarative GitHub Actions YAML workflows",
              "Managing encrypted CI secrets and deployment environments"
            ]
          },
          {
            "title": "Jenkins Declarative Pipelines",
            "subtopics": [
              "Jenkinsfile stages, agents, webhooks, and artifact archiving",
              "Integrating SonarQube static checks and Slack/email alerts"
            ]
          }
        ]
      },
      {
        "stage": 3,
        "shortTitle": "Containerization with Docker",
        "stageHeading": "STAGE 3: CONTAINERIZATION WITH DOCKER",
        "phase": "Intermediate",
        "stageIcon": "fa-brands fa-docker",
        "description": "Package apps reproducibly in slim containers using multi-stage Dockerfiles, volumes, and Compose stacks.",
        "techIcons": [
          {
            "name": "Docker",
            "icon": "fa-brands fa-docker"
          },
          {
            "name": "Multi-Stage",
            "icon": "fa-solid fa-layer-group"
          },
          {
            "name": "Compose",
            "icon": "fa-solid fa-cubes"
          }
        ],
        "skills": [
          "Writing slim, cached, multi-stage Dockerfiles for backend/frontend apps",
          "Running non-root containers securely with health checks and resource limits",
          "Orchestrating local multi-service stacks with Docker Compose"
        ],
        "projects": [
          {
            "title": "Slim Multi-Stage Container & Compose Stack",
            "summary": "Containerize an app + DB + Redis stack in Docker Compose reducing image size via multi-stage builds."
          }
        ],
        "topics": [
          {
            "title": "Images, Layers & Multi-Stage Builds",
            "subtopics": [
              "Containers vs VMs, namespaces, and cgroups intuition",
              "Slimming production images cleanly using multi-stage Dockerfiles",
              "Non-root container security and .dockerignore"
            ]
          },
          {
            "title": "Networking, Volumes & Docker Compose",
            "subtopics": [
              "Persistent volumes, bridge networks, and reverse-proxy Nginx containers",
              "Orchestrating local API + DB + Redis stacks in compose.yaml"
            ]
          }
        ]
      },
      {
        "stage": 4,
        "shortTitle": "Kubernetes Container Orchestration",
        "stageHeading": "STAGE 4: KUBERNETES CONTAINER ORCHESTRATION",
        "phase": "Intermediate",
        "stageIcon": "fa-solid fa-dharmachakra",
        "description": "Schedule, scale, expose, and self-heal containerized microservices inside Kubernetes clusters.",
        "techIcons": [
          {
            "name": "Kubernetes",
            "icon": "fa-solid fa-dharmachakra"
          },
          {
            "name": "Helm Charts",
            "icon": "fa-solid fa-ship"
          },
          {
            "name": "Ingress",
            "icon": "fa-solid fa-route"
          }
        ],
        "skills": [
          "Deploying Kubernetes Pods, Deployments, Services, and Ingress routes",
          "Managing ConfigMaps, Secrets, Probes, and Horizontal Pod Autoscalers",
          "Packaging reusable multi-environment releases using Helm Charts"
        ],
        "projects": [
          {
            "title": "Helm-Packaged Autoscaling Kubernetes App",
            "summary": "Deploy a multi-replica web stack to Kubernetes with readiness probes, Ingress TLS routing, and HPA."
          }
        ],
        "topics": [
          {
            "title": "Core K8s Workloads & Networking",
            "subtopics": [
              "Control plane vs Worker nodes (kube-apiserver, scheduler, kubelet)",
              "Pods, Deployments, ReplicaSets, ClusterIP/LoadBalancer Services, and Ingress",
              "Liveness, Readiness, and Startup probes for zero-downtime rollouts"
            ]
          },
          {
            "title": "Config, Secrets, HPA & Helm",
            "subtopics": [
              "Decoupling ConfigMaps, Secrets, and PersistentVolumeClaims",
              "Horizontal Pod Autoscaling (HPA) and packaging releases with Helm"
            ]
          }
        ]
      },
      {
        "stage": 5,
        "shortTitle": "Terraform IaC & Ansible Automation",
        "stageHeading": "STAGE 5: TERRAFORM IAC & ANSIBLE AUTOMATION",
        "phase": "Advanced",
        "stageIcon": "fa-solid fa-code",
        "description": "Automate cloud infrastructure provisioning with Terraform and server configuration management using Ansible.",
        "techIcons": [
          {
            "name": "Terraform",
            "icon": "fa-solid fa-cubes"
          },
          {
            "name": "Ansible",
            "icon": "fa-solid fa-gears"
          },
          {
            "name": "IaC State",
            "icon": "fa-solid fa-database"
          }
        ],
        "skills": [
          "Provisioning cloud VPCs and clusters declaratively with Terraform",
          "Configuring server fleets agentlessly using idempotent Ansible playbooks",
          "Integrating Terraform state safety and peer plan reviews"
        ],
        "projects": [
          {
            "title": "Terraform + Ansible Cloud Provisioning Lab",
            "summary": "Spin up cloud instances via Terraform and configure reverse proxies and hardening with Ansible."
          }
        ],
        "topics": [
          {
            "title": "Terraform Cloud Infrastructure",
            "subtopics": [
              "Declarative VPC, EKS/VM, and RDS provisioning in HCL",
              "Workspaces, remote state locking, and drift detection"
            ]
          },
          {
            "title": "Ansible Agentless Configuration",
            "subtopics": [
              "Playbooks, inventory hosts, Jinja2 templates, and idempotent roles",
              "Bootstrapping servers, packages, and security hardening automatically"
            ]
          }
        ]
      },
      {
        "stage": 6,
        "shortTitle": "Cloud Delivery & GitOps Deployments",
        "stageHeading": "STAGE 6: CLOUD DELIVERY & GITOPS DEPLOYMENTS",
        "phase": "Advanced",
        "stageIcon": "fa-solid fa-rocket",
        "description": "Ship production releases safely via AWS/Cloud registries, ArgoCD GitOps, Blue-Green, and Canary rollouts.",
        "techIcons": [
          {
            "name": "AWS / ECR",
            "icon": "fa-solid fa-cloud"
          },
          {
            "name": "GitOps / ArgoCD",
            "icon": "fa-solid fa-code-branch"
          },
          {
            "name": "Canary Rollouts",
            "icon": "fa-solid fa-rocket"
          }
        ],
        "skills": [
          "Implementing Blue/Green and Canary progressive delivery strategies",
          "Operating pull-based GitOps continuous delivery with ArgoCD",
          "Rolling back faulty container releases safely within seconds"
        ],
        "projects": [
          {
            "title": "ArgoCD GitOps Continuous Delivery Flow",
            "summary": "Sync Kubernetes manifests automatically from a Git repository using ArgoCD with rollback testing."
          }
        ],
        "topics": [
          {
            "title": "Progressive Deployment Strategies",
            "subtopics": [
              "Rolling updates vs Blue-Green instant cutover vs Canary traffic splits",
              "Automated image scanning before registry push"
            ]
          },
          {
            "title": "GitOps Pull Workflows",
            "subtopics": [
              "Syncing declarative Kubernetes manifests automatically via ArgoCD",
              "Instant Git revert rollbacks cleanly"
            ]
          }
        ]
      },
      {
        "stage": 7,
        "shortTitle": "Observability: Prometheus, Grafana & Logs",
        "stageHeading": "STAGE 7: OBSERVABILITY: PROMETHEUS, GRAFANA & LOGS",
        "phase": "Practical Skills",
        "stageIcon": "fa-solid fa-chart-line",
        "description": "Instrument golden signals, scrape Prometheus metrics, graph Grafana dashboards, and centralize logs.",
        "techIcons": [
          {
            "name": "Prometheus",
            "icon": "fa-solid fa-fire"
          },
          {
            "name": "Grafana",
            "icon": "fa-solid fa-chart-area"
          },
          {
            "name": "Loki / ELK",
            "icon": "fa-solid fa-file-lines"
          }
        ],
        "skills": [
          "Monitoring SRE Golden Signals using Prometheus metrics and Grafana",
          "Centralizing distributed container logs cleanly via Loki or ELK",
          "Leading blameless incident postmortems and SLO alerting"
        ],
        "projects": [
          {
            "title": "Prometheus + Grafana + Loki Observability Stack",
            "summary": "Instrument live cluster dashboards, latency/error-rate alerts, and centralized log querying."
          }
        ],
        "topics": [
          {
            "title": "Metrics, Alerting & SRE Golden Signals",
            "subtopics": [
              "Tracking Latency, Traffic, Errors, and Saturation",
              "PromQL queries, Grafana dashboards, and Alertmanager rules"
            ]
          },
          {
            "title": "Centralized Logging & Incident Postmortems",
            "subtopics": [
              "Collecting pod/container logs with Loki or ELK",
              "Blameless incident postmortems and SLI/SLO error budgets"
            ]
          }
        ]
      },
      {
        "stage": 8,
        "shortTitle": "DevOps Capstone Pipelines & Career Prep",
        "stageHeading": "STAGE 8: DEVOPS CAPSTONE PIPELINES & CAREER PREP",
        "phase": "Career Ready",
        "stageIcon": "fa-solid fa-briefcase",
        "description": "Automate an end-to-end cloud Kubernetes CI/CD platform and ace DevOps / SRE technical interviews.",
        "techIcons": [
          {
            "name": "Full CI/CD",
            "icon": "fa-solid fa-infinity"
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
          "Automating end-to-end build, test, infrastructure, and delivery workflows",
          "Troubleshooting container, cluster, and network outages systematically",
          "Demonstrating production DevOps & SRE practices in technical interviews"
        ],
        "projects": [
          {
            "title": "Terraform + Docker + Kubernetes + Prometheus Stack",
            "summary": "Flagship DevOps pipeline provisioning cloud K8s via Terraform, deploying via CI/CD/ArgoCD, and monitoring in Grafana."
          },
          {
            "title": "Zero-Downtime Canary Release Pipeline",
            "summary": "Automated release flow demonstrating progressive traffic shifting, smoke checks, and instant rollback."
          }
        ],
        "topics": [
          {
            "title": "Terraform + Docker + Kubernetes + Prometheus Stack",
            "subtopics": [
              "Provision cloud cluster via Terraform -> build/scan Docker via GitHub Actions -> deploy to K8s",
              "Live Grafana cluster observability dashboards",
              "Clear architecture diagram and runbook docs"
            ]
          },
          {
            "title": "DevOps & SRE Interview Preparation",
            "subtopics": [
              "Linux troubleshooting, Docker networking, K8s crashloop debugging, and CI failures",
              "IaC state conflicts and incident response scenarios",
              "Resume and DevOps portfolio review"
            ]
          }
        ]
      }
    ],
    "finalOutcome": {
      "title": "Automation-First DevOps & SRE Engineer",
      "summary": "Learners can automate full software delivery lifecycles using Linux, Git, CI/CD, Docker, Kubernetes, Terraform, Ansible, ArgoCD GitOps, and Prometheus/Grafana observability.",
      "capabilities": [
        "Automate Linux administration, shell scripting, and multi-stage CI/CD pipelines",
        "Containerize applications cleanly with multi-stage Docker builds and orchestrate on Kubernetes/Helm",
        "Provision cloud infrastructure declaratively using Terraform and configure hosts with Ansible",
        "Operate GitOps deployments and SRE monitoring stacks with Prometheus, Grafana, and Loki"
      ],
      "careerRoles": [
        "DevOps Engineer",
        "Site Reliability Engineer (SRE)",
        "Platform Engineer",
        "Cloud Infrastructure Engineer"
      ]
    }
  };
})(window);
