# Brandon Web

Personal portfolio site for Brandon Faulkner. The current version is a React/Vite rebuild of the original terminal-style site.

## Terminal

Type `help` or press ⌘K / Ctrl+K to search commands. Tab completes a command, ↑ and ↓ recall earlier input, and `!!` repeats the last command. Each terminal tab keeps its own command history, draft input and current page. Use `cd projects`, `cd experience` and `cd ~` to navigate. Try `secrets` for hints or `ls -a` to list all commands.

The portfolio uses hash links so `#projects`, `#coffee-corner`, `#experience` and `#contact` work on static hosting. The `grep` command opens a search in the Ghostrunners transcript library in a new tab. For example, try `grep coffee`.

Edit the profile and featured project in `src/data/profile.ts`. Update the static page title and metadata in `index.html` when these change. The downloadable résumé is a separate file in `src/assets/files/resume.pdf`.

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

`bun run check` runs lint, formatting checks, test type-checking, the tests, and the production build.

## Audio credit

[Meow](https://commons.wikimedia.org/wiki/File:Meow.ogg) by Dan Crosby was converted to MP3 for the desktop cat. The recording is licensed under [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/).
