const { EmbedBuilder } = require('discord.js');
const { bodyHtmlToText } = require('./htmlToText');

const BADGE_COLORS = {
	balance: 0xe67e22,
	improve: 0x3498db,
	bugfix: 0xe74c3c,
	change: 0x9b59b6,
	baseline: 0x2ecc71,
	base: 0x2ecc71,
};

const MAX_DESCRIPTION = 3900;

function buildEmbed(entry, changelogUrl) {
	const anchorUrl = `${changelogUrl.split('#')[0]}#${entry.id}`;
	const bodyText = bodyHtmlToText(entry.bodyHtml);

	let description = bodyText || '*(no details provided)*';
	if (description.length > MAX_DESCRIPTION) {
		description = `${description.slice(0, MAX_DESCRIPTION).trim()}\n\n*…truncated — [read the full entry](${anchorUrl})*`;
	}

	const titleParts = [entry.version, entry.headline].filter(Boolean);
	const badgeKey = (entry.badge || '').toLowerCase().trim();

	const embed = new EmbedBuilder()
		.setTitle(titleParts.join(' — ').slice(0, 256))
		.setURL(anchorUrl)
		.setDescription(description)
		.setColor(BADGE_COLORS[badgeKey] ?? 0x95a5a6)
		.setFooter({ text: 'Galactic Conquest Classic — Change Log' });

	if (entry.badge) {
		embed.setAuthor({ name: entry.badge });
	}

	if (entry.forumUrl) {
		embed.addFields({ name: 'Forum Thread', value: `[Discussion](${entry.forumUrl})`, inline: true });
	}

	if (entry.dateISO) {
		const d = new Date(entry.dateISO);
		if (!Number.isNaN(d.getTime())) embed.setTimestamp(d);
	}

	return embed;
}

module.exports = { buildEmbed };
