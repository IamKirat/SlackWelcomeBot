import { App } from "@slack/bolt";
import { config } from "dotenv";
import { readFileSync, writeFileSync } from "node:fs";
config({ quiet: true });

const app = new App({
  token: process.env.SLACK_BOT_TOKEN!,
  signingSecret: process.env.SLACK_SIGNING_SECRET!,
});
const channel = process.env.SLACK_CHANNEL_ID!;
const cursorFile = ".groot-cursor";
let cursor = String(Date.now() / 1000 - 600);
try { cursor = readFileSync(cursorFile, "utf8").trim() || cursor; } catch {}

const tips = [
  "Share what you're building, even if it's still an experiment.",
  "Ask questions early — someone may have solved a similar problem.",
  "Celebrate small wins and document what you learn.",
  "Be kind, curious, and generous with feedback.",
];
const ideas = [
  "Build a tiny tool that saves you a minute each day.",
  "Make a webpage with a surprise interaction.",
  "Automate one repetitive task.",
  "Sketch an app for a friend and prototype it.",
];

let busy = false;
let botUserId: string;

async function syncChannel() {
  if (busy) return;
  busy = true;
  try {
    let nextPage: string | undefined;
    const messages = [];
    do {
      const history = await app.client.conversations.history({
        channel, oldest: cursor, limit: 100, cursor: nextPage,
      });
      messages.push(...(history.messages || []));
      nextPage = history.response_metadata?.next_cursor || undefined;
    } while (nextPage);
    for (const message of messages.sort((a, b) => Number(a.ts) - Number(b.ts))) {
      if (!message.ts || Number(message.ts) <= Number(cursor)) continue;
      if (message.user && message.user !== botUserId) {
        if (message.subtype === "channel_join") {
          await app.client.chat.postMessage({
            channel,
            text: `Hey <@${message.user}>! 🌱 Welcome to task-force! Introduce yourself and tell us what you're building. Mention me with help for a list of things I can do.`,
          });
        } else if (!message.subtype && message.text?.includes("<@" + botUserId + ">")) {
          const input = message.text.replace(/<@[^>]+>/g, "").trim().toLowerCase();
          let text = "🌱 I'm Groot! Mention me with *tip* for a helpful hacking tip, or *challenge* for a random mini-project idea. I'll also welcome new members!";
          if (input === "tip") text = "💡 " + tips[Math.floor(Math.random() * tips.length)];
          if (input === "challenge") text = "🚀 Your mini challenge: " + ideas[Math.floor(Math.random() * ideas.length)];
          await app.client.chat.postMessage({ channel, text, thread_ts: message.ts });
        }
      }
      cursor = message.ts;
      writeFileSync(cursorFile, cursor);
    }
  } catch (error) {
    app.logger.error(error);
  } finally {
    busy = false;
  }
}

// Events trigger immediate synchronization; periodic sync also handles delayed or missed events.
app.event("message", async () => { await syncChannel(); });
app.event("member_joined_channel", async () => { await syncChannel(); });

(async () => {
  if (!channel) throw new Error("SLACK_CHANNEL_ID is required");
  botUserId = (await app.client.auth.test()).user_id!;
  await app.start(Number(process.env.PORT || 3000));
  app.logger.info("Groot is running!");
  await syncChannel();
  setInterval(() => { void syncChannel(); }, 15000);
})().catch(error => { console.error(error); process.exit(1); });
