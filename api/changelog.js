// CHANGELOG.md der App, abgefragt vom Server (keine Besucher-IP an GitHub).
'use strict';
const URL = 'https://raw.githubusercontent.com/HaserAi/Texas_Instruments_TI-nspire_CXII-T_CAS/main/CHANGELOG.md';

module.exports = async (req, res) => {
  try {
    const r = await fetch(URL, { headers: { 'user-agent': 'cal-nspire-website' } });
    if (!r.ok) throw new Error(`GitHub ${r.status}`);
    res.setHeader('content-type', 'text/markdown; charset=utf-8');
    res.setHeader('cache-control', 'public, s-maxage=600, stale-while-revalidate=86400');
    res.status(200).send(await r.text());
  } catch (e) {
    res.setHeader('cache-control', 'no-store');
    res.status(502).send('');
  }
};
