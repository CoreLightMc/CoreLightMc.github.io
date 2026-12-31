# CoreLight website

`node build.mjs` writes the site to `public/`; open `public/index.html`, or run `node serve.mjs` and go to http://localhost:4173. Only Node is needed.

- `plugins/` has one JSON file for each plugin in the directory. The build stops if something in it is missing.
- `files/` has what the download buttons give: a `.wasm` file for an isolated plugin, a `.zip` with its folder for the others.
- `src/` has the styles, the script, the pictures and the list of game versions. The words are in `src/text/`: English is the main language, Persian is in `public/fa/`.
- `downloads/` has the program itself, one file for Windows and one for Linux. Replace both for a new version; the page reads the version from their names.
