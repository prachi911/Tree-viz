# JSON Visualizer (workbench)

A small tool I built to poke at JSON and see how it hangs together. It renders a tree/graph view, lets you search by JSONPath, and gives you some quick stats. Nothing fancy — just handy.

If something feels rough around the edges, that’s because it probably is. PRs welcome.

## Quick start

```bash
npm install
npm run dev
```

Open the local URL Vite prints out and paste some JSON in the left panel. You can also fetch from a URL or drop a `.json` file.

## What’s inside

- React + TypeScript
- Vite (fast dev, quick builds)
- TailwindCSS for styling
- shadcn/ui bits for buttons/inputs
- @xyflow/react for the tree canvas

## Dev tips

- The main screen lives in `src/pages/Index.tsx`.
- The tree canvas is in `src/components/TreeVisualization.tsx` and custom nodes in `src/components/CustomNode.tsx`.
- If the layout looks weird after big JSON changes, smash the “fit view” control.
- I left a couple console logs in places while tuning layout — feel free to clean up if they annoy you.

## Project structure (rough)

- `src/components/` — UI pieces, tree, toolbar, inputs, etc.
- `src/pages/` — route-level components
- `src/lib/utils.ts` — tiny helpers
- `public/` — static assets

## Commands

- `npm run dev` — start dev server
- `npm run build` — production build
- `npm run preview` — preview the build locally

## Design notes

- Nodes are color-coded by depth so it’s easier to follow branches at a glance.
- In light mode I force darker node backgrounds so the text stays readable. In dark mode nodes flip to white cards.
- I kept animations tame on purpose. If you want more flair, go wild.

## Roadmap

- Better “expand all / collapse all” (right now it’s basic)
- Smarter JSONPath suggestions
- Export to SVG/PNG/JSON with nicer defaults
- Keyboard shortcuts (zoom, focus, search)

## Contributing

Open an issue if you spot something broken. Small PRs welcome. Please keep the code tidy and add a quick note explaining what you changed.

---

// quick fix — needs testing later

If you’re reading this far, thanks. Have fun breaking things and putting them back together. :)
