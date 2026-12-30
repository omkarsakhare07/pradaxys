# Pradaxys PLM Hub

Official knowledge website of **Pradaxys Technologies Private Limited** (Pune, India), "Your Partner in PLM Knowledge & Technology". It publishes PLM software overviews, Siemens Teamcenter topics, career guidance, tutorials and industry blog posts.

## Tech stack
Next.js 14 (App Router) · React 18 · Tailwind CSS 3 · Node.js 20+. No database, no backend services. Pages are pre-built as static HTML (only Search renders on request).

## Features
- 6 content sections: PLM Software, Teamcenter, Technologies, Modules, Careers, Learning (51 entries) plus a Blog (4 posts)
- Pages: Home, About Pradaxys, About PLM, section lists and detail pages, Search, Contact
- Site-wide search across all entries and posts
- Light/dark theme (remembers choice; logo turns white in dark mode)
- Fully responsive (320px phones to wide desktops), animated full-screen mobile menu
- SEO: sitemap.xml, robots.txt, page titles/descriptions, Organization structured data
- Branded 404 page, security headers (nosniff, frame deny, referrer policy)
- Accessible: labelled controls, keyboard (Esc closes menu), reduced-motion support

## Project structure
```
app/          routes (layout, home, [section], blog, search, contact, about, about-plm, not-found, sitemap, robots)
components/   Header, Footer, ContactForm, Counter, Effects, Icons, ui (shared blocks)
data/seed.js  ALL site content (entries and blog posts)
lib/          content.js (data helpers), sections.js (section names, nav links)
public/img/   logo, hero and banner images
```

## Quick start on Ubuntu (local hosting)
```
# 1. Install Node.js 20 (once)
sudo apt update && sudo apt install -y curl unzip
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs
node -v            # should show v20 or higher

# 2. Unzip into your Linux home folder (NOT /mnt/d) and enter the project
unzip pradaxys-plm-hub.zip -d ~
cd ~/pradaxys-plm-hub        # package.json must be in this folder

# 3. Install, build and start
./run.sh 3001                # then open http://localhost:3001
```
Stop the server with Ctrl+C. If `./run.sh` is not executable: `chmod +x run.sh` or run `bash run.sh`.
Error "ENOENT package.json" means you are in the wrong folder: run `ls` and make sure you can see `package.json`.

## Run locally
```
npm install
npm run dev -- -p 3001      # http://localhost:3001
```
Production check: `npm run build && npm start`.
On WSL, keep the project in the Linux filesystem (e.g. `~/site`), not `/mnt/d`, to avoid npm errors.

## Editing content
- Add or edit PLM items and blog posts in `data/seed.js` (copy an existing row). Pages, search and sitemap update automatically.
- Company address, email and CIN: `components/Footer.js`, `app/contact/page.js`, `app/about/page.js`, `app/layout.js`.
- Colours are CSS variables in `app/globals.css`.

## Contact form
Opens the visitor's email app with the message addressed to pradaxystechnologies@gmail.com. No server needed. To store messages, add a database or email service and a server action later.

## Environment
Optional `.env.local` (see `.env.example`): `NEXT_PUBLIC_SITE_URL` = final public URL (used for sitemap and metadata).

## Deploy (Vercel, recommended)
1. Push to GitHub (`.env*` is git-ignored).
2. Vercel → Add New Project → import the repo → set `NEXT_PUBLIC_SITE_URL` to your https domain → Deploy.
3. Add the custom domain in Vercel → Settings → Domains. HTTPS is automatic.
Any Node 20+ host also works with `npm run build && npm start`.

## Adding a database later
Replace the helpers in `lib/content.js` with queries (Postgres/Supabase etc.) and add a server action for the contact form. Pages need no other change.
