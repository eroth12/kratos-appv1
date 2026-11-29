# Kratos Training App

**An early-stage fitness tracking and training-management application prototype.**

The Kratos Training App explores the software experience for **Kratos Gym Co**, a fitness technology startup focused on intelligent resistance-training equipment and workout analytics. It brings workout logging, recovery tracking, fitness goals, and profile management into a mobile-oriented interface. The longer-term vision is to connect this application to Kratos workout-tracking software and smart exercise equipment.

> **Project status: prototype / active development.** The current repository contains a working UI and several interactive frontend flows, but it is **not** a production-ready fitness service. Workout and recovery data use mock APIs with in-memory storage; the account screens do not provide real authentication; and simulated machines are **not** connected to physical gym hardware. The application is not currently deployed as a standalone public app.

**Repository:** [github.com/eroth12/kratos-appv1](https://github.com/eroth12/kratos-appv1)  
**Kratos Gym Co website:** [kratosgymco.vercel.app](https://kratosgymco.vercel.app/)  
**Product concept / app preview:** [kratosgymco.vercel.app/our-app](https://kratosgymco.vercel.app/our-app)

---

## Why I built it

Traditional workout logging often exists separately from the equipment used during training. This prototype explores a more integrated experience: a place where a user can record exercises, review workout information, monitor recovery, and eventually receive training data from connected resistance machines.

The project also serves as hands-on work with modern frontend development, typed React components, form validation, client-side data management, reusable UI components, and the design of an application that can later connect to backend APIs.

## Features in the current prototype

### 1. Account and onboarding interfaces

- Landing and welcome screens that introduce the app.
- Account creation form with name, email, password confirmation, and an acknowledgment checkbox.
- Personal-details onboarding covering fitness-related profile information.
- Entry of bench press, squat, and deadlift personal records (PRs) and goals.
- Optional profile photo upload and cropping.
- Navigation from onboarding into the main profile experience.

**Important:** The account creation and login forms are **interface demonstrations**. They do not register users with a server, securely store passwords, or verify credentials. The password-recovery screen is also a placeholder and does not send real verification emails.

### 2. Workout tracking

- Add workouts with a name, date, notes, and multiple exercises.
- Record exercise details such as sets, repetitions, and weight.
- View existing workout entries and edit or remove them.
- View summary cards for total workouts, sets, and exercises.
- Browse machine cards showing illustrative exercise-machine usage and sets.
- Edit machine information through the prototype interface.

Workout creation, editing, and deletion are powered by client-side mock API functions in `kratos-app/lib/workoutApi.ts`. The functions simulate asynchronous network requests with short delays; they do **not** contact a live backend. Workout records are held in memory and can reset when the application reloads.

The sample machine cards include chest press, chest fly, tricep extension, and cable machine entries. Their connection labels, timestamps, and performance data are **simulated for demonstration** rather than coming from real equipment. A displayed “last synced” time is not evidence of actual device synchronization.

### 3. Recovery tracking

- Log meals (breakfast, lunch, dinner, and snacks).
- Record sleep duration and subjective recovery information.
- Track sleep quality, energy level, and soreness level.
- View recent recovery entries and edit or remove them.
- View high-level summary values for average sleep, average energy, and total logs.
- Switch between simpler meal entry and an advanced food-entry interface.

Recovery records are managed through `kratos-app/lib/recoveryApi.ts`, another mock asynchronous API backed by in-memory arrays. The current implementation does not have a persistent database or nutrition-service integration.

### 4. Profile, training goals, and settings

- Display and edit fitness-profile information.
- View personal-record values and update strength goals.
- Interact with a sample training schedule.
- Upload, crop, and re-crop a profile photo.
- Update settings and selected profile preferences.
- Navigate between **Profile**, **Workouts**, **Recovery**, and **Settings** with a shared bottom navigation bar.

Some profile information is stored in the browser using `localStorage` via `kratos-app/lib/userStorage.ts`. This is convenient for prototyping, but it is **not** a substitute for secure user accounts or database-backed persistence. Any goal-progress or time-to-goal estimates shown in the profile are illustrative calculations, **not** trained AI predictions or validated fitness forecasts.

## Technology stack

The main application in `kratos-app/` uses:

| Category | Technologies |
| --- | --- |
| Framework | Next.js 16, React 19 |
| Language | TypeScript |
| Styling | Tailwind CSS, CSS, responsive component layouts |
| Data fetching/state | TanStack Query (React Query), React hooks |
| Forms/validation | React Hook Form, Zod, `@hookform/resolvers` |
| UI components | Radix UI primitives, Lucide icons, reusable components |
| Utilities | `date-fns`, `react-easy-crop`, `clsx`, `tailwind-merge` |
| Package/build tooling | Node.js, npm, Next.js scripts, ESLint |
| Current storage | Browser `localStorage` for profile data; module-level in-memory arrays for workout/recovery demo data |

Dependencies and precise versions are defined in [`kratos-app/package.json`](kratos-app/package.json) and the lockfile.

## Repository structure

This repository currently contains **two separate frontend folders**. The actual Kratos training app is in `kratos-app/`; `frontend/` is a separate React/Vite starter that has not been integrated into the main experience.

```text
kratos-appv1/
├── kratos-app/                   # Main Next.js training application
│   ├── app/                      # App Router pages and layouts
│   │   ├── account/              # Demonstration login UI
│   │   ├── create-account/       # Demonstration account creation
│   │   ├── about-you/            # Personal-details onboarding
│   │   ├── onboarding/           # PR goals and avatar setup
│   │   ├── profile/              # Profile and training goals
│   │   ├── workouts/             # Workout and machine interface
│   │   ├── recovery/             # Food, sleep, and recovery logs
│   │   └── settings/             # Profile settings and preferences
│   ├── components/
│   │   ├── onboarding/           # Onboarding and photo crop UI
│   │   ├── workouts/             # Workout and machine cards/forms
│   │   ├── recovery/             # Recovery cards/forms
│   │   └── ui/                   # Shared UI primitives
│   ├── lib/
│   │   ├── workoutApi.ts         # In-memory mock workout/machine API
│   │   ├── recoveryApi.ts        # In-memory mock recovery API
│   │   ├── userStorage.ts        # Browser-based profile data storage
│   │   └── utils.ts
│   ├── public/                   # Static assets and logo
│   └── package.json
└── frontend/                     # Separate Vite/React starter scaffold
```

## Run locally

### Prerequisites

Install a version of **Node.js** compatible with the Next.js version specified in `kratos-app/package.json`, along with **npm** and **Git**.

### 1. Clone the repository

```bash
git clone https://github.com/eroth12/kratos-appv1.git
cd kratos-appv1
```

### 2. Enter the main application folder

```bash
cd kratos-app
```

**Do not run the main app from the repository root or from `frontend/`.** The Next.js application and its `package.json` are in `kratos-app/`.

### 3. Install dependencies

```bash
npm ci
```

### 4. Start the development server

```bash
npm run dev
```

Open **http://localhost:3000** in your browser.

### Other available scripts

Run these inside `kratos-app/`:

```bash
npm run lint     # Run ESLint
npm run build    # Create a production build
npm run start    # Start the production server after a successful build
```

These are scripts defined by the project. A successful clean installation, production build, or full end-to-end test run has **not** been independently verified as part of this README review.

## Suggested demo walkthrough

To explore the current interface:

1. Open the local homepage and choose **Get Started**.
2. Navigate through the welcome and demonstration account-creation screens.
3. Enter example personal details, optional personal records and goals, and an optional profile photo.
4. Open **Profile** to inspect training goals and the profile interface.
5. Visit **Workouts** to view sample machine activity and add/edit a workout record.
6. Visit **Recovery** to log example meals and recovery metrics.
7. Visit **Settings** to explore profile preferences and photo editing.

**Use fictional test data.** The app does not implement production account security, and local browser information may persist on the device. Do not enter a real password or sensitive personal information into the prototype.

## How data flows today

The app currently uses two different approaches to data:

```text
Workout/Recovery pages
       |
       v
TanStack Query + mutation hooks
       |
       v
lib/workoutApi.ts or lib/recoveryApi.ts
       |
       v
Mock async functions -> in-memory arrays
(no HTTP API, database, or durable workout history yet)

Onboarding/Profile/Settings
       |
       v
lib/userStorage.ts
       |
       v
Browser localStorage
(profile information persists in that browser only)
```

This separation makes it possible to prototype UI behavior and CRUD operations before selecting and integrating a real backend. However, these behaviors should not be presented as production synchronization or secure cloud storage.

## Current limitations

- **No production backend:** Workout and recovery operations use mocked functions rather than real REST API endpoints.
- **No database persistence:** Workout and recovery records are stored in memory; they are not reliably retained between reloads or sessions.
- **No secure authentication:** Registration and login screens currently simulate the flow without a real identity system.
- **No connected hardware:** Sample machines and timestamps represent demo data, not live telemetry.
- **No deployed standalone app:** This repository holds the source code for a local prototype.
- **No validated AI prediction model:** Any goal-progress estimates are illustrative UI calculations.
- **No automated test suite identified:** The repository does not currently include a documented automated test command or comprehensive test coverage.
- **Mixed repository scaffold:** `frontend/` contains a separate Vite starter and is not the application described above.

These limits are intentional to document clearly; they also define the engineering work needed for a production version.

## Development roadmap

The following items are **planned ideas, not completed features**:

### Backend and data layer

- Design RESTful endpoints for users, workouts, exercises, sets, machine sessions, and recovery logs.
- Introduce input validation, meaningful error handling, and API documentation.
- Add durable database storage for workout history and user records.
- Replace the in-memory mock APIs with real authenticated backend requests.
- Add secure session management and account lifecycle flows.

### Workout tracking integration

- Connect the app to **Kratos RepTrack**, a separate C++17 project exploring movement-data processing and repetition recognition.
- Define a data contract for workout sessions and rep/set results.
- Ingest workout records from simulated hardware data before connecting real equipment.
- Display useful session history and progress trends.

### Engineering quality and deployment

- Add unit and integration tests for forms, data transformations, and API interactions.
- Improve accessibility, mobile responsiveness, loading/error states, and input validation.
- Remove or consolidate the unused Vite starter scaffold.
- Add a repeatable deployment and development configuration.
- Replace illustrative predictions with tested, well-explained logic where appropriate.

## Engineering concepts demonstrated

This prototype provides examples of:

- TypeScript interfaces for workout, machine, and recovery data models.
- React component composition and reusable forms/cards.
- State management and asynchronous mutation patterns using TanStack Query.
- Schema validation and form handling with React Hook Form and Zod.
- Client-side persistence and browser APIs.
- Handling create, read, update, and delete workflows against a simulated API.
- Planning integration boundaries between frontend interfaces, backend services, and future hardware-data sources.

## Screenshots and demo

A code repository is more useful to reviewers when it includes screenshots. Recommended screenshots to add in a future commit are the **Profile**, **Workouts**, **Recovery**, and **Onboarding** screens. Store them in a directory such as `docs/screenshots/`, then link or embed them in this section after they exist. No screenshot filenames are assumed here.

For a separate public overview of the product concept, see the [Kratos app preview](https://kratosgymco.vercel.app/our-app).

## Author and context

Developed as a personal/software-engineering project for **Kratos Gym Co** by **Evan Roth**, a Computer Engineering student at the University of Maryland and co-founder of the startup.

This repository illustrates an evolving software prototype; it does not represent production-ready medical, fitness, or strength-training guidance.

## License

No open-source license is currently specified in this repository. Please contact the project owner before reusing or redistributing its code.
