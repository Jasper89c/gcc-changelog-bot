const cheerio = require('cheerio');

function clean(str) {
	return (str || '').replace(/\s+/g, ' ').trim();
}

function hasClass(node, cls) {
	return (node.attr('class') || '').split(/\s+/).includes(cls);
}

function renderNode($, el) {
	const node = $(el);
	const tag = el.tagName ? el.tagName.toLowerCase() : null;

	if (tag === 'p' && hasClass(node, 'clog-subhead')) {
		return ['', `**${clean(node.text())}**`];
	}

	if (tag === 'p') {
		const text = clean(node.text());
		return text ? [text, ''] : [];
	}

	if (tag === 'ul' || tag === 'ol') {
		const items = [];
		node.children('li').each((_, li) => {
			items.push(`• ${clean($(li).text())}`);
		});
		items.push('');
		return items;
	}

	if (tag === 'div' && hasClass(node, 'clog-note')) {
		const text = clean(node.text());
		return text ? [`> ${text}`, ''] : [];
	}

	if (tag === 'div' && hasClass(node, 'clog-mods')) {
		const out = [];
		node.find('.clog-mods-group').each((_, grp) => {
			const title = clean($(grp).find('.clog-mods-title').first().text());
			if (title) out.push(`**${title}**`);
			$(grp).find('.clog-mods-row').each((_, row) => {
				const spans = $(row).find('span');
				const label = clean($(spans[0]).text());
				const val = clean($(spans[1]).text());
				out.push(`  ${label}: ${val}`);
			});
			out.push('');
		});
		return out;
	}

	if (tag === 'div' && (hasClass(node, 'clog-planets') || node.find('table.clog-ptable').length)) {
		const out = [];
		node.find('table').each((_, table) => {
			const wrap = $(table).closest('.clog-ptable-wrap');
			const title = clean(wrap.find('.clog-mods-title').first().text());
			if (title) out.push(`**${title}**`);
			const headers = [];
			$(table).find('thead th').each((_, th) => headers.push(clean($(th).text())));
			$(table).find('tbody tr').each((_, tr) => {
				const cells = [];
				$(tr).find('td').each((_, td) => cells.push(clean($(td).text())));
				if (!cells.length) return;
				const rowName = cells[0];
				const parts = cells.slice(1).map((c, i) => `${headers[i + 1] || ''}: ${c}`.trim()).join(', ');
				out.push(`  ${rowName} — ${parts}`);
			});
			out.push('');
		});
		return out;
	}

	if (tag === 'table') {
		const out = [];
		const headers = [];
		node.find('thead th').each((_, th) => headers.push(clean($(th).text())));
		node.find('tbody tr').each((_, tr) => {
			const cells = [];
			$(tr).find('td').each((_, td) => cells.push(clean($(td).text())));
			if (!cells.length) return;
			const rowName = cells[0];
			const parts = cells.slice(1).map((c, i) => `${headers[i + 1] || ''}: ${c}`.trim()).join(', ');
			out.push(`  ${rowName} — ${parts}`);
		});
		out.push('');
		return out;
	}

	if (tag === 'hr') {
		return ['---', ''];
	}

	const text = clean(node.text());
	return text ? [text, ''] : [];
}

function bodyHtmlToText(html) {
	if (!html) return '';
	const $ = cheerio.load(`<div id="clog-root">${html}</div>`);
	const root = $('#clog-root');
	const lines = [];
	root.children().each((_, el) => {
		lines.push(...renderNode($, el));
	});
	return lines
		.join('\n')
		.replace(/\n{3,}/g, '\n\n')
		.trim();
}

module.exports = { bodyHtmlToText };
