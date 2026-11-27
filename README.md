# PharmaQMS: Pharmaceutical Quality Deviation & CAPA Management System

A clean, enterprise-grade Pharmaceutical Quality Deviation & CAPA Management System compliant with **US FDA 21 CFR Part 11** (Electronic Records and Signatures) and **Current Good Manufacturing Practice (cGMP / 21 CFR Part 211)**.

Built with **HTML5**, **Tailwind CSS (via CDN)**, **Vanilla JavaScript**, **Chart.js (via CDN)**, and **Supabase JS Client (via CDN)**.

---

## 🚀 Key Features & Architecture

### 1. Executive Dashboard
- **Top GxP KPI Cards**:
  - **Total Deviations**: Real-time count across all manufacturing and QC sites.
  - **Open Deviations**: Immediate non-conformances requiring investigation.
  - **Critical Issues**: High-priority deviations with batch quarantine risk.
  - **Closed CAPAs**: Remediated and verified corrective actions.
- **Two Live Chart.js Visualizations**:
  - **Status Breakdown (Doughnut Chart)**: Visualizing distribution across *Open*, *Under Investigation*, *CAPA Assigned*, and *Closed*.
  - **Severity Breakdown (Bar Chart)**: Visualizing *Critical*, *Major*, and *Minor* deviations with color-coded risk bars.
- **Department Quality Progress Bars**: Quality impact across Quality Control Lab, Tablet Manufacturing, Packaging, and Warehouse.

### 2. Log New Deviation (Intake Form)
- SOP Compliant form (`SOP-QA-042-F01 Rev. 05`).
- **Auto-generated Deviation Code**: Deterministic sequence tracking (e.g. `DEV-2026-008`).
- Structured fields: `batch_number`, `product_name` (with quick-fill suggestions), `department` (Quality Control Lab, Tablet Manufacturing, Packaging, Warehouse), visual `severity` selector (Critical, Major, Minor), `description`, and `created_by`.
- Automatically logs a tamper-evident entry to the `audit_trail` table upon submission.

### 3. Deviation & CAPA Workflow Management Table
- **Live Search & Filters**: Search across deviation code, product, batch number, and description. Filter by Severity, Status, and Department.
- **Dynamic GxP Action Buttons**:
  - **Advance to Under Investigation**: Transitions status from `Open` to `Under Investigation` and records user and timestamp in `audit_trail`.
  - **Assign CAPA**: Opens a modal to create a linked corrective/preventive action in the `capa_actions` table, transitions deviation status to `CAPA Assigned`, and logs to audit trail.
  - **Close Deviation (21 CFR Part 11 Electronic Signature)**: Opens an authentication modal requiring the QA Reviewer Name and a **4-digit authorization PIN** (Default Demo PIN: `1234`).
  - **Dossier View**: Inspects full deviation observation, root cause, linked CAPAs, and chronological lifecycle events.

### 4. Immutable Audit Trail (21 CFR Part 11.10(e))
- Read-only table directly fetching records from `audit_trail` ordered strictly by `changed_at DESC`.
- Records `CREATED`, `STATUS_CHANGE`, `CAPA_ASSIGNED`, and `CLOSED_ESIGN` actions.
- Displays old vs. new values, author identity, timestamp, and digital signature verification status.
- **Export to CSV**: One-click download of the complete GxP audit trail.

---

## 🗄️ Database Schema & Supabase Setup

The application is configured to connect to Supabase using:
```javascript
const SUPABASE_URL = "YOUR_SUPABASE_URL";
const SUPABASE_ANON_KEY = "YOUR_SUPABASE_ANON_KEY";
```

### Tables Used:
1. **`deviations`**: Stores deviation code, batch number, product name, department, severity, status, description, created_by, timestamps, and signature closure hash.
2. **`capa_actions`**: Stores CAPA code, deviation reference, CAPA type (Corrective / Preventive), action plan, assigned lead, target date, and status.
3. **`audit_trail`**: Immutable append-only log with entity references, action types, previous/new values, performer, electronic signature boolean, and signature justification.

### Setting up Supabase:
1. Open your Supabase project dashboard.
2. Go to **SQL Editor** and paste the contents of `schema.sql`.
3. Click **Run**. This creates the tables, indexes, Row Level Security policies, and seeds realistic pharmaceutical records.
4. In `app.js` (or via the UI's **Supabase Connection** modal), set your `SUPABASE_URL` and `SUPABASE_ANON_KEY`.

> **Note on Resilient Architecture**: If `SUPABASE_URL` is set to `"YOUR_SUPABASE_URL"` or network is offline, PharmaQMS seamlessly runs in **Local GxP Store (Demo Mode)** with persistent browser storage and pre-loaded pharmaceutical seed data. You can connect to your live Supabase database anytime via the UI modal without reloading.

---

## 🔐 21 CFR Part 11 Electronic Signature Demo

- To test the electronic signature workflow:
  1. Go to the **Deviation & CAPA Table** tab.
  2. Click **Close Deviation** on any deviation (e.g. `DEV-2026-002` or `DEV-2026-003`).
  3. Enter the QA Reviewer Name and the 4-digit PIN:
     - **Default Demo PIN**: `1234`
  4. Click **Authorize & Close Deviation**.
  5. Check the **Immutable Audit Trail** tab to view the generated `CLOSED_ESIGN` record with the green **21 CFR 11 Verified** badge and timestamp.

---

## 💻 Running the Application Locally

You can open `index.html` directly in any modern web browser or serve it using any HTTP server:

```bash
# Using Python
python -m http.server 3000

# Using Node.js npx serve
npx serve .
```

Open `http://localhost:3000` in your browser.
