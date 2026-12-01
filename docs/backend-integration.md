# Public backend integration

Next.js App Router uses direct browser requests through components/public-api.ts. Existing layout and CSS are preserved.

## Frontend environment (rebuild after changes)

- NEXT_PUBLIC_API_BASE_URL=https://api.akeem-group.com/api
- NEXT_PUBLIC_WEBSITE_SLUG=wbrgmbh
- NEXT_PUBLIC_TURNSTILE_SITE_KEY=<public Cloudflare site key>; leave empty only when backend CAPTCHA enforcement is disabled.

No admin token, API secret, websiteId or authentication cookies are used. Contact sends name/email/subject/message and optional captchaToken. Existing phone/company/project location inputs are included in message. Applications send applicantName/email/coverLetter/cv and optional captchaToken. Multipart Content-Type is assigned by the browser. PDF and DOCX only, at most 5 MiB. Server remains responsible for file content verification. Turnstile actions: contact and apply. Secret stays on backend.

## Contract evidence

Inspected sibling akeem-admin-BE source: src/jobs/jobs.module.ts, src/database/database.module.ts, src/common/dto.ts, src/common/query.ts and src/common/errors.ts. Job detail is a direct object with UUID id; listing is {data,total,page,limit}. Runtime schemas validate required job fields and nullable department/salaryRange. Backend validation message arrays are displayed. No automatic POST retries; failed submissions preserve input, successful submissions reset, CAPTCHA refreshes after every submission attempt.

## Live verification and remaining setup (2026-11-29)

GET https://api.akeem-group.com/api/public/websites/wbrgmbh/jobs?page=1&limit=20 returned HTTP 404: Website not found. Backend must register/activate the exact slug wbrgmbh, then publish jobs for it. No fallback jobs or fabricated UUIDs are used. Live detail schema could not be checked because no job UUID was returned; local backend source supplied the contract instead.

The same GET with Origin: https://www.wbrgmbh.com returned Access-Control-Allow-Origin: https://www.wbrgmbh.com. This production origin is allowed. Other origins and POST preflight have not been verified. Backend setting is CORS_ORIGINS (comma-separated exact origins): include https://www.wbrgmbh.com, https://wbrgmbh.com if served, and http://localhost:3000 for local development, preserving any existing entries. Allow GET/POST/OPTIONS and Content-Type. Add exposedHeaders: ['Retry-After'] to Nest enableCors so browsers can read rate-limit cooldowns; local backend source currently omits it.

If CAPTCHA is enabled, supply the public key and allow actual frontend hostnames in Cloudflare. Set the matching backend secret and validate contact/apply actions. Rebuild/redeploy after frontend environment changes. Live POST submission tests require user permission and were not performed.

## Careers page update (2026-12-01)

Careers moved off the homepage to /de/karriere (and /[locale]/karriere); /karriere redirects to the German route. Header/footer links and the language switcher preserve the route. Job details and multipart applications appear together on the separate careers page. Live jobs and detail GET now return 200; the earlier Website not found blocker is resolved. The published record is a test job. No live application was submitted.
