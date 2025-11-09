# Event Management — Online Event Booking and Management System

A minimal, easy-to-run event booking and management web app. This repository contains a small Node/Express-style server (single-file server), simple routes, models for Event/Booking/User, and a clean frontend under `public/` suitable for customization.

---

## Table of contents

- [Project Overview](#project-overview)
- [Features](#features)
- [Prerequisites](#prerequisites)
- [Install & Run (local)](#install--run-local)
- [Project structure](#project-structure)
- [Frontend notes](#frontend-notes)
- [Styling and assets](#styling-and-assets)
- [Development tips](#development-tips)
- [Troubleshooting](#troubleshooting)
- [Contributing](#contributing)
- [License](#license)

---

## Project overview

This project is a lightweight event management web application. It provides basic routes for listing events, handling bookings, and authenticating users. The frontend is plain HTML/CSS/JS and is located in `public/` so you can host it in static servers or extend it into a richer single-page app.

## Features

- Event listing with images and filters
- Booking creation and simple booking confirmation
- Admin dashboard pages (stubbed in `public/admin.html` and `routes/admin.js`)
- Simple email sender helper (`email_sender.js`) and authentication helper (`auth.js`)

## Prerequisites

- Node.js (12+) and npm installed
- A modern browser for the frontend

## Install & Run (local)

1. Install dependencies

```powershell
cd c:\event-management
npm install
```

2. Start the server

```powershell
node server.js
```

3. Open the app in your browser

Navigate to:

```
http://localhost:4000
```

Note: If `server.js` listens on a different port, check the server output or `server.js` for the configured port.

## Project structure (important files)

Top-level:

- `server.js` — main server entry
- `package.json` — project metadata & scripts
- `auth.js` — authentication helpers
- `email_sender.js` — helper to send emails

Folders:

- `models/` — `User.js`, `Event.js`, `Booking.js` (data models)
- `routes/` — route handlers: `auth.js`, `events.js`, `bookings.js`, `admin.js`
- `public/` — static frontend files (HTML/CSS/JS)
	- `public/style.css` — main stylesheet (updated to a professional look)
	- `public/home.html`, `venue.html`, `booking.html`, `dashboard.html`, `login.html`, `registration.html`, `admin.html`
	- `public/js/` — frontend JavaScript (slideshow, navigation, booking client code)
	- `public/images/` — event images and logo

## Frontend notes

- The front page (`public/home.html`) contains a slideshow and featured events.
- Event cards are rendered into `#events-list` by client-side JS (`public/js/home.js`). If images are not showing fully, the CSS now uses `object-fit: contain` to preserve full image aspect ratio.
- The footer was redesigned for a professional look — see `public/style.css` for structure and classes (`.site-footer`, `.footer-container`, `.footer-section`).

## Styling and assets

- The primary stylesheet is `public/style.css`. Fonts like `Poppins` were referenced; ensure the font is loaded (either via Google Fonts in the HTML head or a local font) if you want the exact typography.
- Image sizing: keep reasonably sized images (max width ~2000px) to avoid slow load times. Consider creating thumbnails for event listing and full-size images for detail pages.

## Development tips

- Hot reload: For faster development, use `nodemon` (install globally or as devDependency) and run `nodemon server.js`.
- API endpoints: check `routes/` to see available endpoints and data shapes. Add logging to `server.js` when extending.
- Tests: There are no automated tests yet — consider adding a few unit tests for route handlers and models.

## Troubleshooting

- Images not showing: make sure the `public/images` folder contains the referenced files and that filenames match exactly (case-sensitive on many hosts).
- Port in use: change the port variable inside `server.js` or kill the process using the port.
- CSS/JS caching: when changing frontend files, hard-refresh your browser or disable cache in devtools.

## Contributing

If you'd like help improving the UI or adding features, open an issue describing the change or submit a PR. Small improvements you can start with:

- Add server-side validation for booking inputs
- Add responsive accessibility improvements for the slideshow and event cards
