const cheerio = require('cheerio');

async function fetchChangelog(url) {
	const res = await fetch(url, {
		headers: { 'User-Agent': 'Mozilla/5.0 (compatible; GCC-Changelog-Bot/1.0)' },
	});
	if (!res.ok) {
		throw new Error(`Failed to fetch changelog: HTTP ${res.status}`);
	}
	const html = await res.text();
	const $ = cheerio.load(html);
	const base = new URL(url);

	const entries = [];
	$('article.clog-entry').each((_, el) => {
		const node = $(el);
		const id = node.attr('id');
		if (!id) return;

		const header = node.find('.clog-entry-head').first();
		const badge = header.find('.clog-badge').first().text().trim();
		const version = header.find('.clog-version').first().text().trim();
		const forumHref = header.find('.clog-forum').first().attr('href');
		const forumUrl = forumHref ? new URL(forumHref, base).toString() : null;
		const timeEl = header.find('.clog-date').first();
		const dateText = timeEl.text().trim();
		const dateISO = timeEl.attr('datetime') || null;
		const headline = node.find('.clog-headline').first().text().trim();
		const bodyHtml = node.find('.clog-body').first().html() || '';

		entries.push({ id, badge, version, headline, forumUrl, dateText, dateISO, bodyHtml });
	});

	// Page lists newest entries first; preserve that order.
	return entries;
}

module.exports = { fetchChangelog };
