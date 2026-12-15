(function (window) {
  "use strict";

  window.ROHIL_ROADMAP_COURSE_DATA = {
    "slug": "cloud-computing",
    "courseName": "Cloud Computing",
    "title": "Cloud Computing Roadmap",
    "subtitle": "Design, Deploy, Secure, and Scale Resilient Cloud Infrastructure Using AWS, VPCs, Serverless, and Terraform.",
    "heroIcon": "fa-solid fa-cloud",
    "bannerImage": "optimized-images/cloud.webp",
    "bannerAlt": "Cloud Computing Roadmap banner featuring cloud infrastructure, servers, storage, and serverless services",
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
        "label": "AWS · Networking · Serverless · IaC"
      },
      {
        "icon": "fas fa-briefcase",
        "label": "Cloud Architect Prep"
      }
    ],
    "stages": [
      {
        "stage": 1,
        "shortTitle": "Cloud Foundations & Linux Essentials",
        "stageHeading": "STAGE 1: CLOUD FOUNDATIONS & LINUX ESSENTIALS",
        "phase": "Beginner",
        "stageIcon": "fa-solid fa-cloud",
        "description": "Learn cloud service models (IaaS/PaaS/SaaS), global regions, virtualization, and essential Linux SSH skills.",
        "techIcons": [
          {
            "name": "Cloud Models",
            "icon": "fa-solid fa-cloud"
          },
          {
            "name": "Linux SSH",
            "icon": "fa-brands fa-linux"
          },
          {
            "name": "CLI Tooling",
            "icon": "fa-solid fa-terminal"
          }
        ],
        "skills": [
          "Evaluating IaaS, PaaS, SaaS, and multi-AZ availability architectures",
          "Managing remote Linux instances over SSH cleanly with key pairs",
          "Automating cloud resource queries using AWS CLI profiles"
        ],
        "projects": [
          {
            "title": "AWS CLI & Linux Cloud Starter Lab",
            "summary": "Configure named AWS CLI profiles, launch a secured Linux instance, and script automated status snapshots."
          }
        ],
        "topics": [
          {
            "title": "Cloud Computing Models & Regions",
            "subtopics": [
              "IaaS, PaaS, SaaS, and Shared Responsibility Model",
              "Regions, Availability Zones, edge locations, and fault tolerance",
              "Cloud pricing models and free-tier safety habits"
            ]
          },
          {
            "title": "Linux Server & AWS CLI Basics",
            "subtopics": [
              "SSH key pairs, file permissions, and Nginx setup on Ubuntu Linux",
              "Configuring AWS CLI profiles safely with IAM credentials"
            ]
          }
        ]
      },
      {
        "stage": 2,
        "shortTitle": "Cloud Compute & Storage Services",
        "stageHeading": "STAGE 2: CLOUD COMPUTE & STORAGE SERVICES",
        "phase": "Fundamentals",
        "stageIcon": "fa-solid fa-server",
        "description": "Provision elastic virtual machines, auto-scaling groups, block volumes, and durable object storage.",
        "techIcons": [
          {
            "name": "EC2 / Compute",
            "icon": "fa-solid fa-server"
          },
          {
            "name": "S3 Storage",
            "icon": "fa-solid fa-hard-drive"
          },
          {
            "name": "Auto Scaling",
            "icon": "fa-solid fa-up-right-and-down-left-from-center"
          }
        ],
        "skills": [
          "Provisioning right-sized compute VMs and Auto Scaling launch templates",
          "Configuring S3 lifecycle rules, bucket policies, and encryption",
          "Attaching persistent EBS block volumes and shared EFS mounts"
        ],
        "projects": [
          {
            "title": "Auto-Scaled Static + Compute S3 Web Stack",
            "summary": "Host static assets securely in S3 paired with an Auto Scaling compute tier behind health checks."
          }
        ],
        "topics": [
          {
            "title": "Virtual Machines & Elastic Auto Scaling",
            "subtopics": [
              "AWS EC2 AMIs, instance families, user-data bootstrap scripts, and snapshots",
              "Launch templates and horizontal Auto Scaling policies",
              "Comparing AWS EC2 vs Azure VMs & GCP Compute Engine"
            ]
          },
          {
            "title": "Object, Block & File Storage",
            "subtopics": [
              "Amazon S3 buckets, versioning, static hosting, and lifecycle tiers",
              "Block EBS volumes vs shared EFS network filesystems"
            ]
          }
        ]
      },
      {
        "stage": 3,
        "shortTitle": "Cloud Networking, Load Balancing & IAM",
        "stageHeading": "STAGE 3: CLOUD NETWORKING, LOAD BALANCING & IAM",
        "phase": "Intermediate",
        "stageIcon": "fa-solid fa-shield-halved",
        "description": "Architect isolated Virtual Private Clouds (VPCs), security rules, load balancers, DNS routing, and IAM access.",
        "techIcons": [
          {
            "name": "VPC & Subnets",
            "icon": "fa-solid fa-network-wired"
          },
          {
            "name": "IAM Policies",
            "icon": "fa-solid fa-user-lock"
          },
          {
            "name": "Load Balancers",
            "icon": "fa-solid fa-arrows-split-up-and-left"
          }
        ],
        "skills": [
          "Designing multi-tier VPCs with public/private subnets and route tables",
          "Configuring Application Load Balancers, NAT Gateways, and Security Groups",
          "Authoring least-privilege IAM roles, policies, and KMS encryption"
        ],
        "projects": [
          {
            "title": "Multi-AZ Public/Private VPC Network",
            "summary": "Deploy an isolated VPC with private application subnets, ALB ingress, and zero hardcoded IAM credentials."
          }
        ],
        "topics": [
          {
            "title": "VPC Design & Load Balancing",
            "subtopics": [
              "CIDR blocks, public vs private subnets, Internet & NAT Gateways",
              "Security Groups (stateful) vs NACLs (stateless)",
              "Application Load Balancers (ALB), HTTPS TLS termination, and Route 53 DNS"
            ]
          },
          {
            "title": "Identity & Access Management (IAM)",
            "subtopics": [
              "IAM Users, Groups, Roles, Policies, and MFA enforcement",
              "Following Least Privilege with temporary service roles"
            ]
          }
        ]
      },
      {
        "stage": 4,
        "shortTitle": "Managed Databases & Serverless Computing",
        "stageHeading": "STAGE 4: MANAGED DATABASES & SERVERLESS COMPUTING",
        "phase": "Intermediate",
        "stageIcon": "fa-solid fa-bolt",
        "description": "Deploy managed Multi-AZ SQL/NoSQL stores and event-driven serverless backends with AWS Lambda & API Gateway.",
        "techIcons": [
          {
            "name": "RDS / DynamoDB",
            "icon": "fa-solid fa-database"
          },
          {
            "name": "AWS Lambda",
            "icon": "fa-solid fa-bolt"
          },
          {
            "name": "API Gateway",
            "icon": "fa-solid fa-plug"
          }
        ],
        "skills": [
          "Operating managed PostgreSQL/MySQL RDS with read replicas and backups",
          "Modeling single-table/NoSQL access patterns in DynamoDB",
          "Building serverless AWS Lambda functions triggered by API Gateway and S3"
        ],
        "projects": [
          {
            "title": "Serverless Image & API Event Pipeline",
            "summary": "Trigger AWS Lambda functions via S3 uploads and API Gateway backed by DynamoDB records."
          }
        ],
        "topics": [
          {
            "title": "Cloud Databases (RDS & DynamoDB)",
            "subtopics": [
              "Provisioning Multi-AZ MySQL/PostgreSQL RDS with automated backups",
              "Serverless key-value & partition key design in DynamoDB"
            ]
          },
          {
            "title": "Serverless Events & Edge Hosting",
            "subtopics": [
              "Writing AWS Lambda functions triggered by API Gateway, S3, or SQS",
              "Serving global assets cleanly via CloudFront CDN"
            ]
          }
        ]
      },
      {
        "stage": 5,
        "shortTitle": "Infrastructure as Code (Terraform) & Containers",
        "stageHeading": "STAGE 5: INFRASTRUCTURE AS CODE (TERRAFORM) & CONTAINERS",
        "phase": "Advanced",
        "stageIcon": "fa-solid fa-cubes",
        "description": "Provision repeatable cloud environments declaratively using Terraform HCL and run managed Docker containers.",
        "techIcons": [
          {
            "name": "Terraform",
            "icon": "fa-solid fa-cubes"
          },
          {
            "name": "Docker ECS",
            "icon": "fa-brands fa-docker"
          },
          {
            "name": "Automation",
            "icon": "fa-solid fa-gears"
          }
        ],
        "skills": [
          "Writing modular, state-managed infrastructure cleanly with Terraform",
          "Packaging cloud microservices into containers on ECS / Fargate",
          "Managing remote Terraform state locking and environment workspaces"
        ],
        "projects": [
          {
            "title": "Terraform-Provisioned ECS Container Stack",
            "summary": "Define reusable Terraform modules deploying a VPC, ECR container image, and ECS Fargate service."
          }
        ],
        "topics": [
          {
            "title": "Terraform Providers, State & Modules",
            "subtopics": [
              "init, plan, apply, destroy lifecycle and HCL variables",
              "Remote S3 + lock state management cleanly",
              "Reusable VPC & EC2 Terraform modules"
            ]
          },
          {
            "title": "Cloud Containers (ECS / Fargate)",
            "subtopics": [
              "Pushing Docker images to ECR registries",
              "Running serverless Fargate container tasks cleanly behind an ALB"
            ]
          }
        ]
      },
      {
        "stage": 6,
        "shortTitle": "Monitoring, Cost FinOps & High Availability",
        "stageHeading": "STAGE 6: MONITORING, COST FINOPS & HIGH AVAILABILITY",
        "phase": "Practical Skills",
        "stageIcon": "fa-solid fa-chart-area",
        "description": "Track system health with CloudWatch alarms, design disaster recovery plans, and govern cloud bills strictly.",
        "techIcons": [
          {
            "name": "CloudWatch",
            "icon": "fa-solid fa-chart-area"
          },
          {
            "name": "Budgets / FinOps",
            "icon": "fa-solid fa-coins"
          },
          {
            "name": "DR Architecture",
            "icon": "fa-solid fa-shield-halved"
          }
        ],
        "skills": [
          "Building CloudWatch metrics dashboards, log insights, and billing alarms",
          "Applying cloud FinOps right-sizing and savings governance cleanly",
          "Architecting multi-AZ failover and disaster recovery runbooks"
        ],
        "projects": [
          {
            "title": "Observability & FinOps Governance Suite",
            "summary": "Set up CloudWatch anomaly alarms, budget thresholds, and automated backup recovery validation."
          }
        ],
        "topics": [
          {
            "title": "Observability & Billing Alerts",
            "subtopics": [
              "CloudWatch dashboards, CPU/error alarms, and centralized logs",
              "Setting billing budget alarms and right-sizing idle resources"
            ]
          },
          {
            "title": "Well-Architected Reliability",
            "subtopics": [
              "RPO vs RTO backup/failover strategies across Multi-AZ",
              "Auditing security compliance via CloudTrail"
            ]
          }
        ]
      },
      {
        "stage": 7,
        "shortTitle": "Cloud Architecture Projects & Career Prep",
        "stageHeading": "STAGE 7: CLOUD ARCHITECTURE PROJECTS & CAREER PREP",
        "phase": "Career Ready",
        "stageIcon": "fa-solid fa-briefcase",
        "description": "Deliver Terraform-backed 3-tier and serverless architectures cleanly for Cloud Engineer / Solutions Architect interviews.",
        "techIcons": [
          {
            "name": "3-Tier Cloud",
            "icon": "fa-solid fa-sitemap"
          },
          {
            "name": "GitHub IaC",
            "icon": "fa-brands fa-github"
          },
          {
            "name": "Interviews",
            "icon": "fa-solid fa-user-tie"
          }
        ],
        "skills": [
          "Designing resilient, cost-aware, Well-Architected cloud platforms",
          "Automating repeatable infrastructure cleanly instead of manual console clicks",
          "Answering cloud architecture and SAA-style scenario interviews"
        ],
        "projects": [
          {
            "title": "3-Tier VPC Stack & Serverless Event Pipeline",
            "summary": "Production-style Terraform cloud architecture uniting private RDS/VPC networking with serverless event processing."
          },
          {
            "title": "Zero-Downtime Containerized Cloud Hosting",
            "summary": "High-availability load-balanced ECS stack complete with CloudWatch dashboards and budget alerts."
          }
        ],
        "topics": [
          {
            "title": "3-Tier VPC Stack & Serverless Event Pipeline",
            "subtopics": [
              "Provisioning ALB + Auto-Scaled App Tier + Private RDS via Terraform",
              "Serverless S3 -> Lambda -> DynamoDB thumbnail/event pipeline",
              "Architecture diagrams and cost/security walkthrough in README"
            ]
          },
          {
            "title": "Cloud Engineer Interview & Cert Readiness",
            "subtopics": [
              "VPC networking, IAM troubleshooting, and scaling scenarios",
              "AWS Solutions Architect Associate exam domain review",
              "Resume highlights focused on IaC and uptime craft"
            ]
          }
        ]
      }
    ],
    "finalOutcome": {
      "title": "Well-Architected Cloud Engineer",
      "summary": "Graduates can design, secure, automate, monitor, and optimize resilient cloud infrastructure spanning VPC networking, IAM, serverless computing, managed databases, and Terraform.",
      "capabilities": [
        "Architect secure multi-AZ VPCs, subnets, Application Load Balancers, and least-privilege IAM",
        "Deploy scalable VMs, S3 storage workflows, RDS databases, and serverless Lambda APIs",
        "Automate repeatable cloud environments cleanly using Terraform IaC and ECS containers",
        "Implement CloudWatch observability, disaster recovery plans, and FinOps cost governance"
      ],
      "careerRoles": [
        "Cloud Engineer",
        "AWS Cloud Architect (Associate)",
        "Cloud Operations Engineer",
        "Infrastructure Developer"
      ]
    }
  };
})(window);
