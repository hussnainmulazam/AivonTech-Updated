"""Idempotent initial data seeding for open career positions."""

import logging

from sqlmodel import Session, select

from app.models.careers import JobPosting

logger = logging.getLogger(__name__)

DEFAULT_JOBS: list[dict] = [
    {
        "title": "Lead AI Engineer",
        "department": "Engineering",
        "location": "Remote",
        "employment_type": "Full-Time",
        "description": "Drive the architecture of our core LLM integration systems and scalable machine learning infrastructure.",
        "requirements": [
            "5+ years of experience in Software Engineering, with a focus on AI/ML.",
            "Deep expertise in Python, PyTorch, or TensorFlow.",
            "Experience optimizing, fine-tuning, and deploying Large Language Models (LLMs) in production.",
            "Strong understanding of vector databases, embeddings, and RAG architectures.",
        ],
        "responsibilities": [
            "Lead the design and development of advanced agentic autonomous systems.",
            "Collaborate with the Product team to integrate intelligent features into our core SaaS platforms.",
            "Mentor and guide junior engineers in best practices for AI deployment.",
            "Ensure robust scalability, low-latency inferencing, and high availability of model endpoints.",
        ],
    },
    {
        "title": "Senior Full Stack App Developer",
        "department": "Engineering",
        "location": "Remote (EU/US)",
        "employment_type": "Full-Time",
        "description": "Build robust, high-performance web applications using Next.js, React, and Python microservices.",
        "requirements": [
            "5+ years of experience building modern, full-stack web applications.",
            "Deep expertise in Next.js (App Router), React, and TypeScript.",
            "Strong experience developing and integrating robust RESTful and GraphQL APIs.",
            "Familiarity with Tailwind CSS, Framer Motion, and Aceternity UI frameworks.",
        ],
        "responsibilities": [
            "Develop end-to-end features for large scale enterprise software systems.",
            "Ensure extreme pixel-perfection and high-fidelity animations on client-side interfaces.",
            "Architect and optimize high-throughput server backends.",
            "Review code, participate in sprint planning, and drive engineering excellence.",
        ],
    },
    {
        "title": "Product Designer (UI/UX)",
        "department": "Design",
        "location": "Onsite / Hybrid",
        "employment_type": "Full-Time",
        "description": "Craft beautiful, intuitive SaaS interfaces and highly engaging interactive user journeys.",
        "requirements": [
            "4+ years of experience designing complex web apps and B2B SaaS platforms.",
            "Incredible portfolio demonstrating high-end visual design and interaction details.",
            "Expertise in Figma, including components, variants, and auto-layout manipulation.",
            "Strong understanding of CSS capabilities and modern web constraints.",
        ],
        "responsibilities": [
            "Translate highly technical workflows into smooth, beautiful, frictionless user experiences.",
            "Collaborate seamlessly with frontend engineers to bring your designs to life.",
            "Build and maintain a scalable design system for enterprise application tiers.",
            "Conduct user research and iterate relentlessly based on product analytics.",
        ],
    },
    {
        "title": "DevOps & Cloud Architect",
        "department": "Infrastructure",
        "location": "Remote",
        "employment_type": "Full-Time",
        "description": "Design and maintain highly secure, resilient cloud environments spanning AWS and GCP.",
        "requirements": [
            "6+ years experience managing highly complex cloud environments (AWS/GCP/Azure).",
            "Expertise in Kubernetes (EKS/GKE), Docker, and container orchestration.",
            "Strong background in Terraform, Pulumi, or other Infrastructure as Code paradigms.",
            "Excellent scripting capabilities (Python, Bash, or Go).",
        ],
        "responsibilities": [
            "Design zero-downtime deployment pipelines for microservice arrays.",
            "Ensure robust cybersecurity, IAM policies, and infrastructure hardening.",
            "Monitor global system health and optimize enterprise-tier compute spending.",
            "Respond to infrastructure incidents and create foolproof auto-recovery systems.",
        ],
    },
    {
        "title": "Software Engineering Intern",
        "department": "Engineering",
        "location": "Remote",
        "employment_type": "Internship",
        "description": "Join us this summer to contribute to real-world impactful enterprise applications and scale.",
        "requirements": [
            "Currently pursuing a BS/MS in Computer Science or a related technical field.",
            "Strong understanding of fundamental computer science concepts (Data Structures, Algorithms).",
            "Familiarity with React or Node.js through personal or academic projects.",
            "High agency and an intense passion for learning modern technologies quickly.",
        ],
        "responsibilities": [
            "Write, test, and deploy code for active internal products or client-facing features.",
            "Work closely with a dedicated mentor to improve architecture skills.",
            "Participate actively in code reviews and agile rituals.",
            "Deliver an end-to-end capstone project by the end of your internship.",
        ],
    },
]


def seed_initial_jobs(session: Session) -> int:
    """Insert default JobPosting records only if the table is empty."""
    existing = session.exec(select(JobPosting.id).limit(1)).first()
    if existing is not None:
        return 0

    for item in DEFAULT_JOBS:
        row = {
            "company": "AivonTech",
            "category": item["department"],
            "status": "active",
            "is_active": True,
            **item,
        }
        session.add(JobPosting(**row))
    session.commit()
    logger.info("Seeded %d initial job postings.", len(DEFAULT_JOBS))
    return len(DEFAULT_JOBS)
