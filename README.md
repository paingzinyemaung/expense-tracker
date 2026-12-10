# Expense Tracker

A mobile-first personal finance app for recording income and expenses, installable as a PWA. Built to practice full-stack fundamentals. The interface is in Burmese.

**Live demo:** https://expense-tracker-pzym.vercel.app

## Features

- **Authentication**: register with email verification (a 6-digit code sent by email), login and logout
- **Categories**: create, edit and delete categories with a color palette
- **Transactions**: add, edit and delete income and expenses, with month, type and category filters
- **Dashboard**: monthly balance, expense breakdown by category and recent transactions
- **Installable PWA**: add to the home screen and use it like a native app
- **Responsive UI**: mobile-first layout with light and dark themes

## Tech stack

| Area     | Technologies                                                                                       |
| -------- | -------------------------------------------------------------------------------------------------- |
| Frontend | React, Vite, TypeScript, Tailwind CSS, daisyUI, React Router, TanStack Query, React Hook Form, Zod |
| Backend  | Node.js, Express, TypeScript, Prisma, JWT, Nodemailer                                              |
| Database | PostgreSQL (Neon)                                                                                  |
| Hosting  | Vercel                                                                                             |

## Highlights

- **Secure sessions:** a short-lived access token kept in memory and a rotating refresh token stored in an httpOnly cookie.
- **Email verification:** hashed one-time codes with expiry, limited attempts and a resend cooldown.
- **Private data:** every query is scoped to the signed-in user.
- **Time zones:** dates are stored in UTC and months are computed in the user's local time zone.
- **Validation:** Zod schemas on both the client and the server.

## Roadmap

- AI-assisted entry (turn a sentence such as "coffee 3500" into a transaction)
- Automated tests and CI

## License

Released under the [MIT License](LICENSE).

## Author

Paing Zin Ye Maung

---

⭐ Feel free to star this repository if you found it useful!
