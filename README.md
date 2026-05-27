# FlowTrack // Team Workflow & Task Management Platform

FlowTrack is a highly interactive, enterprise-grade Agile project management workspace designed to showcase professional-tier front-end engineering, state orchestration, role permissions access controls, and rich dark space aesthetics.

Designed with **glassmorphic design principles**, FlowTrack simulates standard collaborative features found in enterprise systems like **Jira, Trello, and Asana**, making it a premium portfolio resume project.

---

## ⚡ Core Features

- **📋 Tactile Kanban Board**: Native HTML5 drag-and-drop workflow across Backlog, Todo, In Progress, Review, and Done columns, with responsive card animations and dropzone highlights.
- **🛡️ Live Identity Switcher**: Swap roles on-the-fly (Sarah Chen - Admin, Alex Mercer - Project Manager, Emily Watson - Developer, Marcus Vance - Viewer) to instantly demonstrate strict access controls:
  - *Viewer mode* dynamically locks card dragging, comment submissions, edits, and file uploads.
  - *Admin/Manager modes* unlock sprint creation and card deletion.
- **📊 SVG Analytics Dashboard**: 100% custom-calculated, interactive SVG charts detailing Task Status Allocations (responsive donut chart with segment hover focus) and Developer Workload metrics.
- **🏁 Agile Sprint Reports**: Sprint tracking selection including a dynamic SVG Burndown Chart detailing ideal progress versus actual story points remaining, alongside a sprint planner.
- **🕒 Animated Activity Timeline**: Vertically tracked logs recording every single state transition in the workspace with relative calendar timestamps.
- **💬 Discussion Threads**: Integrated commenting engines under task details with assignee-mention notification triggers.
- **📎 Attachment Module**: Simulated multipart asset uploading with specific file extension badges and file management.
- **💾 Local Storage Persistence**: State syncs automatically to `localStorage` so the board state persists across page refreshes.
- **🔄 Reset Demo Tally**: One-click topbar reset utility to instantly restore the platform back to its pre-seeded mock state (ideal for recruiters).

---

## 🛠️ Technology Stack

- **Core Framework**: React 19 (TypeScript)
- **Scaffolding & Compiler**: Vite + SWC
- **Visual Styles**: Vanilla CSS (Fluid flex/grid models, frosted glass backdrops, radial backlight keyframe glow)
- **Icons**: Lucide React

---

## 🚀 Installation & Local Execution

### Prerequisites
Make sure you have [Node.js](https://nodejs.org/) (v16.0.0 or higher) installed on your system.

### Steps to Run
1. **Clone or Extract the workspace**:
   ```bash
   cd FlowTrack
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Start the local development server**:
   ```bash
   npm run dev
   ```

4. **Open the browser**:
   Navigate to the local port output by Vite (usually [http://localhost:5173](http://localhost:5173)) to interact with the platform.

### Build Verification
To compile the project assets into lightweight, static production bundles:
```bash
npm run build
```
This outputs static production files in the `/dist` folder, ready for deployment.

---

## 🌐 Deploys & Hosting

FlowTrack is configured for seamless deployment to modern hosting platforms:

### Deploying to Vercel
1. Install Vercel CLI: `npm install -g vercel`
2. Run `vercel` in the root directory and follow the prompts.

### Deploying to Netlify
1. Drag and drop the compiled `/dist` directory directly onto the Netlify dropzone, OR
2. Hook up your GitHub repository and set the build command to `npm run build` and publish directory to `dist`.
