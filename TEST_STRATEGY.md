# Product Hunt – Test Strategy

As the sole QA engineer, my goal is to make sure users can discover products, engage with the community and launch without unexpected problems. I can't test everything in depth, so I prioritise by user impact and risk.

## 1. What matters most, and why

| Priority | Area | Why it matters |
|---|---|---|
| 1 | Discovery: homepage, search, product pages | Most journeys start here. If this fails, users never reach anything else |
| 2 | Votes and rankings | Wrong vote handling would damage trust and product visibility |
| 3 | Sign-in, submissions and forums | Failures stop makers launching and members taking part |
| 4 | GraphQL API | Developers build on it, so unexpected behaviour breaks their apps |
| 5 | Profiles and settings | Important, but less so than discovery and community journeys |

## 2. Testing approach

- **API (Bun + TypeScript):** responses, authentication, pagination, errors and rate limits. Quick to run and helps isolate backend issues.
- **UI (Playwright):** stable, high-value journeys with reliable locators and no fixed waits.
- **Exploratory:** real user journeys and negative cases such as invalid URLs, missing fields and unusual API inputs.
- **Regression:** run both suites regularly and investigate the cause of any flaky test.

## 3. Current coverage and findings

- **API:** 8 automated tests pass.
- **UI:** 5 logged-out browser tests pass.
- **Signed in:** Three signed-in E2E scenarios (invalid product URL, empty thread title, cancel thread deletion) remain skipped in automation and are not counted as passed. I checked these three manually and they behaved as expected. Google sign-in blocked the automated browser.
- **Voting:** not tested in depth. While logged out, the on-screen upvote count changed until refresh.
- **To clarify:** `posts` returns at most 20 records, and negative page sizes are accepted.

## 4. Risks and limitations

Third-party sign-in and bot protection limit browser automation, and a live site changes often. I would not create votes, posts or deletions just to test without an approved environment and disposable data. The biggest gap is data integrity and permissions in community actions.

## 5. With more time

I would ask for a staging environment and a test account approved for automation, then cover voting, submissions, deletion and permissions, add boundary tests to the API and run key journeys across browsers.
