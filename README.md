# SPARE QA Assessment – Product Hunt

**Testing Product Hunt through GraphQL API Automation, Playwright E2E Testing and Exploratory Testing.**

## 1. Project Overview

This project evaluates Product Hunt's web application and GraphQL API from a QA perspective.

The assessment focuses on understanding critical user journeys, validating API behaviour, identifying inconsistencies and exploring potential security considerations.

The project includes:

- Exploratory testing of the Product Hunt web application.
- GraphQL API automation using Bun and TypeScript.
- End-to-end browser automation using Playwright.
- Authentication, input validation and pagination testing.
- Documentation of observed behaviours, potential issues and areas for further investigation.

## 2. Technology Stack

| Technology | Purpose |
|---|---|
| Bun | JavaScript runtime and test runner |
| TypeScript | Type-safe test development |
| Playwright | Browser automation and E2E testing |
| GraphQL | Product Hunt API communication |
| Fetch API | Sending GraphQL HTTP requests |
| Chromium | Browser used for E2E tests |

## 3. Project Structure

```text
SPARE-qa-assessment/
│
├── clients/
│   └── graphql-client.ts
│
├── queries/
│   └── posts.query.ts
│
├── types/
│   └── graphql.types.ts
│
├── tests/
│   └── posts.test.ts
│
├── e2e/
│   ├── homepage.spec.ts
│   ├── navigation.spec.ts
│   └── submission.spec.ts
│
├── playwright.config.ts
├── package.json
├── bun.lock
├── tsconfig.json
├── .env.example
├── .gitignore
├── README.md
├── TEST_STRATEGY.md
└── REPORT.md
```

## 4. Prerequisites

Before running the project, ensure the following are installed:

- Git
- Bun
- A Product Hunt developer access token for authenticated API tests

Bun installation: https://bun.sh/

## 5. Setup Instructions

### Step 1: Clone the repository

```bash
git clone https://github.com/shashwatdixit10/SPARE-qa-assessment.git
cd SPARE-qa-assessment
```

### Step 2: Install dependencies

```bash
bun install
```

### Step 3: Install Playwright Chromium

```bash
bunx playwright install chromium
```

### Step 4: Configure environment variables

Create a local `.env` file in the project root.

Copy the contents of `.env.example` and provide your own Product Hunt developer token.

Example:

```env
PRODUCT_HUNT_API_URL=https://api.producthunt.com/v2/api/graphql
PRODUCT_HUNT_API_TOKEN=your_product_hunt_developer_token
```

### Step 5: Generate a Product Hunt developer token

1. Sign in to Product Hunt.
2. Open the Product Hunt API documentation: https://api.producthunt.com/v2/docs
3. Navigate to the developer application dashboard: https://api.producthunt.com/v2/oauth/applications
4. Create or select an application.
5. Generate an access token using the available developer flow.
6. Add the token to your local `.env` file.

The developer API token is used for GraphQL API requests. It is separate from the browser login session used for authenticated UI testing.

## 6. Running the Test Suites

API and E2E tests are maintained separately so that backend behaviour and browser-visible functionality can be validated independently.

### 6.1 GraphQL API Tests

Run:

```bash
bun run test:api
```

The API test suite covers:

- Posts retrieval and response fields.
- Authenticated viewer information.
- Pagination behaviour.
- Duplicate detection across consecutive pages.
- Negative pagination input behaviour.
- GraphQL validation errors.
- Missing and invalid access tokens.
- Deprecated User schema fields.

### 6.2 Playwright E2E Tests

Run:

```bash
bun run test:e2e
```

Run tests with a visible browser:

```bash
bun run test:e2e:headed
```

The E2E suite covers:

- Homepage product and forum-thread visibility.
- Search interaction.
- Sign-in modal and authentication options.
- Browser navigation and back navigation.
- Unknown product URL handling.

### 6.3 View the Playwright HTML Report

```bash
bun run test:e2e:report
```

Playwright generates an HTML report after test execution. Generated reports and test-result folders are excluded from version control.

### 6.4 Type Checking

Run:

```bash
bun run typecheck
```

## 7. Test Execution Results

The following results are from the latest recorded test execution.

### GraphQL API Suite

| Metric | Result |
|---|---:|
| Total tests | 8 |
| Passed | 8 |
| Failed | 0 |

All eight API tests passed.

### Playwright E2E Suite

| Metric | Result |
|---|---:|
| Total tests | 8 |
| Passed | 5 |
| Failed | 0 |
| Skipped | 3 |

Five browser tests passed. Three signed-in scenarios were skipped in automation because the required authenticated browser session and test data were unavailable.

The skipped scenarios were also explored manually, and their corresponding application behaviours were checked. Manual verification is reported separately and is not counted as automated test execution.

Google authentication encountered restrictions in the automated browser, preventing execution of the signed-in scenarios through Playwright.

## 8. Key Findings

Exploratory testing identified several behaviours worth further investigation:

- Missing and invalid API tokens were rejected with HTTP 401.
- Unknown GraphQL fields returned validation errors.
- Requests for more than 20 posts returned 20 records in the tested examples.
- Negative pagination inputs returned HTTP 200 with empty results.
- Invalid product URLs were rejected by the submission interface.
- Empty forum titles triggered required-field validation.
- A logged-out upvote interaction temporarily changed the displayed count. The cause and server-side persistence were not confirmed.

These findings are documented as observations rather than confirmed defects.

Refer to [REPORT.md](REPORT.md) for detailed UI, API and security observations.

## 9. Architecture and Design Decisions

### Separation of API and UI Tests

API tests and E2E tests are maintained separately because they validate different layers of the application.

- API tests focus on GraphQL responses, authentication, pagination and schema behaviour.
- E2E tests focus on user interactions and browser-visible behaviour.

### Reusable GraphQL Client

A reusable GraphQL client is maintained in `clients/graphql-client.ts`. This avoids duplicating request logic across API tests and centralises endpoint configuration, authentication and response handling.

### Separate Queries and Types

GraphQL queries are maintained in the `queries/` directory, while TypeScript types are maintained in the `types/` directory. This improves organisation and maintainability.

### Environment-Based Configuration

The API endpoint and developer token are configured through environment variables rather than hardcoded credentials.

### Playwright

Playwright is used to automate browser interactions and verify visible application behaviour using user-facing selectors and assertions.

## 10. Limitations

- Three signed-in E2E scenarios remain skipped in automated execution.
- Google authentication could not be automated because of restrictions encountered in the controlled browser.
- The observed pagination behaviour has not been fully compared against a definitive API contract.
- The upvote observation requires further network and server-side investigation.
- Security testing was limited to the checks described in the findings report. No confirmed security vulnerability was established.

## 11. What I Would Do With More Time

- Set up a dedicated test account and controlled test data for authenticated E2E scenarios.
- Investigate the upvote behaviour through network requests and persisted state.
- Expand pagination and rate-limit coverage.
- Add authorisation tests across different user accounts.
- Perform deeper testing of user-generated content and input sanitisation.
- Expand browser coverage and add accessibility checks.

## 12. Additional Documentation

- [Test Strategy](TEST_STRATEGY.md)
- [Exploratory Testing and Security Observations](REPORT.md)

---

**Assessment:** SPARE QA Assessment – Product Hunt

**Focus:** GraphQL API Automation, Playwright E2E Testing and Exploratory Testing