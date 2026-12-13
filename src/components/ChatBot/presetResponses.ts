export const presetResponses: Record<string, { content: string; action?: string }> = {
  "Tell me about Jalaj's experience": {
    content: `💼 **Professional Experience**

Jalaj is a **Software Developer** with **{experience}** of professional experience building applications that run at scale.

**🏢 Sigma Staffing Solutions** — *Software Developer*
*January 2026 – Present*

Owns **ProcessPulse**, an HRMS serving **20+ clients and 10,000+ users**. Built its payroll engine end to end (salary structures, CTC calculator, IPSF tax declarations with TDS matching ClearTax), moved payroll runs and bulk jobs to background workers, and automated 15 recurring HR processes, including scheduled reports to stakeholders. Also launched **Job24**, a job portal built from scratch that onboarded 1,000+ candidates.

**🏢 Tech Mahindra** — *Associate Developer*
*February 2024 – December 2025*

Built a real-time AI interview service (FastAPI, WebSockets, LiveKit) running 50+ concurrent interviews in 10+ languages, two WhatsApp chatbots with RAG, and an LLM-powered hiring platform. Led a team of 4 and deployed 3+ apps to Azure and VPS.

**Key Areas of Work:**

🚀 **Python & FastAPI** - High-performance APIs and background workers

🗄️ **PostgreSQL & Redis** - Query tuning, caching and multi-tenant data

🏗️ **System Design** - Multi-tenant SaaS built to scale

🐧 **Cloud & DevOps** - AWS, Azure, Docker, Linux VPS and CI/CD

🤖 **Gen AI & Agentic AI** - LangGraph agents, RAG, voice AI and MCP`,
  },

  "What are his technical skills?": {
    content: `⚡ **Technical Skills**

**🔧 Languages & Frameworks**
Python • FastAPI • Next.js • REST APIs • ASP.NET Core

**🗄️ Databases**
PostgreSQL • Redis • MS SQL • MongoDB

**🏗️ System Design**
HLD • LLD • Microservices • Multi-tenancy

**🐧 Cloud & DevOps**
AWS (EC2, S3) • Azure • Docker • Linux (Ubuntu) • Git • CI/CD • Nginx

**🤖 AI**
LLMs • Generative AI • Agentic AI • RAG • MCP • Guardrails • LangChain • LangGraph`,
  },

  "Can I see his resume?": {
    content: `📄 **Resume**

Yes, of course! Click the button below to view Jalaj's complete resume with all his experience, skills, and achievements.`,
    action: "view-resume",
  },

  "Is he available for work?": {
    content: `✅ **Available for Work**

Yes! Jalaj is actively available for new opportunities and would love to hear from you.

Click the button below to get in touch and discuss potential collaborations.`,
    action: "contact",
  },

  "What are Jalaj's achievements?": {
    content: `🏆 **Key Achievements**

**📚 Published Research in IEEE Journal**
Published machine learning stress detection research in the prestigious IEEE journal (IIT Mandi).

[View Publication →](https://ieeexplore.ieee.org/abstract/document/10725040/keywords)

**⭐ Outstanding Performance Recognition**
Received **3 consecutive quarterly "Pat on the Back" awards** at Tech Mahindra, recognizing exceptional performance and dedication to excellence.

These achievements demonstrate his commitment to innovation, research, and delivering high-quality work consistently.`,
  },

  "What projects has Jalaj built?": {
    content: `🚀 **Projects Portfolio**

**In production at Sigma Staffing Solutions:**

📊 **ProcessPulse** — HRMS serving 20+ clients and 10,000+ users, with payroll, tax declarations and automated HR workflows.

💼 **Job24** — job portal built from scratch, onboarding 1,000+ candidates.

**Personal AI projects:**

📞 **CareRing** — AI voice receptionist for hospitals that books, cancels and looks up appointments in English, Hindi and Hinglish.

🎙️ **HireVoice** — AI hiring-assessment platform that generates tests, runs live voice interviews and grades candidates.

**Plus personal projects** across AI/RAG systems, games and web apps.

Click the button below to explore the full list with live links!`,
    action: "projects",
  },
};
