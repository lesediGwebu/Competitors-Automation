# SA FMCG Automation Competitor Study

This repository contains:

1. Research on automation and digital transformation in the South African Fast-Moving Consumer Goods (FMCG) sector, with a focus on Dis-Chem and its primary competitors.
2. A small web application built with **Vite + React + Convex** that uses **Gemini 1.5 Flash** to structure research text and sends summary emails via the **Outlook (Microsoft Graph) API**.

## Scope
- Logistics and supply chain automation (distribution centre capacity, AI-driven routing, resilience investments).
- Category-specific digital tools for Beauty, Make-up, Colour and Baby (e.g. VTO/AR, loyalty ecosystems).
- E-commerce and fulfilment models (on-demand, click-and-collect, cloud enablement).
- Market trends, infrastructure headwinds (load shedding) and financial impact.

## App overview

The app provides:

- A web UI where you can paste long-form research text and list team email addresses.
- A Convex backend action that calls **Gemini 1.5 Flash** to turn the text into a structured analysis with:
  - `executiveSummary`
  - `logistics`
  - `categoryTools`
  - `ecommerce`
  - `trends`
  - `recommendations`
- Storage of each analysis in a Convex `analyses` table.
- An email notification sent to the team via Outlook, containing the executive summary and recommendations.
- A simple **history view** that lists recent analyses.

## Files
- `analysis_outline.md` – structured outline of the research dimensions and key findings to be expanded into a full report.
- `src/` – React front-end (Vite).
- `convex/` – Convex schema and serverless functions for Gemini and Outlook.

## Running the app

### 1. Install dependencies

```bash
npm install
```

### 2. Initialise Convex (first time)

```bash
npx convex dev
```

Follow the prompts to create or select a Convex project. This will generate the `convex/_generated` files used by the React client.

### 3. Configure environment variables

#### Front-end (.env)

Create a `.env` file in the project root:

```bash
VITE_CONVEX_URL=https://<your-convex-deployment>.convex.cloud
```

#### Convex environment (Gemini + Outlook)

In the Convex dashboard (Environment variables), set:

- `GEMINI_API_KEY` – Google Generative Language API key (Gemini 1.5 Flash).
- `OUTLOOK_TENANT_ID` – Azure AD tenant ID.
- `OUTLOOK_CLIENT_ID` – App registration client ID.
- `OUTLOOK_CLIENT_SECRET` – App registration client secret.
- `OUTLOOK_SENDER_ADDRESS` – Email address of the mailbox the app is allowed to send from.

The Outlook integration uses the **client credentials** OAuth flow to obtain a token for Microsoft Graph and sends mail via:

```text
POST https://graph.microsoft.com/v1.0/users/{OUTLOOK_SENDER_ADDRESS}/sendMail
```

Ensure your Azure AD app has the appropriate **application permissions** for `Mail.Send` on Microsoft Graph and that consent has been granted.

### 4. Run Convex and the dev server

In one terminal:

```bash
npm run convex:dev
```

In another:

```bash
npm run dev
```

Open the printed URL (typically `http://localhost:5173`) to use the web UI.

## Usage

1. Paste your full FMCG automation research text into the form.
2. Optionally provide a list of email addresses (team members) separated by commas, semicolons or newlines.
3. Submit the form:
   - The backend calls **Gemini 1.5 Flash**, structures the analysis and stores it.
   - An email is sent via Outlook with the executive summary and recommendations.
4. Scroll down to the **history** section to see recent analyses saved in Convex.

You can extend this repo with a full narrative report, slide decks, data extracts from sources, and any additional analysis you develop.
