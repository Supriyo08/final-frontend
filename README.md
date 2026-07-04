# NexusLearn - College Data Management System

A React + Vite application for managing college data including students, staff, attendance, papers, and notes.

## Demo Credentials

### Staff
| Username | Password | Role | Department |
|----------|----------|------|------------|
| Delphine | Delphine123 | Teacher | Computer Science |
| Moriah | Moriah123 | HOD | Information Technology |

### Student
| Username | Password | Department |
|----------|----------|------------|
| Bret | Bret | Computer Science |

## Tech Stack
- React 19 + Vite
- React Router v7
- Tailwind CSS v4
- Axios for API calls
- React Toastify for notifications

## Getting Started

```bash
npm install
npm run dev
```

## Project Structure
```
src/
├── Components/
│   ├── Forms/       # Login, registration, and data forms
│   ├── Layouts/     # Layout components (Nav, Header, Dash, etc.)
│   └── Queries/     # Data fetching components
├── Hooks/           # React context providers
├── config/          # API configuration
└── main.jsx         # Entry point
```

## Features
- Staff and student authentication
- Attendance tracking
- Paper/exam management
- Notes sharing
- Staff approval workflow
- Responsive dark/light mode