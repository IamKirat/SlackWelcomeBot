# Groot — Slack Welcome Bot

Groot welcomes new members to [#task-force](https://hackclub.slack.com/archives/C0CUYA90664), a public Hack Club Slack channel. Built for Advent Day 4.

## Features

- Welcomes new members with a personalized greeting.
- Mention Groot with `tip` to get a random practical hacking tip.
- Mention Groot with `challenge` to get a random mini-project idea.
- Mention Groot with `help` to discover its commands.

## Run locally

Built with TypeScript, Node.js, Slack Bolt and dotenv.

Copy `.env.example` to `.env` and fill in your own Slack app credentials.
Install Node.js 24+, then run:

```sh
npm ci
npm run build
npm start
```

Subscribe to the `member_joined_channel` and `message.channels` bot events and give the bot `chat:write`, `channels:read` and `channels:history` scopes. Add it to your channel. Slack should send events to your public server's `/slack/events` endpoint.

Demo: [Join #task-force](https://hackclub.slack.com/archives/C0CUYA90664).

