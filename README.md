# Femar Machine Inc. website

A plain HTML site with no website builder or database. It's free to host on
**GitHub Pages** or **Cloudflare Pages**.

## Adding and removing gallery photos

All photos live in the **`gallery`** folder. You never edit any code to change the gallery.

**Add photos (works from a phone too):**
1. Open the repo on github.com and go into the `gallery` folder.
2. Click **Add file → Upload files**, drop in your photos and click **Commit changes**.
3. Wait about a minute. The site rebuilds itself and the photos appear.

**Remove a photo:** open it in the `gallery` folder, click **⋯ → Delete file**, then **Commit changes**.

**Captions** come from the file name: `Large-drive-shaft.jpg` shows as "Large drive shaft".
Camera names like `IMG_4021.jpg` get no caption.

**Order:** new uploads show first. To set the order yourself, start file names with numbers,
for example `01-Coupling.jpg`, `02-Baseplate.jpg`.

You don't need to shrink photos first. The build resizes them, fixes phone rotation
and strips GPS location data.

## Settings (top of the `<script>` in index.html)

```js
const CONTACT_EMAIL = "";   // your email, shown in the contact card
const WEB3FORMS_KEY = "";   // free key from https://web3forms.com, so the quote form emails you
```
Until a Web3Forms key is set, the form opens the visitor's email app (if CONTACT_EMAIL is set),
or asks them to call.

## Hosting option A: GitHub Pages
1. Create a repo (e.g. `femar-website`) and upload everything in this folder, including the hidden `.github` folder.
2. Go to **Settings → Pages → Source: GitHub Actions**.
3. Under **Settings → Pages → Custom domain**, enter `femarmachine.com`, then add the DNS records GitHub shows you
   (four A records plus a `www` CNAME). Tick **Enforce HTTPS** once it's available.

## Hosting option B: Cloudflare Pages
1. In Cloudflare, go to **Workers & Pages → Create → Pages → Connect to Git** and pick the repo.
2. Set the build command to `npm install && npm run build` and the output directory to `_site`.
3. Add `femarmachine.com` under **Custom domains**.
   (With Cloudflare you can delete the `.github` folder; it isn't used.)

## Preview on your own computer
```
npm install
npm run preview
```
