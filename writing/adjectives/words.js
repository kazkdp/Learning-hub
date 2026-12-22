/* Describing Studio – what Ollie says out loud (window.DescribingWords; node can load it to list the lines).
     DescribingWords.spoken(text)   the words to say: a few longer texts are said in short, so that every line can be recorded
     DescribingWords.DEMO[stageId]  "Watch me": what Ollie says before each thing he taps (always about himself)
   The recorded lines are in tools/voice-lines/describing-studio.json; VOICE.md says how to record new ones. */
(function (root) {
  'use strict';
  var SHORT = [
    [/^".+" is the naming word\.$/, 'That is the naming word.'],
    [/^".+" is a doing word\. Find what describes the .+\.$/, 'That is a doing word. Find the describing word.'],
    [/^".+" is a helper word\. Find what describes the .+\.$/, 'That is a helper word. Find the describing word.'],
    [/^Yes, ".+"! One more to find\.$/, 'Yes! One more to find.'],
    [/^That’s \d+ puzzles?! Have a rest, or keep going\.$/, 'Have a rest, or keep going.'],
    [/^Fill the highlighted box: Where.*$/, 'Now where is it?'],
    // typing his own sentence
    [/^(?:Almost!|Great word!) Check the spelling.*$/, 'Almost! Check the spelling.'],
    [/^Remember to name what you see.*$/, 'Remember to name what you see.'],
    [/^Also say where the .+ is in the scene\.$/, 'Say where it is, too.'],
    [/^Try using two describing words for the .+\.$/, 'Try using two describing words.'],
    [/^Add a describing word for the .+\.$/, 'Add a describing word.'],
    [/^Write a full sentence.*$/, 'Write a full sentence.']
  ];
  function spoken(text) {
    var t = String(text == null ? '' : text).replace(/[“”]/g, '"').trim();
    for (var i = 0; i < SHORT.length; i++) if (SHORT[i][0].test(t)) return SHORT[i][1];
    return t.replace(/ → /g, ', ');
  }
  var DEMO = {
    colours: ['I look for the red ball.'],
    size: ['I look for the big dog.'],
    states: ['I look for the full bucket.'],
    transform: ['I look at the picture. The umbrella has spots.'],
    opposites: ['I look for the opposite of full.'],
    upgrade: ['I look at the picture. The umbrella has spots.'],
    two: ['I look for a ball that is big and red.'],
    detective: ['I look for the word that tells me about the ball.'],
    vivid: ['I look for a stronger word than big.'],
    compare: ['I look at the two balls. The red ball is bigger.'],
    expand: ['I start with the describing word.', 'Then I add the naming word.', 'Then I say where it is.'],
    create: ['I build a sentence. I put in one piece at a time.']
  };
  var api = { spoken: spoken, DEMO: DEMO };
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.DescribingWords = api;
})(typeof window !== 'undefined' ? window : globalThis);
