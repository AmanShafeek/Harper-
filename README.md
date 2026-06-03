# ✍️ WriteFlow

> **Grammarly meets Notion meets Linear.** A premium, privacy-first mobile writing assistant powered by a local rule-based grammar engine, built with React Native (Expo) and TypeScript.

[![Expo](https://img.shields.io/badge/Expo-54-000000.svg?style=flat-square&logo=expo&logoColor=white)](https://expo.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6.svg?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![pnpm](https://img.shields.io/badge/pnpm-Workspaces-F6A918.svg?style=flat-square&logo=pnpm&logoColor=white)](https://pnpm.io/)
[![License](https://img.shields.io/badge/license-MIT-blue.svg?style=flat-square)](LICENSE)
[![Privacy](https://img.shields.io/badge/Privacy-100%25%20Offline-34D399.svg?style=flat-square)](https://github.com/AmanShafeek/Harper-)

**WriteFlow** is a next-generation mobile writing assistant designed to elevate your writing style, correctness, and speed without compromising your privacy. With an offline-first architecture, all grammar rules and scoring calculations run directly on your device.

---

## 📸 Key Features

### 1. Smart Writing Editor (🔥 Core)
* **Real-time Local Corrections:** Underlines grammar, spelling, clarity, and style issues on-the-fly.
* **Wavy SVG Underlines:** Custom wavy/dotted overlays colored by category (Red for grammar errors, Purple for style, Blue for clarity, Amber for warnings) rather than generic text decorations.
* **Interactive Suggestion Sheets:** Tap any flagged word to open a fluid, spring-animated bottom sheet displaying clear explanations, suggestion chips, and "Ignore" actions.
* **Format Toolbar:** Rich formatting shortcuts (H1, H2, Bold, Italic, lists, quotes, links) dynamically sliding in above the active keyboard.

### 2. Writing Score System & Tone Detector
* **4-Axis Dynamic Scoring:** Evaluates your text across **Grammar, Clarity, Style, and Readability** metrics.
* **Interactive Score Ring:** Custom SVG circular progress indicator animates smoothly from 0 to 100 on load.
* **Tone Spectrum Bar:** Measures your text's vibe along a *Formal ↔ Neutral ↔ Casual* slider, complete with confidence, emotion, clarity, and urgency breakdowns.

### 3. AI Rewrite Engine (🔥 Differentiator)
* **Pre-Set Rewrite Styles:** Polish selections into *Improve Clarity, Simplify Language, Professional Tone, Casual Tone, Academic Style, or Shorten*.
* **Streaming Responses:** Fades in generated rewrites word-by-word with typewriter animation.
* **Side-by-Side Diffing:** Compares changes with a strike-through red vs. highlighted green diff preview before applying.

### 4. Mistake Explainer (Learning Mode)
* **Rule Mastery System:** Explains the grammar mechanics behind every mistake with clear "Wrong vs. Right" comparison examples.
* **Grammar Progress:** Tracks common English rules learned, gamified with animated master badges.

### 5. Gamification & Local Workspace
* **Streak Tracking:** Displays daily writing streaks with fire badges and bounce animations.
* **Activity Analytics:** Interactive weekly bar charts charting your daily word counts and writing scores.
* **Document CRUD:** Local-first file manager with search bar, swipe-to-delete actions, and document type filters (Essays, Notes, Social, Emails).

---

## 🏗️ Architecture & Data Flow

WriteFlow is structured as a **pnpm monorepo workspace** separating core libraries (database configurations, API spec definitions) from the principal mobile client.

```mermaid
graph TD
    A[React Native / Expo App] --> B[AppContext / AppProvider]
    B --> C[AsyncStorage - Local Persistence]
    A --> D[useGrammar Hook]
    D --> E[Regex Rule Engine - 17+ Rules]
    A --> F[ScoreRing & SVG Indicators]
    A --> G[Floating AI & Rewriter]
    
    style A fill:#7C6AF7,stroke:#fff,stroke-width:2px,color:#fff
    style B fill:#141418,stroke:#7C6AF7,stroke-width:1px,color:#F2F2F7
    style C fill:#1C1C22,stroke:#34D399,stroke-width:1px,color:#34D399
    style D fill:#1C1C22,stroke:#4A9EFF,stroke-width:1px,color:#4A9EFF
    style E fill:#141418,stroke:#4A9EFF,stroke-width:1px,color:#8E8EA0
```

* **Offline-First Storage:** AsyncStorage is utilized as the source of truth for documents, custom configurations, achievements, and user statistics.
* **Local Grammar Pipeline:** As the user types, the input is debounced (300ms) and piped through `useGrammar.ts`, checking 17+ preloaded patterns (misspellings, passive voice, weak starts, verbose phrases, etc.) without hitting any external servers.

---

## 🎨 Design System & Styling

WriteFlow adheres to a dark-first, premium interface design inspired by Linear, Craft, and Bear Notes.

* **Palette (Dark Mode Default):**
  * `Primary Background:` `#0C0C0F` (pure deep black base)
  * `Secondary Card:` `#141418` (cards, items)
  * `Accent Purple:` `#7C6AF7` (primary brand accent)
  * `Indicators:` Success Green (`#34D399`), Warning Amber (`#FBBF24`), Error/Squiggle Red (`#F87171`), Info Blue (`#4A9EFF`).
* **Typography:** Pre-loaded Google Fonts including:
  * **Fraunces** (Serif for brand identity and logos)
  * **Lora** (Serif for the writing canvas editor)
  * **JetBrains Mono** (Monospace for numbers, word counts, and scores)
  * **Inter** (Sans-serif for buttons, options, and general UI text)

---

## 📂 Project Structure

```text
├── artifacts/
│   ├── writeflow/             # Expo React Native App (Main Codebase)
│   │   ├── app/               # Expo Router Screen Layouts
│   │   │   ├── (tabs)/        # Home, History, AI, Insights, Profile tabs
│   │   │   ├── editor/        # Editor canvas screen ([id].tsx)
│   │   │   └── onboarding.tsx # Welcome & setup screens
│   │   ├── components/        # Reusable components (ui, editor, fallbacks)
│   │   ├── constants/         # Theme colors and constants
│   │   ├── context/           # AppContext state & storage actions
│   │   └── hooks/             # Local useGrammar engine
│   └── api-server/            # Express 5 API Server (Optional backend integrations)
├── lib/                       # Monorepo Shared Libraries
│   ├── api-client-react/      # Generated React query hooks
│   ├── api-spec/              # OpenAPI specs
│   ├── db/                    # Drizzle ORM + DB configuration
│   └── api-zod/               # Zod validation schemas
├── package.json               # Monorepo scripts
└── pnpm-workspace.yaml        # Workspace catalog definition
```

---

## 🚀 Getting Started

### Prerequisites
Make sure you have Node.js (version 24 recommended) and `pnpm` installed:
```bash
npm install -g pnpm
```

### Installation
Clone the repository and install the dependencies from the root directory:
```bash
pnpm install
```

### Running the App
Start the Expo packager for the Mobile Client:
```bash
pnpm --filter @workspace/writeflow run dev
```

### Workspace Commands
* **Typecheck all packages:**
  ```bash
  pnpm run typecheck
  ```
* **Build all packages:**
  ```bash
  pnpm run build
  ```

---

## 🔒 Privacy & Offline Assurance

WriteFlow is architected around local-first processing. Your documents, grammar corrections, statistics, and learning progress are processed **locally** on your device. We believe your thoughts and drafts belong only to you. 

---

## 📄 License
This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
