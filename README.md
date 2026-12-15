# The Digital Pasal

Demo online store for Nepal, rebuilt with Next.js 16 (App Router), React 19 and
Tailwind CSS v4. Cart, wishlist, accounts and orders are stored in the browser.
No real payments are taken.

## Run

    npm install
    cp .env.example .env.local     # add your Google / Facebook IDs (optional)
    npm run dev                    # http://localhost:3000

Other scripts:

    npm run build       production build
    npm start           serve the production build
    npm run typecheck   TypeScript check
    npm test            unit tests (Vitest)

Google sign-in: create an OAuth "Web application" client in Google Cloud Console
and add `http://localhost:3000` (and your live address) to the authorised
JavaScript origins. Social sign-in only signs the visitor in on the browser; a
real store must also verify the login on a server.

## Folders

    src/app/                  routes (App Router): one folder per page
      layout.tsx              root layout, metadata, shell
      providers.tsx           react-query and shop state
      <route>/page.tsx        server page: metadata and data from the URL
    src/components/
      layout/                 header, footer, logo, account menu, site layout
      home/                   home page sections
      product/                product card, rail, listing, filters, detail
      common/                 shared helpers, pagination, newsletter, info pages
      auth/                   auth layout and social sign-in
      pages/                  interactive page views (cart, checkout, profile...)
      ui/                     dialog, accordion, toast
    src/context/              cart, wishlist and account state
    src/data/                 product catalogue
    src/lib/                  pricing, pagination, storage, listing search, auth
    src/test/                 unit tests
    public/                   images and static files
    scripts/                  utility scripts

## How the pages are organised

Each route in `src/app` is a server component. It reads the URL
(`searchParams`, `params`), sets the page metadata and renders a client view from
`src/components/pages` or `src/components/product`. Filters, sorting, pagination
and tabs are kept in the URL, so views can be bookmarked and shared.

## Demo login

Demo only: passwords are not checked or stored, so do not use a real password.
The demo account is `roshan@example.com` / `Demo1234` (click "Fill demo details"
on the login page). Any valid email with a password of 8+ characters containing a
letter and a number also signs in. Sign-up keeps the profile in this browser.
