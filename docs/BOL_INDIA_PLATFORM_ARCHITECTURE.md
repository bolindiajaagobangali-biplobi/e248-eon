# Bol India Public Platform — Architecture Foundation

**Status:** Planning baseline  
**Branch:** `foundation/bol-india-public-platform`  
**Scope:** Public-facing Bol India platform around the existing E248 EON Worker and Universe Map.

## 1. Purpose

Bol India is the public participation and transparency interface for E248 EON. It should help ordinary people understand the network, inspect public information, participate in proposals and public decisions, and follow verified development activity.

Guiding principle:

> Technology should strengthen human trust, not replace it.

EON participation must not depend on owning a smartphone, having continuous internet access, or using a digital wallet. Offline participation through legitimate local institutions and documented community processes must remain possible.

## 2. Repository audit — current verified state

The current repository is a small Cloudflare Workers application:

- `src/index.js`: Worker gateway, public health routes, and token-protected KALI9 identity, device, and link registry endpoints.
- `public/index.html`: a single-page Bol India Universe Map prototype. It contains Earth, Cinema, and Universe map modes, local gazetteer tools, a browser-local film registry, weather/earthquake/astronomy displays, and map controls.
- `public/bol-india-leaflet-bridge.js`: a Leaflet 1.9.x adapter for map modes, theatrical film markers, GeoJSON layers, events, and map focus.
- `public/nepal-tv.html`: a standalone YouTube playlist embed page. Its own copy explains that it is not a live TV signal or a rebroadcast service.
- `wrangler.jsonc`: Cloudflare Worker configuration, static assets binding, and EON_KV namespace binding.
- `package.json`: Wrangler development and deployment scripts.

The deployment notes explicitly describe this as a starter application and say it does not yet connect a central database, OTT services, YouTube Live broadcasting, real satellite transmission, or CBFC data.

### Existing capabilities that must be preserved

1. Worker static-asset serving and current API paths.
2. KALI9 health route and existing identity/device/link registry route contracts.
3. Universe Map functionality and Leaflet bridge.
4. Existing standalone broadcast page.

### Important limitations found

- The film registry and gazetteer prototype use browser local storage; they are not a shared public database.
- KALI9 registry records are stored in Cloudflare KV. KV is suitable for lightweight registry/configuration reads, but it must not be treated as an atomic, strongly consistent financial ledger.
- The current human identity route records a submitted name; it does not prove a real-world identity.
- Device registration records manufacturer/model details; it does not cryptographically prove hardware ownership or authenticity.
- EON links are created with `pending-verification`; the current code does not complete a verification ceremony.
- Existing health output is a service health response, not proof that every registry workflow has been tested end-to-end.
- No CloudCoin issuance, reserve, redemption, payment, transaction, country-membership, referendum, contribution, development-fund, trade-settlement, or public-audit system is implemented in this repository.
- The current API uses a single bearer token for protected registry endpoints. It is not a production role/permission model for public governance or financial operations.
- CORS currently allows every origin. Any future authenticated browser API needs a deliberate origin and session/security design.

## 3. Proposed public information architecture

The public website should be a distinct portal layer. The existing map should remain available as a feature, not be discarded or silently repurposed.

### Primary navigation

1. **Home** — EON purpose, principles, current status, and clear paths for first-time visitors.
2. **World Map** — country participation and geographic development view; reuse the existing map as a foundation where appropriate.
3. **People** — public participation, proposals, community initiatives, and accessible offline participation instructions.
4. **Trust Exchange** — explain the proposed trust and trade model; show only verified, publishable records.
5. **Common Fund** — country/community contributions, allocations, and fund rules once an audited data source exists.
6. **Development** — project directory, objectives, budgets, milestones, progress, and outcomes.
7. **Public Ledger** — public financial summaries and verifiable transaction references after a real ledger is designed.
8. **People's Voice** — consultations, proposals, and public decisions with clear status and methodology.
9. **Audit Centre** — independent audit reports, findings, corrections, and follow-up.
10. **Constitution** — principles, membership rules, rights, duties, and amendment process.

Every module must clearly label information as **verified**, **officially reported**, **independently audited**, **community submitted**, or **unverified**. Never present an unverified claim as an established fact.

## 4. Trust, privacy, and inclusion rules

- Publish public-interest information, not private personal financial details.
- Never expose personal wallet balances, private addresses, identity documents, authentication secrets, or sensitive transaction metadata.
- Public country contributions and public project expenditure may be disclosed with source, timestamp, status, and audit trail.
- Provide a non-digital route for people who cannot or do not wish to use the website.
- Make public pages mobile-first, keyboard accessible, screen-reader friendly, and available in Bengali and English as an initial language baseline.
- Avoid designing public participation so that wealth, device ownership, or internet access buys influence.
- Build transparent correction, appeal, dispute-resolution, and audit procedures into any future trust or governance workflow.

## 5. Architecture boundaries

### A. Public portal (presentation layer)

A responsive, accessible website that reads public, approved data through versioned read APIs. It must not contain privileged API tokens or directly write to administrative/financial data stores.

### B. E248 EON Worker (gateway layer)

Keep the current Worker routes compatible while adding new versioned routes deliberately. Separate public read endpoints from authenticated administrative or participant actions. Validate input, enforce rate limits, log security-relevant events without leaking secrets, and use explicit authorization scopes.

### C. KALI9 registries (identity/device/link layer)

Treat current registry endpoints as an early prototype. Before real identity or hardware verification, define proofing, consent, recovery, revocation, duplicate handling, appeals, and data-retention policies. A name in KV is not verified identity.

### D. Authoritative data layer

Use a transactional database for governance records and financial/accounting records. Do not implement CloudCoin balances, issuance, reserve accounting, trade settlement, or fund transfers on KV. Financial operations need atomic transactions, immutable/auditable journal entries, reconciliation, controlled corrections, and independent review.

### E. Offline participation layer

Support paper-based and in-person submission/verification through approved local institutions, with clear receipt numbers, published procedures, and later digitisation that preserves the original record and audit trail.

## 6. CloudCoin and monetary-system boundary

CloudCoin (CC) is a proposed EON monetary/settlement unit. The project design currently specifies a fixed reference definition of **1 CC = ₹101 INR**. This is a design rule, not evidence of market value, guaranteed redemption, or a funded reserve.

No monetary feature should be represented as operational until the project has documented and independently reviewed:

- legal and regulatory pathway in each relevant jurisdiction;
- issuer and governance authority;
- reserve assets, custody, proof, reconciliation, and independent audits;
- redemption and settlement rights and liquidity arrangements;
- issuance, destruction, and accounting controls;
- fraud, sanctions, dispute, insolvency, and operational-risk procedures.

The website may explain the proposal, but must not imply that CloudCoin can currently be purchased, redeemed, transferred, or used for settlement unless those services are actually implemented and legally authorised.

## 7. Recommended delivery sequence

### Phase 0 — preserve and baseline
- Keep `main` unchanged.
- Work in a dedicated feature branch.
- Record current API contracts and test existing map/Worker behaviour.
- Confirm which domain serves the map today and whether the main Bol India site is deployed from this repository or another project.

### Phase 1 — public portal shell
- Add a separate portal entry page and shared navigation.
- Keep the existing Universe Map accessible at its current path.
- Add accessible Bengali/English language scaffolding.
- Use clearly marked placeholder states where live data does not exist.

### Phase 2 — read-only transparency
- Add a public data model and read-only API for country/project records.
- Display source, verification state, update time, and audit reference.
- Do not expose private identity or financial data.

### Phase 3 — participation and governance
- Design proposals, consultations, referendum rules, identity/eligibility proofing, offline participation, dispute handling, and public result verification before enabling votes.

### Phase 4 — financial and trade systems
- Only after legal, governance, reserve, accounting, and security design review, implement transactional financial services and verified trade records.

## 8. Acceptance criteria for the first portal release

- Existing map still works at its existing URL/path.
- Existing KALI9 health and registry API contracts are not silently broken.
- Portal navigation works on mobile and desktop.
- Bengali and English content can be selected without losing page context.
- Every data card displays its source and verification status.
- Placeholder/demo data is visibly labelled and cannot be mistaken for live EON records.
- No secret or privileged token is shipped to the browser.
- No public financial or identity data is fabricated.
- No financial feature is described as live before it is actually implemented and validated.

## 9. Open decisions before implementation

1. Does `bolindia.jaagobangali.com` currently point to this Worker, a different Worker, or a separate hosting project?
2. Should the root of this Worker become the public portal, with the map moved to a stable `/map` route, or should the portal be hosted separately and link to the map?
3. What is the authoritative source for country membership and project data at launch?
4. Who is authorised to verify public records and publish audit reports?
5. What offline institutions or local processes can receive and verify participation?

**Implementation rule:** do not replace the existing map homepage or deploy a domain-routing change until the current production route and domain binding have been confirmed.


## 10. PR — Psychological Rhythm (human-experience principle)

**PR means Psychological Rhythm.** It is a design principle for the emotional and cognitive journey through Bol India and EON. The aim is to make participation understandable, meaningful and welcoming — never manipulative, compulsive, or addictive.

The intended five-stage rhythm is:

1. **Curiosity** — help a person understand what the platform is and invite exploration without pressure.
2. **Excitement** — make discovery engaging through clear, useful opportunities and meaningful progress.
3. **Connection** — help people find communities, people, ideas and shared interests.
4. **Trust** — earn confidence through privacy, transparent rules, reliable evidence, accessibility and accountability.
5. **Satisfaction** — show people the real value and outcome of their participation, without manufacturing urgency or reward loops.

### Product-design requirements

- Every important user journey should make its next step clear and voluntary.
- Do not use deceptive scarcity, shame, fear, social pressure, streak penalties, or endless engagement loops.
- Do not rank a person's worth by followers, likes, wealth, status or activity volume.
- Give users control over notifications, visibility, connected accounts and participation.
- Make trust visible through sources, verification labels, explanations, correction paths and appeal routes.
- Measure success through comprehension, task completion, accessibility, user-reported usefulness and meaningful outcomes — not time spent or compulsive return frequency.
- Respect different cognitive, sensory and physical access needs; provide calm, readable and low-bandwidth experiences.

**Core rule:** People should return because Bol India offers value, belonging and purpose — not because the platform exploits their attention.
