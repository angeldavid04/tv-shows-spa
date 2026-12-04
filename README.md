# TVShows SPA

A single-page app to browse TV shows, search for series and explore actors, built with **vanilla JavaScript** and **native Web Components** — no frameworks, no build step.

This project is a hands-on practice for deepening my knowledge of HTML, CSS and JavaScript: custom elements, Shadow DOM, slots, hash routing, asynchronous data fetching, loading states and responsive UI.

[Live demo](https://angeldavid04.github.io/tv-shows-spa/) · [Report an issue](https://github.com/angeldavid04/tv-shows-spa/issues)

## Index

- [Screenshots](#screenshots)
- [Features](#features)
- [Tech stack](#tech-stack)
- [Project structure](#project-structure)
- [Getting started](#getting-started)
- [Routes](#routes)
- [How it works](#how-it-works)
- [API reference](#api-reference)
- [Known limitations](#known-limitations)
- [License](#license)
- [Author](#author)

## Screenshots

| Shows | Show detail |
| :---: | :---: |
| ![Shows grid](./docs/screenshots/01-shows.webp) | ![Show detail](./docs/screenshots/02-show-detail.webp) |

| Search results | People |
| :---: | :---: |
| ![Search results](./docs/screenshots/03-search.webp) | ![People](./docs/screenshots/04-people.webp) |

| Contact | 404 page |
| :---: | :---: |
| ![Contact form](./docs/screenshots/05-contact.webp) | ![404 page](./docs/screenshots/06-not-found.webp) |

<p align="center">
  <img src="./docs/screenshots/07-mobile-menu.webp" alt="Mobile navigation menu" width="320">
  <br>
  <em>Mobile navigation</em>
</p>

## Features

- Browse a grid of TV shows with poster, title and previous episode.
- Show detail page with synopsis, genres, status, premiere date and an accordion of seasons and episodes.
- Actors/people grid.
- Debounced search (250 ms) with an `Enter` shortcut and a dedicated results page.
- Skeleton loaders while data is loading and a friendly error state when a request fails.
- Responsive header with a hamburger menu on mobile.
- Contact form with basic validation and a success toast.
- Hash-based routing, including a 404 page for unknown routes.

## Tech stack

- **HTML5** — semantic markup, `<template>`-less composition via slots, meta tags for SEO/social previews.
- **CSS** — custom properties (design tokens), native CSS nesting, `:host` / `::slotted` / `part`, fluid layouts with Grid and Flexbox, modern media query range syntax, `dvh`, `color-mix()`.
- **JavaScript (ES modules)** — custom elements, lifecycle callbacks, event delegation, `fetch` + `async/await`, closures and debouncing.
- **[TVmaze API](https://www.tvmaze.com/api)** — all show and people data.
- **CDN dependencies** — [DOMPurify](https://github.com/cure53/DOMPurify) for sanitizing HTML, [Hamburgers](https://jonsuh.com/hamburgers/) for the menu icon and Google Fonts (Raleway + Merriweather Sans).

There is **no package manager, bundler or build step** — the browser loads the ES modules directly.

## Project structure

```text
tv-shows-spa/
├── index.html                  # Entry point: fonts, global CSS, DOMPurify, app/index.js
├── docs/
│   └── screenshots/            # Images used in this README
└── app/
    ├── index.js                # Imports AppRoot (registers <app-root>)
    ├── AppRoot.js              # Root custom element: header + router
    ├── assets/
    │   ├── css/index.css       # Design tokens and global styles
    │   └── img/                # Illustrations and icons
    ├── components/
    │   ├── AppHeader.js        # Header and active nav link
    │   ├── AppMenu.js          # Responsive nav + hamburger menu
    │   ├── AppRouter.js        # Hash router and route table
    │   ├── AppSearch.js        # Debounced search input
    │   ├── AppToast.js         # Success toast with auto-hide
    │   ├── ContactForm.js      # Contact form + validation
    │   ├── ErrorMessage.js     # Shared error state
    │   ├── GenreChip.js        # Genre badge
    │   ├── NotFound.js         # 404 view
    │   ├── PeopleCard.js       # Person card
    │   ├── PeopleCardSkeleton.js
    │   ├── ShowCard.js         # Show card for the grid
    │   ├── ShowCardSkeleton.js
    │   ├── ShowSearchCard.js   # Horizontal search result card
    │   ├── ShowSynopsis.js     # Truncated synopsis
    │   ├── ShowsSearch.js      # Search results view
    │   ├── SingleShowSkeleton.js
    │   ├── ViewContact.js
    │   ├── ViewPeople.js
    │   ├── ViewShow.js
    │   └── ViewShows.js
    └── helpers/
        ├── ajax.js             # fetch wrapper that throws on non-2xx
        ├── api.js              # TVmaze endpoint constants
        ├── cleanHTML.js        # DOMPurify sanitizer
        ├── date.js             # Date formatting
        └── debounce.js         # Debounce with a cancel() method
```

## Getting started

### Requirements

- A modern browser (Chrome, Firefox, Edge or Safari).
- [Visual Studio Code](https://code.visualstudio.com/) with the [Live Server](https://marketplace.visualstudio.com/items?itemName=ritwickdey.LiveServer) extension.

### Run locally

1. Clone the repository:

   ```bash
   git clone https://github.com/angeldavid04/tv-shows-spa.git
   cd tv-shows-spa
   ```

2. Open the folder in VS Code.

3. Right-click `index.html` and choose **Open with Live Server** (or click **Go Live** in the status bar).

The app opens at something like `http://127.0.0.1:5500`.

> A static server is required: the app uses ES modules and `fetch`, which browsers block when opening `index.html` directly from the filesystem (`file://`).

## Routes

Routing is hash-based, so every view has a shareable URL.

| URL | View |
| --- | --- |
| `#/` or `#/shows` | Shows grid |
| `#/shows/:id` | Show detail |
| `#/shows/search?q=...` | Search results |
| `#/people` | People grid |
| `#/contact` | Contact form |
| anything else | 404 page |

## How it works

### Web Components and Shadow DOM

Every UI piece is a class extending `HTMLElement` and registered with `customElements.define()`. Each one creates an open shadow root, so its markup and styles stay encapsulated:

```js
export default class ShowCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
  }

  connectedCallback() {
    this.render();
  }
}
```

Components use the lifecycle (`connectedCallback`, `disconnectedCallback`, `attributeChangedCallback`) and observed attributes to react to changes — for example, `<app-menu open>` slides the mobile menu in and `<app-toast active>` shows the toast.

### Composition with slots

Parent components pass content into child components through slots:

```html
<show-card url="#/shows/1">
  <img slot="img" src="..." alt="...">
  <h2 slot="title">Show name</h2>
  <p slot="previous">Previous episode</p>
</show-card>
```

### Routing

`AppRouter` reads `location.hash`, splits the path from the query string, maps it to a tag name and replaces the current view. It listens to `hashchange`, so back/forward navigation works as expected.

### Data fetching

`helpers/ajax.js` wraps `fetch` and throws on non-2xx responses. Views render skeletons first, then swap in real content when the promise resolves, and fall back to `<error-message>` on failure.

### Security

HTML coming from the API (synopses, search terms) is sanitized with **DOMPurify** before being inserted into the DOM.

## API reference

Data comes from the public [TVmaze API](https://www.tvmaze.com/api) (no key required).

| Endpoint | Used for |
| --- | --- |
| `GET /shows?page=0` | Shows grid |
| `GET /shows/:id?embed=episodes` | Show detail and seasons |
| `GET /search/shows?q=:query` | Search results |
| `GET /people` | People grid |

## Known limitations

- The contact form is front-end only; it validates and shows a toast but does not send anything.
- Only the first page of shows is requested.
- Show details assume the API returns an image and embedded episodes.
- The rating on the show detail page is hard-coded; the search cards use the real API value.
- No automated tests, linter or build pipeline yet.

## License

Released under the [MIT License](./LICENSE).

## Author

**Angel López** — [@angeldavid04](https://github.com/angeldavid04)
