# Picnic plugin for Claude

This repository holds the Claude plugin for [Picnic](https://agentpicnic.com). The plugin connects Claude to a person's Picnic account, so Claude can use the apps they connected to Picnic within the rules they set for each agent.

The plugin is a manifest, one connector entry, one skill, a README, a license and an icon. It has no code and no build step. [plugins/picnic/README.md](plugins/picnic/README.md) is what people read in Claude's plugin directory.

## Layout

| Path | Purpose |
| --- | --- |
| `plugins/picnic/` | The plugin. This folder is what Anthropic's directory reads and what people install |
| `plugins/picnic/.claude-plugin/plugin.json` | The manifest: name, version, listing links and icon |
| `plugins/picnic/.mcp.json` | Picnic's MCP server, `https://app.agentpicnic.com/mcp` |
| `plugins/picnic/skills/picnic/SKILL.md` | The workflow Claude follows: discover, execute, approve and wait |
| `plugins/picnic/assets/` | The listing icon |
| `plugins/picnic/README.md` | The listing description |
| `plugins/picnic/LICENSE` | The license that ships with the plugin |
| `.claude-plugin/marketplace.json` | Lets anyone add this repository as a marketplace, to install the plugin before it is listed |
| `scripts/check-directory-rules.mjs` | Checks the directory rules that `claude plugin validate` does not |
| `.github/workflows/validate.yml` | Runs every check on each pull request and on `main` |
| `SUBMISSION.md` | The steps and drafted answers for Anthropic's developer portal |

Everything a person installs is inside `plugins/picnic/`. Keep CI, scripts and notes outside it.

## Validate

You need Node.js 24 and [Claude Code](https://code.claude.com/docs/en/setup). The validator runs without signing in. CI pins Claude Code 2.1.334, so use that version to get the same result.

```sh
npm install --global @anthropic-ai/claude-code@2.1.334
claude plugin validate . --strict
claude plugin validate ./plugins/picnic --strict
claude plugin validate ./plugins/picnic --strict --profile directory
node scripts/check-directory-rules.mjs
```

The first command checks the marketplace file. The second and third check the plugin, and the third also fails on anything the directory would refuse among the checks the command runs. The script covers rules from Anthropic's [pre-submission checklist](https://claude.com/docs/plugins/pre-submission-checklist) that the command skips: README length, the license, system files, symbolic links, file sizes and types, the file count, the MCP URL and the plugin name.

These checks are a subset. Only **Validate** in the [developer portal](https://claude.ai/directory/manage) runs every directory check, and the security scan and policy review happen after submission.

## Test

Loading the plugin needs a signed-in Claude account and a Picnic account with a connected app.

- **Claude Code, from a checkout.** Run `claude --plugin-dir ./plugins/picnic`. Then run `/mcp`, select the Picnic server and sign in. The skill appears as `/picnic:picnic`.
- **Claude Code, from this repository.** Run `/plugin install picnic --marketplace xmtplabs/picnic-plugin`, or `/plugin marketplace add xmtplabs/picnic-plugin` followed by `/plugin install picnic@agentpicnic`.
- **claude.ai and Cowork.** Open [your plugins](https://claude.ai/customize/plugins/yours), select **Add > Add marketplace** and enter `https://github.com/xmtplabs/picnic-plugin`. Install **Picnic**, open its page, and add or connect Picnic under **Connectors**.

Then try the example prompts in the plugin README, and check that an action set to ask shows a Picnic approval link and reports success only after you approve it.

## Release

1. Change the plugin on a branch.
2. Raise `version` in `plugins/picnic/.claude-plugin/plugin.json`. Every release needs a new version.
3. Open a pull request and wait for the `validate` check.
4. Merge to `main`. Anthropic's directory follows `main`, so a merge is a release: the directory validates and scans the new commit, then publishes it under the listing's publish setting.

The plugin's `name`, `picnic`, is permanent once the plugin is listed. Change `displayName` to change the label.

## The MCP URL stays on production

`plugins/picnic/.mcp.json` must name `https://app.agentpicnic.com/mcp` and nothing else. It is the URL of Picnic's connector listing, so a person who has both the connector and the plugin sees one set of tools. Never commit a beta, preview or tunnel URL, a header, or a credential to that file. The check script fails if the file holds anything else. To test against another server, edit a local copy and don't commit it.

## Submit

[SUBMISSION.md](SUBMISSION.md) has the portal steps and drafted answers.

## License

[MIT](LICENSE)
