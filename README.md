# HireHub Job Portal — Week 1

A responsive React UI skeleton for a mini job board. This milestone focuses on project setup, navigation, routing, and three placeholder pages.

## Tech stack
- React + Vite
- React Router
- Lucide React
- CSS

## Pages
- `/` — Home / job discovery landing page
- `/jobs` — Job listings page with sample placeholder cards
- `/employer` — Employer dashboard / post-a-job placeholder

## Run locally
```bash
npm install
npm run dev
```

Open the local URL printed by Vite (usually http://localhost:5173).

## Production build check
```bash
npm run build
```

## Week 1 scope
This version intentionally uses static sample content. Authentication, API integration, resume upload, database connectivity, and deployment are outside Week 1 and will be handled in later milestones.

## Project structure
```text
src/
  components/
    Footer.jsx
    JobCard.jsx
    Navbar.jsx
  data/
    jobs.js
  pages/
    Employer.jsx
    Home.jsx
    Jobs.jsx
    NotFound.jsx
  App.jsx
  App.css
  index.css
  main.jsx
```
