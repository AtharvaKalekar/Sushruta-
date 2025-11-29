# Sushruta Healthcare AI Dashboard

A modern healthcare AI dashboard built with React, Tailwind CSS, and React Router.

## Features

- **Dashboard Layout**: Fixed sidebar navigation with main content area
- **Navigation**: Dashboard, Patients, AI Consult, and Settings pages
- **Responsive Design**: Built with Tailwind CSS
- **Routing**: React Router DOM for navigation

## Getting Started

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

### Build

```bash
npm run build
```

## Project Structure

```
src/
  components/
    Layout.jsx      # Main layout wrapper
    Sidebar.jsx     # Sidebar navigation component
  pages/
    Dashboard.jsx   # Admin dashboard view
    PatientList.jsx # Patient list view
    PatientDetail.jsx # Individual patient details
    AIConsult.jsx   # AI consultation interface
    Settings.jsx    # Settings page
  App.jsx           # Main app with routing
  main.jsx          # Entry point
  index.css         # Global styles with Tailwind
```

## Color Palette

- **Primary**: Teal-600 (#0d9488)
- **Secondary**: Slate-800 (#1e293b)
- **Danger**: Red-500 (#ef4444)
- **Success**: Emerald-500 (#10b981)
- **Background**: Slate-50 (#f8fafc)

