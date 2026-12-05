# WeHub

WeHub is a learning platform I built for creators and learners. Creators publish courses in Sanity Studio. Learners can find a course, enroll, work through videos and exercises, and pick up where they left off.

[Open the live demo](https://wehub.rashmiranjanparija.in/) · [Browse courses](https://wehub.rashmiranjanparija.in/#courses) · [Try the interactive lesson preview](https://wehub.rashmiranjanparija.in/#course-preview)

![WeHub homepage showing the course catalog and sample-course entry points](docs/screenshots/homepage.webp)

## Try the demo

1. Open the [sample lesson](https://wehub.rashmiranjanparija.in/#course-preview). Switch between **Student** and **Admin** to see how learners work through a lesson and how creators edit course content. The preview opens without signing in.
2. Browse the catalog by subject or use search. Sign in and enroll in [Responsive HTML and CSS](https://wehub.rashmiranjanparija.in/courses/responsive-html-and-css) to try the classroom and progress tracking for free.
3. Open a paid course to see Stripe Checkout in Sandbox. Use `4242 4242 4242 4242`, a future expiration date, and any three-digit CVC to simulate payment without a charge. [Stripe test card guide](https://docs.stripe.com/testing#cards)

## Screenshots

| Course catalog | Course details |
| --- | --- |
| ![WeHub catalog with topic filters and course cards](docs/screenshots/catalog.webp) | ![Responsive HTML and CSS course page with its syllabus and enrollment action](docs/screenshots/course.webp) |

| Interactive learner preview | Creator preview |
| --- | --- |
| ![Student preview showing a lesson outline, notes, and progress](docs/screenshots/lesson-preview.webp) | ![Admin preview showing modules and lesson editing in WeHub](docs/screenshots/admin-preview.webp) |

<details>
<summary>See Stripe Sandbox checkout</summary>

![Stripe Sandbox checkout example with the price and blank payment fields](docs/screenshots/checkout.webp)

</details>

## How I built it

| Feature | Implementation |
| --- | --- |
| Course publishing | Sanity models courses, modules, lessons, and instructors. Portable Text carries lesson notes and exercises alongside video. |
| Enrollment and access | Clerk handles sign-in. The server checks enrollment before rendering the classroom. Signed Stripe webhook events record paid enrollments. |
| Learning progress | **My Courses** shows enrolled courses and progress. The classroom saves lesson completion and can take learners to the next unfinished lesson. |
| Page loading | I streamed the homepage catalog and preview, rendered lesson notes on the server, and deferred video player setup until the learner presses Play. |

**Stack** · Next.js App Router, React, TypeScript, Tailwind CSS, Sanity, Clerk, Stripe, and Vercel.

### Measured performance

I audited the same signed-out mobile homepage before and after the production changes using Lighthouse 13.7. Over three cold runs per version, median Performance rose from **76 to 100** and median Largest Contentful Paint fell from **3.32 s to 1.48 s**, about **56% sooner**. These are lab measurements from December 5, 2026.

## Run locally

Use Node.js 22, pnpm, a Clerk development instance, and a Sanity dataset with published course content.

```bash
git clone https://github.com/rashmiofficial45/LMS-Platform.git
cd LMS-Platform
pnpm install --frozen-lockfile
```

Create `.env.local` with your own values.

```dotenv
NEXT_PUBLIC_BASE_URL=http://localhost:3000
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_your_value
CLERK_SECRET_KEY=sk_test_your_value
NEXT_PUBLIC_SANITY_PROJECT_ID=your_project_id
NEXT_PUBLIC_SANITY_DATASET=your_dataset
SANITY_API_TOKEN=your_sanity_read_token
SANITY_API_ADMIN_TOKEN=your_sanity_write_token
STRIPE_SECRET_KEY=sk_test_your_value
STRIPE_WEBHOOK_SECRET=whsec_your_endpoint_secret
```

Run `pnpm dev` and open [localhost:3000](http://localhost:3000). Sanity Studio is at [localhost:3000/studio](http://localhost:3000/studio). Add the local origin to the Sanity project’s CORS settings with credentials enabled when working in the embedded Studio.

To exercise paid enrollment locally, forward Stripe Sandbox events to `/api/stripe/webhook` and use that listener’s signing secret. The handler accepts `checkout.session.completed` and `checkout.session.async_payment_succeeded`.

```bash
pnpm build       # Production build
pnpm lint        # ESLint
pnpm typegen     # Regenerate Sanity types after changing the schema
```

Built by [Rashmi Ranjan Parija](https://github.com/rashmiofficial45).
