(function (window) {
  "use strict";

  window.ROHIL_ROADMAP_COURSE_DATA = {
    "slug": "cyber-security",
    "courseName": "Cyber Security",
    "title": "Cyber Security Roadmap",
    "subtitle": "Learn Network Defense, Ethical Hacking, OWASP Web Security, SOC Monitoring, SIEM, and Cloud Security.",
    "heroIcon": "fa-solid fa-shield-halved",
    "bannerImage": "courses_banner_images/cyber_security_fundamentals.webp",
    "bannerAlt": "Cyber Security Roadmap banner depicting ethical hacking, security monitoring, and network protection",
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
        "label": "Ethical Hacking · OWASP · SOC"
      },
      {
        "icon": "fas fa-briefcase",
        "label": "Security Career Prep"
      }
    ],
    "stages": [
      {
        "stage": 1,
        "shortTitle": "Networking & OS Administration",
        "stageHeading": "STAGE 1: NETWORKING & OS ADMINISTRATION",
        "phase": "Beginner",
        "stageIcon": "fa-solid fa-network-wired",
        "description": "Master TCP/IP networking, DNS, HTTP, subnetting, Windows permissions, and Linux terminal fluency.",
        "techIcons": [
          {
            "name": "TCP/IP & DNS",
            "icon": "fa-solid fa-network-wired"
          },
          {
            "name": "Linux Kali",
            "icon": "fa-brands fa-linux"
          },
          {
            "name": "Wireshark",
            "icon": "fa-solid fa-magnifying-glass"
          }
        ],
        "skills": [
          "Inspecting TCP/IP handshakes, DNS, and HTTP traffic in Wireshark",
          "Managing Linux file permissions, systemd services, and firewall rules cleanly",
          "Auditing Windows services, Registry entries, and Event Viewer logs"
        ],
        "projects": [
          {
            "title": "Wireshark Packet Capture & Linux Hardening Lab",
            "summary": "Analyze captured suspicious DNS/HTTP packets and apply a documented Linux SSH/firewall hardening checklist."
          }
        ],
        "topics": [
          {
            "title": "Networking Protocols & Packet Analysis",
            "subtopics": [
              "OSI vs TCP/IP layers, IPv4 subnetting, ARP, DNS, DHCP, and NAT",
              "Inspecting TCP handshakes, HTTP, and SSH traffic in Wireshark",
              "Well-known service ports and firewall filtering basics"
            ]
          },
          {
            "title": "Linux & Windows Security Internals",
            "subtopics": [
              "Linux permissions (chmod/chown), users, sudoers, and systemd logs",
              "Bash scripting for log inspection and automation",
              "Windows Active Directory and Registry essentials"
            ]
          }
        ]
      },
      {
        "stage": 2,
        "shortTitle": "Security Core & Threat Landscape",
        "stageHeading": "STAGE 2: SECURITY CORE & THREAT LANDSCAPE",
        "phase": "Fundamentals",
        "stageIcon": "fa-solid fa-shield-halved",
        "description": "Understand CIA Triad governance, attack surfaces, malware categories, and social engineering defenses.",
        "techIcons": [
          {
            "name": "CIA Triad",
            "icon": "fa-solid fa-shield-halved"
          },
          {
            "name": "IAM / MFA",
            "icon": "fa-solid fa-key"
          },
          {
            "name": "Threat Intel",
            "icon": "fa-solid fa-bug"
          }
        ],
        "skills": [
          "Applying CIA Triad, least privilege, and risk threat modeling",
          "Configuring MFA, password policies, and Role-Based Access Controls",
          "Analyzing phishing, malware delivery, and MITRE ATT&CK vectors"
        ],
        "projects": [
          {
            "title": "Threat Model & Access Control Policy Audit",
            "summary": "Draft a threat matrix mapping web/office attack vectors to preventive IAM and MFA controls."
          }
        ],
        "topics": [
          {
            "title": "Security Principles & Risk Assessment",
            "subtopics": [
              "Confidentiality, Integrity, Availability, and Zero Trust architecture",
              "Authentication, MFA, SSO, and Least Privilege access controls",
              "Vulnerability vs Threat vs Risk and CVSS scoring"
            ]
          },
          {
            "title": "Malware & Social Engineering Vectors",
            "subtopics": [
              "Ransomware, Trojans, worms, phishing, and credential stuffing",
              "Phishing defense, DMARC/SPF/DKIM concepts, and endpoint EDR basics"
            ]
          }
        ]
      },
      {
        "stage": 3,
        "shortTitle": "Cryptography & Network Defense",
        "stageHeading": "STAGE 3: CRYPTOGRAPHY & NETWORK DEFENSE",
        "phase": "Intermediate",
        "stageIcon": "fa-solid fa-lock",
        "description": "Apply symmetric/asymmetric encryption, PKI certificates, VPN tunnels, and firewall/IDS perimeter rules.",
        "techIcons": [
          {
            "name": "AES / RSA / TLS",
            "icon": "fa-solid fa-lock"
          },
          {
            "name": "Firewalls & VPN",
            "icon": "fa-solid fa-shield"
          },
          {
            "name": "PKI Certs",
            "icon": "fa-solid fa-certificate"
          }
        ],
        "skills": [
          "Understanding symmetric/asymmetric ciphers, hashing, and TLS/PKI chains",
          "Configuring stateful firewall rules, VPN tunnels, and NAT boundaries",
          "Writing and tuning Suricata/Snort IDS detection signatures"
        ],
        "projects": [
          {
            "title": "TLS PKI & IDS Rule Detection Lab",
            "summary": "Verify TLS certificate chains cleanly and write custom IDS alert rules catching port scans."
          }
        ],
        "topics": [
          {
            "title": "Applied Cryptography & PKI",
            "subtopics": [
              "Symmetric AES vs Asymmetric RSA/ECC key exchange",
              "Hashing (SHA-256), salted passwords (Argon2/Bcrypt), and HMAC",
              "HTTPS/TLS 1.3 handshake and SSL certificate authorities"
            ]
          },
          {
            "title": "Perimeter Firewalls, VPNs & IDS/IPS",
            "subtopics": [
              "Stateful packet rules, DMZ network segmentation, and WireGuard/IPsec VPNs",
              "Signature vs anomaly detection using Suricata / Snort"
            ]
          }
        ]
      },
      {
        "stage": 4,
        "shortTitle": "Web Application Security (OWASP Top 10)",
        "stageHeading": "STAGE 4: WEB APPLICATION SECURITY (OWASP TOP 10)",
        "phase": "Intermediate",
        "stageIcon": "fa-solid fa-globe",
        "description": "Test and remediate critical web vulnerabilities cleanly with Burp Suite against OWASP benchmarks.",
        "techIcons": [
          {
            "name": "OWASP Top 10",
            "icon": "fa-solid fa-triangle-exclamation"
          },
          {
            "name": "Burp Suite",
            "icon": "fa-solid fa-spider"
          },
          {
            "name": "API Security",
            "icon": "fa-solid fa-code"
          }
        ],
        "skills": [
          "Testing OWASP Top 10 flaws including SQLi, XSS, SSRF, and Broken Access Control",
          "Intercepting, tampering, and replaying HTTP traffic with Burp Suite",
          "Testing REST API authentication and JWT validation flaws safely"
        ],
        "projects": [
          {
            "title": "OWASP Juice Shop / DVWA Audit Lab",
            "summary": "Identify, document, and write remediation fixes for OWASP Top 10 vulnerabilities using Burp Suite."
          }
        ],
        "topics": [
          {
            "title": "Injection, XSS & Access Control Flaws",
            "subtopics": [
              "SQL Injection, Command Injection, and parameterized query fixes",
              "Reflected, Stored, and DOM Cross-Site Scripting (XSS) + CSP",
              "Broken Access Control (IDOR), CSRF, and SSRF attacks"
            ]
          },
          {
            "title": "Proxy Testing with Burp Suite",
            "subtopics": [
              "Intercepting HTTP/API traffic, Repeater, and Intruder basics",
              "JWT signature tampering and session security testing"
            ]
          }
        ]
      },
      {
        "stage": 5,
        "shortTitle": "Ethical Hacking & Penetration Testing",
        "stageHeading": "STAGE 5: ETHICAL HACKING & PENETRATION TESTING",
        "phase": "Advanced",
        "stageIcon": "fa-solid fa-user-secret",
        "description": "Execute authorized pentest methodologies from reconnaissance and Nmap scanning to exploitation and reporting.",
        "techIcons": [
          {
            "name": "Nmap",
            "icon": "fa-solid fa-crosshairs"
          },
          {
            "name": "Metasploit",
            "icon": "fa-solid fa-terminal"
          },
          {
            "name": "Pentest Report",
            "icon": "fa-solid fa-file-shield"
          }
        ],
        "skills": [
          "Performing authorized Nmap enumeration and service fingerprinting",
          "Validating exploitable vulnerabilities responsibly inside isolated labs",
          "Writing executive and developer-friendly penetration test reports"
        ],
        "projects": [
          {
            "title": "Lab Network Pentest & Remediation Report",
            "summary": "Conduct authorized lab enumeration, document CVSS severity findings, and map clear patches."
          }
        ],
        "topics": [
          {
            "title": "Reconnaissance, Scanning & Enumeration",
            "subtopics": [
              "Passive OSINT footprinting, subdomains, and metadata leaks",
              "Port/service fingerprinting and NSE scripts with Nmap",
              "Enumerating SMB, SSH, and web directories safely"
            ]
          },
          {
            "title": "Vulnerability Exploitation & Reporting",
            "subtopics": [
              "Testing CVEs responsibly inside isolated virtual lab environments",
              "Linux/Windows privilege escalation paths",
              "Writing clear executive + technical remediation pentest reports"
            ]
          }
        ]
      },
      {
        "stage": 6,
        "shortTitle": "SOC Operations, SIEM & Incident Response",
        "stageHeading": "STAGE 6: SOC OPERATIONS, SIEM & INCIDENT RESPONSE",
        "phase": "Advanced",
        "stageIcon": "fa-solid fa-eye",
        "description": "Monitor enterprise telemetry in SIEM dashboards, triage real security alerts, and execute containment playbooks.",
        "techIcons": [
          {
            "name": "SIEM (Splunk/Wazuh)",
            "icon": "fa-solid fa-chart-area"
          },
          {
            "name": "SOC Triage",
            "icon": "fa-solid fa-bell"
          },
          {
            "name": "IR Playbooks",
            "icon": "fa-solid fa-kit-medical"
          }
        ],
        "skills": [
          "Writing log correlation rules in SIEM tools (Splunk / Wazuh)",
          "Triaging SOC alerts cleanly and distinguishing true vs false positives",
          "Executing Incident Response containment and forensic preservation steps"
        ],
        "projects": [
          {
            "title": "SIEM Brute-Force & Malware Triage Playbook",
            "summary": "Correlate auth and endpoint logs in a SIEM dashboard and author a step-by-step IR playbook."
          }
        ],
        "topics": [
          {
            "title": "Log Correlation & SIEM Alerting",
            "subtopics": [
              "Ingesting firewall, auth, and Windows Event logs into Wazuh/Splunk",
              "Detecting brute force, suspicious PowerShell, and lateral movement",
              "Mapping detections to MITRE ATT&CK techniques"
            ]
          },
          {
            "title": "Incident Response Lifecycle",
            "subtopics": [
              "Preparation, Detection, Containment, Eradication, and Recovery",
              "Basic memory & disk forensics artifact triage"
            ]
          }
        ]
      },
      {
        "stage": 7,
        "shortTitle": "Cloud Security & DevSecOps",
        "stageHeading": "STAGE 7: CLOUD SECURITY & DEVSECOPS",
        "phase": "Practical Skills",
        "stageIcon": "fa-solid fa-cloud",
        "description": "Harden cloud IAM policies, storage buckets, and integrate automated security scans inside CI/CD pipelines.",
        "techIcons": [
          {
            "name": "Cloud IAM",
            "icon": "fa-solid fa-cloud"
          },
          {
            "name": "SAST / DAST",
            "icon": "fa-solid fa-infinity"
          },
          {
            "name": "Container Sec",
            "icon": "fa-brands fa-docker"
          }
        ],
        "skills": [
          "Eliminating overly permissive AWS/cloud IAM policies cleanly",
          "Integrating SAST, DAST, and secret scanning into CI/CD pipelines",
          "Hardening Dockerfiles and scanning container images for CVEs"
        ],
        "projects": [
          {
            "title": "DevSecOps Automated Pipeline Hardening",
            "summary": "Configure automated dependency, container Trivy, and secret checks inside a GitHub Actions workflow."
          }
        ],
        "topics": [
          {
            "title": "Cloud Hardening & Least Privilege",
            "subtopics": [
              "Auditing overly permissive IAM roles and public S3 buckets",
              "Enabling CloudTrail audit logs and VPC security groups"
            ]
          },
          {
            "title": "CI/CD DevSecOps Checks",
            "subtopics": [
              "Secret scanning, dependency CVEs, SAST, and Docker image scans (Trivy)"
            ]
          }
        ]
      },
      {
        "stage": 8,
        "shortTitle": "Security Labs Portfolio & Career Prep",
        "stageHeading": "STAGE 8: SECURITY LABS PORTFOLIO & CAREER PREP",
        "phase": "Career Ready",
        "stageIcon": "fa-solid fa-briefcase",
        "description": "Document realistic TryHackMe/Home-Lab assessments and prepare confidently for SOC Analyst and Pentest interviews.",
        "techIcons": [
          {
            "name": "Lab Audits",
            "icon": "fa-solid fa-laptop-code"
          },
          {
            "name": "IR Playbook",
            "icon": "fa-solid fa-file-lines"
          },
          {
            "name": "Interviews",
            "icon": "fa-solid fa-user-tie"
          }
        ],
        "skills": [
          "Performing defensive monitoring alongside ethical vulnerability validation",
          "Documenting clear risk impact and remediation paths for engineers",
          "Handling SOC L1/L2, AppSec, and Junior Pentester technical interviews"
        ],
        "projects": [
          {
            "title": "OWASP Audit Report & SOC Triage Lab",
            "summary": "Comprehensive security portfolio combining a full web vulnerability report and SIEM incident detection rules."
          },
          {
            "title": "Cloud Hardening & DevSecOps Case Study",
            "summary": "End-to-end hardened cloud app architecture with least-privilege IAM and automated CI security gates."
          }
        ],
        "topics": [
          {
            "title": "OWASP Audit Report & SOC Triage Lab",
            "subtopics": [
              "Full vulnerability report on OWASP Juice Shop / DVWA lab targets",
              "Simulated phishing/brute-force detection rule + incident report",
              "Documented GitHub security write-ups safely"
            ]
          },
          {
            "title": "Cyber Security Interview Readiness",
            "subtopics": [
              "Network protocols, OWASP fixes, SIEM triage, and TLS handshake questions",
              "Scenario-based SOC alert response walkthroughs",
              "Entry-level Security+ / SOC certification guidance"
            ]
          }
        ]
      }
    ],
    "finalOutcome": {
      "title": "Defensive & Ethical Cyber Security Practitioner",
      "summary": "Learners can inspect network traffic, harden OS and cloud infrastructure, identify OWASP web vulnerabilities responsibly, triage SIEM alerts, and automate DevSecOps checks.",
      "capabilities": [
        "Analyze network protocols and packet captures with Wireshark and secure Linux/Windows hosts",
        "Audit web and API applications against OWASP Top 10 risks using Burp Suite",
        "Perform authorized vulnerability scanning, SIEM log correlation, and SOC incident triage",
        "Apply least-privilege cloud IAM controls and integrate SAST/DAST/container security in CI/CD"
      ],
      "careerRoles": [
        "SOC Analyst",
        "Junior Penetration Tester",
        "Application Security Analyst",
        "Cyber Security Engineer"
      ]
    }
  };
})(window);
