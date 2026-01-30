# Family Tree Builder 🌳

A reusable, picture-based family tree web app built with React, ReactFlow, and IndexedDB. Create, visualize, and share your family connections—no backend, no accounts needed.

**Live Demo:** Deploy on GitHub Pages (see [Deployment](#deployment) below)

## Features

✓ **Visual Canvas** — Zoomable, pannable family tree with drag-and-drop nodes  
✓ **Photo Support** — Add profile photos to each family member  
✓ **Smart Relationships** — Link parent-child and spouse connections visually  
✓ **Undo/Redo** — Full history stack; undo mistakes with Ctrl+Z, redo with Ctrl+Y  
✓ **Local-First Storage** — All data saved to browser (localStorage + IndexedDB)  
✓ **Export & Import** — JSON files or ZIP bundles with embedded photos  
✓ **Search** — Find and jump to any person instantly  
✓ **Mobile-Friendly** — Responsive UI optimized for phones and tablets  
✓ **No Backend** — 100% GitHub Pages compatible

## Quick Start

### Prerequisites

- Node.js 16+ and npm

### Installation

```bash
# Clone or download the project
cd family-tree-builder

# Install dependencies
npm install

# Start local dev server
npm run dev
```

Then open your browser to `http://localhost:5173`.

## Usage Workflow

### 1. Add a Person

- Click **+ Person** button
- A new card appears on the canvas
- Click the card to select and edit

### 2. Edit Person Details

- Click a card to open the editor panel (right side on desktop, full-screen on mobile)
- Enter name, birth year, and optional notes
- Click **Photo** to upload an image
- Click **Save**

### 3. Create Relationships

After selecting a person, use the quick action buttons:

- **+ Child** — Add a child and auto-link
- **+ Parent** — Add a parent and auto-link
- **+ Spouse** — Add a spouse and auto-link

Or **drag connections manually:**

- Drag from a node's bottom handle to another node's top handle to create a parent-child link
- Double-click any edge to delete it

### 4. Search & Navigate

- Type a name in the search box
- The canvas auto-centers on the matching person

### 5. Export & Share

- **Export** — Downloads as `.json` (structure only, no photos)
- **Export ZIP** — Downloads as `.zip` with tree + all photos embedded
- **Import** — Load a `.json` file (images from IDB if present)
- **ZIP** — Load a `.zip` file (restores tree + photos)

### 6. Undo & Redo

- Press **Ctrl+Z** (or **Cmd+Z** on Mac) to undo
- Press **Ctrl+Y** (or **Cmd+Shift+Z** on Mac) to redo
- Use **↶ Undo** / **↷ Redo** buttons in toolbar
- History stack keeps last 50 actions

## Local Storage & Data

- **Tree structure** → localStorage (`ftb_tree_v1` key)
- **Photos** → IndexedDB (`family-tree-builder` database)
- **Persistence** → Automatic, survives page reload
- **Export size** → ZIP files are typically 2–10 MB depending on photo count

## Mobile Tips

- **Phone layout** — Toolbar stacks vertically, editor goes full-screen
- **Touch** — Swipe to pan canvas, pinch to zoom
- **Small screens** — Buttons enlarge for easier tapping

## Development

### Project Structure

```
src/
  App.jsx              # Main app, ReactFlow canvas, export/import logic
  idb.js               # IndexedDB helpers for photo storage
  components/
    Toolbar.jsx        # Top bar (title, search, buttons)
    PersonNode.jsx     # Card component (photo + name + year)
    PersonEditor.jsx   # Edit form (right panel or full-screen on mobile)
  store/
    useTreeStore.js    # State management (localStorage-backed)
  index.css, App.css   # Minimal styling
```

### Tech Stack

- **React 19** — UI framework
- **Vite** — Build tool
- **ReactFlow** — Canvas/node visualization
- **IndexedDB (`idb`)** — Client-side image storage
- **JSZip** — ZIP export/import
- **Nanoid** — ID generation

### Build

```bash
npm run build       # Creates optimized dist/ folder
npm run dev         # Dev server with HMR
npm run lint        # Linting check
```

## Deployment

### Deploy to GitHub Pages

1. **Update `vite.config.js`** for your repo name:

   ```javascript
   // If your repo is: github.com/yourname/family-tree-builder
   export default defineConfig({
     plugins: [react()],
     base: "/family-tree-builder/", // Add this line
   });
   ```

2. **Build the app:**

   ```bash
   npm run build
   ```

3. **Create a `gh-pages` branch** (if new repo):

   ```bash
   git checkout --orphan gh-pages
   git rm -rf .
   ```

4. **Deploy using GitHub Actions** (easiest):

   - Create `.github/workflows/deploy.yml`:

     ```yaml
     name: Deploy to GitHub Pages

     on:
       push:
         branches: [main]

     jobs:
       build:
         runs-on: ubuntu-latest
         steps:
           - uses: actions/checkout@v3
           - uses: actions/setup-node@v3
             with:
               node-version: 18
           - run: npm install
           - run: npm run build
           - uses: peaceiris/actions-gh-pages@v3
             with:
               github_token: ${{ secrets.GITHUB_TOKEN }}
               publish_dir: ./dist
     ```

   - Push to `main`, and GitHub will auto-deploy the `dist/` to `gh-pages`

5. **Enable GitHub Pages:**
   - Go to repo Settings → Pages
   - Select `gh-pages` branch as source
   - Your site will be live at `https://yourname.github.io/family-tree-builder/`

### Manual Deploy

Alternatively, copy the `dist/` folder contents to a web server or static host (Netlify, Vercel, etc.).

## Future Ideas

- **Auto-Layout** — Automatic positioning by generations
- **Themes** — Dark mode, custom colors
- **Encryption** — Encrypted exports for privacy
- **Multi-Tree** — Manage multiple family trees
- **Invite Links** — Share trees collaboratively (with backend)
- **Tree Wizard** — Guided setup for first-time users
- **Generational Stats** — Show tree depth, sibling counts, etc.

## Troubleshooting

### Photos not saving?

- Check browser console for IndexedDB errors
- Clear cache and reload

### Tree not loading after import?

- Ensure JSON/ZIP is valid and from a recent export
- Check that image references match filenames in ZIP

### Slow on large trees (100+ people)?

- This is expected; no virtualization yet
- Consider splitting into separate tree files per generation

## Contributing

This is a standalone, GitHub Pages–friendly template. Feel free to fork and customize!

## License

MIT

---

**Built with ❤️ for sharing family stories.**
