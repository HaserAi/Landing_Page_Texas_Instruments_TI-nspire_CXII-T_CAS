// Neueste Version, Download-Dateien und Sterne von GitHub, abgefragt vom Server.
// So geht die IP der Besucher nicht an GitHub, und das Limit von 60 Abfragen pro Stunde gilt nicht pro Besucher.
'use strict';
const REPO = 'HaserAi/Texas_Instruments_TI-nspire_CXII-T_CAS';
const H = { accept: 'application/vnd.github+json', 'user-agent': 'cal-nspire-website' };

module.exports = async (req, res) => {
  try {
    const [rel, repo] = await Promise.all([
      fetch(`https://api.github.com/repos/${REPO}/releases/latest`, { headers: H }).then(r => (r.ok ? r.json() : null)),
      fetch(`https://api.github.com/repos/${REPO}`, { headers: H }).then(r => (r.ok ? r.json() : null)),
    ]);
    if (!rel) throw new Error('kein Release');
    const body = {
      tag: rel.tag_name,
      published: rel.published_at,
      stars: repo ? repo.stargazers_count : null,
      assets: (rel.assets || []).map(a => ({ name: a.name, size: a.size, url: a.browser_download_url })),
    };
    res.setHeader('cache-control', 'public, s-maxage=600, stale-while-revalidate=86400');
    res.status(200).json(body);
  } catch (e) {
    res.setHeader('cache-control', 'no-store');
    res.status(502).json({ error: String(e.message || e) });
  }
};
