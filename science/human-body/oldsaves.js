/* My Body – progress saved before the rebuild of December 2026 (oldsaves.js).

   The rebuild put new lessons in between the old ones, moved some, and dropped nine. The route counts everything before
   his place as done, so an old save would hide lessons he never had, and could ask about them. So the first time an old
   save is met (it has no `rebuilt`):
     - what he finished stays finished, by lesson id (`metBefore`), and his place is the first lesson he has not had;
     - for him the finished lessons come first in the chapter and the others follow in their own order (`order`);
     - `seen` is emptied, because the lessons are new: each one's scene plays before it is asked about again.
   The save is only marked, never cleared: stars, records and what is known of each part stay. Node can test it. */
(function (root) {
  'use strict';
  // Every chapter's lessons as they were on the live site until the rebuild.
  const WAS = {
    outside: 'big face name more senses label handsfeet feet facesmall back every sides scenes missing wrong',
    growing: 'grow order stages changes',
    teeth: 'mouth kinds jobs food animals',
    bones: 'feel armbones legbones label build jobs joints animals gameMixed science blood jointKinds',
    muscles: 'move pull label back brain byself pairs levers',
    food: 'inout journey label place jobs gameGap order check gameFeed broken enzymes blood bacteria explain',
    heart: 'myheart vessels carries journey pulse gameFill blood inside tubes loops',
    breathing: 'air airway label how gas exercise model check',
    senses: 'myeye eyebrain gameBrain hear gameWho see pupil gameWhoAll eyeInside earInside range check',
    cells: 'tiny parts jobs special levels respire check',
    body: 'systems together check'
  };
  Object.keys(WAS).forEach((ch) => { WAS[ch] = WAS[ch].split(' '); });

  // The chapter's lessons in his order: the ones he had before the rebuild, then the rest. A finished lesson's school year is never
  // later than that of a lesson still to come, because the route opens a chapter a year at a time, from the front.
  function order(stages, met, years) {
    if (!met || !met.length) return stages;
    const first = stages.filter((s) => met.includes(s.id)), rest = stages.filter((s) => !met.includes(s.id));
    if (!first.length || !rest.length) return stages;
    const low = rest[0].band;
    return first.map((s) => (years.indexOf(s.band) > years.indexOf(low) ? Object.assign({}, s, { band: low }) : s)).concat(rest);
  }

  // An old chapter save, made ready for the rebuilt lessons (the same one back if it is new, or empty).
  function bring(d, ch, stages, years) {
    if (!d || d.rebuilt || !WAS[ch] || !(d.sid || Number(d.level) > 0)) return d;
    const was = WAS[ch];
    let at = was.indexOf(d.sid);
    if (at < 0) at = Math.min(was.length, Math.max(1, Math.round(Number(d.level) || 1))) - 1;
    const done = was.slice(0, d.expert ? at + 1 : at);
    const met = done.filter((id) => stages.some((s) => s.id === id));
    const out = Object.assign({}, d, { rebuilt: 1, metBefore: met, seen: [] }), list = order(stages, met, years);
    if (met.length >= list.length) return out;                              // nothing new in this chapter
    const to = list[met.length];
    if (to.id === d.sid && !d.expert && !d.resting) return out;             // the same lesson: he goes on where he was
    return Object.assign(out, { sid: to.id, level: met.length + 1, step: 0, expert: false, expertAt: '', checkedAt: '', resting: true, returnTo: null });
  }

  const api = { WAS, order, bring };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.BodyOldSaves = api;
})(typeof window !== 'undefined' ? window : globalThis);
