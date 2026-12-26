// For the browser tests: every way of answering is already met, so Ollie's Watch me does not come first
// (watch.cjs tests that), and what is said is only written down.
module.exports = (page) => page.evaluate(() => {
  const key = BodyRoute.SETTING;
  const ways = ['tap', 'card', 'label', 'place', 'sort', 'order', 'follow', 'slide', 'wrong', 'gap', 'mixed', 'mend', 'pull', 'who', 'brain', 'feed'];
  Kit.setting(key, { ...Kit.setting(key), ways });
  window.lines = [];
  Kit.speak = (line, o) => { lines.push(String(line)); o?.onend?.(); };
  Kit.speakThen = async (line) => { lines.push(String(line)); };
});
// Every lesson of a chapter is open, whatever the child has finished (widened in the test browser only).
module.exports.open = (page) => page.route('**/game.js?*', async (route) => {
  const r = await route.fetch();
  await route.fulfill({ response: r, body: 'BodyRoute.openStages = (all, s, ch) => all[ch].STAGES.length;\n' + await r.text() });
});
