# Stockfish 10, for the chess page

`stockfish-10.js` holds two unmodified files from the npm package
`stockfish` version 10.0.2 (`src/stockfish.js` and `src/stockfish.wasm`),
packed as text into one script. Pages opened straight from disk can't load a
separate engine file, but they can load a script.

Stockfish is free software under the GNU General Public License v3; see
`LICENSE.txt` and `AUTHORS.txt`.

- Package, with build script: https://www.npmjs.com/package/stockfish/v/10.0.2
- Source of this JavaScript build: https://github.com/nmrugg/stockfish.js
- Stockfish itself: https://github.com/official-stockfish/Stockfish
