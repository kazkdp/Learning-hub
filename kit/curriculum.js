/* Learning Hub – Universal UK Curriculum Spine & Mastery Map (kit/curriculum.js)
   One shared curriculum framework spanning Pre-Key Stage Foundations through Key Stage 4 (GCSE),
   used by grown-up reports, linked subject chapters, and ladder diagnostics.
   Shown to grown-ups only (never on the child's play screen – DESIGN-RULES §2).

   Works both in the browser (window.Curriculum) and in Node tests (module.exports). */
(function (root) {
  'use strict';

  /* ---------- 1. The 11 UK Progression Bands (Pre-KS -> GCSE Higher) ---------- */
  var BANDS = [
    { id: 'pre-ks', name: 'Pre-Key Stage',    short: 'Pre-KS', ks: 'Pre-Key Stage', age: 'Foundations', order: 0,
      desc: 'Concrete, visual-first foundations before Year 1 national curriculum standards (Pre-KS 1–4).' },
    { id: 'eyfs',   name: 'Reception (EYFS)', short: 'EYFS',   ks: 'EYFS',          age: '4–5',         order: 1,
      desc: 'Early Learning Goals: concrete objects, simple visual rules, counting and naming.' },
    { id: 'y1',     name: 'Year 1',           short: 'Y1',     ks: 'Key Stage 1',   age: '5–6',         order: 2,
      desc: 'Early Key Stage 1: core symbols, sentences, o’clock/half past, addition and subtraction to 20.' },
    { id: 'y2',     name: 'Year 2',           short: 'Y2',     ks: 'Key Stage 1',   age: '6–7',         order: 3,
      desc: 'End of Key Stage 1: mental fluency, 5-minute time, adjectives, conjunctions, early reasoning.' },
    { id: 'y3',     name: 'Year 3',           short: 'Y3',     ks: 'Lower KS2',     age: '7–8',         order: 4,
      desc: 'Lower Key Stage 2: 24-hour clock bridge, 3-digit place value, richer vocabulary and clauses.' },
    { id: 'y4',     name: 'Year 4',           short: 'Y4',     ks: 'Lower KS2',     age: '8–9',         order: 5,
      desc: 'End of Lower KS2: expanded noun phrases with prepositions, elapsed time, fluent multiplication.' },
    { id: 'y5',     name: 'Year 5',           short: 'Y5',     ks: 'Upper KS2',     age: '9–10',        order: 6,
      desc: 'Upper Key Stage 2: multi-step reasoning, fractions/decimals, morphology and precise style.' },
    { id: 'y6',     name: 'Year 6',           short: 'Y6',     ks: 'Upper KS2',     age: '10–11',       order: 7,
      desc: 'End of Key Stage 2: independent KS2 SATs mastery across Maths, SPaG, Reading and Science.' },
    { id: 'ks3',    name: 'Key Stage 3',      short: 'KS3',    ks: 'Key Stage 3',   age: '11–14',       order: 8,
      desc: 'Secondary Years 7–9: algebra, ratio, formal analysis, scientific enquiry and abstract models.' },
    { id: 'gcse-f', name: 'GCSE Foundation',  short: 'GCSE F', ks: 'Key Stage 4',   age: '14–16',       order: 9,
      desc: 'Key Stage 4 GCSE Foundation tier (Grades 1–5): structured exam-ready application.' },
    { id: 'gcse-h', name: 'GCSE Higher',      short: 'GCSE H', ks: 'Key Stage 4',   age: '14–16',       order: 10,
      desc: 'Key Stage 4 GCSE Higher tier (Grades 4–9): multi-step synthesis, proof and extended writing.' }
  ];

  var BAND_MAP = {};
  BANDS.forEach(function (b) { BAND_MAP[b.id] = b; });

  function bandInfo(id) { return BAND_MAP[id] || BANDS[0]; }
  function bandIndex(id) { return BAND_MAP[id] ? BAND_MAP[id].order : 0; }

  /* ---------- 2. Subject Pathways (Linked Game Chapters -> GCSE) ---------- */
  var PATHWAYS = [
    {
      id: 'maths-number',
      subject: 'Maths',
      name: 'Number & Calculation',
      goal: 'Pre-KS counting to GCSE algebra & problem solving',
      chapters: [
        { activity: 'maths/more-or-less.html', title: 'More or Less', range: ['pre-ks', 'y1'], live: true },
        { activity: 'maths/addition.html',     title: 'Addition',     range: ['pre-ks', 'y1'], live: true },
        { activity: 'maths/subtraction.html',  title: 'Taking Away',  range: ['pre-ks', 'y1'], live: true },
        { activity: 'maths/place-value.html',  title: 'Place Value & Bar Models', range: ['y2', 'y4'], live: true },
        { activity: null, title: 'Fractions, Decimals & Negatives', range: ['y4', 'y6'], live: false },
        { activity: null, title: 'Pre-Algebra & Equations', range: ['ks3', 'gcse-h'], live: false }
      ]
    },
    {
      id: 'maths-measure-data',
      subject: 'Maths',
      name: 'Time, Money, Patterns & Data',
      goal: 'Pre-KS clocks, coins & patterns to GCSE graphs & statistics',
      chapters: [
        { activity: 'maths/time-studio.html',  title: 'Time Studio',            range: ['pre-ks', 'y4'], live: true },
        { activity: 'maths/uk-coins.html',     title: 'UK Coins & Shopping',    range: ['eyfs', 'y3'],   live: true },
        { activity: 'maths/patterns.html',     title: 'Patterns',               range: ['eyfs', 'y3'],   live: true },
        { activity: 'maths/tally-charts.html', title: 'Tallies and Bar Charts', range: ['y1', 'y3'],     live: true },
        { activity: null, title: 'Timetables, Measures & Conversions', range: ['y4', 'y6'], live: false },
        { activity: null, title: 'Sequences, Graphs & Probability', range: ['ks3', 'gcse-h'], live: false }
      ]
    },
    {
      id: 'english-writing',
      subject: 'Writing',
      name: 'Sentences, Grammar & Craft',
      goal: 'Colourful Semantics to GCSE analytical & creative writing',
      chapters: [
        { activity: 'writing/sentence-studio.html',   title: 'Sentence Studio',   range: ['pre-ks', 'y2'], live: true },
        { activity: 'writing/describing-studio.html', title: 'Describing Studio', range: ['pre-ks', 'y4'], live: true },
        { activity: null, title: 'Clauses, Tenses & Punctuation Studio', range: ['y3', 'y6'], live: false },
        { activity: null, title: 'Writer’s Craft & Figurative Language', range: ['y5', 'ks3'], live: false },
        { activity: null, title: 'GCSE Language Analysis & Rhetoric',    range: ['gcse-f', 'gcse-h'], live: false }
      ]
    },
    {
      id: 'english-reading',
      subject: 'Reading',
      name: 'Reading & Comprehension',
      goal: 'Literal retrieval to GCSE inference & evaluation',
      chapters: [
        { activity: 'story-time/story.html',         title: 'Story Time',        range: ['eyfs', 'y2'], live: true },
        { activity: 'reading/reading-detective.html', title: 'Reading Detective', range: ['y1', 'y4'],   live: true },
        { activity: 'questions/ask-and-find-out.html', title: 'Ask and Find Out', range: ['eyfs', 'y2'], live: true },
        { activity: null, title: 'Inference & Text Evidence', range: ['y4', 'y6'], live: false },
        { activity: null, title: 'GCSE Unseen Comprehension & Comparison', range: ['ks3', 'gcse-h'], live: false }
      ]
    },
    {
      id: 'science',
      subject: 'Science',
      name: 'Science & Enquiry',
      goal: 'Everyday observations & standalone facts to GCSE Combined Science',
      chapters: [
        { activity: 'science/planets.html',  title: 'Solar System Explorer',    range: ['eyfs', 'y3'], live: true },
        { activity: 'science/habitats.html', title: 'Living Things & Habitats', range: ['eyfs', 'y4'], live: true },
        { activity: null, title: 'Forces, Materials & States of Matter', range: ['y3', 'y6'], live: false },
        { activity: null, title: 'KS3 & GCSE Biology, Chemistry & Physics', range: ['ks3', 'gcse-h'], live: false }
      ]
    },
    {
      id: 'geography',
      subject: 'Geography',
      name: 'Geography & World Knowledge',
      goal: 'Countries, maps & weather to GCSE physical & human geography',
      chapters: [
        { activity: 'geography/world-explorer.html', title: 'World Explorer (Continents, Countries & Flags)', range: ['eyfs', 'y3'], live: true },
        { activity: null, title: 'Maps, Climate, Rivers & Settlements', range: ['y2', 'y6'], live: false },
        { activity: null, title: 'KS3 & GCSE Physical & Human Geography', range: ['ks3', 'gcse-h'], live: false }
      ]
    }
  ];

  /* ---------- 3. Game Manifest (Every Live Game, Its Stages, UK Bands & Home Tips) ---------- */
  var GAMES = {
    'maths/addition.html': {
      title: 'Addition',
      section: 'Maths',
      pathway: 'maths-number',
      kind: 'ladder',
      range: ['pre-ks', 'y1'],
      nextChapter: 'Mental & Written Calculation (Year 2–4)',
      summary: 'Builds from counting physical objects up to 5 through counting on, number bonds, missing numbers and mental sums to 20.',
      stages: [
        { id: 'count',     name: 'How many?',             skill: 'Counting',                    band: 'pre-ks', branch: 'counting',       homeTip: 'Count everyday objects by touching each one slowly (grapes, stairs, Lego bricks up to 5).' },
        { id: 'put5',      name: 'Put both in',           skill: 'Putting together',            band: 'eyfs',   branch: 'combine',        homeTip: 'Put two small groups of snacks together in one bowl and count the total.' },
        { id: 'put10',     name: 'Put both in: up to 10', skill: 'Putting together',            band: 'eyfs',   branch: 'combine',        homeTip: 'Use fingers on both hands to combine two groups making up to 10.' },
        { id: 'take',      name: 'Take just enough',      skill: 'Taking just enough',          band: 'eyfs',   branch: 'counting',       homeTip: 'Ask him to fetch an exact number from a bigger pile: “Can you hand me 4 spoons?”' },
        { id: 'one',       name: 'One more',              skill: 'One more',                    band: 'eyfs',   branch: 'counting-on',    homeTip: 'While counting anything, pause and ask: “What is one more than 6?”' },
        { id: 'counton',   name: 'Count on',              skill: 'Counting on',                 band: 'y1',     branch: 'counting-on',    homeTip: 'Put the bigger number in his head (tap his head and say “6…”) then count on 2 fingers (“7, 8”).' },
        { id: 'counton20', name: 'Count on to 20',        skill: 'Counting on: bigger numbers', band: 'y1',     branch: 'counting-on',    homeTip: 'Practise counting on from teen numbers (e.g. start at 12 and count on 3 more).' },
        { id: 'turn',      name: 'Turned round',          skill: 'Turned round',                band: 'y1',     branch: 'commutativity',  homeTip: 'Show with bricks that 2 + 7 and 7 + 2 make the same tower—always start from the bigger number.' },
        { id: 'bonds',     name: 'Number bonds',          skill: 'Number bonds',                band: 'y1',     branch: 'bonds',          homeTip: 'Play “make 10” in the car: “I say 7, how many more to make 10?”' },
        { id: 'missing',   name: 'Missing number',        skill: 'Missing number',              band: 'y1',     branch: 'missing-number', homeTip: 'Hide some pennies in a cup: “We need 8 altogether and can see 5—how many more?”' },
        { id: 'hidden',    name: 'Hidden balls',          skill: 'Missing number: hidden',      band: 'y1',     branch: 'missing-number', homeTip: 'Put 6 toys out, cover 2 with a tea towel, and ask how many are hiding underneath.' },
        { id: 'numbers',   name: 'Numbers only',          skill: 'Adding without balls',        band: 'y1',     branch: 'mental-add',     homeTip: 'Ask quick, calm mental sums up to 20 during daily routines—give plenty of thinking time.' }
      ]
    },

    'maths/subtraction.html': {
      title: 'Taking Away',
      section: 'Maths',
      pathway: 'maths-number',
      kind: 'ladder',
      range: ['pre-ks', 'y1'],
      nextChapter: 'Mental & Written Calculation (Year 2–4)',
      summary: 'Builds from removing concrete balls up to 5 through crossing out, counting back from 20, missing subtrahends and mental subtraction.',
      stages: [
        { id: 'count',   name: 'How many?',              skill: 'Counting',                      band: 'pre-ks', branch: 'counting',       homeTip: 'Count small sets of 1–5 items accurately by touching each one.' },
        { id: 'take5',   name: 'Take away',              skill: 'Taking away',                   band: 'eyfs',   branch: 'take-away',      homeTip: 'At snack time: “You had 5 grapes and ate 2—how many are left?”' },
        { id: 'take10',  name: 'Take away: up to 10',    skill: 'Taking away',                   band: 'eyfs',   branch: 'take-away',      homeTip: 'Line up 8–10 toys, move a few away, and count what remains.' },
        { id: 'cross',   name: 'Cross them out',         skill: 'Crossing out',                  band: 'eyfs',   branch: 'take-away',      homeTip: 'Draw simple dots on paper and cross some out to model subtraction visually.' },
        { id: 'one',     name: 'One less',               skill: 'One less',                      band: 'eyfs',   branch: 'counting-back',  homeTip: 'Count backwards on stairs or lifts: “We’re on 7—what is one less?”' },
        { id: 'back',    name: 'Count back',             skill: 'Counting back',                 band: 'y1',     branch: 'counting-back',  homeTip: 'Start at 8 and jump backwards 2 or 3 steps along a ruler or number line.' },
        { id: 'back20',  name: 'Count back from 20',     skill: 'Counting back: bigger numbers', band: 'y1',     branch: 'counting-back',  homeTip: 'Practise counting backwards across 10 (e.g. 13, 12, 11, 10, 9).' },
        { id: 'tens',    name: 'Take away from 10',      skill: 'Taking away from 10',           band: 'y1',     branch: 'bonds',          homeTip: 'Hold up 10 fingers, tuck some down, and spot how many stay up.' },
        { id: 'howmany', name: 'How many were taken?',   skill: 'Taking away: missing number',   band: 'y1',     branch: 'missing-number', homeTip: 'Start with 7 biscuits, hide some so 4 remain, and ask how many disappeared.' },
        { id: 'hidden',  name: 'Hidden balls',           skill: 'Taking away: hidden',           band: 'y1',     branch: 'missing-number', homeTip: 'Cover part of a known group with a cloth and work out the hidden amount.' },
        { id: 'numbers', name: 'Numbers only',           skill: 'Taking away without balls',     band: 'y1',     branch: 'mental-sub',     homeTip: 'Do calm mental takeaways from numbers up to 20, linking back to addition bonds.' }
      ]
    },

    'maths/more-or-less.html': {
      title: 'More or Less',
      section: 'Maths',
      pathway: 'maths-number',
      kind: 'ladder',
      range: ['pre-ks', 'y1'],
      nextChapter: 'Place Value & Bar Models (Year 2–4)',
      supersededBy: [{ activity: 'maths/addition.html', minStage: 8, label: 'Addition Stage 8+' }],
      summary: 'Builds visual magnitude comparison—more, less, mixed prompts, equal amounts, and comparing written numbers to 20 without confusing symbols.',
      stages: [
        { id: 'more',      name: 'Which has more?',    skill: 'Which has more',      band: 'pre-ks', branch: 'more',           homeTip: 'Compare two visibly different plates or piles and ask “Which has more?”' },
        { id: 'moreClose', name: 'More: close numbers', skill: 'More: close numbers', band: 'eyfs',  branch: 'more',           homeTip: 'Compare two close groups (like 7 vs 8) by lining them up side by side.' },
        { id: 'less',      name: 'Which has less?',    skill: 'Which has less',      band: 'eyfs',   branch: 'less',           homeTip: 'Practise the word “less” in calm everyday choices (“Which cup has less juice?”).' },
        { id: 'lessClose', name: 'Less: close numbers', skill: 'Less: close numbers', band: 'eyfs',  branch: 'less',           homeTip: 'Count both close groups slowly before deciding which has less.' },
        { id: 'mixed',     name: 'More or less?',      skill: 'More or less: mixed', band: 'y1',     branch: 'listen-switch',  homeTip: 'Mix “more” and “less” questions back-to-back so he listens carefully to the key word.' },
        { id: 'same',      name: 'The same?',          skill: 'The same',            band: 'y1',     branch: 'equivalence',    homeTip: 'Make two equal piles (e.g. 6 each) in different shapes so he checks by counting, not guessing.' },
        { id: 'numbers',   name: 'Numbers too',        skill: 'Comparing numbers',   band: 'y1',     branch: 'number-compare', homeTip: 'Compare house numbers or page numbers up to 20: “Which number is bigger, 14 or 17?”' }
      ]
    },

    'maths/time-studio.html': {
      title: 'Time Studio',
      section: 'Maths',
      pathway: 'maths-measure-data',
      kind: 'ladder',
      range: ['pre-ks', 'y4'],
      nextChapter: 'Timetables, Measures & Conversions (Year 5–6)',
      summary: 'Visual-first telling the time from a single hour hand through o’clock, half past, quarters, 5-minute intervals, digital, am/pm, 24-hour clocks and elapsed time.',
      stages: [
        { id: 'one-hand-tap', name: 'Meet the hour hand',              skill: 'Hour hand',          band: 'pre-ks', branch: 'hour-hand',  homeTip: 'Point out just the short hour hand on a real wall clock and notice which number it points to.' },
        { id: 'one-hand-set', name: 'Turn the hour hand',              skill: 'Hour hand',          band: 'eyfs',   branch: 'hour-hand',  homeTip: 'Use a toy or paper clock with one short hand and move it to match mealtime hours.' },
        { id: 'oclock-pick',  name: 'Meet o’clock',                    skill: 'O’clock',            band: 'y1',     branch: 'oclock',     homeTip: 'Spot o’clock times on a real clock when the long hand points straight up to 12.' },
        { id: 'oclock-read',  name: 'Read o’clock',                    skill: 'O’clock',            band: 'y1',     branch: 'oclock',     homeTip: 'Ask him to tell you the time whenever a clock hits an exact hour.' },
        { id: 'half-past',    name: 'Half past',                       skill: 'Half past',          band: 'y1',     branch: 'half-past',  homeTip: 'Notice how the short hand sits halfway between two numbers at half past.' },
        { id: 'set-basic',    name: 'Help Ollie: set the clock',       skill: 'Setting the clock',  band: 'y1',     branch: 'clock-set',  homeTip: 'Match daily routine times (breakfast, bedtime) on a clock face.' },
        { id: 'quarter-past', name: 'Quarter past',                    skill: 'Quarter past and to', band: 'y2',    branch: 'quarters',   homeTip: 'Cut toast or pizza into quarters to connect “quarter past” with the 3 on a clock.' },
        { id: 'quarter-to',   name: 'Quarter to',                      skill: 'Quarter past and to', band: 'y2',    branch: 'quarter-to', homeTip: 'Emphasise that quarter to points toward the NEXT hour (at 3:45 it is nearly 4, so quarter to 4).' },
        { id: 'five-past',    name: 'Minutes past (in 5s)',            skill: 'Minutes in 5s',      band: 'y2',     branch: 'five-past',  homeTip: 'Count round the clock in 5s from 12 together: 5, 10, 15, 20, 25, 30.' },
        { id: 'five-to',      name: 'Minutes to the hour',             skill: 'Minutes in 5s',      band: 'y2',     branch: 'five-to',    homeTip: 'Count the 5-minute jumps LEFT to 12 and name the upcoming hour.' },
        { id: 'digital',      name: 'Analogue and digital',            skill: 'Digital time',       band: 'y3',     branch: 'digital',    homeTip: 'Compare a phone/oven digital clock with an analogue wall clock side by side.' },
        { id: 'set-five',     name: 'Set any 5-minute time',           skill: 'Setting the clock',  band: 'y3',     branch: 'clock-set',  homeTip: 'Say a digital time like 4:25 and challenge him to show it on an analogue clock.' },
        { id: 'day-routine',  name: 'Morning (am) & afternoon (pm)',   skill: 'Day and 24-hour time', band: 'y3',   branch: 'ampm',       homeTip: 'Notice whether daily events happen on Lap 1 (morning, am) or Lap 2 (afternoon/evening, pm).' },
        { id: 'two-lap-24h',  name: 'Two laps: 12-hour to 24-hour',    skill: 'Day and 24-hour time', band: 'y4',   branch: '24-hour',    homeTip: 'Use bus/train times or microwave clocks: “After lunch, add 12 — so 3 pm is 15:00.”' },
        { id: 'elapsed',      name: 'How long & what time next?',      skill: 'Time problems',      band: 'y4',     branch: 'elapsed',    homeTip: 'Ask real duration questions: “Your show starts at 4:15 and lasts 30 minutes—when does it finish?”' }
      ]
    },

    'writing/sentence-studio.html': {
      title: 'Sentence Studio',
      section: 'Writing',
      pathway: 'english-writing',
      kind: 'ladder',
      range: ['pre-ks', 'y2'],
      nextChapter: 'Describing Studio (Y1–Y4) & Clauses Studio (Y3–Y6)',
      summary: 'Colourful Semantics sentence building: Who + Doing, What, Where, prepositions (in/on/under), word-by-word capitals/full stops, questions, “and”, editing and “because”.',
      stages: [
        { id: 'who',     name: 'Who and doing',      skill: 'Who and doing',    band: 'pre-ks', branch: 'who-doing',    homeTip: 'Look at a picture book together and build 2-part sentences: “Who is it? What are they doing?”' },
        { id: 'what',    name: 'Adding what',        skill: 'Adding what',      band: 'eyfs',   branch: 'what',         homeTip: 'Expand everyday talk with “what”: “The dog is chasing — chasing what? A ball!”' },
        { id: 'where',   name: 'Adding where',       skill: 'Adding where',     band: 'eyfs',   branch: 'where',        homeTip: 'Add a “where” ending to captions about photos: “Leo is swimming in the pool.”' },
        { id: 'pos',     name: 'In, on, under',      skill: 'In, on, under',    band: 'y1',     branch: 'where',        homeTip: 'Play quick hide-and-spot with a favourite toy: “Is it IN the box, ON the chair, or UNDER the table?”' },
        { id: 'word',    name: 'Word by word',       skill: 'Word by word',     band: 'y1',     branch: 'word-order',   homeTip: 'Check two golden rules on any short sentence: capital letter at the start, full stop at the end.' },
        { id: 'ask',     name: 'Asking questions',   skill: 'Asking questions', band: 'y1',     branch: 'questions',    homeTip: 'Contrast a telling sentence (.) with an asking sentence (?) when reading signs or books.' },
        { id: 'and',     name: 'Joining with and',   skill: 'Joining words',    band: 'y1',     branch: 'conjunctions', homeTip: 'Join two short ideas aloud using “and”: “Maya is painting and Milo is watching.”' },
        { id: 'detect',  name: 'Sentence detective', skill: 'Fixing sentences', band: 'y2',     branch: 'editing',      homeTip: 'Write a silly sentence missing a full stop or name capital and let him be the detective to fix it.' },
        { id: 'because', name: 'Saying why',         skill: 'Saying why',       band: 'y2',     branch: 'reasoning',    homeTip: 'Finish real-life “because” sentences where the reason is visible: “We took umbrellas because…”' }
      ]
    },

    'writing/describing-studio.html': {
      title: 'Describing Studio',
      section: 'Writing',
      pathway: 'english-writing',
      kind: 'ladder',
      range: ['pre-ks', 'y4'],
      nextChapter: 'Writer’s Craft & Figurative Language (Year 5–KS3)',
      summary: 'Evidence-based adjectives progression from concrete colours and visual contrasts through opposites, sentence slots, two-adjective order, comparatives (-er/-est), expanded noun phrases and independent scene writing.',
      stages: [
        { id: 'colours',   name: 'Colours',                    skill: 'Colours',                   band: 'pre-ks', branch: 'attributes',   homeTip: 'Spot colour pairs on identical things (“Pass the blue mug, not the red mug”).' },
        { id: 'size',      name: 'Size and pattern',           skill: 'Size and pattern',          band: 'eyfs',   branch: 'attributes',   homeTip: 'Compare size and pattern words side by side (spotty vs stripy socks, tall vs short trees).' },
        { id: 'states',    name: 'How things look',            skill: 'How things look',           band: 'y1',     branch: 'states',       homeTip: 'Name visible states during the day: wet/dry coat, full/empty glass, muddy/clean boots.' },
        { id: 'transform', name: 'Choose the describing word', skill: 'Choosing describing words', band: 'y1',     branch: 'attributes',   homeTip: 'Point to an object and ask him to give you one describing word for it.' },
        { id: 'opposites', name: 'Opposites (adjectives)',     skill: 'Opposites',                 band: 'y1',     branch: 'opposites',    homeTip: 'Play quick opposite tennis: “I say hot, you say… I say tiny, you say…”' },
        { id: 'upgrade',   name: 'Adjectives in sentences',    skill: 'Adjectives in sentences',   band: 'y2',     branch: 'in-sentence',  homeTip: 'Notice adjectives both before a noun (“a muddy dog”) and after “is” (“the dog is muddy”).' },
        { id: 'two',       name: 'Two adjectives',             skill: 'Adjectives in sentences',   band: 'y2',     branch: 'two-adj',      homeTip: 'On a walk, describe things with size FIRST, then colour: “a big red bus”, “a tiny white dog”.' },
        { id: 'detective', name: 'Adjective detective',        skill: 'Spotting adjectives',       band: 'y2',     branch: 'word-class',   homeTip: 'Read a line from a book and ask: “Which word tells us what the thing is like?”' },
        { id: 'vivid',     name: 'Stronger adjectives',        skill: 'Stronger adjectives',       band: 'y3',     branch: 'synonyms',     homeTip: 'Upgrade everyday words together: “Instead of big, could we say enormous or gigantic?”' },
        { id: 'compare',   name: 'Comparing things',           skill: 'Comparing things',          band: 'y2',     branch: 'comparatives', homeTip: 'Line up 3 household objects: big, bigger (-er for 2), biggest (-est for 3).' },
        { id: 'expand',    name: 'Expanded noun phrases',      skill: 'Expanded noun phrases',     band: 'y4',     branch: 'where',        homeTip: 'Add a “where / with” tail after a noun: “the fluffy cat ON the sofa” or “the tall boy WITH a blue hat”.' },
        { id: 'create',    name: 'Describe the scene',         skill: 'Independent describing',    band: 'y4',     branch: 'composition',  homeTip: 'Look at a favourite photo or comic panel and let him invent one full descriptive sentence.' }
      ]
    },

    'maths/patterns.html': {
      title: 'Patterns',
      section: 'Maths',
      pathway: 'maths-measure-data',
      kind: 'standalone',
      range: ['eyfs', 'y3'],
      nextChapter: 'Sequences & Rules (Year 4–KS3)',
      summary: 'Visual, repeating, growing, mirror and number patterns across trains, necklaces, tiles and machines.'
    },

    'maths/tally-charts.html': {
      title: 'Tallies and Bar Charts',
      section: 'Maths',
      pathway: 'maths-measure-data',
      kind: 'standalone',
      range: ['y1', 'y3'],
      nextChapter: 'Line Graphs & Statistics (Year 4–KS3)',
      summary: 'Counting in 5s with tally gates, building bar charts, reading scales and comparing amounts.'
    },

    'reading/reading-detective.html': {
      title: 'Reading Detective',
      section: 'Reading',
      pathway: 'english-reading',
      kind: 'standalone',
      range: ['y1', 'y4'],
      nextChapter: 'Inference & Text Evidence (Year 4–6)',
      summary: '100 short stories practising literal retrieval, how/why questions, feelings and tapping the sentence that proves the answer.'
    },

    'questions/ask-and-find-out.html': {
      title: 'Ask and Find Out',
      section: 'Questions',
      pathway: 'english-reading',
      kind: 'standalone',
      range: ['eyfs', 'y2'],
      nextChapter: 'Enquiry & Reasoning (Year 3–6)',
      summary: 'Practises choosing what, where, who and why questions to uncover real answers and spark curiosity.'
    },

    'story-time/story.html': {
      title: 'Story Time',
      section: 'Story Time',
      pathway: 'english-reading',
      kind: 'standalone',
      range: ['eyfs', 'y2'],
      nextChapter: 'Reading Detective (Year 1–4)',
      summary: 'Listen to read-aloud picture books and answer who, what, where, when, why and feelings comprehension questions.'
    },

    'school/crayons-quit.html': {
      title: 'The Day the Crayons Quit',
      section: 'School Work',
      pathway: 'english-reading',
      kind: 'standalone',
      range: ['y1', 'y3'],
      summary: 'Class book comprehension: finding facts, problems and fixes, feelings and who said it.'
    },

    'school/crayons-made-friends.html': {
      title: 'The Day the Crayons Made Friends',
      section: 'School Work',
      pathway: 'english-reading',
      kind: 'standalone',
      range: ['y1', 'y3'],
      summary: 'Class book comprehension: finding facts, problems and fixes, feelings and putting it together.'
    },

    'science/planets.html': {
      title: 'Solar System Explorer',
      section: 'Science',
      pathway: 'science',
      kind: 'deck',
      deckTotal: 10,
      range: ['eyfs', 'y3'],
      nextChapter: 'Living Things, Forces & States of Matter (Year 2–6)',
      homeTip: 'Spot the Moon at dusk or line up 8 balls/fruits on the table in order from the Sun (Mercury to Neptune).',
      summary: 'Standalone spaced-repetition explorer for the Sun, Moon and eight planets: free exploration plus calm recall of names, order from the Sun, and key features.'
    },

    'geography/world-explorer.html': {
      title: 'World Explorer',
      section: 'Geography',
      pathway: 'geography',
      kind: 'deck',
      deckTotal: 19,
      range: ['eyfs', 'y3'],
      nextChapter: 'Maps, Climate, Rivers & Settlements (Year 2–6)',
      homeTip: 'Look at a globe or map together when a country comes up on TV, football or food labels, and point to its continent first.',
      summary: 'Standalone interactive atlas and spaced-repetition explorer covering the 7 continents, 12 key countries and their flags.'
    },

    'maths/place-value.html': {
      title: 'Place Value & Bar Models',
      section: 'Maths',
      pathway: 'maths-number',
      kind: 'ladder',
      studio: true,
      range: ['y2', 'y4'],
      prereqs: [{ activity: 'maths/addition.html', minStage: 6, label: 'Addition Stage 6' }],
      nextChapter: 'Fractions, Decimals & Negatives (Year 4–6)',
      summary: 'Interactive Base-10 blocks and Singapore bar models bridging Year 2 tens-and-ones to Year 4 hundreds, partitioning and missing-part equations.',
      stages: [
        { id: 'read-tens',     name: 'Read tens and ones',      skill: 'Place value: tens and ones', band: 'y2', branch: 'tens-ones',    homeTip: 'Bundle 10 spoons or Lego bricks together so he sees 24 as two full tens and four loose ones.' },
        { id: 'build-tens',    name: 'Build with Base-10',      skill: 'Building tens and ones',     band: 'y2', branch: 'tens-ones',    homeTip: 'Ask him to build numbers like 36 or 52 using tens rods first, then ones.' },
        { id: 'compare-100',   name: 'Compare 2-digit numbers', skill: 'Comparing to 100',           band: 'y2', branch: 'compare-pv',   homeTip: 'Compare house or bus numbers by checking the tens digit first before the ones.' },
        { id: 'hundreds',      name: 'Hundreds, tens and ones', skill: 'Place value: to 1000',       band: 'y3', branch: 'hundreds',     homeTip: 'Talk about 3-digit numbers like 245 as 200 + 40 + 5 (expanded form).' },
        { id: 'bar-whole',     name: 'Bar models: find whole',  skill: 'Bar models: combining',      band: 'y3', branch: 'bar-models',   homeTip: 'Sketch two bars joined side by side to show how two parts combine into one total.' },
        { id: 'bar-missing',   name: 'Bar models: missing part',skill: 'Bar models: missing part',   band: 'y4', branch: 'bar-models',   homeTip: 'When a whole bar and one part are known, trace the gap together to find the missing part.' }
      ]
    },

    'maths/uk-coins.html': {
      title: 'UK Coins & Shopping',
      section: 'Maths',
      pathway: 'maths-measure-data',
      kind: 'ladder',
      range: ['eyfs', 'y3'],
      nextChapter: 'Timetables, Measures & Conversions (Year 4–6)',
      summary: 'Practical British money maths from recognising 1p–£2 coins through counting mixed totals, building exact prices in a calm shop tray, and giving simple change.',
      stages: [
        { id: 'spot-coin',   name: 'Meet UK coins',        skill: 'Recognising UK coins',  band: 'eyfs', branch: 'coin-id',     homeTip: 'Sort real 1p, 2p, 5p, 10p, 20p, 50p, £1 and £2 coins by colour, size and edges on the table.' },
        { id: 'count-small', name: 'Count coins to 20p',   skill: 'Counting coins',        band: 'y1',   branch: 'coin-count',  homeTip: 'Always line coins up biggest value first (10p, then 5p, then 2p, then 1p) before counting on.' },
        { id: 'pay-exact',   name: 'Pay the exact price',  skill: 'Paying exact amounts',  band: 'y1',   branch: 'coin-pay',    homeTip: 'Play a 2-minute kitchen shop where snacks cost 12p, 15p or 25p and he puts exact coins on a plate.' },
        { id: 'count-pound', name: 'Count up to £2',       skill: 'Counting to £2',        band: 'y2',   branch: 'coin-count',  homeTip: 'Show that two 50p coins or five 20p coins make £1 (100p).' },
        { id: 'pay-pound',   name: 'Shop up to £2',        skill: 'Shopping to £2',        band: 'y2',   branch: 'coin-pay',    homeTip: 'Use a £1 coin plus silver coins to build prices like £1.25 or £1.40.' },
        { id: 'change',      name: 'Give the right change',skill: 'Giving change',         band: 'y3',   branch: 'coin-change', homeTip: 'Count UP from the price to the coin paid (e.g. 35p to 50p: +5p to 40p, +10p to 50p = 15p).' }
      ]
    },

    'science/habitats.html': {
      title: 'Living Things & Habitats',
      section: 'Science',
      pathway: 'science',
      kind: 'deck',
      deckTotal: 12,
      range: ['eyfs', 'y4'],
      nextChapter: 'Forces, Materials & States of Matter (Year 3–6)',
      homeTip: 'Spot one living thing, its shelter and what it eats whenever you walk past a park, garden or pond.',
      summary: 'Standalone interactive visual guide and spaced-repetition deck exploring 12 UK and world habitats, living things, adaptations and simple food chains.'
    }
  };

  function game(activity) {
    if (!activity) return null;
    var clean = String(activity).split(/[?#]/)[0];
    return GAMES[clean] || null;
  }

  function stageMeta(activity, stageId) {
    var g = game(activity);
    if (!g || !Array.isArray(g.stages)) return null;
    for (var i = 0; i < g.stages.length; i++) {
      if (g.stages[i].id === stageId) return g.stages[i];
    }
    return null;
  }

  /* ---------- 4. SEND-Friendly Mastery State Classification (B Squared / Maintenance Model) ----------
     Uses recent accuracy, cross-day retention, focus flag, and spaced-repetition box—never just a flat lifetime %. */
  var MASTERY_META = {
    'not-started':   { code: 'not-started',   label: 'Not started',        tone: 'muted',  rank: 0 },
    'exploring':     { code: 'exploring',     label: 'Exploring',          tone: 'info',   rank: 1 },
    'focus':         { code: 'focus',         label: 'Focus area',         tone: 'alert',  rank: 2 },
    'building':      { code: 'building',      label: 'Building',           tone: 'warn',   rank: 3 },
    'almost':        { code: 'almost',        label: 'Almost there',       tone: 'info',   rank: 4 },
    'refresh':       { code: 'refresh',       label: 'Needs a refresh',    tone: 'warn',   rank: 4 },
    'secure':        { code: 'secure',        label: 'Secure',             tone: 'good',   rank: 5 },
    'mastered':      { code: 'mastered',      label: 'Mastered',           tone: 'great',  rank: 6 }
  };

  function masteryState(s) {
    s = s || {};
    var tried = Number(s.tried) || 0;
    var recent = Array.isArray(s.recent) ? s.recent : [];
    var recN = recent.length;
    var recPct = recN ? Math.round(100 * recent.reduce(function (a, b) { return a + (b ? 1 : 0); }, 0) / recN) : null;
    var allPct = tried ? Math.round(100 * (Number(s.first) || 0) / tried) : null;
    var pct = recPct != null ? recPct : allPct;
    var days = Number(s.days) || 0;
    var passed = !!s.passed;
    var focus = !!s.focus;
    var box = Number(s.box) || 0;
    var slipped = !!s.slipped;

    if (tried === 0 && !passed) return MASTERY_META['not-started'];
    if (focus) return MASTERY_META['focus'];
    if (passed && slipped && (pct != null && pct < 75)) return MASTERY_META['refresh'];
    if (passed && ((box >= 3 && (pct == null || pct >= 80)) || (days >= 3 && (pct == null || pct >= 85) && tried >= 8))) {
      return MASTERY_META['mastered'];
    }
    if (passed && (pct == null || pct >= 78)) return MASTERY_META['secure'];
    if (tried < 4) return MASTERY_META['exploring'];
    if (pct >= 80 && tried >= 6) return MASTERY_META['secure'];
    if (pct >= 70) return MASTERY_META['almost'];
    return MASTERY_META['building'];
  }

  /* ---------- 5. Whole-Game & Whole-Hub Analytics Builders (for Parent Hub) ---------- */
  function isoToday() {
    var d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  function daysAgoIso(n) {
    var d = new Date();
    d.setDate(d.getDate() - n);
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  function summarizeGame(activity, store) {
    store = store || { results: [], settings: {} };
    var settings = store.settings || {};
    var results = Array.isArray(store.results) ? store.results : [];
    var cleanAct = String(activity || '').split(/[?#]/)[0];
    var manifest = game(cleanAct);
    var progWrap = settings['progress:' + cleanAct];
    var prog = progWrap && progWrap.data && typeof progWrap.data === 'object' ? progWrap.data : null;
    var analyticsAll = (settings['analytics:v1'] && settings['analytics:v1'][cleanAct]) || null;

    var gameResults = results.filter(function (r) {
      return r && String(r.activity || '').split(/[?#]/)[0] === cleanAct;
    });

    // Aggregate per-skill & per-stage stats from results + analytics rollup
    var skillMap = {};
    var recentAll = [];
    var totalTried = 0, totalFirst = 0, totalImpulsive = 0, totalHints = 0;
    var msSum = 0, msCount = 0;
    var daySet = {};
    var recentErrors = [];
    var weeklyMap = {};
    var lastPlayedAt = '';

    function weekKey(iso) {
      var d = new Date(iso);
      if (isNaN(d)) return '';
      var tmp = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
      var day = tmp.getUTCDay() || 7;
      tmp.setUTCDate(tmp.getUTCDate() - day + 1);
      return tmp.toISOString().slice(0, 10);
    }

    // Seed from permanent analytics rollup if present (survives 600-sitting compaction)
    if (analyticsAll && typeof analyticsAll === 'object') {
      if (Array.isArray(analyticsAll.days)) analyticsAll.days.forEach(function (d) { daySet[d] = 1; });
      if (analyticsAll.weekly && typeof analyticsAll.weekly === 'object') {
        Object.keys(analyticsAll.weekly).forEach(function (wk) {
          var w = analyticsAll.weekly[wk];
          if (w) weeklyMap[wk] = { t: Number(w.t) || 0, f: Number(w.f) || 0, imp: Number(w.imp) || 0 };
        });
      }
      if (Array.isArray(analyticsAll.errors)) {
        analyticsAll.errors.forEach(function (e) { recentErrors.push(e); });
      }
      if (analyticsAll.skills && typeof analyticsAll.skills === 'object') {
        Object.keys(analyticsAll.skills).forEach(function (sk) {
          var v = analyticsAll.skills[sk];
          if (!v) return;
          skillMap[sk] = {
            name: sk,
            t: Number(v.t) || 0,
            f: Number(v.f) || 0,
            recent: Array.isArray(v.recent) ? v.recent.slice(-20) : [],
            hints: Number(v.hints) || 0,
            imp: Number(v.imp) || 0,
            msSum: Number(v.msSum) || 0,
            msCount: Number(v.msCount) || 0
          };
          totalTried += skillMap[sk].t;
          totalFirst += skillMap[sk].f;
          totalImpulsive += skillMap[sk].imp;
          totalHints += skillMap[sk].hints;
          msSum += skillMap[sk].msSum;
          msCount += skillMap[sk].msCount;
        });
      }
    }

    // If no analytics rollup yet (older saves!), build cleanly from results[]
    var usedResultsForSkills = !analyticsAll || !analyticsAll.skills || Object.keys(analyticsAll.skills).length === 0;
    gameResults.forEach(function (r) {
      if (r.finishedAt) {
        var day = String(r.finishedAt).slice(0, 10);
        daySet[day] = 1;
        if (String(r.finishedAt) > lastPlayedAt) lastPlayedAt = String(r.finishedAt);
        var wk = weekKey(r.finishedAt);
        if (wk && usedResultsForSkills) {
          var w = weeklyMap[wk] || (weeklyMap[wk] = { t: 0, f: 0, imp: 0 });
          if (Array.isArray(r.items) && r.items.length) {
            r.items.forEach(function (it) {
              if (!it) return;
              if (it.impulsive) { w.imp++; return; }
              w.t++;
              if (it.firstTry) w.f++;
            });
          } else {
            w.t += Number(r.total) || 0;
            w.f += Math.min(Number(r.total) || 0, Number(r.score) || 0);
          }
        }
      }
      (r.items || []).forEach(function (it) {
        if (!it) return;
        var ok = !!it.firstTry;
        var imp = !!it.impulsive;
        if (!imp) recentAll.push(ok ? 1 : 0);
        if (usedResultsForSkills) {
          var skName = it.type || 'Other';
          var sm = skillMap[skName] || (skillMap[skName] = { name: skName, t: 0, f: 0, recent: [], hints: 0, imp: 0, msSum: 0, msCount: 0 });
          if (imp) { sm.imp++; totalImpulsive++; return; }
          sm.t++; totalTried++;
          if (ok) { sm.f++; totalFirst++; }
          sm.recent.push(ok ? 1 : 0);
          if (sm.recent.length > 20) sm.recent.shift();
          if (it.hints) { sm.hints += Number(it.hints) || 0; totalHints += Number(it.hints) || 0; }
          if (it.ms && it.ms > 300 && it.ms < 30000) { sm.msSum += it.ms; sm.msCount++; msSum += it.ms; msCount++; }
          if (!ok && (it.errorType || it.prompt)) {
            recentErrors.push({ at: r.finishedAt || '', skill: skName, stageId: it.stageId || '', errorType: it.errorType || '', prompt: it.prompt || '' });
          }
        }
      });
    });

    // Build stage-by-stage breakdown for ladder games
    var stages = [];
    var currentStageNum = prog ? (Number(prog.level) || 1) : 0;
    var currentStageId = prog ? String(prog.sid || '') : '';
    var focusAreas = [];
    var highestSecureBand = null;
    var workingBand = null;

    if (manifest && manifest.stages) {
      var mem = (prog && prog.mem) || {};
      var progSkills = (prog && prog.skills) || {};
      var progFocus = (prog && prog.focus) || {};
      var skippedIds = (prog && Array.isArray(prog.skipped)) ? prog.skipped : [];

      manifest.stages.forEach(function (stDef, idx) {
        var n = idx + 1;
        var m = mem[stDef.id] || {};
        var ps = progSkills[stDef.id] || {};
        var skFallback = skillMap[stDef.skill] || null;
        var tried = Number(ps.t) || Number(m.t) || (skFallback && manifest.stages.filter(function (x) { return x.skill === stDef.skill; }).length === 1 ? skFallback.t : 0);
        var first = Number(ps.f) || Number(m.f) || (skFallback && manifest.stages.filter(function (x) { return x.skill === stDef.skill; }).length === 1 ? skFallback.f : 0);
        var recent = Array.isArray(m.recent) && m.recent.length ? m.recent.slice(-10)
          : (skFallback && manifest.stages.filter(function (x) { return x.skill === stDef.skill; }).length === 1 ? skFallback.recent.slice(-10) : []);
        var passed = !!(prog && (prog.expert || n < currentStageNum) && skippedIds.indexOf(stDef.id) < 0);
        var isCurrent = !!(prog && (stDef.id === currentStageId || (!currentStageId && n === currentStageNum)));
        var isFocus = !!(progFocus[stDef.id] && progFocus[stDef.id].active);
        var isSkipped = skippedIds.indexOf(stDef.id) >= 0;
        var daysCount = Array.isArray(m.days) ? m.days.length : (passed ? 1 : 0);
        var box = Number(m.box) || (passed ? 2 : 0);
        var slipped = Number(m.slips) > 0 && recent.length >= 2 && recent[recent.length - 1] === 0;

        var state = masteryState({
          tried: tried, first: first, recent: recent,
          days: daysCount, passed: passed, focus: isFocus, box: box, slipped: slipped
        });

        var recPct = recent.length ? Math.round(100 * recent.reduce(function (a, b) { return a + (b ? 1 : 0); }, 0) / recent.length) : null;
        var allPct = tried ? Math.round(100 * first / tried) : null;

        var row = {
          n: n,
          id: stDef.id,
          name: stDef.name,
          skill: stDef.skill,
          branch: stDef.branch || stDef.id,
          band: stDef.band,
          bandInfo: bandInfo(stDef.band),
          homeTip: stDef.homeTip || '',
          tried: tried,
          first: first,
          allPct: allPct,
          recPct: recPct,
          recentCount: recent.length,
          days: daysCount,
          box: box,
          nextDue: m.due || '',
          passed: passed,
          current: isCurrent,
          skipped: isSkipped,
          focus: isFocus,
          focusMeta: isFocus ? progFocus[stDef.id] : null,
          state: state
        };
        stages.push(row);

        if (isFocus || state.code === 'refresh') {
          focusAreas.push({
            stageId: stDef.id,
            name: stDef.name,
            branch: row.branch,
            band: stDef.band,
            reason: isFocus ? (progFocus[stDef.id].reason || 'Needs steady practice') : 'Slipped in a recent review',
            recPct: recPct,
            homeTip: stDef.homeTip || ''
          });
        }

        if (state.rank >= 5) {
          if (!highestSecureBand || bandIndex(stDef.band) > bandIndex(highestSecureBand)) highestSecureBand = stDef.band;
        }
        if (isCurrent) workingBand = stDef.band;
      });
    }

    // Standalone Knowledge Deck (spaced-repetition cards: planets, countries, flags)
    var deckSummary = null;
    if (prog && prog.kind === 'deck' && prog.cards && typeof prog.cards === 'object') {
      var cardIds = Object.keys(prog.cards);
      var deckTotal = (manifest && manifest.deckTotal) || Math.max(cardIds.length, 1);
      var deckSeen = 0, deckKnown = 0, deckMastered = 0, deckTried = 0, deckFirst = 0;
      cardIds.forEach(function (cid) {
        var c = prog.cards[cid];
        if (!c || !Number(c.t)) return;
        deckSeen++;
        deckTried += Number(c.t) || 0;
        deckFirst += Number(c.f) || 0;
        if (Number(c.box) >= 2) deckKnown++;
        if (Number(c.box) >= 3) deckMastered++;
        if (Array.isArray(c.days)) c.days.forEach(function (d) { if (d) daySet[d] = 1; });
        var rec = Array.isArray(c.recent) ? c.recent : [];
        var recPct = rec.length ? Math.round(100 * rec.reduce(function (a, b) { return a + (b ? 1 : 0); }, 0) / rec.length) : 100;
        if (Number(c.t) >= 2 && recPct < 65) {
          var niceName = cid.replace(/-/g, ' ').replace(/\b\w/g, function (ch) { return ch.toUpperCase(); });
          focusAreas.push({
            stageId: cid,
            name: niceName,
            branch: cid,
            band: manifest ? manifest.range[0] : 'y1',
            reason: 'Card missed recently (' + recPct + '% recent) — comes back gently',
            recPct: recPct,
            homeTip: (manifest && manifest.homeTip) || ''
          });
        }
      });
      if (deckTried > totalTried) {
        totalTried = deckTried;
        totalFirst = deckFirst;
      }
      deckSummary = { total: deckTotal, seen: deckSeen, known: deckKnown, mastered: deckMastered };
      if (manifest && deckSeen > 0) {
        var knownRatio = deckKnown / deckTotal;
        workingBand = knownRatio >= 0.6 ? manifest.range[1] : manifest.range[0];
        if (deckMastered / deckTotal >= 0.6) highestSecureBand = manifest.range[1];
        else if (knownRatio >= 0.3) highestSecureBand = manifest.range[0];
      }
    }

    // Standalone / non-ladder fallback working band
    if (!workingBand && manifest && totalTried > 0) {
      var overallPct = totalTried ? Math.round(100 * totalFirst / totalTried) : 0;
      workingBand = overallPct >= 80 ? manifest.range[1] : manifest.range[0];
      if (overallPct >= 80 && totalTried >= 10) highestSecureBand = manifest.range[1];
      else if (overallPct >= 70 && totalTried >= 5) highestSecureBand = manifest.range[0];
    }

    // Branch / sub-skill rollups (from ladder state or stage grouping)
    var branchMap = {};
    stages.forEach(function (stRow) {
      var b = branchMap[stRow.branch] || (branchMap[stRow.branch] = { id: stRow.branch, stages: [], t: 0, f: 0, focus: false });
      b.stages.push(stRow.name);
      b.t += stRow.tried;
      b.f += stRow.first;
      if (stRow.focus) b.focus = true;
    });
    if (prog && prog.branches && typeof prog.branches === 'object') {
      Object.keys(prog.branches).forEach(function (bid) {
        var bv = prog.branches[bid];
        if (!bv) return;
        var b = branchMap[bid] || (branchMap[bid] = { id: bid, stages: [], t: 0, f: 0, focus: false });
        if (Number(bv.t) > b.t) { b.t = Number(bv.t); b.f = Number(bv.f) || 0; }
        if (bv.focus) b.focus = true;
        if (Array.isArray(bv.recent)) b.recent = bv.recent.slice(-10);
      });
    }

    // Group tricky error patterns
    var errorCounts = {};
    recentErrors.slice(-30).forEach(function (e) {
      var key = (e.errorType || e.skill || 'General') + '|' + (e.stageId || '');
      var ec = errorCounts[key] || (errorCounts[key] = {
        key: key,
        skill: e.skill || 'General',
        stageId: e.stageId || '',
        errorType: e.errorType || '',
        count: 0,
        examples: []
      });
      ec.count++;
      if (e.prompt && ec.examples.indexOf(e.prompt) < 0 && ec.examples.length < 3) ec.examples.push(e.prompt);
    });
    var trickyPatterns = Object.keys(errorCounts).map(function (k) { return errorCounts[k]; })
      .sort(function (a, b) { return b.count - a.count; }).slice(0, 6);

    // Build sorted weekly trend (last 8 weeks)
    var weeks = Object.keys(weeklyMap).sort().slice(-8).map(function (wk) {
      var w = weeklyMap[wk];
      return { week: wk, tried: w.t, first: w.f, pct: w.t ? Math.round(100 * w.f / w.t) : 0, imp: w.imp || 0 };
    });

    // Skills array (sorted by weakest recent first if tried)
    var skills = Object.keys(skillMap).map(function (k) {
      var sm = skillMap[k];
      var recPct = sm.recent.length ? Math.round(100 * sm.recent.reduce(function (a, b) { return a + (b ? 1 : 0); }, 0) / sm.recent.length) : null;
      var allPct = sm.t ? Math.round(100 * sm.f / sm.t) : null;
      return {
        name: sm.name, tried: sm.t, first: sm.f, allPct: allPct, recPct: recPct,
        recentCount: sm.recent.length,
        avgMs: sm.msCount ? Math.round(sm.msSum / sm.msCount) : null,
        hints: sm.hints, imp: sm.imp,
        state: masteryState({ tried: sm.t, first: sm.f, recent: sm.recent, days: Object.keys(daySet).length })
      };
    });

    // Reconcile with ladder stage totals when raw results[] has fewer entries (e.g. legacy v2 save or compacted results)
    if (stages.length) {
      var stTried = 0, stFirst = 0, stRecBits = [];
      stages.forEach(function (stRow) {
        stTried += Number(stRow.tried) || 0;
        stFirst += Number(stRow.first) || 0;
      });
      if (stTried > totalTried) {
        totalTried = stTried;
        totalFirst = stFirst;
      }
      if (recentAll.length < 5 && prog && Array.isArray(prog.last10) && prog.last10.length) {
        stRecBits = prog.last10.slice(-10);
      } else if (recentAll.length < 5 && prog && prog.mem) {
        stages.forEach(function (stRow) {
          var m = prog.mem[stRow.id];
          if (m && Array.isArray(m.recent) && m.recent.length) stRecBits = stRecBits.concat(m.recent.slice(-4));
        });
      }
      if (stRecBits.length > recentAll.length) recentAll = stRecBits.slice(-20);
    }

    var recentWindow = recentAll.slice(-20);
    var recentPct = recentWindow.length >= 4
      ? Math.round(100 * recentWindow.reduce(function (a, b) { return a + b; }, 0) / recentWindow.length)
      : (prog && Array.isArray(prog.last10) && prog.last10.length
        ? Math.round(100 * prog.last10.reduce(function (a, b) { return a + b; }, 0) / prog.last10.length)
        : (recentWindow.length ? Math.round(100 * recentWindow.reduce(function (a, b) { return a + b; }, 0) / recentWindow.length) : (totalTried ? Math.round(100 * totalFirst / totalTried) : null)));
    var allTimePct = totalTried ? Math.round(100 * totalFirst / totalTried) : null;
    var activeDays = Object.keys(daySet).sort();
    var weekCut = daysAgoIso(6);
    var daysThisWeek = activeDays.filter(function (d) { return d >= weekCut; }).length;
    var impulsiveTotal = totalImpulsive + (prog ? (Number(prog.impulsiveCount) || 0) : 0);

    // Current stage object & plain-English headline
    var curStageObj = stages.filter(function (x) { return x.current; })[0] || null;
    var masteredCount = stages.filter(function (x) { return x.state.rank >= 5; }).length;
    var headline = '';
    if (!totalTried && !prog) {
      headline = 'Not started yet. Starts gently at ' + (manifest ? bandInfo(manifest.range[0]).name : 'Foundations') + '.';
    } else if (prog && prog.expert && manifest) {
      headline = 'Completed all ' + stages.length + ' stages (' + bandInfo(manifest.range[1]).name + ' level) — keeping sharp with spaced reviews' +
        (focusAreas.length ? ' and strengthening ' + focusAreas.length + ' focus ' + (focusAreas.length === 1 ? 'area' : 'areas') + '.' : '.');
    } else if (curStageObj) {
      headline = 'Working at ' + curStageObj.bandInfo.name + ' (Stage ' + curStageObj.n + ' of ' + stages.length + ': ' + curStageObj.name + '). ' +
        (masteredCount ? masteredCount + ' ' + (masteredCount === 1 ? 'stage' : 'stages') + ' secure so far.' : 'Building early confidence.') +
        (focusAreas.length ? ' Gently reinforcing: ' + focusAreas.map(function (f) { return f.name; }).slice(0, 2).join(', ') + '.' : '');
    } else if (deckSummary) {
      headline = 'Recognises ' + deckSummary.known + ' of ' + deckSummary.total + ' cards confidently' +
        (deckSummary.mastered ? ' (' + deckSummary.mastered + ' in solid long-term memory).' : '.') +
        (focusAreas.length ? ' Gently revisiting: ' + focusAreas.map(function (f) { return f.name; }).slice(0, 3).join(', ') + '.' : '');
    } else {
      headline = (allTimePct != null ? allTimePct + '% right first time across ' + totalTried + ' items' : 'In progress') +
        (activeDays.length ? ' on ' + activeDays.length + (activeDays.length === 1 ? ' day.' : ' days.') : '.');
    }

    // Home tips: current stage + any focus areas (deduplicated, up to 3)
    var tips = [];
    if (curStageObj && curStageObj.homeTip) tips.push({ title: 'Current stage: ' + curStageObj.name, text: curStageObj.homeTip });
    focusAreas.forEach(function (f) {
      if (f.homeTip && tips.every(function (t) { return t.text !== f.homeTip; }) && tips.length < 3) {
        tips.push({ title: 'Focus area: ' + f.name, text: f.homeTip });
      }
    });
    if (!tips.length && manifest && manifest.homeTip) {
      tips.push({ title: 'Try at home', text: manifest.homeTip });
    }
    if (!tips.length && manifest && manifest.stages && manifest.stages[0] && manifest.stages[0].homeTip) {
      tips.push({ title: 'Getting started: ' + manifest.stages[0].name, text: manifest.stages[0].homeTip });
    }

    return {
      activity: cleanAct,
      manifest: manifest,
      title: manifest ? manifest.title : cleanAct,
      section: manifest ? manifest.section : '',
      kind: manifest ? manifest.kind : 'standalone',
      started: !!(totalTried > 0 || prog),
      expert: !!(prog && prog.expert),
      currentStage: curStageObj,
      currentStep: prog ? (Number(prog.step) || 0) : 0,
      workingBand: workingBand ? bandInfo(workingBand) : null,
      highestSecureBand: highestSecureBand ? bandInfo(highestSecureBand) : null,
      rangeInfo: manifest ? [bandInfo(manifest.range[0]), bandInfo(manifest.range[1])] : null,
      totalTried: totalTried,
      totalFirst: totalFirst,
      allTimePct: allTimePct,
      recentPct: recentPct,
      avgMs: msCount ? Math.round(msSum / msCount) : null,
      totalHints: totalHints,
      impulsiveTotal: impulsiveTotal,
      activeDays: activeDays,
      daysThisWeek: daysThisWeek,
      lastPlayedAt: lastPlayedAt,
      sittings: gameResults.length,
      stages: stages,
      masteredCount: deckSummary ? deckSummary.mastered : masteredCount,
      deckSummary: deckSummary,
      focusAreas: focusAreas,
      branches: Object.keys(branchMap).map(function (k) { return branchMap[k]; }),
      skills: skills,
      trickyPatterns: trickyPatterns,
      recentErrors: recentErrors.slice(-10).reverse(),
      weeks: weeks,
      headline: headline,
      homeTips: tips,
      today: isoToday()
    };
  }

  function summarizeHub(store) {
    store = store || { results: [], settings: {} };
    var gameReports = {};
    var allFocus = [];
    var allStrengths = [];
    var allDays = {};
    var weekTried = 0, weekFirst = 0, weekImpulsive = 0;
    var weekCut = daysAgoIso(6);

    Object.keys(GAMES).forEach(function (act) {
      var rep = summarizeGame(act, store);
      gameReports[act] = rep;
      rep.activeDays.forEach(function (d) { allDays[d] = 1; });
      rep.focusAreas.forEach(function (f) {
        allFocus.push(Object.assign({ activity: act, gameTitle: rep.title, section: rep.section }, f));
      });
      rep.stages.forEach(function (s) {
        if (s.state.rank >= 5 && s.tried >= 5) {
          allStrengths.push({
            activity: act, gameTitle: rep.title, section: rep.section,
            name: s.name, band: s.bandInfo.short, pct: s.recPct != null ? s.recPct : s.allPct,
            state: s.state.label, rank: s.state.rank
          });
        }
      });
      if (!rep.stages.length) {
        rep.skills.forEach(function (sk) {
          if (sk.tried >= 5 && (sk.recPct != null ? sk.recPct : sk.allPct) >= 85) {
            allStrengths.push({
              activity: act, gameTitle: rep.title, section: rep.section,
              name: sk.name, band: rep.workingBand ? rep.workingBand.short : '', pct: sk.recPct != null ? sk.recPct : sk.allPct,
              state: sk.state.label, rank: sk.state.rank
            });
          } else if (sk.tried >= 4 && (sk.recPct != null ? sk.recPct : sk.allPct) < 65) {
            allFocus.push({
              activity: act, gameTitle: rep.title, section: rep.section,
              name: sk.name, band: rep.workingBand ? rep.workingBand.id : 'y1',
              reason: 'Needs steady practice (' + (sk.recPct != null ? sk.recPct : sk.allPct) + '% recently)',
              recPct: sk.recPct
            });
          }
        });
      }
    });

    // Weekly totals directly from recent results (accurate for last 7 days, independent of star weighting)
    (store.results || []).forEach(function (r) {
      if (!r || !r.finishedAt || String(r.finishedAt).slice(0, 10) < weekCut) return;
      if (Array.isArray(r.items) && r.items.length) {
        r.items.forEach(function (it) {
          if (!it) return;
          if (it.impulsive) { weekImpulsive++; return; }
          weekTried++;
          if (it.firstTry) weekFirst++;
        });
      } else {
        weekTried += Number(r.total) || 0;
        weekFirst += Math.min(Number(r.total) || 0, Number(r.score) || 0);
      }
    });

    // Pathway progression toward GCSE
    var pathways = PATHWAYS.map(function (pw) {
      var highestBand = null;
      var workingBand = null;
      var startedCount = 0;
      var chapters = pw.chapters.map(function (ch) {
        var rep = ch.activity ? gameReports[ch.activity] : null;
        if (rep && rep.started) {
          startedCount++;
          if (rep.highestSecureBand && (!highestBand || rep.highestSecureBand.order > highestBand.order)) {
            highestBand = rep.highestSecureBand;
          }
          if (rep.workingBand && (!workingBand || rep.workingBand.order > workingBand.order)) {
            workingBand = rep.workingBand;
          }
        }
        return Object.assign({}, ch, { report: rep });
      });
      return {
        id: pw.id, subject: pw.subject, name: pw.name, goal: pw.goal,
        startedCount: startedCount,
        highestSecureBand: highestBand,
        workingBand: workingBand,
        chapters: chapters
      };
    });

    var activeDaysList = Object.keys(allDays).sort();
    var daysThisWeek = activeDaysList.filter(function (d) { return d >= weekCut; }).length;

    allStrengths.sort(function (a, b) { return b.rank - a.rank || (b.pct || 0) - (a.pct || 0); });

    return {
      bands: BANDS,
      pathways: pathways,
      games: gameReports,
      strengths: allStrengths.slice(0, 6),
      focusAreas: allFocus.slice(0, 6),
      activeDaysCount: activeDaysList.length,
      daysThisWeek: daysThisWeek,
      weekTried: weekTried,
      weekFirst: weekFirst,
      weekPct: weekTried ? Math.round(100 * weekFirst / weekTried) : null,
      weekImpulsive: weekImpulsive
    };
  }

  /* ---------- 6. Progressive Chapter Visibility & Completed Shelf Engine ----------
     Determines whether a chapter is 'active', 'completed' (tucked away in the section's
     Completed shelf), or 'locked' (hidden from child until prerequisites met, unlockable by parent). */
  function chapterVisibility(activity, store) {
    store = store || { results: [], settings: {} };
    var settings = store.settings || {};
    var cleanAct = String(activity || '').split(/[?#]/)[0];
    var manifest = GAMES[cleanAct] || null;
    var overrides = settings['chapters:overrides'] && typeof settings['chapters:overrides'] === 'object'
      ? settings['chapters:overrides'] : {};
    var override = overrides[cleanAct] || 'auto';

    // 1. Automatic status from mastery + prerequisites + superseding rules
    function unwrapProg(raw) {
      if (!raw || typeof raw !== 'object') return null;
      return (raw.data && typeof raw.data === 'object') ? raw.data : raw;
    }
    var autoStatus = 'active';
    var autoReason = 'Ready to play';
    var prog = unwrapProg(settings['progress:' + cleanAct]);
    var started = !!(prog && (Number(prog.level) > 0 || Number(prog.rounds) > 0 || (prog.cards && Object.keys(prog.cards).length)));
    if (!started && Array.isArray(store.results)) {
      for (var r = 0; r < store.results.length; r++) {
        if (store.results[r] && String(store.results[r].activity || '').split(/[?#]/)[0] === cleanAct) {
          started = true;
          break;
        }
      }
    }

    // Check own mastery (expert on ladder or all deck cards mastered)
    var ownCompleted = false;
    if (prog && prog.expert) {
      ownCompleted = true;
      autoReason = 'Mastered every stage';
    } else if (manifest && manifest.kind === 'deck' && prog && prog.cards && manifest.deckTotal) {
      var mCards = 0;
      Object.keys(prog.cards).forEach(function (cid) {
        var c = prog.cards[cid];
        if (c && ((Number(c.box) || 0) >= 3 || ((Number(c.f) || 0) >= 2 && (Number(c.t) || 0) >= 2 && c.f / c.t >= 0.8))) mCards++;
      });
      if (mCards >= manifest.deckTotal) {
        ownCompleted = true;
        autoReason = 'All ' + manifest.deckTotal + ' cards mastered';
      }
    }

    // Check cross-chapter superseding rules (e.g. Addition Stage 8+ supersedes More or Less)
    if (!ownCompleted && manifest && Array.isArray(manifest.supersededBy)) {
      for (var s = 0; s < manifest.supersededBy.length; s++) {
        var sup = manifest.supersededBy[s];
        var supProg = unwrapProg(settings['progress:' + sup.activity]);
        if (supProg && (supProg.expert || (Number(supProg.level) || 0) >= Number(sup.minStage || 99))) {
          ownCompleted = true;
          autoReason = 'Graduated via ' + (sup.label || sup.activity);
          break;
        }
      }
    }

    if (ownCompleted) {
      autoStatus = 'completed';
    } else if (!started && manifest && Array.isArray(manifest.prereqs) && manifest.prereqs.length) {
      var unmet = [];
      manifest.prereqs.forEach(function (pr) {
        var prProg = unwrapProg(settings['progress:' + pr.activity]);
        var met = !!(prProg && (prProg.expert || (Number(prProg.level) || 0) >= Number(pr.minStage || 1)));
        if (!met) unmet.push(pr.label || pr.activity);
      });
      if (unmet.length) {
        autoStatus = 'locked';
        autoReason = 'Unlocks after ' + unmet.join(' & ');
      }
    }

    var finalStatus = (override === 'active' || override === 'completed' || override === 'locked') ? override : autoStatus;
    var reason = override !== 'auto'
      ? (override === 'active' ? 'Kept active by grown-up' : override === 'completed' ? 'Moved to Completed by grown-up' : 'Hidden by grown-up')
      : autoReason;

    return {
      activity: cleanAct,
      status: finalStatus,
      autoStatus: autoStatus,
      override: override,
      reason: reason,
      started: started,
      studio: !!(manifest && manifest.studio)
    };
  }

  function sectionVisibility(items, store) {
    var active = [], completed = [], locked = [];
    (items || []).forEach(function (it) {
      var vis = chapterVisibility(it.page || it.activity, store);
      var entry = Object.assign({}, it, { visibility: vis });
      if (vis.status === 'completed') completed.push(entry);
      else if (vis.status === 'locked') locked.push(entry);
      else active.push(entry);
    });
    return { active: active, completed: completed, locked: locked };
  }

  var api = {
    version: 2,
    BANDS: BANDS,
    PATHWAYS: PATHWAYS,
    GAMES: GAMES,
    MASTERY_META: MASTERY_META,
    band: bandInfo,
    bandInfo: bandInfo,
    bandIndex: bandIndex,
    game: game,
    stageMeta: stageMeta,
    masteryState: masteryState,
    summarizeGame: summarizeGame,
    summarizeHub: summarizeHub,
    chapterVisibility: chapterVisibility,
    sectionVisibility: sectionVisibility
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.Curriculum = api;
})(typeof window !== 'undefined' ? window : null);
