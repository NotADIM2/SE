# SimpleExam™

A lightweight, full-stack online exam web application built with **React + Vite** and **Node.js + Express**.

## Features

- **Multiple Question Types**: Supports Multiple Choice (MCQ), True / False, and Short Answer questions.
- **Server-Side Grading**: Answer keys and explanations stay on the backend (`data/questions.json`) and are never exposed during an active exam.
- **Live Countdown Timer**: Auto-submits the exam when time runs out, with a 60-second warning state.
- **Question Palette & Review Marking**: Jump to any question and track Answered, Marked for Review, and Unanswered items.
- **Detailed Results & Explanations**: Instant score, percentage, Pass/Fail status, time taken, and question-by-question answer review.
- **Persisted Recent Attempts**: Pre-seeded with sample user results and saves new attempts to `data/results.json`.
- **Mobile-Responsive & Dark Mode**: Adapts cleanly to phones and desktops with a persistent Light / Dark theme toggle.
- **Student Guide & Legal Pages**: Includes *How to Attend Exam*, *Privacy Policy*, and *Terms & Conditions* views.

## Screenshots

> Add screenshots to `docs/screenshots/` (`home.png`, `exam-dark.png`, `results.png`) to display them below.

| Home & Rules (Light) | Exam Interface (Dark) | Results & Review |
| :---: | :---: | :---: |
| ![Home Screen](docs/screenshots/home.png) | ![Exam Screen](docs/screenshots/exam-dark.png) | ![Results Screen](docs/screenshots/results.png) |

## Tech Stack

- **Frontend**: React 19, Vite 6, Vanilla CSS (CSS Variables)
- **Backend**: Node.js, Express 5, JSON file storage

## Getting Started

### Prerequisites

- Node.js 18+ and npm

### Install & Run Locally

```bash
git clone https://github.com/NotADIM2/simpleexam.git
cd simpleexam
npm install
npm run dev
```

- Frontend runs on `http://localhost:5173` (with `/api` proxied to Express)
- Backend API runs on `http://localhost:3001`

### Build for Production

```bash
npm run build
npm run server
```

## API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Server health check |
| `GET` | `/api/exam` | Returns exam metadata and sanitized questions |
| `POST` | `/api/exam/submit` | Grades submitted answers and saves the attempt |
| `GET` | `/api/results` | Returns up to 50 recent exam attempts |

## Project Structure

```text
├── data/
│   ├── questions.json       # Exam configuration, questions, and answer key
│   └── results.json         # Auto-created persisted attempt history (gitignored)
├── public/
│   └── favicon.svg          # SimpleExam™ SVG icon
├── scripts/
│   └── dev.js               # Runs Express API + Vite dev server together
├── server/
│   └── index.js             # Express server and grading logic
└── src/
    ├── components/
    │   ├── InfoPages.jsx    # Student Guide, Privacy Policy, Terms & Conditions
    │   └── Logo.jsx         # SimpleExam™ SVG trademark logo
    ├── App.jsx              # Main application state and views
    ├── index.css            # Responsive & dark/light theme styles
    └── main.jsx             # React entry point
```

## License

See [LICENSE](LICENSE).
