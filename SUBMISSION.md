# Submitting the Picnic plugin to Anthropic's directory

Steps and drafted answers for Anthropic's developer portal. Nick Molnar submits. Every drafted answer below needs his confirmation before he enters it.

This file holds no passwords, tokens or reviewer account details, and none belong in this repository.

## Before you start

- [ ] The pull request that adds the plugin is merged, and the `validate` check is green on `main`.
- [ ] You are signed in to claude.ai in the Claude organization that submitted the Picnic connector (the `eng-admins@xmtp.com` login). The first organization to submit a repository folder owns that listing, and Anthropic can pair the plugin with the connector only when both listings belong to one organization.
- [ ] That organization has GitHub connected, with a GitHub account that can push to `xmtplabs/picnic-plugin`. The portal checks push access when you create or submit, not when you validate. A GitHub connection made in another Claude organization doesn't carry over.
- [ ] You have a role that can submit. On Team and Enterprise plans, an Owner submits.

## Portal steps

Open the [developer portal](https://claude.ai/directory/manage), select **Submit new**, then **Plugin bundle**.

### 1. Source

| Field | Value |
| --- | --- |
| Repository | `xmtplabs/picnic-plugin` |
| Plugin path | `plugins/picnic` |
| Branch or tag | `main` |

**Plugin path must be `plugins/picnic`.** Enter it every time you validate, and don't leave it empty. The plugin is that folder. The repository root holds the marketplace file, CI and these notes, which are not part of the plugin. The portal's own advice for a repository that holds other files is to "put the plugin in a subfolder and submit that folder".

Select **Validate**. It runs every directory check, including whether the name `picnic` is free. [Validation history](#validation-history) records the first run and what to expect on the next one.

- **Blocking** findings stop the submission. Fix them in the repository, merge, then select **Re-validate**.
- **Policy hold** findings don't stop the submission. An Anthropic reviewer reads the held version.
- **Name is taken**, or **Name may be confused with an existing listing**: stop and decide on the name before going further, because the name is permanent once the plugin is listed. The approved fallback is `agentpicnic`. A rename changes `name` in `plugins/picnic/.claude-plugin/plugin.json`, the plugin entry in `.claude-plugin/marketplace.json`, the install lines in both READMEs, and the name check in `.github/workflows/validate.yml`.

A validation result covers one commit. If anything is pushed to `main` after you validate, validate again.

### 2. Listing details

The portal reads these from `plugin.json` and the plugin README. Check that they match the connector listing. To change one, edit the repository and validate again.

| Field | Value | Source |
| --- | --- | --- |
| Name | Picnic | `displayName` |
| Publisher | XMTP Labs | `author.name` |
| Short description | Use your connected apps through Picnic, within the rules you set for each agent. | `description` |
| Long description | Starts "Your apps, within your rules", then the canonical long description with Claude named | `plugins/picnic/README.md` |
| Icon | The 512 pixel Picnic logo | The file icon.png in the manifest's folder, `plugins/picnic/.claude-plugin/` |
| Documentation | `https://agentpicnic.com/#faq` | `documentationUrl` |
| Support | `https://agentpicnic.com/support` | `supportUrl` |
| Privacy policy | `https://agentpicnic.com/privacy` | `privacyPolicyUrl` |
| Terms of service | `https://agentpicnic.com/terms` | `termsOfServiceUrl` |

### 3. Data handling

Drafted answers. The portal's exact wording and answer choices may differ, so read each question and pick the closest choice.

| Question | Drafted answer | Status |
| --- | --- | --- |
| Does the plugin read or store personal data? | It reads personal data through the Picnic connector: the content of the apps the user connected to Picnic, such as email, calendar events, files, tasks and contacts, and only what the user's request needs. The plugin stores nothing itself. | Needs Nick's confirmation |
| Does it send data to services other than its declared connectors? | No. Its only destination is its declared connector, Picnic, at `https://app.agentpicnic.com/mcp`. | Needs Nick's confirmation |
| How long does it keep data? | The plugin keeps no data. Data handled by Picnic is retained under Picnic's privacy policy, `https://agentpicnic.com/privacy`. | Needs Nick's confirmation |
| Is it intended for people under 18? | No. | Needs Nick's confirmation |

### 4. Compliance

| Field | Drafted answer | Status |
| --- | --- | --- |
| Contact name | Nicholas Molnar | Needs Nick's confirmation |
| Contact email | `eng-admins@xmtp.com` | Needs Nick's confirmation |

Read each of the four acknowledgements before you select it. They are yours to make, and nothing here drafts them. The plugin must follow the [Anthropic Software Directory Policy](https://support.claude.com/en/articles/13145358-anthropic-software-directory-policy) and the [Software Directory Terms](https://support.claude.com/en/articles/13145338-anthropic-software-directory-terms).

### 5. Review and submit

1. Confirm the details.
2. Under **How new versions reach the directory**, keep **GitHub push webhook**. Setting up the webhook needs admin access to the repository on GitHub. Without it, the directory still checks `main` on a schedule.
3. Select **Submit for review**.

## Validation history

### December 2, 2026: `main` at `c06d434`

The portal reported 1 blocking finding and 5 warnings, "6 of 7 checks passed". Its paths started at the repository root and read `plugins/picnic/.claude-plugin/plugin.json · plugins[0] plugin.json → icon`, which suggests it read the root as a marketplace and not the plugin folder alone.

| Finding | Result | What changed |
| --- | --- | --- |
| `LOCAL_CODE_FILE_TYPE` on the check script in `scripts/`: "Files outside the allowed list accepted only from Verified organizations" | Blocking | The script is gone. Its rules are steps in `.github/workflows/validate.yml`, and CI now fails on any file, name or folder that the finding's detail refuses, anywhere in the repository |
| "Icon isn't at .claude-plugin/icon.png" | Note | The icon moved from `assets/` to the manifest's folder under that name, and `assets/` is gone |
| `UNKNOWN_KEY_CROSS_TOOL` on `icon` | Warning, "No action needed" | The `icon` field is gone. The directory finds a PNG with that name in the manifest's folder without it |
| `UNKNOWN_KEY` on `documentationUrl`, `supportUrl`, `privacyPolicyUrl` and `termsOfServiceUrl` | Warning, "No action needed" | Nothing. Anthropic's [manifest reference](https://code.claude.com/docs/en/plugins/manifest-reference#directory-listing-fields) documents these four spellings as the fields the directory reads for the listing, and the policy requires a privacy policy link and a support channel |
| "Images and fonts passed without a code check" on the icon | Note | Nothing |

When you validate again, check these:

- [ ] Plugin path is `plugins/picnic`.
- [ ] No **Blocking** finding.
- [ ] No note about the icon's place, and no **No icon** finding. If **No icon** appears, don't save or submit yet. Add an `icon` field to `plugin.json` that holds the icon's path from the plugin folder (./.claude-plugin/icon.png), merge, and validate again. Claude Code's validator says the file becomes the listing icon only once, the first time the plugin is saved or submitted in the portal, and that changing it later does not change the icon.
- [ ] The four `UNKNOWN_KEY` warnings on the listing links may appear again. They need no action. Claude Code 2.1.281 and later don't report them, so the portal may stop too.
- [ ] The note that images passed without a code check may appear again, for the icon.

## What reviewers may ask for

The directory policy asks for these. Have them ready.

- **Three working example prompts.** Each one works on an account with Gmail, Google Calendar and Google Tasks connected in Picnic. Needs Nick's confirmation.
  1. "What's on my calendar tomorrow?"
  2. "Summarize the emails I got today."
  3. "Add 'Book the venue' to my task list for Friday."
- **A test account with sample data.** Use the Picnic reviewer account. Its sign-in details live in 1Password only. Give them to Anthropic through the portal or the channel the reviewer names, never through this repository, Notion or Slack.
- **Proof that XMTP Labs controls the endpoint.** The plugin connects to one host, `app.agentpicnic.com`, which is Picnic's production service and the URL of the connector submission.
- **How a person stays in the loop.** An action set to ask waits for the account owner's approval in Picnic, and a blocked action never runs. The plugin can't change those rules.

## After you submit

1. Follow the submission under **Submissions** in the portal. The **Versions** tab lists each scanned commit and its result.
2. A person at Anthropic reviews a new listing. When a version passes, select **Publish**. By default an Anthropic reviewer then publishes it.
3. If a version doesn't pass, the portal names the rule. Fix it in the repository and merge. If the submission was rejected, select **Resubmit for review**. Otherwise select **Check for new commits**.
4. Tell the team: update the Claude plugin row in Notion's *Agent Plugin submissions* and post in #picnic-bd-marketing.
5. When the connector listing is approved, pair the two listings. Until then, people who install the plugin add Picnic as a custom connector from the plugin's **Connectors** tab.

## Later releases

Raise `version` in `plugin.json`, merge to `main`, and the directory picks up the commit. Tell Anthropic about material changes to what the plugin does, its skill text, its data practices or its endpoint, because the policy requires it and they may need a new review.
