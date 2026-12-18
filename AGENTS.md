# Repository Guidelines

## Development

- Use [module.json](module.json) for the module ID, entry points and supported Foundry versions. Check `compatibility.verified` before testing.
- Follow the [local setup guide](README.md#development) to copy or link the runtime files into `Data/modules/playerStatus/`. Foundry loads the ES modules directly.
- Follow [.editorconfig](.editorconfig) and the existing file conventions. Use four spaces for JavaScript and CSS, semicolons in JavaScript, and `const` or `let` for local variables.
- Keep editor settings, machine-specific paths and credentials out of Git. GitHub Actions uses repository secrets for publishing.

## Player Status

- [scripts/playerstatus.js](scripts/playerstatus.js) registers the `afk` and `typing` keys during `playerListStatusInit` and creates the status handlers during `playerListStatusReady`. Keep the module name `playerStatus` and the existing keys stable.
- Keep the existing file and class names, including `AfkStatus` and `WrittingStatus`. Preserve the distinction between persistent AFK and temporary typing.
- Use `PLAYERLIST.POSITIONS` for placement and the library API for status updates. Await `setStatus` when an action depends on a confirmed change.
- Keep world settings under GM control. Build icons locally from the artwork in `scripts/statusIcons.mjs`. Unsaved previews must stay local to the settings form.
- Scope DOM queries to the relevant Foundry controls, such as `#chat-message`. Add new `PLAYER-STATUS.*` strings to all three files in `languages/` and mention translation changes in the PR.

## Testing

- Run `node --test tests/*.test.mjs` from the repository root with Node.js 26 to reproduce the `Test and package` tests. Add regression coverage when changing behavior.
- For manual checks, enable the module in a test world on the verified Foundry version. Connect as GM and player in separate browser sessions and check both player lists.
- Enable the required `playerListStatus` library. Check the AFK button, `/afk [reason]`, `/back`, typing timeout, draft clearing and icon positions.
- For chat changes, test successful and rejected submissions. For appearance changes, check saving and cancelling previews, both themes and reduced motion.

## Packaging

- [Test and release](.github/workflows/main.yml) packages `module.json`, `LICENSE`, `scripts/` and `languages/`. Keep documentation, tests and editor files out of the release ZIP.
- When a release is published, the workflow uses the tag for the packaged version and download URL. The manifest URL tracks the latest release.
- For release PRs, update the version and download URL in `module.json` and verify the compatibility fields against the tested versions.

## Commit & Pull Request Guidelines

- Write a short imperative commit subject. Reference the related issue or PR when applicable.
- Sign every commit, including amended commits, with an SSH key registered on GitHub as a signing key.
- Configure each clone with `git config --local gpg.format ssh` and `git config --local commit.gpgSign true`.
- Select the signing key with `git config --local user.signingKey "key::$PUBLIC_KEY"`, where `PUBLIC_KEY` holds the matching public key from `ssh-add -L`. Keep the private key in the SSH agent.
- Run `git verify-commit HEAD` after each commit using a trusted `gpg.ssh.allowedSignersFile`. Resolve signing or verification failures before pushing. Never bypass signing with `--no-gpg-sign`.
- After pushing, confirm that GitHub marks each new commit as **Verified**.
- Include a summary, links to related issues, verification steps and results in the PR. For UI changes, show the behavior before and after with screenshots or a short recording.
- Keep README examples in sync with the public API and user-facing behavior.

## Protecting `main` and reviewing pull requests

- Use a pull request for every change to `main`. GitHub requires verified commit signatures and blocks force pushes and deletion. These rules also apply to administrators.
- Check the latest PR commit for successful results from GitHub Actions (`Test and package`, `Analyze actions`, `Analyze javascript-typescript`) and GitHub Advanced Security (`CodeQL`).
- Before each merge, perform a separate code review of the final diff against `main`. Review the changes for regressions, security issues and missing tests. Recheck the diff and checks if the PR changes.
- Report the reviewed commit, findings in order of severity with file and line references, and any untested paths. State explicitly when there are no findings and give a clear recommendation to merge or request changes.
- GitHub requires zero approvals. Give the recommendation to the maintainer in chat and leave the merge decision to them.
