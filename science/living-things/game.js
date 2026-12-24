(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const chapters = { 'first-look': FirstLook, plants: Plants };
  const route = Route.create({ app: 'science/living-things.html', order: Object.keys(chapters), parked: 'y2' });
  const program = route.live(chapters);
  const asked = new URLSearchParams(location.search).get('ch');
  const here = Object.hasOwn(chapters, asked) && program.shown(asked) ? asked : '';
  const open = ch => location.assign(ch ? '?ch=' + encodeURIComponent(ch) : location.pathname);
  const adults = $('adults'), stage = $('stage');
  const strip = Feel.strip({ text: 'feedback' });
  const guard = Guard.create({ onCalmReset: g => Guard.showCalmBanner(g.message) });
  Reception({route,program,here,open,chapters,asked,stage,strip,guard,adults});
})();
