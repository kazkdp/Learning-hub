(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const chapters = { 'first-look': FirstLook, plants: Plants, animals: Animals, habitats: Habitats };
  const route = Route.create({ app: 'science/living-things.html', order: Object.keys(chapters) });
  const program = route.live(chapters);
  const asked = new URLSearchParams(location.search).get('ch');
  // The front page is the next lesson itself, so there is one Start and not two.
  const topic = asked || program.next()?.ch;
  const here = Object.hasOwn(chapters, topic) && program.shown(topic) ? topic : '';
  const open = ch => location.assign(ch ? '?ch=' + encodeURIComponent(ch) : location.pathname);
  const adults = $('adults'), stage = $('stage');
  const strip = Feel.strip({ text: 'feedback' });
  const guard = Guard.create({ onCalmReset: g => Guard.showCalmBanner(g.message) });
  Kit.loadVoicePack?.('living-things/audio');   // Ollie's recordings (VOICE.md); the device's voice says the rest
  Reception({route,program,here,open,chapters,asked,stage,strip,guard,adults});
})();
