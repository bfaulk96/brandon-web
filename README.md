# Brandon Web

Personal portfolio site for Brandon Faulkner. The current version is a React/Vite rebuild of the original terminal-style site.

## Terminal

Type `help` for inline shortcuts or press ⌘K / Ctrl+K to search commands. Use ↑ and ↓ to select a result, Enter to run it, or Escape to return to your draft. At the prompt, Tab completes a command, ↑ and ↓ recall earlier input, and `!!` repeats the last command. Each terminal tab keeps its own command history, draft input and current page.

Use `newtab` to open a terminal tab and `exit` to close the active one. Closing the last tab returns you to the desktop. On macOS, ⌘N and ⌘W also work when the browser passes them to the site. Some browsers reserve these shortcuts for opening a browser window or closing the browser tab.

Use `open .` to browse files, `git log` for career history, `neofetch` for a profile summary, and `copy email` for the contact address. Try `secrets` for hints or `ls -a` to list commands. The theme starts on Water. Theme choices, discoveries and Ghost Run records are stored in the visitor’s browser.

On larger screens, drag the title bar, resize from an edge or corner, or double-click the title bar to maximize and restore. Select **View → Reset window** to recenter the terminal.

The portfolio uses hash links so `#projects`, `#coffee-corner`, `#terminal`, `#files`, `#experience` and `#contact` work on static hosting. They share one social preview from `public/portfolio.png`. The `grep` command opens a search in the Ghostrunners transcript library in a new tab. For example, try `grep coffee`.

Edit the profile and featured project in `src/data/profile.ts`. The downloadable résumé is a separate file in `src/assets/files/resume.pdf`.

## Stack

- React + TypeScript
- Vite
- oxlint
- oxfmt

## Development

```bash
bun install
bun run dev
```

Vite serves the app at the URL printed in the terminal, usually `http://localhost:5173/`.

## Quality Checks

```bash
bun test
bun run lint
bun run format
bun run build
```

`bun run check` runs lint, formatting checks, and the production build.

## Audio credit

[Meow](https://commons.wikimedia.org/wiki/File:Meow.ogg) by Dan Crosby was converted to MP3 for the desktop cat. The recording is licensed under [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/).
