# 🦐 GherGuard Network

### Waterway-Aware Biosecurity & Intelligent Farm Surveillance for Shrimp Aquaculture

\<p align="center">   \<strong>From individual pond observations to connected farm biosecurity.\</strong> \</p>

\<p align="center">   \<a href="[https://gherguard-network.pages.dev/](https://gherguard-network.pages.dev/)">     \<img src="[https://img.shields.io/badge/LIVE_DEMO-Visit_GherGuard-176B50?style=for-the-badge&logo=cloudflare&logoColor=white](https://img.shields.io/badge/LIVE_DEMO-Visit_GherGuard-176B50?style=for-the-badge\&logo=cloudflare\&logoColor=white)" alt="Live Demo">   \</a>   \<a href="[https://github.com/IsratJahan973/gherguard-network](https://github.com/IsratJahan973/gherguard-network)">     \<img src="[https://img.shields.io/badge/GITHUB-Source_Code-181717?style=for-the-badge&logo=github](https://img.shields.io/badge/GITHUB-Source_Code-181717?style=for-the-badge\&logo=github)" alt="GitHub Repository">   \</a> \</p>

\<p align="center">   \<img src="[https://img.shields.io/badge/Competition-Aethermind_2026-blue?style=flat-square](https://img.shields.io/badge/Competition-Aethermind_2026-blue?style=flat-square)">   \<img src="[https://img.shields.io/badge/Stage-Round_1_Prototype-success?style=flat-square](https://img.shields.io/badge/Stage-Round_1_Prototype-success?style=flat-square)">   \<img src="[https://img.shields.io/badge/Platform-Web_Application-0D9488?style=flat-square](https://img.shields.io/badge/Platform-Web_Application-0D9488?style=flat-square)">   \<img src="[https://img.shields.io/badge/Deployment-Cloudflare_Pages-F38020?style=flat-square&logo=cloudflare&logoColor=white](https://img.shields.io/badge/Deployment-Cloudflare_Pages-F38020?style=flat-square\&logo=cloudflare\&logoColor=white)">   \<img src="[https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black](https://img.shields.io/badge/React-19-61DAFB?style=flat-square\&logo=react\&logoColor=black)">   \<img src="[https://img.shields.io/badge/TypeScript-5.9-3178C6?style=flat-square&logo=typescript&logoColor=white](https://img.shields.io/badge/TypeScript-5.9-3178C6?style=flat-square\&logo=typescript\&logoColor=white)"> \</p>

---

## 🌱 1. Project Overview

**GherGuard Network** is a proposed intelligent biosecurity and farm-surveillance platform designed for shrimp aquaculture in Bangladesh.

Shrimp farming is an interconnected production system. Farms may share water sources, shrimp batches, equipment, and operational activities. Consequently, a health concern identified at one farm may require investigation of its relationships with other farms.

However, farm observations, pond water measurements, health records, and operational information are often fragmented. This makes it difficult to understand potential exposure pathways, investigate emerging concerns, and coordinate appropriate follow-up actions.

GherGuard addresses this challenge by bringing farm-level health observations, pond environmental monitoring, operational records, and farm-to-farm relationships into a unified digital platform.

Its central innovation is the **Waterway-Aware Exposure Graph (WAEG)**, which represents documented relationships between shrimp farms and helps users investigate potential biosecurity risks.

The project focuses on Bagda shrimp aquaculture (*Penaeus monodon*), with a proposed pilot context covering Khulna, Bagerhat, and Satkhira, Bangladesh.

## 🎯 2. Problem Statement

Shrimp farmers and aquaculture stakeholders face several interconnected challenges:

- **Delayed health investigation:** Unusual shrimp appearance or behaviour may not receive timely and structured assessment.
- **Fragmented farm information:** Pond readings, health observations, and operational records are maintained separately.
- **Limited visibility across farms:** Shared waterways, shrimp batches, and equipment can create potential exposure pathways that are difficult to trace.
- **Insufficient decision support:** Farmers may lack clear guidance about what to inspect or which records to verify after identifying a concern.
- **Disconnected follow-up:** Health observations, supporting evidence, monitoring alerts, and expert decisions are not always managed through a unified workflow.

GherGuard aims to address these challenges through connected farm intelligence and structured biosecurity investigation.

## 💡 3. Proposed Solution

GherGuard combines five complementary capabilities within one platform.

| Component                          | Purpose                                                                                                          |
| ---------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| 🦐 Shrimp Health Screening         | Provides a workflow for photograph-based shrimp health assessment and expert referral.                           |
| 💧 Pond Water Monitoring           | Tracks temperature, salinity, and dissolved oxygen measurements over time.                                       |
| 🌐 Connected Farm Network          | Represents relationships between farms through waterways, shrimp batches, equipment, and operational activities. |
| 🚨 Biosecurity Alerts              | Highlights farms and relationships requiring further investigation.                                              |
| 🩺 Expert Review & Recommendations | Organizes supporting evidence and provides structured follow-up actions.                                         |

The platform is designed to connect these capabilities rather than treat them as isolated tools.

A farmer's observation can become an incident that brings together screening information, pond conditions, farm relationships, supporting records, alerts, and expert review.

## 🔬 4. Core Innovation: Waterway-Aware Exposure Graph (WAEG)

The Waterway-Aware Exposure Graph is the central concept behind GherGuard.

Traditional farm monitoring often focuses on an individual pond or farm. GherGuard extends this perspective by examining documented relationships between multiple farms.

WAEG represents four types of farm connections:

| Connection type | Description                                                               |
| --------------- | ------------------------------------------------------------------------- |
| Waterway        | Shared water sources, intake points, and recorded water routes.           |
| Shrimp Batch    | Farms associated with the same post-larvae (PL) batch.                    |
| Equipment       | Farms that have recorded shared equipment or tools.                       |
| Farm Activity   | Connections identified through shared operational or maintenance records. |

### How WAEG works

1. Records identify relationships between farms.
2. The system represents these relationships in an interactive network.
3. Users inspect the recorded direction, event dates, evidence strength, and available biosecurity safeguards.
4. Relevant connections help identify which farms and records should receive further attention.
5. The platform provides investigation suggestions and connects relevant findings to alerts and expert review.

**Why is this important?**

Consider a situation where two shrimp farms use the same recorded water intake segment. If one farm reports an unusual observation, the relationship provides a reason to investigate the other farm's intake records and pond observations.

The relationship does not establish that disease has spread. Instead, it provides traceable evidence that can guide further investigation.

This evidence-oriented approach is the foundation of GherGuard's network-level biosecurity concept.

## ⚙️ 5. How the Platform Works

The platform demonstrates an integrated workflow consisting of the following stages.

### 5.1 Report a Pond Concern

Farmers can record an observation by selecting the farm, pond, observation time, and description.

The interface also supports local photograph selection, preview, replacement, and validation.

### 5.2 Shrimp Photo Screening

The screening workspace demonstrates how visual observations can be organized into screening scenarios.

The demonstration includes:

- Healthy sample
- Black Gill sample
- White Spot Syndrome Virus (WSSV) sample
- Combined Black Gill and WSSV sample
- Unclear photograph requiring expert review
- Photograph unsuitable for assessment

The intended future capability is to integrate a trained AI model for image-based shrimp health assessment.

### 5.3 Pond Water Check

The water monitoring workspace presents:

- Water temperature (°C)
- Salinity (ppt)
- Dissolved oxygen (mg/L)
- Previous measurement comparisons
- Reading history
- Contextual monitoring suggestions

### 5.4 Connected Farms

The connected farm workspace provides an interactive representation of five demonstration farms and six recorded relationships.

Users can explore different connection types, inspect individual farms, and examine supporting evidence.

### 5.5 Farm Records

This section organizes farm-level operational information, including shared intake records, waterway logs, shrimp stocking records, and equipment records.

### 5.6 Biosecurity Alerts

The alert workspace highlights farms requiring attention and explains the recorded evidence behind each alert.

It also communicates the suggested next action.

### 5.7 Expert Review

The expert workspace brings together the original observation, screening scenario, pond measurements, and supporting farm records.

An expert can review the evidence, complete a checklist, record notes, and mark a case as reviewed or request further follow-up.

The corresponding alert reflects the recorded review decision.

## 🧠 6. Recommendations and Decision Support

GherGuard is designed not only to display information but also to help users understand what to do next.

Its recommendation interface provides contextual investigation guidance based on recorded evidence.

Examples include:

- **Waterway connection:** Compare intake and outlet logs and verify the recorded water route.
- **Shared shrimp batch:** Check batch identifiers and stocking dates.
- **Shared equipment:** Verify equipment usage order and cleaning records.
- **Farm activities:** Compare maintenance dates and operational records.
- **Pond monitoring:** Identify how current measurements differ from previous readings.

These suggestions help organize the investigation process.

They are not substitutes for laboratory diagnosis, expert assessment, or validated aquaculture safety thresholds.

## 🖥️ 7. Live Application

The Phase 1 prototype is publicly accessible through Cloudflare Pages.

### Access the platform

| Workspace             | Direct link                                              |
| --------------------- | -------------------------------------------------------- |
| Connected Farms       | [Open](https://gherguard-network.pages.dev/)             |
| Report a Pond Concern | [Open](https://gherguard-network.pages.dev/report)       |
| Shrimp Photo Check    | [Open](https://gherguard-network.pages.dev/screening)    |
| Pond Water Check      | [Open](https://gherguard-network.pages.dev/ponds)        |
| Farm Records          | [Open](https://gherguard-network.pages.dev/passports)    |
| Alerts                | [Open](https://gherguard-network.pages.dev/alerts)       |
| Expert Review         | [Open](https://gherguard-network.pages.dev/verification) |

### Guided Demonstration

A guided demonstration is available to help evaluators understand the complete incident investigation workflow.

[**Launch the Guided Demo**](https://gherguard-network.pages.dev/report?incident=INC-01\&guided=1)

The demonstration follows a sample incident through:

1. Farmer observation
2. Sample photo screening
3. Pond condition assessment
4. Connected farm investigation
5. Supporting evidence inspection
6. Biosecurity alert
7. Expert review and decision

## 🛠️ 8. Technology Stack

The current Phase 1 application uses the following technologies.

| Technology       | Purpose                                          |
| ---------------- | ------------------------------------------------ |
| React 19         | Frontend component architecture                  |
| TypeScript       | Type safety and maintainable application logic   |
| Vite             | Development server and production build          |
| React Router     | Client-side routing and navigation               |
| CSS              | Responsive interface and visual styling          |
| SVG              | Interactive schematic farm network visualization |
| Lucide React     | Interface icons                                  |
| Cloudflare Pages | Public static application hosting                |
| Node.js          | Development, testing, and build environment      |

### Frontend Architecture

The current architecture is organized around a static React application.

```mermaid
flowchart TD
    A["GherGuard Web Application"] --> B["Farmer Workspace"]
    A --> C["Expert Workspace"]

    B --> D["Pond Concern Reporting"]
    B --> E["Shrimp Photo Preview"]
    B --> F["Pond Water Monitoring"]
    B --> G["Connected Farms"]

    G --> H["Waterway Relationships"]
    G --> I["Shrimp Batch Relationships"]
    G --> J["Equipment Relationships"]
    G --> K["Farm Activity Records"]

    D --> L["Incident Information"]
    E --> L
    F --> L
    G --> L

    L --> M["Biosecurity Alerts"]
    M --> C
    C --> N["Evidence Review"]
    N --> O["Review Decision and Follow-up"]
```

## 🚀 9. Running the Project Locally

Follow these instructions to run the frontend application on your computer.

### Prerequisites

- Node.js 24
- npm
- Git

### Step 1: Clone the repository

```bash
git clone https://github.com/IsratJahan973/gherguard-network.git
```

### Step 2: Navigate to the project directory

```bash
cd gherguard-network
```

### Step 3: Install dependencies

```bash
npm ci
```

### Step 4: Start the development server

```bash
npm run dev
```

Open the local URL displayed in your terminal.

### Step 5: Run verification checks

Run the following commands to verify the project:

```bash
npm test
npm run typecheck
npm run build
```

To preview the production build locally:

```bash
npm run preview
```

## ☁️ 10. Deployment

The application is deployed using Cloudflare Pages and connected to the GitHub repository.

**Live deployment:** [https://gherguard-network.pages.dev/](https://gherguard-network.pages.dev/)

### Build configuration

| Configuration         | Value           |
| --------------------- | --------------- |
| Framework             | Vite            |
| Root directory        | `/`             |
| Build command         | `npm run build` |
| Output directory      | `dist`          |
| Node.js version       | 24              |
| Environment variables | None required   |
| Cloudflare bindings   | None required   |

The application is a static frontend deployment and does not currently require a separate runtime backend.

## ⚠️ 11. Current Prototype Scope and Limitations

Transparency about the current implementation is important.

The publicly deployed Round 1 application is a functional frontend demonstration. It uses synthetic demonstration data to illustrate the proposed workflows.

The following distinctions should be noted:

| Capability                               | Current implementation                    |
| ---------------------------------------- | ----------------------------------------- |
| Farmer reporting interface               | Implemented                               |
| Local photograph preview and validation  | Implemented                               |
| Live AI disease classification           | Not integrated                            |
| Prerecorded screening scenarios          | Implemented                               |
| Pond water monitoring interface          | Implemented using synthetic readings      |
| Connected farm graph                     | Implemented using synthetic relationships |
| Evidence-based investigation suggestions | Implemented                               |
| Biosecurity alerts                       | Implemented using demonstration records   |
| Expert review workflow                   | Implemented                               |
| Browser-session review state             | Implemented                               |
| Persistent cloud database                | Not integrated                            |
| Authenticated image storage              | Not integrated                            |

**Important implementation notes:**

- Selecting a local photograph only displays its preview. It is not submitted to an AI model.
- Screening outputs are prerecorded scenarios and are independent of uploaded photographs.
- All demonstration farms, measurements, observations, relationships, and decisions are synthetic.
- Visitor-created reporting and review information is session-based rather than stored in a permanent backend.
- No expert-approved pond water thresholds are configured.
- Farm relationships and review priorities indicate investigation relevance, not confirmed infection or disease transmission.

These limitations define the scope of the current academic prototype and should not be confused with the intended capabilities of the complete system.

## 🔭 12. Future Development

Future development will focus on transforming the frontend prototype into a fully integrated intelligent biosecurity platform.

Planned development areas include:

**1. AI-Based Shrimp Health Assessment**

- Integration of a trained computer vision model.
- Automated shrimp image assessment.
- Model confidence and uncertainty handling.
- Referral of unclear cases for expert assessment.

**2. Backend and Database Integration**

- Secure authentication and role-based access.
- Persistent farm, pond, and incident records.
- Durable storage of expert decisions and monitoring history.

**3. Secure Image Management**

- Authenticated photograph uploads.
- Private image storage.
- Controlled access to submitted observations.

**4. Advanced Farm Network Intelligence**

- Expanded farm relationship mapping.
- Improved exposure-pathway investigation.
- Integration of verified operational records.

**5. Enhanced Decision Support**

- Expert-validated pond water thresholds.
- Improved monitoring recommendations.
- More comprehensive investigation and follow-up workflows.

These developments will be implemented and evaluated as the project progresses beyond the current frontend-only phase.

## 👥 13. Team

### Team UnderLine

Developed for **Aethermind 2026 – Round 1**.

| Member | Name          |
| ------ | ------------- |
| 1      | Israt Jahan   |
| 2      | Hafsa Rezwona |
| 3      | Lamisa Anjum  |

**Institution:** [Add institution name]

**Team:** UnderLine

**Project:** GherGuard Network

## 📚 14. Project Resources

| Resource              | Link                                                                                                                                   |
| --------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| Live Application      | [GherGuard Network](https://gherguard-network.pages.dev/)                                                                              |
| GitHub Repository     | [Source Code](https://github.com/IsratJahan973/gherguard-network)                                                                      |
| Development Branch    | [Final Visual Redesign](https://github.com/IsratJahan973/gherguard-network/tree/codex/final-visual-redesign)                           |
| Project Documentation | [Final Submission Notes](https://github.com/IsratJahan973/gherguard-network/blob/codex/final-visual-redesign/docs/final-submission.md) |
| Guided Demonstration  | [Launch Guided Demo](https://gherguard-network.pages.dev/report?incident=INC-01\&guided=1)                                             |

---

\<p align="center">
&#x20; \<strong>GherGuard Network\</strong>
&#x20; \<br>
&#x20; Connecting Shrimp Farms Through Intelligent Biosecurity.
&#x20; \<br>\<br>
&#x20; \<em>Developed by Team UnderLine · Aethermind 2026\</em>
&#x20; \<br>\<br>
&#x20; \<a href="[https://gherguard-network.pages.dev/](https://gherguard-network.pages.dev/)">Live Demo\</a>
&#x20; \&nbsp; · \&nbsp;
&#x20; \<a href="[https://github.com/IsratJahan973/gherguard-network](https://github.com/IsratJahan973/gherguard-network)">GitHub\</a>
\</p>
