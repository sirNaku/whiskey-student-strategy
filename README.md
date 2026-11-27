# Whiskey Student — strategy website

Ready to serve as-is: no build step, no hidden folders.

## Put it on GitHub Pages

1. Open your strategy repo on GitHub. Delete what's there, or create a new **public** repo (e.g. `whiskey-student-strategy`).
2. **Add file → Upload files.** Open this folder, select **everything inside it** (`index.html`, the other `.html` files, `styles.css`, `icon.svg`, `robots.txt`, `README.md` and the `source` folder) and drag it in. Commit.
   `index.html` must sit at the top of the repo, not inside a folder.
3. **Settings → Pages → Build and deployment → Source: Deploy from a branch → Branch: `main`, folder `/ (root)` → Save.**
4. Wait 1–2 minutes. The site is at `https://<your-username>.github.io/<repo-name>/`.

Anyone with the link can read it; search engines are told not to index it.

## The live calendar

The Calendar page and the "Coming up on YouTube" list read `data/plan.json`. The Whiskey Student app writes that file when you tap **Plan → Calendar → Publish plan**, and the site shows the change within a minute or two. Click any post on the calendar to open its detail page (`post.html`).

Only titles, platforms, pillars, series and dates are published. Scripts and shot lists stay in the app.

To change the content later, see `source/README.md`.
