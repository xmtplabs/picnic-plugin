# Your apps, within your rules

Picnic connects Claude to the apps you have connected in Picnic, such as Gmail, Google Calendar, Drive, Docs, Sheets, Slides, Tasks and Contacts. You decide what each agent may do: actions you allow run straight away, actions set to ask wait for your approval in Picnic, and actions you block never run. Every action appears in your Picnic activity, and you can pause or remove the agent at any time.

Signing in creates an agent in your Picnic account, or reconnects one you already have, after you approve it. Claude can only use the connections and actions that agent's rules allow. Picnic does not change your rules on Claude's behalf; it can ask you for more access, and you decide in Picnic.

You need a Picnic account with at least one connected app.

## What you need

- A Picnic account. Create one at [agentpicnic.com](https://agentpicnic.com).
- At least one app connected in Picnic, such as Gmail or Google Calendar.
- Claude: claude.ai, Cowork or Claude Code.

## Connect Picnic

1. Install this plugin from Claude's plugin directory. In Claude Code, you can also install it from its repository:

   ```
   /plugin install picnic --marketplace xmtplabs/picnic-plugin
   ```

2. Connect Picnic to Claude.
   - On claude.ai and in Cowork, open the plugin's page and add or connect **Picnic** under **Connectors**.
   - In Claude Code, run `/mcp`, select the Picnic server and authenticate.
3. Sign in to Picnic in the browser window that opens, then approve the agent. Picnic creates an agent for Claude in your account, or reconnects one you already have.
4. In Picnic, choose what that agent may do in each connected app: allow, ask or block.

The plugin holds no passwords, keys or tokens. Claude signs in to Picnic with OAuth, and you approve the sign-in yourself.

## Example prompts

- "What's on my calendar tomorrow?" Claude finds your calendar in Picnic and lists tomorrow's events with their times.
- "Summarize the emails I got today." Claude searches your mail for today's messages and summarizes them.
- "Add 'Book the venue' to my task list for Friday." Claude creates the task with a Friday due date and confirms it.
- "Find the budget spreadsheet in my Drive." If this agent can't use Drive yet, Claude asks you for access through Picnic, shows the approval link, and searches once you approve.

When an action is set to ask, Claude shows a Picnic link. Open it, approve or deny the action, and Claude reports the result. Claude says an action is done only after Picnic confirms that it succeeded.

## How it works

The plugin has two parts and no code:

- **A connector entry** that names Picnic's server, `https://app.agentpicnic.com/mcp`. The server gives Claude three tools: `discover` finds the operations your rules allow, `execute` runs one, and `wait` checks an action that is waiting for you.
- **A skill** that tells Claude how to use those tools: find the right operation, run it, show you the approval link when an action needs your decision, and report only what Picnic confirms.

## Your data

- The plugin sends data to one place: your Picnic account, through `https://app.agentpicnic.com/mcp`. It names no other server.
- What it sends is what your request needs: the search or question, and the content of an action you asked for, such as the text of an email to send. Picnic returns the result to your conversation, such as calendar events or message text.
- Picnic then acts in the apps you connected to it, within the rules you set, and records each action in your Picnic activity.
- The plugin itself stores nothing. It runs no code on your computer, has no hooks or scripts, and downloads nothing.
- Picnic handles your data under its [privacy policy](https://agentpicnic.com/privacy).

## Troubleshooting

- **Claude says Picnic's tools aren't available.** Picnic isn't connected yet. Follow the steps in "Connect Picnic".
- **An action is waiting.** It is set to ask. Open the link Claude showed, or open Picnic, and approve or deny it.
- **Claude says access is required.** The agent's rules don't cover that app or action. Claude can ask you for access through Picnic, and you decide there.
- **You want to stop the agent.** Pause or remove it in Picnic at any time.

## Support

- Email: [support@agentpicnic.com](mailto:support@agentpicnic.com)
- Help: [agentpicnic.com/support](https://agentpicnic.com/support)
- Questions and answers: [agentpicnic.com/#faq](https://agentpicnic.com/#faq)

## Privacy and terms

- [Privacy policy](https://agentpicnic.com/privacy)
- [Terms of service](https://agentpicnic.com/terms)

Released under the MIT License.
