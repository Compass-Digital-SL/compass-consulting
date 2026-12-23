# Compass Consulting

A showcase website for a business consulting firm, designed and built by Compass Digital.
Creative direction: **Northstar, clarity for what's next**.

Built with [Astro](https://astro.build) as a fully static site. No client framework, no trackers, no third-party requests.

## Run it

Needs Node 22.12 or newer.

```
npm install
npm run dev       # local development
npm run build     # production build in dist/
npm run check     # type check
npm test          # checks the build in Chrome (run the build first)
```

`npm test` uses the Chrome installed on the computer. Run one part with `node tests/run.mjs html`, `layout`, `axe` or `use`. Add a viewport width to `layout` or `axe` to check that size only.

## Edit the content

| What | Where |
|---|---|
| Name, email, phone, WhatsApp, address, social links | `src/data/site.ts` |
| Services and the challenges linked to them | `src/data/services.ts` |
| Industries | `src/data/industries.ts` |
| Five-stage approach | `src/data/approach.ts` |
| Principles | `src/data/principles.ts` |
| Team | `src/data/people.ts` |
| Questions and answers | `src/data/faqs.ts` |
| Illustrative examples | `src/data/examples.ts` |
| Articles | `src/content/insights/*.md` |

Empty contact values show as "To be added". Each new service, example or article gets its own page, link and sitemap entry at the next build.

## Before this becomes a real firm's website

The repository started empty, so nothing about the firm could be verified. Items with a small brass ring on the site are drafts.

- [ ] Confirm the four service areas, what they cover and what clients receive
- [ ] Confirm the industries served
- [ ] Add contact details and social links
- [ ] Add real consultants, or remove the people page
- [ ] Confirm the FAQ answers. Each one states what is missing, including how fees work
- [ ] Confirm the five-stage approach matches how the firm works
- [ ] Replace or approve the sample articles and their author
- [ ] Replace the illustrative examples with real case studies when clients agree
- [ ] Have the privacy policy and terms reviewed
- [ ] Connect the enquiry form (below)
- [ ] Set `showDraftNotes` to `false` in `src/data/site.ts`, and remove the showcase note in `src/components/Footer.astro`

## Enquiry form

The form on `/contact/` is a **demonstration**. It validates the answers in the browser, then says plainly that nothing was sent. There is no backend.

To connect it, post the form data to your endpoint in the submit handler in `src/pages/contact.astro`, and show a "received" message only after the server confirms it. Then remove the demonstration notices, update `src/pages/privacy.astro`, and add the endpoint to `connect-src` in `vercel.json` if it is on another domain.

## Images

Every image is an original render of a plaster model, produced by a small path tracer in `tools/render`. There is no stock photography.

```
npm run render -- hero --preview   # quick look in tools/render/out
npm run render -- hero             # final image in src/assets/renders
```

## Deployment

Hosted on Vercel from `main`. `vercel.json` sets caching and security headers, including a content security policy. If the domain changes, update `site` in `astro.config.mjs`, the sitemap line in `public/robots.txt` and the address in `tests/run.mjs`.

See [DESIGN.md](DESIGN.md) for the design system and [CREDITS.md](CREDITS.md) for fonts and licences.

## Known upgrade

`npm audit` lists advisories against Astro 6 and its build tools. They concern server rendering and untrusted input at build time, and this site has neither: it ships static files built from its own content. The fix is Astro 7, which needs Node 22.23.4 or newer. Upgrade before adding server rendering or user-supplied content.
