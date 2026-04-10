import type { ResumeKey } from "./types";

export interface ResumeProfile {
  label: string;
  summary: string;
  strengths: string[];
  bestFor: string[];
}

export const resumes: Record<ResumeKey, ResumeProfile> = {
  v1_global: {
    label: "Senior SE + Tech Lead (Broad)",
    summary: `Senior Software Engineer and Technical Lead with 14+ years.
Specializes in React/Next.js, TypeScript, cloud-native systems (AWS, GCP, Azure),
leading cross-functional teams up to 10 engineers. Led frontend modernization for
50,000-user PETRONAS internal platform (Fortune 500), delivering 70-90% performance gains.
Strong on business impact, delivery excellence, mentoring engineers.`,
    strengths: [
      "Broad full-stack leadership",
      "Enterprise-scale delivery",
      "Team leadership up to 10 engineers",
      "Cloud-native architecture (AWS, GCP, Azure)",
      "PETRONAS Fortune 500 brand recognition",
    ],
    bestFor: [
      "Engineering Manager",
      "Tech Lead",
      "Full Stack Lead",
      "Head of Engineering",
    ],
  },

  v2_global: {
    label: "Systems / Cross-Platform Specialist",
    summary: `Senior Software Engineer and Technical Lead specializing in TypeScript, React,
and local-first architectures. Deep experience optimizing rendering pipelines, memory usage,
and offline-capable applications serving tens of thousands of users. Works at the UI-platform
boundary, collaborating across backend, infrastructure, and security teams.`,
    strengths: [
      "Local-first and offline-capable architecture",
      "Cross-platform systems design",
      "UI-platform boundary work",
      "Rendering pipeline optimization",
      "Modular SDK design",
    ],
    bestFor: [
      "Staff Engineer",
      "Platform Engineer",
      "Senior Frontend Engineer (systems-heavy)",
      "SDK Engineer",
    ],
  },

  v3_global: {
    label: "Performance / Architecture Specialist",
    summary: `Senior Frontend Engineer with 14+ years building scalable React and TypeScript
applications across enterprise and SaaS platforms. Led modernization of a 50,000+ user platform
delivering 70-90% performance improvements through frontend architecture redesign, component
system standardization, and rendering optimization. Expert in CI/CD, testing workflows, and
developer experience in distributed teams.`,
    strengths: [
      "Frontend performance optimization (Lighthouse, rendering, hydration)",
      "Component system architecture",
      "Developer experience (DX) and CI/CD",
      "React/Next.js/TypeScript expert",
      "Distributed team experience (US, EU, ASEAN)",
    ],
    bestFor: [
      "Senior Frontend Engineer",
      "Frontend Architect",
      "Staff Frontend Engineer",
      "Principal Engineer",
    ],
  },
};

export const candidateProfile = {
  name: "Freddilly Ajani",
  location: "Malaysia",
  experience: "14+ years",
  currentLevel: "Senior Software Engineer / Technical Lead",
  targetRoles: [
    "Senior Frontend Engineer",
    "Technical Lead",
    "Engineering Lead",
    "Staff Engineer",
    "Engineering Manager",
  ],
  targetLocations: [
    "Remote (global)",
    "Malaysia",
    "Southeast Asia",
    "US remote",
    "EU remote",
  ],
  coreSkills: [
    "React",
    "Next.js",
    "TypeScript",
    "Node.js",
    "AWS",
    "GCP",
    "Azure",
    "System Architecture",
    "Micro-frontends",
    "CI/CD",
    "Performance Optimization",
    "Team Leadership",
  ],
  notInterestedIn: [
    "Junior roles",
    "Pure QA roles",
    "Non-technical management only",
    "Internships",
  ],
};
