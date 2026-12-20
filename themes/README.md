# Adding a theme

1. Copy `stealth.js` to `my-theme.js` and change its registration key to `my-theme`.
2. Add the key, display name and prompt symbol to `catalog` in `../theme-engine.js`.
3. Define `:root[data-theme=my-theme]` in `../themes.css` using an existing palette.
4. Return the draw function from `init()`. It receives seconds and a static-frame flag.
5. Prepare geometry in `resize(width, height, lite)` and release it in `destroy()`.
6. Leave timing to the engine. Check the picker, reduced motion and text contrast.
7. Test with `theme set my-theme` and bump changed asset versions before publishing.
