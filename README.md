# Roblox Laurel Icons Explorer

Independent, unofficial web explorer for **Laurel Icon Pack** - a Roblox Studio plugin by **CMan_real** with 3,700+ icons. Search by name or asset ID, inspect a preview, and copy `rbxassetid://…` for Studio.

This is a static site. There is no build step.

**This project is not affiliated with, endorsed by, or sponsored by Roblox Corporation or CMan_real.** Roblox branding is used only to describe the platform the icons target. Laurel branding is used only to identify the icon pack being browsed.

## Credits

The icons, names, and Roblox asset IDs come from **CMan_real**’s Laurel plugin. Please use and support the original work:

- [Laurel Icon Pack on the Roblox DevForum](https://devforum.roblox.com/t/laurel-icon-pack-plugin-3700-icons/3405133)
- [Laurel Icon Pack on the Creator Store](https://create.roblox.com/store/asset/99400092492583/)
- [CManReal/laurel on GitHub](https://github.com/CManReal/laurel)

Laurel is a **fork of [Tabler Icons](https://github.com/tabler/tabler-icons)** by Paweł Kuna. Tabler Icons is **MIT-licensed**. This repository includes the required MIT copyright notice for that artwork. Some Tabler icons are omitted in Laurel because of Roblox filters.

Full legal text, both MIT licenses, and trademark notes live on the [legal notices page](legal.html) and in [`NOTICE.md`](NOTICE.md).

## Run locally

Any static file server from the repository root works. Example:

```bash
python -m http.server 8000
```

Then open `http://127.0.0.1:8000`.

## Docker / Coolify

The image is `nginx:alpine` serving the files as-is. Icon PNGs are cached as immutable; the catalog JSON and HTML use shorter cache times.

```bash
docker compose up --build
```

Or:

```bash
docker build -t roblox-icon-explorer .
docker run --rm -p 80:80 roblox-icon-explorer
```

In Coolify, point the application at this repository, use the included `Dockerfile`, and publish port **80**. Health check path: `/health`.

## Layout

```
index.html              Explorer UI
legal.html              Full licenses and credits
assets/                 CSS and JS (no bundler)
providers/              Icon sources (metadata + packs)
Dockerfile              nginx static host
nginx.conf              gzip, cache headers, open file cache
LICENSE.txt             MIT license for this explorer
NOTICE.md               Third-party notices
```

The UI is Laurel-only. On disk, each **provider** has `provider.json` and one or more **packs** (for example `default`, later `filled` / `outline`). If no pack is named, `default` is used. Laurel currently ships only `providers/laurel/packs/default/`. Extra providers or packs are not shown in the interface. See [`providers/README.md`](providers/README.md).

## TODO

- [ ] Optional HTTP API for catalog/search (needs an app server; nginx alone cannot do this)
- [ ] Add [`llms.txt`](https://llmstxt.org/) so agents can discover the project
- [x] Add my personal analytics to every page
- [ ] Add other open-source icon packs/plugins (which i should probably mention/list here lmao)
- [ ] Add light mode (unless this already exists)
- [ ] Maybe add a favicon? idk im very lazy to design a logo right now for this temporary/draft project bro. if it works it works and dont touch it, am i right?
- [ ] Add metadata and files needed for SEO, then submit it to Google so it will get indexed and findable online fr

## License

- Explorer website code: MIT, Copyright (c) 2026 acdev - see [`LICENSE.txt`](LICENSE.txt)
- Icon artwork: Tabler Icons MIT, Copyright (c) 2020-2026 Paweł Kuna, via Laurel by CMan_real - see [`NOTICE.md`](NOTICE.md) and [legal.html](legal.html)
