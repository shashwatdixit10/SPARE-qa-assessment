# Product Hunt – Exploratory Testing and Security Observations

## 1. Overview

I explored Product Hunt through its web application and GraphQL API (`https://api.producthunt.com/v2/api/graphql`), using my own developer token for API testing. My focus was on understanding the main user journeys, exploring how the application handles unexpected inputs, and identifying behaviours worth investigating further.

The findings below reflect what I observed during testing. They are not necessarily confirmed defects or security vulnerabilities.

## 2. UI Findings

| Area | What I explored | What I observed |
|---|---|---|
| Homepage | Homepage loading and product listings | Product names, descriptions, categories and upvote counts were displayed successfully. |
| Search | Searching for Artificial Intelligence | The search panel showed suggested topics, and selecting one opened its topic page. |
| Navigation | Opening a product and using browser Back | Navigation returned to the homepage as expected. |
| Invalid product page | Opening an unknown product URL | The application displayed a 404 page. |
| Sign-in | Opening the authentication flow | Multiple third-party sign-in options were available, including GitHub and LinkedIn. |
| Product submission | Entering an invalid product URL | The application displayed a message explaining that the provided link was invalid. |
| Forum discussions | Submitting a discussion without a title | A required-field validation message appeared. |
| Profile editing | Entering an invalid additional link | URL validation feedback was displayed. |
| Accessibility | Inspecting the Trending Forum Threads section | The section title was exposed as a link rather than a heading in the accessibility tree. |

### 2.1 Upvote Count Behaviour While Logged Out

One interesting behaviour I noticed while exploring the upvote functionality was:

1. The displayed upvote count was initially 125.
2. Clicking the Upvote button opened the sign-in prompt, while the displayed count changed to 126.
3. Closing the prompt did not immediately restore the original count.
4. Repeating the interaction caused the displayed count to switch between 125 and 126.
5. Refreshing the page restored the original count of 125.

**Expected behaviour:** A logged-out user should not have their vote count changed unless a vote has been successfully accepted by the application.

**Observation:** The count changed in the UI even though authentication had not been completed. This may be related to temporary client-side state or optimistic UI updates.

I have not established whether the backend records any vote. Checking the corresponding network requests and persisted count would be the next step before determining the cause.

## 3. GraphQL API Findings

The API was explored through queries covering posts, users, authentication, pagination and schema information.

| ID | Area | What I observed | Follow-up |
|---|---|---|---|
| API-01 | Page size | Requests for 21, 50 and 100 posts returned 20 records, with additional pages indicated. | Clarify and document the maximum page size. |
| API-02 | Pagination inputs | `first: 0` and `first: -1` returned HTTP 200, empty edges, `hasNextPage: true` and no end cursor. | Clarify expected handling of zero and negative values. |
| API-03 | Authentication | Requests with missing or invalid tokens returned HTTP 401. | No unexpected behaviour observed. |
| API-04 | Query validation | An invalid field name (`nmae`) returned a validation error suggesting `name`. | No unexpected behaviour observed. |
| API-05 | Missing arguments | A query such as `{ user { id } }` returned `null` without a GraphQL error. | Clarify what should happen when neither `id` nor `username` is given. |
| API-06 | Documentation | The documented `GET /v2/oauth/token` example appeared to return posts, but the tested route returned HTTP 404. | Review the endpoint example and its intended usage. |

## 4. Security Observations

The security exploration was limited to non-destructive checks using the available API and public application functionality. I did not attempt to bypass authentication or access private user information.

| Area | Observation | Consideration |
|---|---|---|
| Authentication | Missing and invalid tokens were rejected with HTTP 401. | Positive observation for the tested queries. |
| Developer tokens | The documentation states that developer tokens do not expire. | Token exposure could have a longer-lived impact unless the token is revoked. |
| OAuth documentation | The standard authorization example omits `state`, while the PKCE section recommends it. | Review the standard flow documentation and clarify CSRF protection requirements. |
| GraphQL introspection | Schema information was accessible through introspection. | Common for public APIs; not a vulnerability by itself. |
| User-generated content | Forum discussions and product submissions accept user-provided content. | Input sanitisation and output encoding were not verified and need further testing. |

**Security assessment:** No security vulnerability was confirmed during this exploration. The observations above identify areas where documentation, configuration and additional security testing could provide more confidence.

## 5. Automation Results

The exploratory findings were complemented by automated API and browser tests.

### 5.1 GraphQL API Automation

| Metric | Result |
|---|---:|
| Total tests | 8 |
| Passed | 8 |
| Failed | 0 |

The API suite covered:

- Posts retrieval and response fields.
- Authenticated viewer information.
- Pagination behaviour.
- Duplicate detection across consecutive pages.
- Negative pagination input behaviour.
- GraphQL validation errors.
- Missing and invalid access tokens.
- Deprecated User schema fields.

All eight API tests passed in the latest execution.

### 5.2 Playwright E2E Automation

| Metric | Result |
|---|---:|
| Total tests | 8 |
| Passed | 5 |
| Failed | 0 |
| Skipped | 3 |

The five passing tests covered:

- Homepage product and forum-thread visibility.
- Search interaction.
- Sign-in modal and authentication options.
- Browser navigation and back navigation.
- Unknown product URL handling.

The three skipped scenarios covered:

- Product submission with an invalid URL.
- Forum submission with an empty title.
- Discussion deletion cancellation.

These scenarios were also explored manually, and the corresponding application behaviours were checked. They were not executed as automated tests and are therefore not counted as automated passing tests.

Google authentication encountered restrictions in the automated browser, which prevented execution of the signed-in scenarios through Playwright.

**Note:** Manual verification and automated execution are reported separately.

## 6. Next Steps

If I had more time and access to an approved test environment, I would prioritise:

1. Investigating the logged-out upvote behaviour by comparing UI changes, network requests and persisted backend data.
2. Confirming the pagination contract, including maximum page size and handling of zero and negative inputs.
3. Investigating rate-limit consumption across queries with different complexity.
4. Testing voting, editing, deletion and user permissions with dedicated test accounts and disposable data.
5. Reviewing OAuth implementation and testing user-generated content for appropriate input sanitisation and output encoding.
6. Verifying the documented OAuth endpoint and examples against actual API behaviour.

## 7. Summary

The exploration provided a useful understanding of Product Hunt's main discovery and community journeys, as well as its GraphQL API behaviour.

A few observations stood out, particularly the temporary upvote count change for logged-out users, pagination input handling, rate-limit behaviour and differences between API documentation and the tested endpoint.

I have kept these as findings rather than confirmed defects because further investigation is needed. My priority would be to collect supporting evidence, understand the intended behaviour, and then work with the engineering team to determine whether any changes are required.