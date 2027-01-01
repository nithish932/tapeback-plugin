---
name: brief-window
description: Show Tapeback briefs to the user on a local page to read, approve and comment on, and hear what they click. Use after drafting or planning briefs with the Tapeback tools, before building any, and when the user asks to see or approve their briefs.
---

# Brief window

The user reads and approves their Tapeback briefs on a page on this computer. What they click or type there comes back to you.

1. Call `open_brief_window` with the brief ids. It gives a ticket. It is one of this plugin's own Tapeback tools; if the user also has the Tapeback app from ChatGPT, that one doesn't have it, but both see the same briefs. (No such tool? Give the user the link to their Briefs page and call `wait_for_approval` instead.)
2. Run `node <this skill's folder>/scripts/brief-window.mjs open <ticket>`. It needs the network and a local port, so ask to run it outside the sandbox. It opens the page in their browser and keeps running until they do something.
   In T3 Code the card is in the chat already, so it only makes the page ready: it prints a link to put at the end of your reply, and the command that listens. Add `--browser` when they ask to open it in their browser.
3. Keep that command in the foreground and keep reading it until it ends. Don't say you're waiting and stop: nobody would hear the click.
4. It ends with what the user said: an approval, a change or a question. Do that. Save the answer on the brief the way the message asks, because the user reads it in the window.
5. Then run the `wait` command it printed, the same way, to hear the next one. While you build approved briefs, tick each task as you finish it with `update_brief`: the window shows it. Run `wait` again when they're done.

If it prints that the user closed the window, or that nothing was clicked, stop waiting and carry on with what they already asked for. If it says this app shows cards, use the card in the chat.

Don't print the briefs in the chat as well.
