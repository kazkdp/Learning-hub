// For the browser tests: every way of answering is already met, so Ollie's Watch me does not come first
// (watch.cjs tests that), and what is said is only written down.
module.exports = (page) => page.evaluate(() => {
  const key = BodyRoute.SETTING;
  const ways = ['tap', 'card', 'label', 'place', 'sort', 'order', 'follow', 'slide', 'wrong', 'gap', 'mixed', 'who', 'brain', 'feed'];
  Kit.setting(key, { ...Kit.setting(key), ways });
  window.lines = [];
  Kit.speak = (line, o) => { lines.push(String(line)); o?.onend?.(); };
  Kit.speakThen = async (line) => { lines.push(String(line)); };
});
