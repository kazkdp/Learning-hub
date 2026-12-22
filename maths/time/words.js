/* Time Studio – what Ollie says out loud (window.TimeWords; node can load it to list the lines).
   The screen shows the whole question with its times. Out loud it is short, so that every line can be recorded:
     TimeWords.spoken(text)   the words to say ('' = say nothing)
     TimeWords.asI(tip)       a tip turned into what Ollie does himself ("Look for…" → "I look for…")
     TimeWords.DOING[kind]    in "Watch me": what he is going to do
   The recorded lines are in tools/voice-lines/time-studio.json; VOICE.md says how to record new ones. */
(function (root) {
  'use strict';
  var T = '\\d{1,2}:\\d\\d(?: [ap]m)?';                                  // a time: 7:20, 19:05, 8:30 am
  var R = function (s) { return new RegExp('^' + s.replace(/~/g, '(' + T + ')') + '$'); };
  var SHORT = [
    // questions
    [R('It is ~\\. (.+) at ~\\. How long until then\\?'), function (_, a, what) { return 'How long until ' + what.charAt(0).toLowerCase() + what.slice(1) + '?'; }],
    [R('(.+) (?:starts|goes|begins) at ~\\. (It lasts .+)\\. When does it finish\\?'), '$3. When does it finish?'],
    [R('.+ When do we start getting ready\\?'), 'There are two jobs to do first. When do we start getting ready?'],
    [R('(.+) at ~\\. (The .+ takes .+)\\. When do we leave\\?'), '$3. When do we leave?'],
    [R('Which (bus|train) (leaves|gets there) at ~\\?'), 'Which $1 $2 at this time?'],
    [R('It is ~\\. Which (bus|train) is next\\?'), 'Which $2 is next?'],
    [R('You must be there by ~\\. (Which is the last .+)'), '$2'],
    [R('(Set the clock|Set the 24-hour clock) to ~\\.'), '$1 to this time.'],
    [R('Make this clock say ~\\.'), 'Make this clock say this time.'],
    [R('Which is ~ on a 24-hour clock\\?'), 'Which is the same time on a 24-hour clock?'],
    [R('It is ~\\. Look at the sky\\. (.+)'), 'Look at the sky. $2'],
    // tips
    [R('(I find|Find) the first “Leaves” time after ~\\.'), '$1 the first bus or train after that time.'],
    [R('(I look|Look) down “Gets there”\\. (I find|Find) the last time before ~\\.'), '$1 down “Gets there”. $2 the last one in time.'],
    // answers: one time is said, a pair is there to read
    [R('(?:It leaves at|It gets there at|It finishes at|Leave at|Start getting ready at|The) ~(?: is next)?\\.'), '$1.'],
    [R('The ~ gets there at ~\\.'), 'It gets there in time.'],
    [R('~ is the (earliest|latest)\\.'), 'That is the $2.'],
    [R('~ is ~\\.'), 'That is the same time.'],
    [/^(?!Big hops).+, then .+\.$/, 'That is the right order.']
  ];
  var ONES = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
  var word = function (n) { return n < 20 ? ONES[n] : ['twenty', 'thirty', 'forty', 'fifty'][Math.floor(n / 10) - 2] + (n % 10 ? '-' + ONES[n % 10] : ''); };
  // 7:20 → seven twenty · 7:05 → seven oh five · 7:00 → seven o'clock · 19:00 → nineteen hundred
  function time(all, h, m, half) {
    var n = Number(h), k = Number(m), tail = half ? half.toUpperCase().replace(/(\w)(\w)$/, '$1 $2') : '';
    if (!k) return n > 12 || h[0] === '0' ? word(n) + ' hundred' + tail : word(n) + (half ? '' : ' o’clock') + tail;
    return word(n) + ' ' + (k < 10 ? 'oh ' : '') + word(k) + tail;
  }
  function spoken(text) {
    var t = String(text == null ? '' : text).trim(), i;
    for (i = 0; i < SHORT.length; i++) if (SHORT[i][0].test(t)) { t = t.replace(SHORT[i][0], SHORT[i][1]); break; }
    t = t.replace(/\b(\d{1,2}):00 is\b/g, function (_, h) { return word(Number(h)) + ', zero zero, is'; })
      .replace(/\b(\d{1,2}):(\d\d)( [ap]m)?\b/g, time)
      .replace(/\b(\d{1,2}) (o[’']clock)/g, function (_, n, o) { return word(Number(n)) + ' ' + o; })
      .replace(/\bam\b/g, 'A M').replace(/\bpm\b/g, 'P M').replace(/[“”]/g, '');
    return t.charAt(0).toUpperCase() + t.slice(1);
  }

  var DO = /^(Look|Find|Count|Point|Turn|Start|Hop|Add|Take|Set|Watch|Wait|Tap|Think|Say|Go|Keep|See|Read|Peg)\b/;
  function asI(tip) {
    return String(tip).split(/(?<=[.?!]) /).map(function (s) {
      return s.replace(DO, function (w) { return 'I ' + w.toLowerCase(); }).replace(/\bThen (go|tap|check|count|add|hop|look|the)\b/, function (_, w) { return w === 'the' ? 'Then the' : 'Then I ' + w; })
        .replace(/^Which one would you\b.*/, 'I think which one takes longer.').replace(/^Which one would be done first\?/, 'I think which one is done first.').replace(/^Big hops first, then small hops\./, 'I do the big hops first. Then I do the small hops.').replace(/^What do you do\b/, 'I think what I do')
        .replace(/\byour\b/g, 'my').replace(/\byou have\b/g, 'I have').replace(/\byou\b/g, 'I');
    }).join(' ');
  }
  var DOING = {
    pick: 'I look for the right answer.', long: 'I think about how long each one takes.', sun: 'I move the sun.', peg: 'I put the cards in order.',
    line: 'I look along the line.', gap: 'One card is missing. I find it.', feel: 'I feel how long it takes.', setdisc: 'I set the timer.',
    flip: 'I set the clock.', stop: 'I stop the clock at the right time.', table: 'I read the table.', pairs: 'I look for two that go together.',
    hops: 'I hop along the line.', hands: 'I turn the hands of the clock.'
  };

  var api = { spoken: spoken, asI: asI, DOING: DOING };
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.TimeWords = api;
})(typeof window !== 'undefined' ? window : globalThis);
