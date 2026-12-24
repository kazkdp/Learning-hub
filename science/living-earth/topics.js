// Living Earth's nine topics on one route, the way My Body works (RULES.md §9; Kas, 23 Dec 2026).
// Each topic is its own ladder with its own saved progress and its own line in the Parent Report:
// science/living-earth.html?ch=water is saved as science/living-earth/water.html. The route (kit/route.js)
// picks the next topic in school-year order, and a grown-up can choose one topic or a year to start around.
//
// A stage has two numbers. `n` is its lesson number, 1 to 63: the lesson files use it (scenes, questions, pictures)
// and it never changes. Its place in its own topic is what the ladder counts. A new stage gets the next free `n`
// and goes in its topic's file (ch-*.js), in school-year order. Stage ids never change either: progress and
// kit/curriculum.js use them. `parts` is the number of beads in the scene; `example` and `opening` are task ids.
const STAGE_LIST = [];   // lesson n is at n - 1
const Topics = (() => {
  const chapters = {};
  const route = Route.create({
    app: 'science/living-earth.html',
    // Within a school year the topics come in this order (the lesson plan's route).
    order: ['weather', 'sky', 'seasons', 'land', 'places', 'ground', 'water', 'rivers', 'earth'],
    parked: 'y7'
  });
  const program = route.live(chapters);
  const asked = new URLSearchParams(location.search).get('ch');
  return {
    program,
    add(id, topic) {
      chapters[id] = topic;
      for (const stage of topic.STAGES) STAGE_LIST[stage.n - 1] = stage;
    },
    // The topic in the address, or nothing on the front page.
    get here() { return Object.hasOwn(chapters, asked) ? asked : ''; },
    stage: ({ ch, id }) => chapters[ch].STAGES.find(s => s.id === id),
    title: id => chapters[id].title,
    icon: id => chapters[id].icon,
    open: id => { location.href = id ? '?ch=' + id : location.pathname; },
    // Has he passed all of these lessons (or been counted as knowing them)?
    passed: numbers => numbers.every(n => {
      const id = Object.keys(chapters).find(k => chapters[k].STAGES.some(s => s.n === n));
      return program.passed(id, STAGE_LIST[n - 1].id);
    }),
    // Is this the only topic with something left?
    last: id => program.topics().every(t => t.ch === id || t.year === null)
  };
})();
