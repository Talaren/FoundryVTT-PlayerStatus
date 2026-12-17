# Repository Guidelines

## Project Structure & Module Organization
- `module.json`: Foundry manifest (id `playerStatus`), versioning, deps.
- `scripts/`: ES modules loaded by Foundry (`playerstatus.js`, `afkStatus.mjs`, `writtingStatus.mjs`).
- `languages/`: i18n resources (`en.json`, `de.json`, `fr.json`).
- `img/`: module assets (e.g., `afk_icon.webp`).
- `.github/`: CI and release automation (if any).

## Build, Test, and Development Commands
- Build: none. Code ships as plain ES modules referenced in `module.json`.
- Run locally: symlink or copy this folder into your Foundry `Data/modules/playerStatus`, then start Foundry and enable the module.
  - Example (Linux/macOS): `ln -s $(pwd) ~/FoundryVTT/Data/modules/playerStatus`
- Packaging: bump `version` in `module.json` and create a zip of the repo root for release. Ensure `manifest` and `download` URLs point to the new tag.

## Coding Style & Naming Conventions
- JavaScript (ESM): use `const`/`let`, trailing semicolons, 4‑space indent.
- File/class naming: PascalCase classes (`AfkStatus`, `WrittingStatus`), kebab/flat file names as in `scripts/`.
- Settings and keys: keep `static moduleName = "playerStatus"` and existing key names (`afk`, `typing`).
- Localization: add keys to all files in `languages/`. Prefer concise keys like `PLAYER-STATUS.afk.*`.

## Testing Guidelines
- Run `node --test tests/*.test.mjs` to reproduce the module tests in the required `Test and package` check.
- For manual verification, test as both a GM and a player on the Foundry VTT version marked `verified` in `module.json`.
  - Enable dependency `playerListStatus` (required in `module.json`).
  - Validate: AFK toggle button, `/afk [reason]` and `/back` chat commands, typing indicator timeout and icon position.

## Commit & Pull Request Guidelines
- Commits: short imperative subject; reference issues/PRs when relevant (e.g., `[#59] Verify for 12.331`).
- Sign every commit, including amended commits, with an SSH key registered on GitHub as a signing key.
- Configure each clone with `git config --local gpg.format ssh` and `git config --local commit.gpgSign true`.
- Select the signing key with `git config --local user.signingKey "key::$PUBLIC_KEY"`, where `PUBLIC_KEY` holds the matching public key from `ssh-add -L`. Keep the private key in the SSH agent.
- Run `git verify-commit HEAD` after each commit using a trusted `gpg.ssh.allowedSignersFile`. Resolve signing or verification failures before pushing. Never bypass signing with `--no-gpg-sign`.
- After pushing, confirm that GitHub marks each new commit as **Verified**.
- PRs: include summary, linked issue, steps to reproduce/verify, and screenshots/GIFs of UI changes (player list icons, chat behavior).
- Versioning: update `module.json` version and compatibility fields as part of release PRs.
- Internationalization: update all `languages/*.json` and note additions in PR description.

## Protecting `main` and reviewing pull requests
- Use a pull request for every change to `main`. GitHub requires verified commit signatures and blocks force pushes and deletion. These rules also apply to administrators.
- Check the latest PR commit for successful results from GitHub Actions (`Test and package`, `Analyze actions`, `Analyze javascript-typescript`) and GitHub Advanced Security (`CodeQL`).
- Before each merge, perform a separate code review of the final diff against `main`. Review the changes for regressions, security issues and missing tests. Recheck the diff and checks if the PR changes.
- Report the reviewed commit, findings in order of severity with file and line references, and any untested paths. State explicitly when there are no findings and give a clear recommendation to merge or request changes.
- GitHub requires zero approvals. Give the recommendation to the maintainer in chat and leave the merge decision to them.

## Security & Configuration Tips
- Avoid direct DOM selectors outside Foundry elements used here (e.g., `#chat-message`).
- Respect user/world scope for settings; default to non‑destructive behavior.
