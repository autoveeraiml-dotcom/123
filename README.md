# Eventech website

Static redesign of eventech.in: Home, About Us, What We Do, Clients, Gallery, Contact us. Page addresses match the live site.

- `site/` is the finished website. Upload its contents to the web server's root folder.
- `content/` holds the text, client list and photo list.
- `src/build.mjs` holds the page templates.
- `site/assets/site.css` and `site/assets/site.js` hold the styling and interactions.

After changing `content/` or `src/`, rebuild with Node 18 or later (nothing to install):

```bash
node src/build.mjs
```

Preview at http://localhost:8000:

```bash
python3 -m http.server 8000 --directory site
```

Smooth scrolling uses Lenis (MIT licence), kept in `site/assets/lenis.min.js`.

The contact form opens the visitor's email app, because the site has no server code. Fonts: Bodoni Moda and Instrument Sans, SIL Open Font License.
