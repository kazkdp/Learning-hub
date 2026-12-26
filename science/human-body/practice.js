/* My Body only. The chapter owns its teaching sequence and evidence about parts.
   Only the shared ladder can pass a stage. One completed puzzle = one ladder result. */
(function (root) {
  'use strict';

  const purpose = {
    outside: { naming: 'name', consolidation: 'label', application: 'sides scenes missing', understanding: 'useit' },
    care: { understanding: 'cleanhands foodwater needs foodjobs moving germs sleep suncare plate weeks habits medicines' },
    growing: { application: 'order changes', understanding: 'fast' },
    bones: { application: 'build gameMixed', understanding: 'jobs feel animals', assessment: 'jointKinds' },
    teeth: { understanding: 'jobs food animals brush' },
    muscles: { understanding: 'pull brain byself pairs', application: 'levers' },
    food: { consolidation: 'place', understanding: 'jobs', application: 'gameGap order gameFeed', assessment: 'explain' },
    breathing: { understanding: 'how gas exercise', application: 'model', assessment: 'check' },
    heart: { understanding: 'carries pulse', application: 'journey gameFill platetotoe loops' },
    senses: { understanding: 'eyebrain pupil range', application: 'gameBrain gameWho gameWhoAll' },
    cells: { understanding: 'jobs special levels respire', assessment: 'check' },
    body: { application: 'together', assessment: 'check' }
  };
  function stage(ch, st) {
    const roles = purpose[ch] || {};
    const role = Object.keys(roles).find(k => roles[k].split(' ').includes(st.id)) || 'introduction';
    // The ladder's two ways past a stage are on for all of them: a stage he is stuck on steps aside and is practised
    // among the later ones (sidetrackable), and a harder one can be tried early (see mayTry).
    return { ...st, role, sidetrackable: true, taught: !st.noJump, noJump: true };
  }
  // The ladder offers a try at the next stage after two right in a row. Two right answers with only two parts glowing
  // can be luck, so here it waits until he is past this stage's easiest step. The next stage's scene always plays first.
  const mayTry = (st, ladder) => st.taught && ladder.state.step > 0;

  // Distances are CSS pixels. A close tie has no unambiguous destination.
  // Only an intentional hit inside a different target can be an error.
  function destination(points, wanted, radius, inner) {
    const [a, b] = points.slice().sort((x, y) => x.distance - y.distance);
    if (!a || a.distance > radius || (b && a.id !== b.id && b.distance - a.distance < 7)) return null;
    return a.id === wanted || a.distance <= inner ? a.id : null;
  }

  function create() {
    let data, resume;
    function load(d) {
      const old = d && d.practice;
      data = old && old.v === 1 ? JSON.parse(JSON.stringify(old)) : { v: 1, parts: {}, turns: {}, clock: 0 };
      resume = d && d.returnTo;
    }
    load();
    function result(it, id, independent) {
      if (!id) return;
      const key = String(id);
      const entry = it.evidence || (it.evidence = new Map());
      // A correction does not overwrite the first attempt at that part.
      if (!entry.has(key)) entry.set(key, independent);
    }
    function finish(it, ok, support) {
      const entries = it.evidence;
      if (!entries || !entries.size) result(it, it.concept || it.gap || it.wrongAt || it.q?.q || it.q?.ask || it.target, ok && support === 'none');
      const parts = data.parts[it.stageId] || (data.parts[it.stageId] = {});
      data.clock++;
      for (const [key, clean] of it.evidence || []) {
        const p = parts[key] || (parts[key] = { correct: 0, helped: 0, run: 0 });
        if (clean) { p.correct++; p.run++; } else { p.helped++; p.run = 0; }
        p.last = data.clock;
      }
      if (it.turnKey) data.turns[it.turnKey] = it.turn;
    }
    // Revisit uncertain parts after a gap. Old secure answers still come round.
    function rank(stageId, list, key = x => x) {
      const parts = data.parts[stageId] || {};
      function priority(x) {
        const p = parts[key(x)];
        if (!p) return 1;
        const ago = data.clock - p.last;
        if (!ago) return 12;
        if (!p.run) return 0;
        return Math.max(2, Math.min(4, p.run) + 3 - ago / 3);
      }
      return list.slice().sort((a, b) => priority(a) - priority(b));
    }
    function turn(key) { return (data.turns[key] || 0) + 1; }
    // Never call moveTo for a warm-up. It explicitly starts a stage from scratch.
    function warmups(ladder, daily) {
      const s = ladder.state;
      if (s.placing || !s.solved || s.expert || s.chal || resume || s.replay) return [];
      const seen = s.seen.filter(n => n < s.stage).sort((a, b) => a - b);
      if (s.seen.includes(s.stage) && s.step) return daily ? [] : [{ stage: s.stage, step: s.step - 1, warm: true }];
      return seen.slice(daily ? -1 : -2).map(n => ({ stage: n, step: ladder.chalStep(n), warm: true }));
    }
    function next(ladder) {
      const s = ladder.state;
      // A failed peek is followed by one real question at the child's current
      // step. Leave the ladder's review counter alone so the review stays due.
      if (resume === ladder.id(s.stage) && !s.expert && !s.chal && !s.replay && s.seen.includes(s.stage)) {
        if (ladder.sitting() >= ladder.RULES.sitting) return { card: 'end' };
        return { stage: s.stage, step: s.step, returning: true };
      }
      return ladder.next();
    }
    return { load, result, finish, rank, turn, warmups, next,
      save: () => ({ practice: data, returnTo: resume }),
      returning: id => { resume = id; } };
  }
  root.BodyPractice = { create, stage, mayTry, destination };
})(typeof window === 'undefined' ? module.exports : window);
