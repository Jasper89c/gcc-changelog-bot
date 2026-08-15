require('dotenv').config();
const { Client, GatewayIntentBits } = require('discord.js');
const { fetchChangelog } = require('./scraper');
const { loadSeen, saveSeen } = require('./storage');
const { buildEmbed } = require('./formatter');

const TOKEN = process.env.DISCORD_TOKEN;
const CHANNEL_ID = process.env.CHANNEL_ID;
const CHANGELOG_URL = process.env.CHANGELOG_URL || 'https://gcc.wrindustries.com/i.cfm?p=changelog';
const CHECK_INTERVAL_MINUTES = Number(process.env.CHECK_INTERVAL_MINUTES || 10);
const INITIAL_POST_COUNT = Number(process.env.INITIAL_POST_COUNT || 0);

if (!TOKEN || !CHANNEL_ID) {
	console.error('Missing DISCORD_TOKEN or CHANNEL_ID. Copy .env.example to .env and fill it in.');
	process.exit(1);
}

const client = new Client({ intents: [GatewayIntentBits.Guilds] });

async function postEntries(entries) {
	const channel = await client.channels.fetch(CHANNEL_ID);
	for (const entry of entries) {
		const embed = buildEmbed(entry, CHANGELOG_URL);
		await channel.send({ embeds: [embed] });
		console.log(`Posted: ${entry.version}${entry.headline ? ' — ' + entry.headline : ''}`);
	}
}

async function checkForUpdates({ isFirstRun }) {
	try {
		const entries = await fetchChangelog(CHANGELOG_URL);
		const seen = await loadSeen();

		if (isFirstRun && seen.seenIds.length === 0) {
			const toPost = entries.slice(0, INITIAL_POST_COUNT).reverse();
			seen.seenIds = entries.map((e) => e.id);
			await saveSeen(seen);
			if (toPost.length) await postEntries(toPost);
			console.log(
				`Baseline captured: tracking ${entries.length} existing entries` +
					(toPost.length ? `, posted ${toPost.length} most recent.` : ', posted none (INITIAL_POST_COUNT=0).')
			);
			return;
		}

		const seenSet = new Set(seen.seenIds);
		const newEntries = entries.filter((e) => !seenSet.has(e.id)).reverse();

		if (newEntries.length === 0) {
			console.log('No new changelog entries.');
			return;
		}

		await postEntries(newEntries);
		seen.seenIds.push(...newEntries.map((e) => e.id));
		await saveSeen(seen);
	} catch (err) {
		console.error('Failed to check changelog:', err);
	}
}

client.once('clientReady', async () => {
	console.log(`Logged in as ${client.user.tag}`);
	await checkForUpdates({ isFirstRun: true });
	setInterval(() => checkForUpdates({ isFirstRun: false }), CHECK_INTERVAL_MINUTES * 60 * 1000);
	console.log(`Polling ${CHANGELOG_URL} every ${CHECK_INTERVAL_MINUTES} minute(s).`);
});

client.login(TOKEN);
