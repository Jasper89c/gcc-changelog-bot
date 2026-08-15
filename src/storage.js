const fs = require('fs/promises');
const path = require('path');

const DATA_DIR = path.join(__dirname, '..', 'data');
const SEEN_FILE = path.join(DATA_DIR, 'seen.json');

async function loadSeen() {
	try {
		const raw = await fs.readFile(SEEN_FILE, 'utf-8');
		const parsed = JSON.parse(raw);
		if (!Array.isArray(parsed.seenIds)) parsed.seenIds = [];
		return parsed;
	} catch (err) {
		if (err.code === 'ENOENT') return { seenIds: [] };
		throw err;
	}
}

async function saveSeen(data) {
	await fs.mkdir(DATA_DIR, { recursive: true });
	await fs.writeFile(SEEN_FILE, JSON.stringify(data, null, 2), 'utf-8');
}

module.exports = { loadSeen, saveSeen };
