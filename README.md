# GCC Changelog Bot

Discord bot that watches the [Galactic Conquest Classic changelog](https://gcc.wrindustries.com/i.cfm?p=changelog)
and posts new patch entries to a channel as they're published.

## How it works

- Polls the changelog page on an interval and parses each `<article class="clog-entry">` block
  (version, badge type, headline, forum link, date, and body).
- Keeps a list of already-posted entry IDs in `data/seen.json` so it never reposts the same patch.
- On the very first run it just records what's currently on the page as "seen" (no post), so you
  don't get 20+ historical patches dumped into your channel. Set `INITIAL_POST_COUNT` if you want
  the N most recent existing entries posted immediately instead.
- Renders each patch's body (subheadings, bullet lists, notes, and comparison tables) as readable
  text in an embed, since Discord embeds can't render real HTML tables. The embed title links back
  to the matching anchor on the live changelog page for full formatting.

## Setup

1. Create a Discord application + bot at the [Discord Developer Portal](https://discord.com/developers/applications).
   - Under **Bot**, create a bot user and copy its token.
   - Under **OAuth2 → URL Generator**, select scope `bot` and permissions `Send Messages` +
     `Embed Links`, then use the generated URL to invite it to your server.
2. In Discord, enable Developer Mode (User Settings → Advanced), then right-click the target
   channel and "Copy Channel ID".
3. Install dependencies:
   ```
   npm install
   ```
4. Copy `.env.example` to `.env` and fill in `DISCORD_TOKEN` and `CHANNEL_ID`.
5. Start the bot:
   ```
   npm start
   ```

## Configuration (`.env`)

| Variable | Default | Description |
| --- | --- | --- |
| `DISCORD_TOKEN` | *(required)* | Bot token |
| `CHANNEL_ID` | *(required)* | Channel to post updates to |
| `CHANGELOG_URL` | GCC changelog URL | Override if the URL ever changes |
| `CHECK_INTERVAL_MINUTES` | `10` | How often to check for new entries |
| `INITIAL_POST_COUNT` | `0` | Number of existing entries to post on first run |

## Running persistently

For a long-running deployment, use a process manager such as [pm2](https://pm2.keymetrics.io/):

```
npm install -g pm2
pm2 start src/index.js --name gcc-changelog-bot
pm2 save
```
