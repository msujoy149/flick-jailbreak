# Capability Registry

**Registry version:** 1.0 · **Project version:** 2.0.0

This is the source of truth for capability scope and lifecycle. Registry presence means required/planned, not automatically implemented.

## Lifecycle states

`PROPOSED` · `SPECIFIED` · `IMPLEMENTED` · `VERIFIED` · `DEPRECATED` (with approved successor and migration). The initial repository commit does not implement a runtime skill engine; skills begin as `PROPOSED` until their real contracts and tests exist.

## Immutable foundation skills

| ID | Name | Required capability areas | Initial status |
|---|---|---|---|
| FSK-001 | Software Engineering | Software Architecture; Code Intelligence; Refactoring | PROPOSED |
| FSK-002 | Web Engineering | Frontend; Backend; Responsive Design; Accessibility | PROPOSED |
| FSK-003 | API Intelligence | API Documentation; Authorized Endpoint Analysis; API Testing | PROPOSED |
| FSK-004 | Web Intelligence | Technology Fingerprinting; Browser Inspection; Web Reconnaissance | PROPOSED |
| FSK-005 | Reverse Engineering | Static Analysis; Dynamic Analysis; Binary & Dependency Analysis | PROPOSED |
| FSK-006 | Android Engineering | APK Inspection; Manifest Analysis; App Customization | PROPOSED |
| FSK-007 | Cybersecurity | Threat Modeling; Secure Code Review; Vulnerability Assessment | PROPOSED |
| FSK-008 | Security Operations | Incident Response; Digital Forensics; Malware Analysis | PROPOSED |
| FSK-009 | Testing Engineering | Test Generation; Regression; E2E; Performance Testing | PROPOSED |
| FSK-010 | Database Engineering | Schema Design; Database Migration; Query Optimization | PROPOSED |
| FSK-011 | Cloud & DevOps | CI/CD; Infrastructure; Containers; Deployment | PROPOSED |
| FSK-012 | AI Engineering | Agent Development; Multi-Agent Orchestration; MCP | PROPOSED |
| FSK-013 | Research Intelligence | Technical Research; Source Verification; Knowledge Base | PROPOSED |
| FSK-014 | Creative Engineering | Visual Design; Image Generation; Video & Audio Workflows | PROPOSED |
| FSK-015 | Automation | Browser Automation; Workflow Automation; File Operations | PROPOSED |
| FSK-016 | Documentation | Technical Documentation; API References; Architecture Diagrams | PROPOSED |
| FSK-017 | Release Engineering | Versioning; Packaging; Compatibility; Rollback | PROPOSED |
| FSK-018 | Data Intelligence | Data Analysis; Log Analysis; Structured Data Processing | PROPOSED |
| FSK-019 | Localization | Multilingual UI; Translation and Language Validation | PROPOSED |

## Additional professional specialist skills

The initial planning proposal includes FSK-020 through FSK-079, subject to detailed contracts and acceptance criteria. This is an expandable planning set, not a hard cap.

| ID | Proposed skill | Scope |
|---|---|---|
| FSK-020 | System Architecture Engineering | Complex system architecture |
| FSK-021 | Distributed Systems Engineering | Distributed application design |
| FSK-022 | Microservices Engineering | Service boundaries and operations |
| FSK-023 | API Architecture Design | API structure and contracts |
| FSK-024 | Design Patterns Engineering | Reusable design patterns |
| FSK-025 | Legacy Code Modernization | Safe modernization |
| FSK-026 | Code Migration Engineering | Language/framework migration |
| FSK-027 | Software Maintainability | Long-term maintainability |
| FSK-028 | Progressive Web Apps | PWA architecture and validation |
| FSK-029 | Cross-Platform Development | Cross-platform applications |
| FSK-030 | Desktop Application Engineering | Desktop application development |
| FSK-031 | Mobile Application Engineering | Mobile application development |
| FSK-032 | UI Component Systems | Reusable interface components |
| FSK-033 | Design System Engineering | Tokens and design standards |
| FSK-034 | Web Performance Engineering | Web performance optimization |
| FSK-035 | Browser Compatibility Engineering | Browser matrix validation |
| FSK-036 | HTTP Protocol Analysis | HTTP behavior and diagnostics |
| FSK-037 | WebSocket Engineering | Real-time communication |
| FSK-038 | GraphQL Engineering | GraphQL services and clients |
| FSK-039 | gRPC Engineering | RPC contracts and services |
| FSK-040 | OAuth & Identity Engineering | Identity and authorization flows |
| FSK-041 | API Gateway Engineering | Routing and gateway policy |
| FSK-042 | API Contract Testing | Consumer/provider contracts |
| FSK-043 | Webhook Engineering | Reliable event delivery |
| FSK-044 | Penetration Testing Engineering | Authorized penetration tests |
| FSK-045 | Web Application Security | Web app security assessment |
| FSK-046 | Network Security Engineering | Defensive network security |
| FSK-047 | Cloud Security Engineering | Cloud configuration security |
| FSK-048 | Identity & Access Security | IAM review |
| FSK-049 | Application Security Testing | SAST, DAST, IAST |
| FSK-050 | Security Architecture | Secure system design |
| FSK-051 | Vulnerability Management | Triage and remediation |
| FSK-052 | Binary Analysis Engineering | Authorized binary analysis |
| FSK-053 | Firmware Analysis | Authorized firmware research |
| FSK-054 | Protocol Reverse Engineering | Authorized protocol analysis |
| FSK-055 | Application Behavior Analysis | Runtime/application behavior |
| FSK-056 | Runtime Instrumentation | Authorized instrumentation |
| FSK-057 | Software Compatibility Analysis | Compatibility analysis |
| FSK-058 | Digital Artifact Analysis | Digital artifact inspection |
| FSK-059 | Software Reimplementation | Clean-room reimplementation |
| FSK-060 | Property-Based Testing | Property validation |
| FSK-061 | Mutation Testing | Test suite effectiveness |
| FSK-062 | Fuzz Testing | Robustness and parser testing |
| FSK-063 | Chaos Engineering | Resilience experiments |
| FSK-064 | Load & Stress Testing | Capacity validation |
| FSK-065 | Reliability Engineering | Reliability measurement |
| FSK-066 | Test Environment Engineering | Reproducible test systems |
| FSK-067 | Release Acceptance Testing | Release readiness |
| FSK-068 | LLM Application Engineering | LLM-powered applications |
| FSK-069 | Prompt Evaluation Engineering | Prompt quality evaluation |
| FSK-070 | Retrieval-Augmented Generation | RAG systems |
| FSK-071 | Vector Database Engineering | Semantic retrieval stores |
| FSK-072 | AI Agent Evaluation | Agent reliability evaluation |
| FSK-073 | Agent Memory Engineering | Persistent agent context |
| FSK-074 | AI Workflow Engineering | Multi-step AI workflows |
| FSK-075 | Model Benchmark Engineering | Model capability benchmarks |
| FSK-076 | Site Reliability Engineering | Availability and SRE |
| FSK-077 | Infrastructure as Code | Reproducible infrastructure |
| FSK-078 | Observability Engineering | Logs, metrics, traces |
| FSK-079 | Disaster Recovery Engineering | Backup and recovery |

New skills may be added at FSK-080 and onward. Skill IDs are never reused. If scopes overlap, document composition or a migration while retaining traceability to all baseline requirements.

## Registry update rule

For every new skill, add: owner, version, inputs/outputs, tools, permission scopes, threat considerations, supported hosts, workflow, failure modes, tests, examples, changelog, and evidence. Do not mark `IMPLEMENTED` without working code; do not mark `VERIFIED` without passed acceptance evidence.
