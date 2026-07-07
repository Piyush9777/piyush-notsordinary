# CivicMind AI - Citizen Companion

CivicMind AI is a state-of-the-art citizen portal designed to streamline access to government services, enable reporting and tracking of civic issues, recommend public schemes, and provide step-by-step document guidance.

Featuring a beautiful, premium **Glassmorphism Dark Mode UI** with vibrant neon gradients, smooth navigation, and a simulated real-time streaming AI chatbot.

## Core Features

- **Dashboard**: High-level summary of active issue reports, matched schemes, quick actions, and recent civic alerts.
- **AI Assistant Chat**: Natural language conversational assistant simulating streaming responses, showing formatted checklists, and linking contextually to issue reporting forms.
- **Scheme Recommender**: Dynamic filtering form where users input demographic details to fetch matching scholarships, pensions, and business grants, complete with eligibility criteria, requirements checklist, and step-by-step apply guides.
- **Issue Tracker & Interactive Map**: Form allowing citizens to report public issues, select exact geographic coordinates on an interactive map, and track progress along a 4-step status timeline (`Submitted` -> `Assigned` -> `In Progress` -> `Resolved`).
- **Document Center**: Pre-loaded step-by-step document guides for Ration Cards, Passports, and Driver's Licenses, outlining fees, requirements, and state civil supply procedures.
- **Settings & Localization**: Fully supports **English**, **Spanish** (Español), and **Hindi** (हिंदी) across all static UI, scheme cards, and bot responses.

## Technical Architecture

The application is built entirely using vanilla frontend technologies for lightweight, high-performance loading:
1. **[index.html](file:///c:/prompt%20wars/index.html)** - Core application layout and tab structure.
2. **[style.css](file:///c:/prompt%20wars/style.css)** - Modern Glassmorphism layout design system, layout grids, and animations (such as the typing indicator).
3. **[app.js](file:///c:/prompt%20wars/app.js)** - Main runtime controller managing application state, tabs, form submissions, and UI translations.
4. **[data.js](file:///c:/prompt%20wars/data.js)** - Pre-loaded scheme configurations, document guides, default reports, and multi-language translation dictionaries.
5. **[ai-engine.js](file:///c:/prompt%20wars/ai-engine.js)** - Local Natural Language Understanding (NLU) keyword parser that generates contextual simulated bot responses.

## Local Development

Start the light local web server using PowerShell:
```bash
npm run dev
```
Or run the file directly:
```bash
powershell -ExecutionPolicy Bypass -File serve.ps1
```
Open [http://localhost:8080/](http://localhost:8080/) in your browser.

## Deployment to Vercel

This repository is optimized for deployment to **Vercel** with the **[vercel.json](file:///c:/prompt%20wars/vercel.json)** config:

1. Push this workspace to your GitHub, GitLab, or Bitbucket repository.
2. Import the project in Vercel.
3. Vercel automatically detects the static HTML structure and deploys it.
4. Caching and routing headers are managed under the hood.
