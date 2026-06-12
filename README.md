# UTA Expense Tracker ✈️

A simple, offline-first expense tracker for **Air Force Reserve drill weekends (UTAs)** — log flights, taxis, lodging, meals and more for each UTA and export a clean CSV for your travel voucher / reimbursement.

It's a **Progressive Web App (PWA)**: no App Store, no install hassles. Open it in Safari on your iPhone and "Add to Home Screen" — it gets its own icon and runs full-screen like a native app, even offline. All data stays **on your phone** (nothing is uploaded anywhere).

It comes pre-loaded with your **May 2026** and **June 2026** UTAs so you can start logging immediately.

---

## Features

- **Per-UTA tracking** — each drill weekend is its own bucket with its own running total.
- **Fast expense entry** — tap a category (Flight, Taxi/Ride, Rental, Fuel, Lodging, Meals, Parking, Tolls, Baggage, Mileage, Supplies, Other), enter the amount, done.
- **Travel-voucher details** — vendor, date, payment method (Personal vs **GTC**), reimbursable flag, and notes.
- **Category breakdown** per UTA so you can see where the money went at a glance.
- **CSV export** — per-UTA or all UTAs at once, formatted for reimbursement paperwork (with a TOTAL row).
- **Backup / Restore** — save a JSON backup and restore it on any device.
- **Works offline** — once loaded, it runs with no signal (great for the flight line / on the road).

---

## Put it on your iPhone

### Option A — Host it (recommended, ~2 min)
This repo includes a GitHub Pages workflow.

1. In GitHub: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
2. Push this branch (or merge to your default branch). The included workflow publishes the site.
3. GitHub gives you a URL like `https://<you>.github.io/tfs-linkedin-dashboard/`.
4. On your iPhone, open that URL in **Safari** → tap the **Share** button → **Add to Home Screen**.

That's it — tap the new icon and it opens full-screen like an app.

### Option B — Try it on your computer first
```bash
cd tfs-linkedin-dashboard
python3 -m http.server 8000
# open http://localhost:8000 in a browser
```

---

## How to use

- **Add a UTA:** the **+** button in the top-right of the home screen.
- **Open a UTA:** tap its row to see its expenses, total, and category breakdown.
- **Add an expense:** the blue **Add Expense** button at the bottom of a UTA.
- **Edit / export / delete a UTA:** open it, then tap **⋯** in the top-right.
- **Export all / Backup / Restore:** tap **⋯** on the home screen.

The UI follows iOS conventions — large titles, grouped lists, pull-down menus, sheets, and full dark-mode support — so it feels native on the iPhone home screen.

---

## Roadmap to a "real" App Store app

This is built as plain HTML/CSS/JS with no framework, so the same UI can later be wrapped with **Capacitor** (`npx cap add ios`) to produce a native Xcode project for TestFlight / App Store distribution — without rewriting the app. The PWA is the fast path; the native wrapper is the optional next step when you want it.

---

## Tech

- Vanilla JavaScript, no build step, no dependencies.
- Data stored locally via `localStorage`.
- Offline support via a service worker; installable via Web App Manifest.
