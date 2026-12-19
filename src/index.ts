import { App } from "@slack/bolt";
import { config } from "dotenv";
config({ quiet: true });

const app = new App({
  token: process.env.SLACK_BOT_TOKEN!,
  signingSecret: process.env.SLACK_SIGNING_SECRET!,
});

const channel = process.env.SLACK_CHANNEL_ID;
const allowed = (id: string) => !channel || id === channel;
const tips = [
  "Share what you're building, even if it's still an experiment.",
  "Ask questions early — someone may have solved a similar problem.",
  "Celebrate small wins and document what you learn.",
  "Be kind, curious, and generous with feedback.",
];

app.event("member_joined_channel", async ({ event, client }) => {
  if (!allowed(event.channel) || event.user === (await client.auth.test()).user_id) return;
  await client.chat.postMessage({
    channel: event.channel,
    text: `Hey <@${event.user}>! 🌱 Welcome to task-force! Introduce yourself and tell us what you're building. Mention me with help for a list of things I can do.`,
  });
});

app.event("message", async ({ event, say, context }) => {
  if (!allowed(event.channel) || event.subtype || !("text" in event) || !event.text || !event.text.includes("<@" + context.botUserId + ">")) return;
  const input = event.text.replace(/<@[^>]+>/g, "").trim().toLowerCase();
  const thread_ts = event.thread_ts || event.ts;
  if (input === "tip") {
    await say({ text: "💡 " + tips[Math.floor(Math.random() * tips.length)], thread_ts });
  } else if (input === "challenge") {
    const ideas = ["Build a tiny tool that saves you a minute each day.", "Make a webpage with a surprise interaction.", "Automate one repetitive task.", "Sketch an app for a friend and prototype it."];
    await say({ text: "🚀 Your mini challenge: " + ideas[Math.floor(Math.random() * ideas.length)], thread_ts });
  } else {
    await say({ text: "🌱 I'm Groot! Mention me with *tip* for a helpful hacking tip, or *challenge* for a random mini-project idea. I'll also welcome new members!", thread_ts });
  }
});

(async () => {
  await app.start(Number(process.env.PORT || 3000));
  app.logger.info("Groot is running!");
})().catch(error => { console.error(error); process.exit(1); });

