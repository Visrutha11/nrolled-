# NROLLED Leave Management System

This project is my submission for the NROLLED IT Team Selection Assignment. I chose Option 1 and built a browser-based leave management system with employee leave applications, admin approvals, request status tracking, leave balance handling, dashboard metrics, and notifications.

## Overview

Employees can submit leave requests by selecting their name, leave type, dates, and reason. Admin users can view all requests, filter by status, and approve or reject pending requests. Approved requests deduct from the employee's balance, while rejected requests keep the balance unchanged.

## Setup

Open `index.html` directly in a browser.

For a local static server:

```bash
npm install
npm start
```

Run the lightweight JavaScript syntax check:

```bash
npm test
```

## Tech Stack

- HTML
- CSS
- JavaScript
- LocalStorage for demo persistence
- GitHub Pages-ready static deployment

## Architecture

- `index.html` defines the employee, admin, dashboard, and notification sections.
- `styles.css` contains the responsive layout and visual system.
- `app.js` owns state, validation, rendering, leave balance calculation, status transitions, and LocalStorage persistence.

The status flow is:

```text
PENDING -> APPROVED
PENDING -> REJECTED
```

## AI Usage

I used Codex as an AI development assistant to interpret the PDF requirements, choose a practical project scope, generate the first implementation, refine UI/UX details, and prepare the README. I reviewed the generated logic around leave balances, status changes, validation, and demo persistence while building.

## Assumptions

- This is a demo system, so login/authentication is represented by selecting an employee rather than user accounts.
- Leave dates are counted as calendar days.
- Balances are deducted only when an admin approves a request.
- Data is stored in the browser with LocalStorage so the demo remains simple to run and deploy.

## Demo Proof

Add screenshots or a short video after opening the app locally or deploying it. Recommended screenshots:

- Employee leave application form
- Admin request list with pending requests
- Dashboard after approving or rejecting a request

## Challenges

- Keeping the scope small enough for the assignment while still showing practical workflow.
- Making the admin and employee flows understandable without authentication.
- Ensuring leave balances update only after approval.

## Improvements

- Add login roles for Employee and Admin.
- Connect the app to a backend API and database.
- Add email or in-app notification delivery.
- Add holiday/weekend-aware leave day calculation.
- Add audit logs for admin decisions.

## Deployment

This project can be deployed with GitHub Pages because it is a static app. In the repository settings, enable Pages for the main branch and root folder.
