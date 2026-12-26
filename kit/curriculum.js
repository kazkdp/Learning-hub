/* Learning Hub – Dual-Layer UK Curriculum & Autism (AET) Spine (kit/curriculum.js)
   Combines two official UK frameworks side by side to support autistic learners' spiky profiles:
     Layer 1 (Academic Staircase):
       DfE Engagement & Pre-Key Stage Standards 1–6 -> EYFS -> Y1–Y6 (NC & NCETM Ready-to-Progress)
       -> Key Stage 3 (Y7–Y9). The hub ends at Year 9: no Entry Level or GCSE (Kas, 21 Dec 2026).
     Layer 2 (Autism & Independence Branches):
       Autism Education Trust (AET) 8 Progression Branches + Preparing for Adulthood (PfA) 4 Pillars,
       measured by independence/support level (Not Yet Developed -> Emerging -> Developing -> Achieved).

   Shown to grown-ups / SENCOs only (never on the child's play screen – RULES.md §3).
   Works both in the browser (window.Curriculum) and in Node tests / validators (module.exports). */
(function (root) {
  'use strict';

  /* ---------- 1. Layer 1: The 11 UK Academic Progression Bands (Pre-KS 1–6 -> Year 9) ---------- */
  var BANDS = [
    { id: 'pre-ks', name: 'Pre-Key Stage (Std 1–4)', short: 'Pre-KS', ks: 'Pre-Key Stage', age: 'Foundations', order: 0,
      desc: 'DfE Pre-Key Stage Standards 1–4: concrete, visual-first subject foundations before Year 1.' },
    { id: 'eyfs',   name: 'Reception (EYFS)',        short: 'EYFS',   ks: 'EYFS',          age: '4–5',         order: 1,
      desc: 'Early Learning Goals & Pre-KS Standard 4–5 bridge: concrete objects, simple visual rules, counting and naming.' },
    { id: 'y1',     name: 'Year 1',                  short: 'Y1',     ks: 'Key Stage 1',   age: '5–6',         order: 2,
      desc: 'Early Key Stage 1 (Pre-KS Standard 5 bridge): core symbols, sentences, o’clock/half past, addition & subtraction to 20.' },
    { id: 'y2',     name: 'Year 2',                  short: 'Y2',     ks: 'Key Stage 1',   age: '6–7',         order: 3,
      desc: 'End of Key Stage 1 (Pre-KS Standard 6 equivalent): mental fluency, 5-minute time, place value, adjectives & conjunctions.' },
    { id: 'y3',     name: 'Year 3',                  short: 'Y3',     ks: 'Lower KS2',     age: '7–8',         order: 4,
      desc: 'Lower Key Stage 2: 3-digit place value, bar models, UK change, digital/am-pm time, richer vocabulary and clauses.' },
    { id: 'y4',     name: 'Year 4',                  short: 'Y4',     ks: 'Lower KS2',     age: '8–9',         order: 5,
      desc: 'End of Lower KS2: expanded noun phrases with prepositions, 24-hour & elapsed time, habitats and reasoning.' },
    { id: 'y5',     name: 'Year 5',                  short: 'Y5',     ks: 'Upper KS2',     age: '9–10',        order: 6,
      desc: 'Upper Key Stage 2: multi-step reasoning, fractions/decimals, morphology and precise style.' },
    { id: 'y6',     name: 'Year 6',                  short: 'Y6',     ks: 'Upper KS2',     age: '10–11',       order: 7,
      desc: 'End of Key Stage 2: independent KS2 mastery across Maths, SPaG, Reading and Science.' },
    { id: 'y7',     name: 'Year 7',                  short: 'Y7',     ks: 'Key Stage 3',   age: '11–12',       order: 8,
      desc: 'Start of Key Stage 3: secure KS2 basics used in new ways, early algebra, ratio and more formal writing.' },
    { id: 'y8',     name: 'Year 8',                  short: 'Y8',     ks: 'Key Stage 3',   age: '12–13',       order: 9,
      desc: 'Middle of Key Stage 3: equations, proportion, analysing texts and planning scientific enquiry.' },
    { id: 'y9',     name: 'Year 9',                  short: 'Y9',     ks: 'Key Stage 3',   age: '13–14',       order: 10,
      desc: 'End of Key Stage 3, the top of the hub: confident reasoning, abstract models and independent extended writing.' }
  ];

  var BAND_MAP = {};
  BANDS.forEach(function (b) { BAND_MAP[b.id] = b; });

  function bandInfo(id) { return BAND_MAP[id] || BANDS[0]; }
  function bandIndex(id) { return BAND_MAP[id] ? BAND_MAP[id].order : 0; }

  /* ---------- 1b. DfE Pre-Key Stage Standards 1–6 (England Statutory SEND Reference) ---------- */
  var PRE_KS_STANDARDS = [
    { std: 1, label: 'Pre-KS Standard 1', desc: 'Early subject-specific foundations: counting to 5, one-to-one matching, recognising familiar words/symbols.' },
    { std: 2, label: 'Pre-KS Standard 2', desc: 'Joining small groups, identifying more/less, matching simple words/phrases to pictures.' },
    { std: 3, label: 'Pre-KS Standard 3', desc: 'Adding/subtracting within 10 with objects, building simple two-part sentences, literal picture retrieval.' },
    { std: 4, label: 'Pre-KS Standard 4', desc: 'Counting and comparing to 20, telling o’clock/half past, forming simple sentences with capitals and full stops.' },
    { std: 5, label: 'Pre-KS Standard 5', desc: 'Working towards end of KS1: number bonds, 2-digit numbers, joining clauses with “and”, literal & early inference.' },
    { std: 6, label: 'Pre-KS Standard 6', desc: 'Core end of KS1 (Year 2): place value in tens & ones, money totals, adjectives/conjunctions, reading with understanding.' }
  ];

  /* ---------- 2. Layer 2: Autism Education Trust (AET) 8 Branches + PfA Pillars ---------- */
  var PFA_PILLARS = [
    { id: 'pfa-indep',  name: 'Independent Living',  desc: 'Money, telling time, daily routines, shopping and home skills.' },
    { id: 'pfa-comm',   name: 'Community Inclusion', desc: 'Communication, asking questions, reading signs, social understanding.' },
    { id: 'pfa-health', name: 'Good Health',         desc: 'Emotional regulation, calm sensory environments and self-care.' },
    { id: 'pfa-employ', name: 'Employment & Study',  desc: 'Organising tasks, persistence, functional literacy & numeracy.' }
  ];

  var AET_STAGES = {
    'nyd':        { code: 'nyd',        label: 'Not started',                     short: 'Not started', tone: 'muted', rank: 0 },
    'emerging':   { code: 'emerging',   label: 'Emerging (with visual support)',  short: 'Emerging',    tone: 'warn',  rank: 1 },
    'developing': { code: 'developing', label: 'Developing (light prompts)',      short: 'Developing',  tone: 'info',  rank: 2 },
    'achieved':   { code: 'achieved',   label: 'Achieved (independent)',          short: 'Achieved',    tone: 'great', rank: 3 }
  };

  var AET_BRANCHES = [
    {
      id: 'aet-comm',
      name: 'Social Communication',
      pfa: 'pfa-comm',
      desc: 'Understanding and using clear language, asking who/what/where/why questions, and building structured sentences.'
    },
    {
      id: 'aet-social',
      name: 'Social Interaction & Perspective',
      pfa: 'pfa-comm',
      desc: 'Recognising characters’ feelings, motives and viewpoints in stories and everyday situations.'
    },
    {
      id: 'aet-flex',
      name: 'Flexibility & Information Processing',
      pfa: 'pfa-employ',
      desc: 'Switching smoothly between rules (e.g. more vs less, patterns, transitions) and following predictable Now & Next plans.'
    },
    {
      id: 'aet-reg',
      name: 'Emotional Regulation & Pacing',
      pfa: 'pfa-health',
      desc: 'Sustaining calm, unhurried attention, pausing after fast taps, and persisting steadily after mistakes.'
    },
    {
      id: 'aet-sensory',
      name: 'Sensory Processing & Access',
      pfa: 'pfa-health',
      desc: 'Using a slower British voice speed, shorter sittings and the Reading Ruler to reduce overload.'
    },
    {
      id: 'aet-indep',
      name: 'Independence & Community Life',
      pfa: 'pfa-indep',
      desc: 'Real-world British money & shopping, telling the time (analogue, digital, 24h) and everyday signs.'
    },
    {
      id: 'aet-pfa',
      name: 'Preparing for Adulthood (Functional)',
      pfa: 'pfa-employ',
      desc: 'Applying practical numeracy, reading evidence and world knowledge to real-life choices and independence.'
    },
    {
      id: 'aet-learn',
      name: 'Learning & Cognition (Access)',
      pfa: 'pfa-employ',
      desc: 'Working through multi-step visual models (Base-10, bar models, spaced recall) and holding knowledge across days.'
    }
  ];

  var AET_MAP = {};
  AET_BRANCHES.forEach(function (b) { AET_MAP[b.id] = b; });

  /* ---------- 3. Verified UK Statutory Objective Registry (DfE / NCETM / Pre-KS) ---------- */
  var OBJECTIVES = {
    // Maths – DfE Pre-Key Stage Standards & EYFS ELG
    'PKS-M1':       { code: 'PKS-M1',       framework: 'DfE Pre-KS',  band: 'pre-ks', preKsStd: 1, title: 'Count up to 5 objects reliably with one-to-one correspondence' },
    'PKS-M2':       { code: 'PKS-M2',       framework: 'DfE Pre-KS',  band: 'pre-ks', preKsStd: 2, title: 'Identify which of two small sets has more or fewer objects' },
    'EYFS-N1':      { code: 'EYFS-N1',      framework: 'DfE EYFS',    band: 'eyfs',   preKsStd: 3, title: 'Deep understanding of numbers to 10; combine and take away concrete sets' },
    'EYFS-NP1':     { code: 'EYFS-NP1',     framework: 'DfE EYFS',    band: 'eyfs',   preKsStd: 3, title: 'Compare quantities up to 10 (greater than, less than, same) and spot patterns' },
    'EYFS-M-Time':  { code: 'EYFS-M-Time',  framework: 'DfE EYFS',    band: 'eyfs',   preKsStd: 2, title: 'Sequence familiar daily events and identify the short hour hand on a clock' },
    'EYFS-M-Coin':  { code: 'EYFS-M-Coin',  framework: 'DfE EYFS',    band: 'eyfs',   preKsStd: 3, title: 'Recognise and sort common UK coins by colour, shape and value' },

    // Maths – NCETM Ready-to-Progress & DfE National Curriculum KS1–KS2
    'NCETM-1NPV-2': { code: 'NCETM-1NPV-2', framework: 'NCETM RtP',   band: 'y1',     preKsStd: 4, title: 'Reason about the location of numbers to 20 and compare magnitudes' },
    'NCETM-1NF-1':  { code: 'NCETM-1NF-1',  framework: 'NCETM RtP',   band: 'y1',     preKsStd: 5, title: 'Develop fluency in addition and subtraction facts within 10 (bonds & counting on/back)' },
    'NCETM-1AS-1':  { code: 'NCETM-1AS-1',  framework: 'NCETM RtP',   band: 'y1',     preKsStd: 5, title: 'Compose and partition numbers to 20; recognise commutativity and missing parts' },
    'NCETM-1AS-2':  { code: 'NCETM-1AS-2',  framework: 'NCETM RtP',   band: 'y1',     preKsStd: 5, title: 'Read, write and interpret additive and subtractive equations within 20' },
    'DfE-Y1-M-Time':{ code: 'DfE-Y1-M-Time',framework: 'DfE NC',      band: 'y1',     preKsStd: 4, title: 'Tell and set the time to the hour and half past the hour' },
    'DfE-Y1-M-Seq': { code: 'DfE-Y1-M-Seq', framework: 'DfE NC', band: 'y1', preKsStd: 4, title: 'Sequence events in order using before and after, next, first, today, yesterday, tomorrow, morning, afternoon and evening' },
    'DfE-Y1-M-Dates': { code: 'DfE-Y1-M-Dates', framework: 'DfE NC', band: 'y1', preKsStd: 4, title: 'Recognise and use language relating to dates, including days of the week, weeks, months and years' },
    'DfE-Y1-M-Dur': { code: 'DfE-Y1-M-Dur', framework: 'DfE NC', band: 'y1', preKsStd: 5, title: 'Compare, describe and solve practical problems for time (quicker, slower, earlier, later) and measure hours, minutes and seconds' },
    'DfE-Y2-M-Int': { code: 'DfE-Y2-M-Int', framework: 'DfE NC', band: 'y2', preKsStd: 6, title: 'Compare and sequence intervals of time; know the number of minutes in an hour and hours in a day' },
    'DfE-Y3-M-Dur': { code: 'DfE-Y3-M-Dur', framework: 'DfE NC', band: 'y3', title: 'Compare durations of events, such as the time taken by particular events or tasks' },
    'DfE-Y5-M-Table': { code: 'DfE-Y5-M-Table', framework: 'DfE NC', band: 'y5', title: 'Complete, read and interpret information in tables, including timetables' },
    'DfE-Y1-M-Coin':{ code: 'DfE-Y1-M-Coin',framework: 'DfE NC',      band: 'y1',     preKsStd: 5, title: 'Recognise and know the value of different denominations of UK coins' },
    'NCETM-2NPV-1': { code: 'NCETM-2NPV-1', framework: 'NCETM RtP',   band: 'y2',     preKsStd: 6, title: 'Recognise the place value of each digit in two-digit numbers (tens and ones)' },
    'NCETM-2NPV-2': { code: 'NCETM-2NPV-2', framework: 'NCETM RtP',   band: 'y2',     preKsStd: 6, title: 'Reason about and compare two-digit numbers to 100' },
    'DfE-Y2-M-Time':{ code: 'DfE-Y2-M-Time',framework: 'DfE NC',      band: 'y2',     preKsStd: 6, title: 'Tell and write the time to five minutes, including quarter past/to the hour' },
    'DfE-Y2-M-Coin':{ code: 'DfE-Y2-M-Coin',framework: 'DfE NC',      band: 'y2',     preKsStd: 6, title: 'Combine UK coins to make values up to £2 and solve simple shopping totals' },
    'DfE-Y2-M-Stat':{ code: 'DfE-Y2-M-Stat',framework: 'DfE NC',      band: 'y2',     preKsStd: 6, title: 'Interpret and construct tally charts, pictograms and simple bar charts' },
    'DfE-Y3-M-Stat':{ code: 'DfE-Y3-M-Stat',framework: 'DfE NC',      band: 'y3',     title: 'Solve one-step and two-step questions such as "How many more?" and "How many fewer?" using bar charts, pictograms and tables' },
    'DfE-Y1-M-Pat': { code: 'DfE-Y1-M-Pat', framework: 'DfE NC',      band: 'y1',     preKsStd: 5, title: 'Recognise, copy and continue repeating patterns with objects, shapes and pictures' },
    'DfE-Y2-M-Pat': { code: 'DfE-Y2-M-Pat', framework: 'DfE NC',      band: 'y2',     preKsStd: 6, title: 'Order and arrange combinations of objects and numbers in repeating & growing patterns' },
    'DfE-Y3-M-Seq': { code: 'DfE-Y3-M-Seq', framework: 'DfE NC',      band: 'y3',     title: 'Find terms far along a pattern, missing numbers and the rule of simple number machines' },
    'NCETM-3NPV-2': { code: 'NCETM-3NPV-2', framework: 'NCETM RtP',   band: 'y3',     title: 'Recognise the place value of each digit in three-digit numbers (hundreds, tens, ones)' },
    'NCETM-3AS-1':  { code: 'NCETM-3AS-1',  framework: 'NCETM RtP',   band: 'y3',     title: 'Use part-whole bar models and number complements to calculate totals accurately' },
    'DfE-Y3-M-Time':{ code: 'DfE-Y3-M-Time',framework: 'DfE NC',      band: 'y3',     title: 'Tell and write time from analogue and 12-hour digital clocks using am and pm' },
    'DfE-Y3-M-Coin':{ code: 'DfE-Y3-M-Coin',framework: 'DfE NC',      band: 'y3',     title: 'Add and subtract amounts of UK money to give change in practical contexts' },
    'DfE-Y4-M-Coin':{ code: 'DfE-Y4-M-Coin',framework: 'DfE NC',      band: 'y4',     title: 'Estimate, compare and calculate with money in pounds and pence' },
    'NCETM-4AS-1':  { code: 'NCETM-4AS-1',  framework: 'NCETM RtP',   band: 'y4',     title: 'Solve missing-part and inverse calculation problems using bar models' },
    'DfE-Y4-M-Time':{ code: 'DfE-Y4-M-Time',framework: 'DfE NC',      band: 'y4',     title: 'Convert between 12-hour and 24-hour clocks and solve elapsed-time problems' },

    // Calculator Studio – DfE National Curriculum KS1–KS3
    'DfE-Y2-M-Inv': { code: 'DfE-Y2-M-Inv', framework: 'DfE NC', band: 'y2', preKsStd: 6, title: 'Recognise and use the inverse relationship between addition and subtraction to check calculations and solve missing number problems' },
    'DfE-Y2-M-Mult': { code: 'DfE-Y2-M-Mult', framework: 'DfE NC', band: 'y2', preKsStd: 6, title: 'Calculate mathematical statements for multiplication and division within the multiplication tables, using the ×, ÷ and = signs' },
    'DfE-Y3-M-Est': { code: 'DfE-Y3-M-Est', framework: 'DfE NC', band: 'y3', title: 'Estimate the answer to a calculation and use inverse operations to check answers' },
    'DfE-Y4-M-Est': { code: 'DfE-Y4-M-Est', framework: 'DfE NC', band: 'y4', title: 'Estimate and use inverse operations to check answers to a calculation' },
    'DfE-Y4-M-Dec': { code: 'DfE-Y4-M-Dec', framework: 'DfE NC', band: 'y4', title: 'Recognise and write decimal equivalents of any number of tenths or hundredths' },
    'DfE-Y4-M-DecMoney': { code: 'DfE-Y4-M-DecMoney', framework: 'DfE NC', band: 'y4', title: 'Solve simple measure and money problems involving fractions and decimals to two decimal places' },
    'DfE-Y5-M-Rem': { code: 'DfE-Y5-M-Rem', framework: 'DfE NC', band: 'y5', title: 'Divide numbers and interpret remainders appropriately for the context' },
    'DfE-Y6-M-Neg': { code: 'DfE-Y6-M-Neg', framework: 'DfE NC', band: 'y6', title: 'Use negative numbers in context, and calculate intervals across zero' },
    'DfE-Y6-M-Order': { code: 'DfE-Y6-M-Order', framework: 'DfE NC', band: 'y6', title: 'Use knowledge of the order of operations to carry out calculations involving the four operations' },
    'KS3-M-Calc': { code: 'KS3-M-Calc', framework: 'DfE NC', band: 'y7', title: 'KS3 Number: use a calculator and other technologies to calculate results accurately and then interpret them appropriately' },
    'KS3-M-Order': { code: 'KS3-M-Order', framework: 'DfE NC', band: 'y7', title: 'KS3 Number: use conventional notation for the priority of operations, including brackets, powers, roots and reciprocals' },
    'KS3-M-Powers': { code: 'KS3-M-Powers', framework: 'DfE NC', band: 'y7', title: 'KS3 Number: use integer powers and associated real roots (square, cube and higher)' },
    'KS3-M-Percent': { code: 'KS3-M-Percent', framework: 'DfE NC', band: 'y8', title: 'KS3 Number: define percentage as number of parts per hundred, and interpret percentages and percentage changes' },

    // English Writing & Grammar – DfE Pre-KS & National Curriculum Appendix 2
    'PKS-W1':       { code: 'PKS-W1',       framework: 'DfE Pre-KS',  band: 'pre-ks', preKsStd: 2, title: 'Build core Subject + Verb (Who + Doing) phrases and name concrete attributes' },
    'EYFS-W1':      { code: 'EYFS-W1',      framework: 'DfE EYFS',    band: 'eyfs',   preKsStd: 3, title: 'Expand spoken and visual sentences with What, Where and everyday describing words' },
    'DfE-Y1-W-Sent':{ code: 'DfE-Y1-W-Sent',framework: 'DfE NC',      band: 'y1',     preKsStd: 4, title: 'Sequence words into sentences with capitals, full stops, question marks and prepositions' },
    'DfE-Y1-W-Join':{ code: 'DfE-Y1-W-Join',framework: 'DfE NC',      band: 'y1',     preKsStd: 5, title: 'Join words and clauses using “and”' },
    'DfE-Y1-W-Adj': { code: 'DfE-Y1-W-Adj', framework: 'DfE NC',      band: 'y1',     preKsStd: 4, title: 'Choose accurate describing words (states, attributes and opposites) for objects' },
    'DfE-Y2-W-Edit':{ code: 'DfE-Y2-W-Edit',framework: 'DfE NC',      band: 'y2',     preKsStd: 6, title: 'Check and edit punctuation/grammar and use subordination (“because”) to explain why' },
    'DfE-Y2-W-Adj': { code: 'DfE-Y2-W-Adj', framework: 'DfE NC',      band: 'y2',     preKsStd: 6, title: 'Use adjectives in sentences, adjective pairs, word classes and comparatives (-er/-est)' },
    'DfE-Y3-W-Voc': { code: 'DfE-Y3-W-Voc', framework: 'DfE NC',      band: 'y3',     title: 'Select richer, more precise synonyms to sharpen description' },
    'DfE-Y4-W-ENP': { code: 'DfE-Y4-W-ENP', framework: 'DfE NC',      band: 'y4',     title: 'Expand noun phrases with modifying adjectives and prepositional phrases; compose scene sentences' },

    // English Reading & Communication – DfE Pre-KS & National Curriculum
    'EYFS-R-Talk':  { code: 'EYFS-R-Talk',  framework: 'DfE EYFS',    band: 'eyfs',   preKsStd: 3, title: 'Listen to stories and ask/answer who, what, where and why questions' },
    'DfE-Y1-R-Ret': { code: 'DfE-Y1-R-Ret', framework: 'DfE NC',      band: 'y1',     preKsStd: 5, title: 'Retrieve clear facts and characters’ feelings from read-aloud and short stories' },
    'DfE-Y2-R-Inf': { code: 'DfE-Y2-R-Inf', framework: 'DfE NC',      band: 'y2',     preKsStd: 6, title: 'Make simple inferences about feelings/events and point to the sentence that proves it' },
    'DfE-Y3-R-Ev':  { code: 'DfE-Y3-R-Ev',  framework: 'DfE NC',      band: 'y3',     title: 'Retrieve, infer and justify answers with text evidence across short stories and class books' },

    // Science & Geography – DfE National Curriculum KS1–KS2
    'DfE-S-Space':  { code: 'DfE-S-Space',  framework: 'DfE NC',      band: 'y3',     title: 'Earth & Space: name and order the Sun, Moon and 8 planets and identify key features' },
    'DfE-S-Hab':    { code: 'DfE-S-Hab',    framework: 'DfE NC',      band: 'y4',     title: 'Living Things & Habitats: identify UK/world habitats, adaptations and simple food chains' },
    'EYFS-S-Body':  { code: 'EYFS-S-Body',  framework: 'DfE EYFS',    band: 'eyfs',   title: 'Understanding the World / Physical Development: name the main parts of the body and face' },
    'EYFS-S-Care':  { code: 'EYFS-S-Care',  framework: 'DfE EYFS',    band: 'eyfs',   title: 'Managing Self: manage their own basic hygiene and personal needs, and understand why food and drink matter' },
    'EYFS-S-Nature': { code: 'EYFS-S-Nature', framework: 'DfE EYFS', band: 'eyfs', title: 'The Natural World: explore the natural world around them, making observations and drawing pictures of animals and plants' },
    'EYFS-S-Seasons': { code: 'EYFS-S-Seasons', framework: 'DfE EYFS', band: 'eyfs', title: 'The Natural World: understand important processes and changes in the natural world, including the seasons and changing states of matter' },
    'DfE-Y1-S-Plants': { code: 'DfE-Y1-S-Plants', framework: 'DfE NC', band: 'y1', title: 'Identify and name common wild and garden plants, including deciduous and evergreen trees' },
    'DfE-Y1-S-PlantParts': { code: 'DfE-Y1-S-PlantParts', framework: 'DfE NC', band: 'y1', title: 'Identify and describe the basic structure of common flowering plants, including trees' },
    'DfE-Y1-S-Animals': { code: 'DfE-Y1-S-Animals', framework: 'DfE NC', band: 'y1', title: 'Identify and name common fish, amphibians, reptiles, birds and mammals' },
    'DfE-Y1-S-AnimalParts': { code: 'DfE-Y1-S-AnimalParts', framework: 'DfE NC', band: 'y1', title: 'Describe and compare the structure of common animals including pets' },
    'DfE-Y1-S-Diets': { code: 'DfE-Y1-S-Diets', framework: 'DfE NC', band: 'y1', title: 'Identify and name common carnivores, herbivores and omnivores' },
    'DfE-Y1-S-Seasons': { code: 'DfE-Y1-S-Seasons', framework: 'DfE NC', band: 'y1', title: 'Seasonal changes: observe changes across the four seasons; observe and describe weather associated with the seasons and how day length varies' },
    'DfE-Y1-S-Body': { code: 'DfE-Y1-S-Body', framework: 'DfE NC',    band: 'y1',     title: 'Animals including humans: identify, name, draw and label the basic parts of the human body' },
    'DfE-Y1-S-Sense': { code: 'DfE-Y1-S-Sense', framework: 'DfE NC',  band: 'y1',     title: 'Animals including humans: say which part of the body is associated with each sense' },
    'DfE-Y4-S-Teeth': { code: 'DfE-Y4-S-Teeth', framework: 'DfE NC',  band: 'y4',     title: 'Animals including humans: identify the different types of teeth in humans and their simple functions' },
    'DfE-Y4-S-Digest': { code: 'DfE-Y4-S-Digest', framework: 'DfE NC', band: 'y4',     title: 'Animals including humans: describe the simple functions of the basic parts of the digestive system in humans' },
    'DfE-Y4-S-Groups': { code: 'DfE-Y4-S-Groups', framework: 'DfE NC', band: 'y4', title: 'Living things and their habitats: recognise that living things can be grouped in a variety of ways' },
    'DfE-Y4-S-Keys': { code: 'DfE-Y4-S-Keys', framework: 'DfE NC', band: 'y4', title: 'Living things and their habitats: explore and use classification keys to help group, identify and name a variety of living things in their local and wider environment' },
    'DfE-Y4-S-Changes': { code: 'DfE-Y4-S-Changes', framework: 'DfE NC', band: 'y4', title: 'Living things and their habitats: recognise that environments can change and that this can sometimes pose dangers to living things' },
    'DfE-Y4-S-Chains': { code: 'DfE-Y4-S-Chains', framework: 'DfE NC', band: 'y4', title: 'Animals including humans: construct and interpret a variety of food chains, identifying producers, predators and prey' },
    'KS3-S-Digest': { code: 'KS3-S-Digest', framework: 'DfE NC',      band: 'y7',     title: 'KS3 Biology: the organs of the digestive system, their adaptations, and how it digests food (enzymes as biological catalysts)' },
    'KS3-S-Absorb': { code: 'KS3-S-Absorb', framework: 'DfE NC',      band: 'y8',     title: 'KS3 Biology: absorption of digested food into the blood, and the importance of bacteria in the human digestive system' },
    'DfE-Y3-S-Skel': { code: 'DfE-Y3-S-Skel', framework: 'DfE NC',  band: 'y3',     title: 'Animals including humans: identify that humans and some other animals have skeletons and muscles for support, protection and movement' },
    'KS3-S-Skel':   { code: 'KS3-S-Skel',   framework: 'DfE NC',      band: 'y7',     title: 'KS3 Biology: the structure and functions of the human skeleton: support, protection, movement and making blood cells' },
    'KS3-S-Muscle': { code: 'KS3-S-Muscle', framework: 'DfE NC',      band: 'y7',     title: 'KS3 Biology: biomechanics, the function of muscles and examples of antagonistic muscles, and measuring the force muscles exert' },
    'DfE-Y2-S-Living': { code: 'DfE-Y2-S-Living', framework: 'DfE NC', band: 'y2', title: 'Living things and their habitats: explore and compare the differences between things that are living, dead, and things that have never been alive' },
    'DfE-Y2-S-Needs': { code: 'DfE-Y2-S-Needs', framework: 'DfE NC',  band: 'y2',     title: 'Animals including humans: find out about and describe the basic needs of animals, including humans, for survival (water, food and air)' },
    'DfE-Y2-S-Healthy': { code: 'DfE-Y2-S-Healthy', framework: 'DfE NC', band: 'y2', title: 'Animals including humans: describe the importance for humans of exercise, eating the right amounts of different types of food, and hygiene' },
    'DfE-Y6-S-Life': { code: 'DfE-Y6-S-Life', framework: 'DfE NC', band: 'y6', title: 'Animals including humans: recognise the impact of diet, exercise, drugs and lifestyle on the way their bodies function' },
    'DfE-Y6-S-Circ': { code: 'DfE-Y6-S-Circ', framework: 'DfE NC',    band: 'y6',     title: 'Animals including humans: identify and name the main parts of the human circulatory system, and describe the functions of the heart, blood vessels and blood; describe how nutrients and water are transported within the body' },
    'KS3-S-Gas':    { code: 'KS3-S-Gas',    framework: 'DfE NC',      band: 'y7',     title: 'KS3 Biology: the structure and functions of the gas exchange system, the mechanism of breathing (a pressure model), and the impact of exercise and asthma' },
    'DfE-Y3-S-Light': { code: 'DfE-Y3-S-Light', framework: 'DfE NC', band: 'y3',     title: 'Light: recognise that they need light in order to see things' },
    'DfE-Y4-S-Sound': { code: 'DfE-Y4-S-Sound', framework: 'DfE NC', band: 'y4',     title: 'Sound: identify how sounds are made by something vibrating; recognise that vibrations from sounds travel through a medium to the ear; sounds get fainter further from the source' },
    'DfE-Y6-S-Light': { code: 'DfE-Y6-S-Light', framework: 'DfE NC', band: 'y6',     title: 'Light: light appears to travel in straight lines; objects are seen because they give out or reflect light into the eye' },
    'KS3-S-EyeEar': { code: 'KS3-S-EyeEar', framework: 'DfE NC',      band: 'y8',     title: 'KS3 Physics (light and sound): the human eye, light focused by a lens onto the retina; the human ear, eardrum and inner ear; the auditory range of humans and animals' },
    'KS3-S-Cells':  { code: 'KS3-S-Cells',  framework: 'DfE NC',      band: 'y7',     title: 'KS3 Biology: cells as the fundamental unit of living organisms; the functions of the cell membrane, cytoplasm, nucleus and mitochondria; specialised cells; cells to tissues to organs to systems to organisms' },
    'KS3-S-Resp':   { code: 'KS3-S-Resp',   framework: 'DfE NC',      band: 'y8',     title: 'KS3 Biology: aerobic and anaerobic respiration in humans, and the word summary of aerobic respiration' },
    'DfE-Y2-S-PlantGrow': { code: 'DfE-Y2-S-PlantGrow', framework: 'DfE NC', band: 'y2', title: 'Plants: observe and describe how seeds and bulbs grow into mature plants' },
    'DfE-Y2-S-PlantNeeds': { code: 'DfE-Y2-S-PlantNeeds', framework: 'DfE NC', band: 'y2', title: 'Plants: find out and describe how plants need water, light and a suitable temperature to grow and stay healthy' },
    'DfE-Y2-S-Habitat': { code: 'DfE-Y2-S-Habitat', framework: 'DfE NC', band: 'y2', title: 'Living things and their habitats: most living things live in habitats to which they are suited; how habitats provide for the basic needs of animals and plants' },
    'DfE-Y2-S-Micro': { code: 'DfE-Y2-S-Micro', framework: 'DfE NC', band: 'y2', title: 'Living things and their habitats: identify and name a variety of plants and animals in their habitats, including microhabitats' },
    'DfE-Y2-S-Chain': { code: 'DfE-Y2-S-Chain', framework: 'DfE NC', band: 'y2', title: 'Living things and their habitats: describe how animals obtain their food from plants and other animals, using the idea of a simple food chain, and identify and name different sources of food' },
    'DfE-Y2-S-Grow': { code: 'DfE-Y2-S-Grow', framework: 'DfE NC',   band: 'y2',     title: 'Animals including humans: notice that animals, including humans, have offspring which grow into adults' },
    'DfE-Y3-S-PlantJobs': { code: 'DfE-Y3-S-PlantJobs', framework: 'DfE NC', band: 'y3', title: 'Plants: identify and describe the functions of different parts of flowering plants: roots, stem/trunk, leaves and flowers' },
    'DfE-Y3-S-PlantNeeds': { code: 'DfE-Y3-S-PlantNeeds', framework: 'DfE NC', band: 'y3', title: 'Plants: explore the requirements of plants for life and growth (air, light, water, nutrients from soil, and room to grow) and how they vary from plant to plant' },
    'DfE-Y3-S-PlantWater': { code: 'DfE-Y3-S-PlantWater', framework: 'DfE NC', band: 'y3', title: 'Plants: investigate the way in which water is transported within plants' },
    'DfE-Y3-S-Flowers': { code: 'DfE-Y3-S-Flowers', framework: 'DfE NC', band: 'y3', title: 'Plants: explore the part that flowers play in the life cycle of flowering plants, including pollination, seed formation and seed dispersal' },
    'DfE-Y3-S-Nutrition': { code: 'DfE-Y3-S-Nutrition', framework: 'DfE NC', band: 'y3', title: 'Animals including humans: identify that animals, including humans, need the right types and amount of nutrition, and that they cannot make their own food; they get nutrition from what they eat' },
    'DfE-Y5-M-Coin':{ code: 'DfE-Y5-M-Coin',framework: 'DfE NC',   band: 'y5',     title: 'Use all four operations to solve problems involving money' },
    'DfE-Y6-M-Coin':{ code: 'DfE-Y6-M-Coin',framework: 'DfE NC',   band: 'y6',     title: 'Solve problems involving the calculation of percentages, and compare prices' },
    'DfE-Y5-S-Age':  { code: 'DfE-Y5-S-Age',  framework: 'DfE NC',   band: 'y5',     title: 'Animals including humans: describe the changes as humans develop to old age' },
    'KS3-S-Blood':  { code: 'KS3-S-Blood',  framework: 'DfE NC',      band: 'y8',     title: 'KS3 Biology (cells and organisation, gas exchange): what blood is made of, and how the heart pumps it to the lungs and the body; the chambers and the double circulation go a little beyond the statutory list, as most KS3 schemes do' },
    'DfE-KS1-G-Features': { code: 'DfE-KS1-G-Features', framework: 'DfE NC', band: 'y2', title: 'use basic geographical vocabulary to refer to key physical features, including: beach, cliff, coast, forest, hill, mountain, sea, ocean, river, soil, valley, vegetation, season and weather' },
    'DfE-KS1-G-Maps': { code: 'DfE-KS1-G-Maps', framework: 'DfE NC', band: 'y2', title: 'use aerial photographs and plan perspectives to recognise landmarks and basic human and physical features; devise a simple map; and use and construct basic symbols in a key' },
    'DfE-KS1-G-Weather': { code: 'DfE-KS1-G-Weather', framework: 'DfE NC', band: 'y2', title: 'identify seasonal and daily weather patterns in the United Kingdom and the location of hot and cold areas of the world in relation to the Equator and the North and South Poles' },
    'DfE-Y3-S-Soil': { code: 'DfE-Y3-S-Soil', framework: 'DfE NC', band: 'y3', title: 'recognise that soils are made from rocks and organic matter' },
    'DfE-Y3-S-Rocks': { code: 'DfE-Y3-S-Rocks', framework: 'DfE NC', band: 'y3', title: 'compare and group together different kinds of rocks on the basis of their appearance and simple physical properties' },
    'DfE-Y3-S-Fossils': { code: 'DfE-Y3-S-Fossils', framework: 'DfE NC', band: 'y3', title: 'describe in simple terms how fossils are formed when things that have lived are trapped within rock' },
    'DfE-Y3-S-Shadows': { code: 'DfE-Y3-S-Shadows', framework: 'DfE NC', band: 'y3', title: 'recognise that shadows are formed when the light from a light source is blocked by an opaque object' },
    'DfE-Y3-S-ShadowSize': { code: 'DfE-Y3-S-ShadowSize', framework: 'DfE NC', band: 'y3', title: 'find patterns in the way that the size of shadows change' },
    'DfE-Y4-S-States': { code: 'DfE-Y4-S-States', framework: 'DfE NC', band: 'y4', title: 'States of matter: compare and group materials together, according to whether they are solids, liquids or gases' },
    'DfE-Y4-S-Change': { code: 'DfE-Y4-S-Change', framework: 'DfE NC', band: 'y4', title: 'States of matter: observe that some materials change state when they are heated or cooled' },
    'DfE-Y4-S-WaterCycle': { code: 'DfE-Y4-S-WaterCycle', framework: 'DfE NC', band: 'y4', title: 'States of matter: identify the part played by evaporation and condensation in the water cycle' },
    'DfE-KS2-G-Physical': { code: 'DfE-KS2-G-Physical', framework: 'DfE NC', band: 'y4', title: 'physical geography, including: climate zones, biomes and vegetation belts, rivers, mountains, volcanoes and earthquakes, and the water cycle' },
    'DfE-Y5-S-Bodies': { code: 'DfE-Y5-S-Bodies', framework: 'DfE NC', band: 'y5', title: 'Earth and space: describe the Sun, Earth and Moon as approximately spherical bodies' },
    'DfE-Y5-S-DayNight': { code: 'DfE-Y5-S-DayNight', framework: 'DfE NC', band: 'y5', title: 'Earth and space: use the idea of the Earth’s rotation to explain day and night and the apparent movement of the sun across the sky' },
    'DfE-Y5-S-Orbit': { code: 'DfE-Y5-S-Orbit', framework: 'DfE NC', band: 'y5', title: 'Earth and space: describe the movement of the Earth, and other planets, relative to the Sun in the solar system' },
    'DfE-Y5-S-Moon': { code: 'DfE-Y5-S-Moon', framework: 'DfE NC', band: 'y5', title: 'Earth and space: describe the movement of the Moon relative to the Earth' },
    'DfE-G-World':  { code: 'DfE-G-World',  framework: 'DfE NC',      band: 'y2',     title: 'Locational Knowledge: name and locate the 7 continents, key world countries and flags' }
  };

  function objectiveInfo(code) { return OBJECTIVES[code] || null; }

  /* ---------- 4. Subject Pathways (Linked Game Chapters -> KS2 -> KS3, up to Year 9) ---------- */
  var PATHWAYS = [
    {
      id: 'maths-number',
      subject: 'Maths',
      name: 'Number & Calculation',
      goal: 'Pre-KS 1–4 counting through NCETM mastery to KS3 algebra',
      chapters: [
        { activity: 'maths/more-or-less.html', title: 'More or Less', range: ['pre-ks', 'y1'], live: true },
        { activity: 'maths/addition.html',     title: 'Addition',     range: ['pre-ks', 'y1'], live: true },
        { activity: 'maths/subtraction.html',  title: 'Taking Away',  range: ['pre-ks', 'y1'], live: true },
        { activity: 'maths/place-value.html',  title: 'Place Value & Bar Models', range: ['y2', 'y4'], live: true },
        { activity: 'maths/calculator/keys.html',  title: 'Calculator: keys & screen', range: ['pre-ks', 'y1'], live: true },
        { activity: 'maths/calculator/sums.html',  title: 'Calculator: basic sums & sense', range: ['y1', 'y4'], live: true },
        { activity: 'maths/calculator/money.html', title: 'Calculator: money & real life', range: ['y4', 'y6'], live: true },
        { activity: 'maths/calculator/power.html', title: 'Calculator: power keys (extra)', range: ['y6', 'y8'], live: true },
        { activity: null, title: 'Multiplication & Division Arrays', range: ['y2', 'y4'], live: false },
        { activity: null, title: 'Fractions, Decimals & Negatives', range: ['y4', 'y6'], live: false },
        { activity: null, title: 'Number Sense & Pre-Algebra', range: ['y6', 'y7'], live: false },
        { activity: null, title: 'Equations, Ratio & Problem Solving', range: ['y7', 'y9'], live: false }
      ]
    },
    {
      id: 'maths-measure-data',
      subject: 'Maths',
      name: 'Time, Money, Patterns & Data',
      goal: 'Pre-KS clocks & coins through everyday life skills to KS3 statistics',
      chapters: [
        { activity: 'maths/time-studio.html',  title: 'Time Studio',            range: ['eyfs', 'y5'], live: true },
        { activity: 'maths/uk-coins.html',     title: 'UK Coins & Shopping',    range: ['eyfs', 'y6'],   live: true },
        { activity: 'maths/patterns.html',     title: 'Patterns',               range: ['eyfs', 'y3'],   live: true },
        { activity: 'maths/tally-charts.html', title: 'Tallies and Bar Charts', range: ['y1', 'y3'],     live: true },
        { activity: null, title: 'Timetables & Measures', range: ['y4', 'y6'], live: false },
        { activity: null, title: 'Sequences, Graphs & Probability', range: ['y7', 'y9'], live: false }
      ]
    },
    {
      id: 'english-writing',
      subject: 'Writing',
      name: 'Sentences, Grammar & Craft',
      goal: 'Colourful Semantics & Pre-KS writing to KS3 writer’s craft',
      chapters: [
        { activity: 'writing/sentence-studio.html',   title: 'Sentence Studio',   range: ['pre-ks', 'y2'], live: true },
        { activity: 'writing/describing-studio.html', title: 'Describing Studio', range: ['pre-ks', 'y4'], live: true },
        { activity: null, title: 'Phonics, Spelling & Word Building', range: ['y1', 'y4'], live: false },
        { activity: null, title: 'Clauses, Tenses & Punctuation Studio', range: ['y3', 'y6'], live: false },
        { activity: null, title: 'Everyday Writing & Writer’s Craft', range: ['y6', 'y8'], live: false },
        { activity: null, title: 'Language Analysis & Persuasion', range: ['y8', 'y9'], live: false }
      ]
    },
    {
      id: 'english-reading',
      subject: 'Reading',
      name: 'Reading, Questions & Comprehension',
      goal: 'Literal retrieval & social questions to KS3 inference and comparison',
      chapters: [
        { activity: 'library/reader.html',           title: 'Library',           range: ['eyfs', 'y4'], live: true },
        { activity: 'story-time/story.html',         title: 'Story Time',        range: ['eyfs', 'y4'], live: true },
        { activity: 'reading/reading-detective.html', title: 'Reading Detective', range: ['y1', 'y4'],   live: true },
        { activity: null, title: 'Inference & Text Evidence', range: ['y4', 'y6'], live: false },
        { activity: null, title: 'KS3 Unseen Comprehension', range: ['y7', 'y9'], live: false }
      ]
    },
    {
      id: 'science',
      subject: 'Science',
      name: 'Science & Enquiry',
      goal: 'Everyday observations & habitats through Working Scientifically to KS3 Science',
      chapters: [
        { activity: 'science/planets.html',  title: 'Solar System Explorer',    range: ['eyfs', 'y3'], live: true },
        { activity: 'science/living-things.html', title: 'Living Things', range: ['eyfs', 'y4'], live: true },
        { activity: 'science/habitats.html', title: 'Living Things & Habitats', range: ['eyfs', 'y4'], live: true },
        { activity: 'science/human-body/outside.html', title: 'My Body: the outside of my body', range: ['eyfs', 'y2'], live: true },
        { activity: 'science/human-body/teeth.html', title: 'My Body: my teeth', range: ['y1', 'y4'], live: true },
        { activity: 'science/human-body/food.html', title: 'My Body: the food’s journey', range: ['y4', 'y8'], live: true },
        { activity: 'science/human-body/bones.html', title: 'My Body: my bones', range: ['y3', 'y7'], live: true },
        { activity: 'science/human-body/muscles.html', title: 'My Body: my muscles', range: ['y3', 'y7'], live: true },
        { activity: 'science/human-body/heart.html', title: 'My Body: my heart and blood', range: ['y6', 'y8'], live: true },
        { activity: 'science/human-body/breathing.html', title: 'My Body: breathing', range: ['y2', 'y8'], live: true },
        { activity: 'science/human-body/senses.html', title: 'My Body: seeing and hearing', range: ['y3', 'y8'], live: true },
        { activity: 'science/human-body/cells.html', title: 'My Body: cells', range: ['y7', 'y8'], live: true },
        { activity: 'science/human-body/growing.html', title: 'My Body: growing up', range: ['y2', 'y5'], live: true },
        { activity: 'science/human-body/care.html', title: 'My Body: keeping my body well', range: ['eyfs', 'y6'], live: true },
        { activity: 'science/human-body/body.html', title: 'My Body: the whole body', range: ['y7', 'y9'], live: true },
        { activity: 'science/living-earth/weather.html', title: 'Living Earth: the weather', range: ['eyfs', 'y3'], live: true },
        { activity: 'science/living-earth/sky.html', title: 'Living Earth: day, night and space', range: ['eyfs', 'y5'], live: true },
        { activity: 'science/living-earth/seasons.html', title: 'Living Earth: the seasons', range: ['eyfs', 'y1'], live: true },
        { activity: 'science/living-earth/land.html', title: 'Living Earth: the land', range: ['y2', 'y2'], live: true },
        { activity: 'science/living-earth/places.html', title: 'Living Earth: hot and cold places', range: ['y2', 'y6'], live: true },
        { activity: 'science/living-earth/ground.html', title: 'Living Earth: under my feet', range: ['y3', 'y3'], live: true },
        { activity: 'science/living-earth/water.html', title: 'Living Earth: water', range: ['y4', 'y4'], live: true },
        { activity: 'science/living-earth/rivers.html', title: 'Living Earth: rivers', range: ['y4', 'y5'], live: true },
        { activity: 'science/living-earth/earth.html', title: 'Living Earth: inside the Earth', range: ['y6', 'y6'], live: true },
        { activity: null, title: 'Forces, Materials & States of Matter', range: ['y3', 'y6'], live: false },
        { activity: null, title: 'Working Scientifically & KS3 Science', range: ['y7', 'y9'], live: false }
      ]
    },
    {
      id: 'geography',
      subject: 'Geography',
      name: 'Geography & World Knowledge',
      goal: 'Continents, flags & maps to KS3 physical & human geography',
      chapters: [
        { activity: 'geography/world-explorer.html', title: 'World Explorer (Continents, Countries & Flags)', range: ['eyfs', 'y3'], live: true },
        { activity: null, title: 'Maps, Climate, Rivers & Settlements', range: ['y2', 'y6'], live: false },
        { activity: null, title: 'KS3 Physical & Human Geography', range: ['y7', 'y9'], live: false }
      ]
    }
  ];

  /* ---------- 5. Game Manifest (Verified UK Codes, AET Branches, Stage Sources & Prerequisite Graph) ---------- */
  var GAMES = {
    'maths/addition.html': {
      title: 'Addition',
      emoji: '➕',
      section: 'Maths',
      pathway: 'maths-number',
      kind: 'ladder',
      stageSource: 'maths/addition.html',
      range: ['pre-ks', 'y1'],
      aet: ['aet-learn', 'aet-reg'],
      feedsInto: ['maths/place-value.html', 'maths/uk-coins.html'],
      nextChapter: 'Place Value & Bar Models (Year 2–4)',
      summary: 'Builds from counting physical objects up to 5 (Pre-KS Std 1) through counting on, number bonds, missing numbers and mental sums to 20 (NCETM 1AS-1/2).',
      stages: [
        { id: 'count',     name: 'How many?',             skill: 'Counting',                    band: 'pre-ks', ukCode: 'PKS-M1',       aet: ['aet-learn'], branch: 'counting',       homeTip: 'Count everyday objects by touching each one slowly (grapes, stairs, Lego bricks up to 5).' },
        { id: 'put5',      name: 'Put both in',           skill: 'Putting together',            band: 'eyfs',   ukCode: 'EYFS-N1',      aet: ['aet-learn'], branch: 'combine',        homeTip: 'Put two small groups of snacks together in one bowl and count the total.' },
        { id: 'put10',     name: 'Put both in: up to 10', skill: 'Putting together',            band: 'eyfs',   ukCode: 'EYFS-N1',      aet: ['aet-learn'], branch: 'combine',        encompasses: ['put5'], homeTip: 'Use fingers on both hands to combine two groups making up to 10.' },
        { id: 'take',      name: 'Take just enough',      skill: 'Taking just enough',          band: 'eyfs',   ukCode: 'EYFS-N1',      aet: ['aet-indep'], branch: 'counting',       homeTip: 'Ask him to fetch an exact number from a bigger pile: “Can you hand me 4 spoons?”' },
        { id: 'one',       name: 'One more',              skill: 'One more',                    band: 'eyfs',   ukCode: 'EYFS-N1',      aet: ['aet-learn'], branch: 'counting-on',    homeTip: 'While counting anything, pause and ask: “What is one more than 6?”' },
        { id: 'counton',   name: 'Count on',              skill: 'Counting on',                 band: 'y1',     ukCode: 'NCETM-1NF-1',  aet: ['aet-learn'], branch: 'counting-on',    homeTip: 'Put the bigger number in his head (tap his head and say “6…”) then count on 2 fingers (“7, 8”).' },
        { id: 'counton20', name: 'Count on to 20',        skill: 'Counting on: bigger numbers', band: 'y1',     ukCode: 'NCETM-1AS-2',  aet: ['aet-learn'], branch: 'counting-on',    encompasses: ['counton', 'one'], homeTip: 'Practise counting on from teen numbers (e.g. start at 12 and count on 3 more).' },
        { id: 'turn',      name: 'Turned round',          skill: 'Turned round',                band: 'y1',     ukCode: 'NCETM-1AS-1',  aet: ['aet-flex'],  branch: 'commutativity',  homeTip: 'Show with bricks that 2 + 7 and 7 + 2 make the same tower—always start from the bigger number.' },
        { id: 'bonds',     name: 'Number bonds',          skill: 'Number bonds',                band: 'y1',     ukCode: 'NCETM-1NF-1',  aet: ['aet-learn'], branch: 'bonds',          homeTip: 'Play “make 10” in the car: “I say 7, how many more to make 10?”' },
        { id: 'missing',   name: 'Missing number',        skill: 'Missing number',              band: 'y1',     ukCode: 'NCETM-1AS-1',  aet: ['aet-flex'],  branch: 'missing-number', homeTip: 'Hide some pennies in a cup: “We need 8 altogether and can see 5—how many more?”' },
        { id: 'hidden',    name: 'Hidden balls',          skill: 'Missing number: hidden',      band: 'y1',     ukCode: 'NCETM-1AS-1',  aet: ['aet-learn'], branch: 'missing-number', homeTip: 'Put 6 toys out, cover 2 with a tea towel, and ask how many are hiding underneath.' },
        { id: 'numbers',   name: 'Numbers only',          skill: 'Adding without balls',        band: 'y1',     ukCode: 'NCETM-1AS-2',  aet: ['aet-learn'], branch: 'mental-add',     homeTip: 'Ask quick, calm mental sums up to 20 during daily routines—give plenty of thinking time.' }
      ]
    },

    'maths/subtraction.html': {
      title: 'Taking Away',
      emoji: '➖',
      section: 'Maths',
      pathway: 'maths-number',
      kind: 'ladder',
      stageSource: 'maths/subtraction.html',
      range: ['pre-ks', 'y1'],
      aet: ['aet-learn', 'aet-reg'],
      feedsInto: ['maths/place-value.html', 'maths/uk-coins.html'],
      nextChapter: 'Place Value & Bar Models (Year 2–4)',
      summary: 'Builds from removing concrete balls up to 5 (Pre-KS Std 1) through crossing out, counting back from 20, missing subtrahends and mental subtraction (NCETM 1AS-1/2).',
      stages: [
        { id: 'count',   name: 'How many?',              skill: 'Counting',                      band: 'pre-ks', ukCode: 'PKS-M1',      aet: ['aet-learn'], branch: 'counting',       homeTip: 'Count small sets of 1–5 items accurately by touching each one.' },
        { id: 'take5',   name: 'Take away',              skill: 'Taking away',                   band: 'eyfs',   ukCode: 'EYFS-N1',     aet: ['aet-learn'], branch: 'take-away',      homeTip: 'At snack time: “You had 5 grapes and ate 2—how many are left?”' },
        { id: 'take10',  name: 'Take away: up to 10',    skill: 'Taking away',                   band: 'eyfs',   ukCode: 'EYFS-N1',     aet: ['aet-learn'], branch: 'take-away',      encompasses: ['take5'], homeTip: 'Line up 8–10 toys, move a few away, and count what remains.' },
        { id: 'cross',   name: 'Cross them out',         skill: 'Crossing out',                  band: 'eyfs',   ukCode: 'EYFS-N1',     aet: ['aet-learn'], branch: 'take-away',      homeTip: 'Draw simple dots on paper and cross some out to model subtraction visually.' },
        { id: 'one',     name: 'One less',               skill: 'One less',                      band: 'eyfs',   ukCode: 'EYFS-N1',     aet: ['aet-learn'], branch: 'counting-back',  homeTip: 'Count backwards on stairs or lifts: “We’re on 7—what is one less?”' },
        { id: 'back',    name: 'Count back',             skill: 'Counting back',                 band: 'y1',     ukCode: 'NCETM-1NF-1', aet: ['aet-learn'], branch: 'counting-back',  homeTip: 'Start at 8 and jump backwards 2 or 3 steps along a ruler or number line.' },
        { id: 'back20',  name: 'Count back from 20',     skill: 'Counting back: bigger numbers', band: 'y1',     ukCode: 'NCETM-1AS-2', aet: ['aet-learn'], branch: 'counting-back',  encompasses: ['back', 'one'], homeTip: 'Practise counting backwards across 10 (e.g. 13, 12, 11, 10, 9).' },
        { id: 'tens',    name: 'Take away from 10',      skill: 'Taking away from 10',           band: 'y1',     ukCode: 'NCETM-1NF-1', aet: ['aet-learn'], branch: 'bonds',          homeTip: 'Hold up 10 fingers, tuck some down, and spot how many stay up.' },
        { id: 'howmany', name: 'How many were taken?',   skill: 'Taking away: missing number',   band: 'y1',     ukCode: 'NCETM-1AS-1', aet: ['aet-flex'],  branch: 'missing-number', homeTip: 'Start with 7 biscuits, hide some so 4 remain, and ask how many disappeared.' },
        { id: 'hidden',  name: 'Hidden balls',           skill: 'Taking away: hidden',           band: 'y1',     ukCode: 'NCETM-1AS-1', aet: ['aet-learn'], branch: 'missing-number', homeTip: 'Cover part of a known group with a cloth and work out the hidden amount.' },
        { id: 'numbers', name: 'Numbers only',           skill: 'Taking away without balls',     band: 'y1',     ukCode: 'NCETM-1AS-2', aet: ['aet-learn'], branch: 'mental-sub',     homeTip: 'Do calm mental takeaways from numbers up to 20, linking back to addition bonds.' }
      ]
    },

    'maths/more-or-less.html': {
      title: 'More or Less',
      emoji: '⚖️',
      section: 'Maths',
      pathway: 'maths-number',
      kind: 'ladder',
      stageSource: 'maths/more-or-less.html',
      range: ['pre-ks', 'y1'],
      aet: ['aet-flex', 'aet-learn'],
      feedsInto: ['maths/addition.html', 'maths/place-value.html'],
      nextChapter: 'Place Value & Bar Models (Year 2–4)',
      supersededBy: [{ activity: 'maths/addition.html', minStage: 8, label: 'Addition Stage 8+' }],
      summary: 'Builds visual magnitude comparison—more, less, mixed prompts (cognitive flexibility), equal amounts, and comparing written numbers to 20 (Pre-KS Std 2 -> NCETM 1NPV-2).',
      stages: [
        { id: 'more',      name: 'Which has more?',     skill: 'Which has more',      band: 'pre-ks', ukCode: 'PKS-M2',       aet: ['aet-learn'], branch: 'more',           homeTip: 'Compare two visibly different plates or piles and ask “Which has more?”' },
        { id: 'moreClose', name: 'More: close numbers', skill: 'More: close numbers', band: 'eyfs',   ukCode: 'EYFS-NP1',     aet: ['aet-learn'], branch: 'more',           encompasses: ['more'], homeTip: 'Compare two close groups (like 7 vs 8) by lining them up side by side.' },
        { id: 'less',      name: 'Which has less?',     skill: 'Which has less',      band: 'eyfs',   ukCode: 'EYFS-NP1',     aet: ['aet-comm'],  branch: 'less',           homeTip: 'Practise the word “less” in calm everyday choices (“Which cup has less juice?”).' },
        { id: 'lessClose', name: 'Less: close numbers', skill: 'Less: close numbers', band: 'eyfs',   ukCode: 'EYFS-NP1',     aet: ['aet-learn'], branch: 'less',           encompasses: ['less'], homeTip: 'Count both close groups slowly before deciding which has less.' },
        { id: 'mixed',     name: 'More or less?',       skill: 'More or less: mixed', band: 'y1',     ukCode: 'NCETM-1NPV-2', aet: ['aet-flex'],  branch: 'listen-switch',  homeTip: 'Mix “more” and “less” questions back-to-back so he listens carefully to the key word.' },
        { id: 'same',      name: 'The same?',           skill: 'The same',            band: 'y1',     ukCode: 'NCETM-1NPV-2', aet: ['aet-flex'],  branch: 'equivalence',    homeTip: 'Make two equal piles (e.g. 6 each) in different shapes so he checks by counting, not guessing.' },
        { id: 'numbers',   name: 'Numbers too',         skill: 'Comparing numbers',   band: 'y1',     ukCode: 'NCETM-1NPV-2', aet: ['aet-learn'], branch: 'number-compare', homeTip: 'Compare house numbers or page numbers up to 20: “Which number is bigger, 14 or 17?”' }
      ]
    },

    'maths/time-studio.html': {
      title: 'Time Studio',
      emoji: '🕐',
      section: 'Maths',
      pathway: 'maths-measure-data',
      kind: 'ladder',
      stageSource: 'maths/time/content.js',
      range: ['eyfs', 'y5'],
      aet: ['aet-indep', 'aet-pfa', 'aet-flex'],
      feedsInto: [],
      nextChapter: 'Timetables & Measures (Year 4–6)',
      summary: 'The idea of time first: parts of the day, order, days, how long things take and timers; then digital clocks, planning, 24-hour time and timetables. Clock hands come last and can be switched off (EYFS to DfE Y5 + AET Independence).',
      stages: [
        { id: 'parts', name: 'Parts of the day', skill: 'Parts of the day', band: 'eyfs', ukCode: 'EYFS-M-Time', aet: ['aet-flex'], branch: 'parts', homeTip: 'Say which part of the day it is as you go: “It’s dark. It’s night, so it’s time for bed.”' },
        { id: 'order', name: 'What comes first?', skill: 'Order of the day', band: 'eyfs', ukCode: 'EYFS-M-Time', aet: ['aet-flex'], branch: 'order', homeTip: 'Lay out three things for the morning in order, and do them from left to right.' },
        { id: 'near', name: 'Before and after', skill: 'Order of the day', band: 'y1', ukCode: 'DfE-Y1-M-Seq', aet: ['aet-flex'], branch: 'near', homeTip: 'Use the words about real things: “We wash hands before lunch. We play after lunch.”' },
        { id: 'days', name: 'Days of the week', skill: 'Days of the week', band: 'y1', ukCode: 'DfE-Y1-M-Dates', aet: ['aet-indep'], branch: 'days', sidetrackable: true, homeTip: 'Cross off each day on a calendar together, and say what today and tomorrow are.' },
        { id: 'longer', name: 'Quick or long?', skill: 'How long things take', band: 'y1', ukCode: 'DfE-Y1-M-Dur', aet: ['aet-flex'], branch: 'longer', homeTip: 'Compare two real jobs: “Which takes longer, brushing teeth or having a bath?”' },
        { id: 'feel', name: 'Feel the time', skill: 'How long things take', band: 'y1', ukCode: 'DfE-Y1-M-Dur', aet: ['aet-flex'], branch: 'feel', sidetrackable: true, homeTip: 'Close your eyes together, and open them when you think ten seconds have gone.' },
        { id: 'units', name: 'Seconds, minutes, hours', skill: 'How long things take', band: 'y1', ukCode: 'DfE-Y1-M-Dur', aet: ['aet-indep'], branch: 'units', homeTip: 'Name the unit as things happen: “A sneeze takes seconds. School takes hours.”' },
        { id: 'timer', name: 'How long left?', skill: 'Timers and waiting', band: 'y2', ukCode: 'DfE-Y2-M-Int', aet: ['aet-indep'], branch: 'timer', homeTip: 'Use a timer that shows the time shrinking for real waits, and stop when it says stop.' },
        { id: 'dhour', name: 'The hour number', skill: 'Digital time', band: 'y1', ukCode: 'DfE-Y1-M-Time', aet: ['aet-indep'], branch: 'dhour', homeTip: 'Read the hour on the oven or phone whenever it is o’clock.' },
        { id: 'plan', name: 'My plan', skill: 'Digital time', band: 'y2', ukCode: 'DfE-Y2-M-Int', aet: ['aet-pfa'], branch: 'plan', homeTip: 'Write a short plan for Saturday with a time beside each thing, and tick things off.' },
        { id: 'dmin', name: 'The minutes number', skill: 'Digital time', band: 'y2', ukCode: 'DfE-Y2-M-Int', aet: ['aet-indep'], branch: 'dmin', homeTip: 'Watch a digital clock change from 59 to a new hour together.' },
        { id: 'compare', name: 'Earlier or later?', skill: 'Earlier and later', band: 'y2', ukCode: 'DfE-Y2-M-Int', aet: ['aet-flex'], branch: 'compare', homeTip: 'Read two times out of the day’s plan and ask which comes first.' },
        { id: 'words', name: 'Saying the time', skill: 'Time words', band: 'y2', ukCode: 'DfE-Y2-M-Time', aet: ['aet-indep'], branch: 'words', homeTip: 'When a clock says 3:30, say it both ways: “three thirty, half past 3”.' },
        { id: 'ampm', name: 'am and pm', skill: 'am, pm and 24-hour', band: 'y3', ukCode: 'DfE-Y3-M-Time', aet: ['aet-indep'], branch: 'ampm', homeTip: 'Look for am and pm on a phone alarm or a shop’s opening hours.' },
        { id: 'until', name: 'How long until?', skill: 'Time problems', band: 'y3', ukCode: 'DfE-Y3-M-Dur', aet: ['aet-pfa'], branch: 'until', homeTip: 'Before something fun, count the hops: “It is 3:00. The film is at 5:00. One hour, two hours.”' },
        { id: 'finish', name: 'When will it finish?', skill: 'Time problems', band: 'y4', ukCode: 'DfE-Y4-M-Time', aet: ['aet-pfa'], branch: 'finish', homeTip: 'Work out together when a show or a swim will finish, then check the clock.' },
        { id: 'leave', name: 'Be ready on time', skill: 'Time problems', band: 'y4', ukCode: 'DfE-Y4-M-Time', aet: ['aet-pfa'], branch: 'leave', homeTip: 'Plan a real trip backwards from the time you must be there.' },
        { id: 'h24', name: 'The 24-hour clock', skill: 'am, pm and 24-hour', band: 'y4', ukCode: 'DfE-Y4-M-Time', aet: ['aet-indep'], branch: 'h24', homeTip: 'Switch a phone clock to 24-hour for a day, and say the pm time together.' },
        { id: 'table', name: 'Bus and train times', skill: 'Timetables', band: 'y5', ukCode: 'DfE-Y5-M-Table', aet: ['aet-pfa'], branch: 'table', homeTip: 'Read a real bus timetable together and choose which bus to catch.' },
        { id: 'hhour', name: 'The hour hand', skill: 'Clock hands', band: 'y1', ukCode: 'DfE-Y1-M-Time', aet: ['aet-indep'], branch: 'hhour', sidetrackable: true, homeTip: 'Point out the short hand on a wall clock and say the number it points to.' },
        { id: 'hhalf', name: 'The minute hand', skill: 'Clock hands', band: 'y1', ukCode: 'DfE-Y1-M-Time', aet: ['aet-indep'], branch: 'hhalf', sidetrackable: true, homeTip: 'Compare a wall clock and a phone at half past.' },
        { id: 'hquarter', name: 'Quarters on the clock', skill: 'Clock hands', band: 'y2', ukCode: 'DfE-Y2-M-Time', aet: ['aet-indep'], branch: 'hquarter', sidetrackable: true, homeTip: 'Check a wall clock against a phone at quarter past and quarter to.' },
        { id: 'hfive', name: 'Every five minutes', skill: 'Clock hands', band: 'y2', ukCode: 'DfE-Y2-M-Time', aet: ['aet-indep'], branch: 'hfive', sidetrackable: true, homeTip: 'Count round a wall clock in fives from the 12: 5, 10, 15.' },
        { id: 'hset', name: 'Set the hands', skill: 'Clock hands', band: 'y3', ukCode: 'DfE-Y3-M-Time', aet: ['aet-indep'], branch: 'hset', homeTip: 'Turn the hands of a toy or old clock to match the phone.' }
      ]
    },

    'writing/sentence-studio.html': {
      title: 'Sentence Studio',
      emoji: '🧱',
      section: 'Writing',
      pathway: 'english-writing',
      kind: 'ladder',
      stageSource: 'writing/sentences/game.js',
      range: ['pre-ks', 'y2'],
      aet: ['aet-comm', 'aet-learn'],
      feedsInto: ['writing/describing-studio.html'],
      nextChapter: 'Describing Studio (Y1–Y4) & Clauses Studio (Y3–Y6)',
      summary: 'Colourful Semantics sentence building: Who + Doing, whole sentences, What, who does it, Where, prepositions, “and”, little words, more than one, punctuation, questions, “because”, editing and short stories (Pre-KS Std 2 -> DfE Y2).',
      stages: [
        { id: 'who', name: 'Who and doing', skill: 'Who and doing', band: 'pre-ks', ukCode: 'PKS-W1', aet: ['aet-comm'], branch: 'who-doing', homeTip: 'Look at a picture book together and build 2-part sentences: “Who is it? What are they doing?”' },
        { id: 'whole', name: 'Is it finished?', skill: 'Whole sentences', band: 'eyfs', ukCode: 'EYFS-W1', aet: ['aet-comm'], branch: 'who-doing', sidetrackable: true, homeTip: 'Say half a sentence and stop: “The dog…” Let your child finish it: “…is sleeping!”' },
        { id: 'what', name: 'Adding what', skill: 'Adding what', band: 'eyfs', ukCode: 'EYFS-W1', aet: ['aet-comm'], branch: 'what', sidetrackable: true, homeTip: 'Expand everyday talk with “what”: “The dog is chasing — chasing what? A ball!”' },
        { id: 'order', name: 'Who is chasing?', skill: 'Who does it', band: 'eyfs', ukCode: 'EYFS-W1', aet: ['aet-comm'], branch: 'word-order', sidetrackable: true, homeTip: 'Act it out with two toys: “Teddy is chasing Bunny.” Then swap: “Bunny is chasing Teddy.”' },
        { id: 'where', name: 'Adding where', skill: 'Adding where', band: 'eyfs', ukCode: 'EYFS-W1', aet: ['aet-comm'], branch: 'where', sidetrackable: true, homeTip: 'Add a “where” ending to captions about photos: “Leo is swimming in the pool.”' },
        { id: 'pos', name: 'In, on, under', skill: 'In, on, under', band: 'y1', ukCode: 'DfE-Y1-W-Sent', aet: ['aet-comm'], branch: 'where', sidetrackable: true, homeTip: 'Play quick hide-and-spot with a favourite toy: “Is it IN the box, ON the chair, or UNDER the table?”' },
        { id: 'and', name: 'Joining with and', skill: 'Joining words', band: 'y1', ukCode: 'DfE-Y1-W-Join', aet: ['aet-comm'], branch: 'conjunctions', homeTip: 'Join two short ideas aloud using “and”: “Maya is painting and Milo is watching.”' },
        { id: 'little', name: 'Little words', skill: 'Little words', band: 'y1', ukCode: 'DfE-Y1-W-Sent', aet: ['aet-comm'], branch: 'little-words', sidetrackable: true, homeTip: 'Read a short sentence and leave out a little word: “Milo … on the bed.” Which word is missing?' },
        { id: 'many', name: 'More than one', skill: 'More than one', band: 'y1', ukCode: 'DfE-Y1-W-Sent', aet: ['aet-comm'], branch: 'little-words', sidetrackable: true, homeTip: 'Count things out loud and say a whole sentence: “One car is parked. Two cars are parked.”' },
        { id: 'word', name: 'Word by word', skill: 'Word by word', band: 'y1', ukCode: 'DfE-Y1-W-Sent', aet: ['aet-learn'], branch: 'word-order', homeTip: 'Check two golden rules on any short sentence: capital letter at the start, full stop at the end.' },
        { id: 'ask', name: 'Asking questions', skill: 'Asking questions', band: 'y1', ukCode: 'DfE-Y1-W-Sent', aet: ['aet-comm'], branch: 'questions', homeTip: 'Look at a photo and take turns to ask and answer: “Who is it? Where are they?”' },
        { id: 'because', name: 'Saying why', skill: 'Saying why', band: 'y2', ukCode: 'DfE-Y2-W-Edit', aet: ['aet-comm', 'aet-social'], branch: 'reasoning', homeTip: 'Finish real-life “because” sentences where the reason is visible: “We took umbrellas because…”' },
        { id: 'detect', name: 'Sentence detective', skill: 'Fixing sentences', band: 'y2', ukCode: 'DfE-Y2-W-Edit', aet: ['aet-learn'], branch: 'editing', homeTip: 'Write a silly sentence missing a full stop or name capital and let your child be the detective to fix it.' },
        { id: 'story', name: 'First, next, last', skill: 'Telling a story', band: 'y2', ukCode: 'DfE-Y2-W-Edit', aet: ['aet-comm'], branch: 'story', homeTip: 'Tell the day in three sentences: “First, we… Next, we… Last, we…”' }
      ]
    },

    'writing/describing-studio.html': {
      title: 'Describing Studio',
      emoji: '🎨',
      section: 'Writing',
      pathway: 'english-writing',
      kind: 'ladder',
      stageSource: 'writing/adjectives/content.js',
      range: ['pre-ks', 'y4'],
      aet: ['aet-comm', 'aet-learn'],
      feedsInto: [],
      nextChapter: 'Clauses, Tenses & Punctuation Studio (Year 3–6)',
      summary: 'Evidence-based adjectives progression from concrete colours and visual contrasts through opposites, sentence slots, two-adjective order, comparatives, expanded noun phrases and scene writing (Pre-KS -> DfE Y4).',
      stages: [
        { id: 'colours',   name: 'Colours',                    skill: 'Colours',                   band: 'pre-ks', ukCode: 'PKS-W1',       aet: ['aet-comm'], branch: 'attributes',   sidetrackable: true, homeTip: 'Spot colour pairs on identical things (“Pass the blue mug, not the red mug”).' },
        { id: 'size',      name: 'Size and pattern',           skill: 'Size and pattern',          band: 'eyfs',   ukCode: 'EYFS-W1',      aet: ['aet-comm'], branch: 'attributes',   sidetrackable: true, homeTip: 'Compare size and pattern words side by side (spotty vs stripy socks, tall vs short trees).' },
        { id: 'states',    name: 'How things look',            skill: 'How things look',           band: 'y1',     ukCode: 'DfE-Y1-W-Adj', aet: ['aet-comm'], branch: 'states',       sidetrackable: true, homeTip: 'Name visible states during the day: wet/dry coat, full/empty glass, muddy/clean boots.' },
        { id: 'transform', name: 'Choose the describing word', skill: 'Choosing describing words', band: 'y1',     ukCode: 'DfE-Y1-W-Adj', aet: ['aet-comm'], branch: 'attributes',   homeTip: 'Point to an object and ask him to give you one describing word for it.' },
        { id: 'opposites', name: 'Opposites (adjectives)',     skill: 'Opposites',                 band: 'y1',     ukCode: 'DfE-Y1-W-Adj', aet: ['aet-flex'], branch: 'opposites',    sidetrackable: true, homeTip: 'Play quick opposite tennis: “I say hot, you say… I say tiny, you say…”' },
        { id: 'upgrade',   name: 'Adjectives in sentences',    skill: 'Adjectives in sentences',   band: 'y2',     ukCode: 'DfE-Y2-W-Adj', aet: ['aet-comm'], branch: 'in-sentence',  homeTip: 'Notice adjectives both before a noun (“a muddy dog”) and after “is” (“the dog is muddy”).' },
        { id: 'two',       name: 'Two adjectives',             skill: 'Adjectives in sentences',   band: 'y2',     ukCode: 'DfE-Y2-W-Adj', aet: ['aet-learn'],branch: 'two-adj',      homeTip: 'On a walk, describe things with size FIRST, then colour: “a big red bus”, “a tiny white dog”.' },
        { id: 'detective', name: 'Adjective detective',        skill: 'Spotting adjectives',       band: 'y2',     ukCode: 'DfE-Y2-W-Adj', aet: ['aet-learn'],branch: 'word-class',   homeTip: 'Read a line from a book and ask: “Which word tells us what the thing is like?”' },
        { id: 'vivid',     name: 'Stronger adjectives',        skill: 'Stronger adjectives',       band: 'y3',     ukCode: 'DfE-Y3-W-Voc', aet: ['aet-comm'], branch: 'synonyms',     homeTip: 'Upgrade everyday words together: “Instead of big, could we say enormous or gigantic?”' },
        { id: 'compare',   name: 'Comparing things',           skill: 'Comparing things',          band: 'y2',     ukCode: 'DfE-Y2-W-Adj', aet: ['aet-flex'], branch: 'comparatives', homeTip: 'Line up 3 household objects: big, bigger (-er for 2), biggest (-est for 3).' },
        { id: 'expand',    name: 'Expanded noun phrases',      skill: 'Expanded noun phrases',     band: 'y4',     ukCode: 'DfE-Y4-W-ENP', aet: ['aet-learn'],branch: 'where',        homeTip: 'Add a “where / with” tail after a noun: “the fluffy cat ON the sofa” or “the tall boy WITH a blue hat”.' },
        { id: 'create',    name: 'Describe the scene',         skill: 'Independent describing',    band: 'y4',     ukCode: 'DfE-Y4-W-ENP', aet: ['aet-comm', 'aet-pfa'], branch: 'composition', homeTip: 'Look at a favourite photo or comic panel and let him invent one full descriptive sentence.' }
      ]
    },

    // Calculator Studio: one app, one ladder per chapter (version 2, Kas, 22 Dec 2026), the same way as My Body. The chapters can be
    // opened in any order. Power Keys is `optional`: hidden until a grown-up shows it (Parent Report, "Show or hide games").
    'maths/calculator.html': {
      title: 'Calculator Studio',
      emoji: '🧮',
      section: 'Maths',
      pathway: 'maths-number',
      kind: 'program',
      range: ['pre-ks', 'y8'],
      ukCode: 'KS3-M-Calc',
      aet: ['aet-indep', 'aet-pfa', 'aet-learn'],
      homeTip: 'Let him press the prices on a phone calculator while you shop.',
      summary: 'Learning to use a calculator and to check what it says: three chapters, and one extra chapter for later. Each chapter has its own ladder and its own line in this report.'
    },
    'maths/calculator/keys.html': {
      title: 'Calculator: keys & screen',
      emoji: '🧮',
      section: 'Maths',
      pathway: 'maths-number',
      kind: 'ladder',
      stageSource: 'maths/calculator/ch-keys.js',
      href: 'maths/calculator.html?ch=keys',
      appOf: 'maths/calculator.html',
      anyOrder: true,
      range: ['pre-ks', 'y1'],
      ukCode: 'PKS-M1',
      aet: ['aet-indep', 'aet-learn'],
      summary: 'Finding the keys, clearing the screen, rubbing out one slip and typing longer numbers. No sums (Pre-KS to Year 1).',
      stages: [
        { id: 'find', name: 'Find the key', skill: 'Finding the keys', band: 'pre-ks', ukCode: 'PKS-M1', aet: ['aet-learn'], branch: 'keys', homeTip: 'Say a number and let him find it on a calculator, a phone or the TV remote.' },
        { id: 'count', name: 'Count and press', skill: 'Counting', band: 'pre-ks', ukCode: 'PKS-M1', aet: ['aet-learn'], branch: 'keys', homeTip: 'Put out up to 5 snacks. He counts them and presses that number.' },
        { id: 'clear', name: 'Clear the screen', skill: 'Clearing the screen', band: 'eyfs', ukCode: 'EYFS-N1', aet: ['aet-indep'], branch: 'fixing', homeTip: 'Take turns: you press any number, he presses C to clear it.' },
        { id: 'rub', name: 'Fix one slip', skill: 'Fixing a slip', band: 'eyfs', ukCode: 'EYFS-N1', aet: ['aet-reg'], branch: 'fixing', homeTip: 'Make a slip on purpose on a phone and say calmly: “Oops, I can rub that out.”' },
        { id: 'digits', name: 'Bigger numbers', skill: 'Typing longer numbers', band: 'y1', ukCode: 'NCETM-1NPV-2', aet: ['aet-learn'], branch: 'keys', homeTip: 'Read out a door or bus number and let him press it, starting on the left.' }
      ]
    },
    'maths/calculator/sums.html': {
      title: 'Calculator: basic sums & sense',
      emoji: '🧮',
      section: 'Maths',
      pathway: 'maths-number',
      kind: 'ladder',
      stageSource: 'maths/calculator/ch-sums.js',
      href: 'maths/calculator.html?ch=sums',
      appOf: 'maths/calculator.html',
      anyOrder: true,
      range: ['y1', 'y4'],
      ukCode: 'DfE-Y3-M-Est',
      aet: ['aet-indep', 'aet-learn', 'aet-flex'],
      summary: 'Pressing + − × ÷ cleanly with the sum shown in dots, rows and cups, fixing a slip in a sum, saying about how many first, and spotting an answer that can’t be right (Years 1 to 4).',
      stages: [
        { id: 'add', name: 'Add with +', skill: 'Adding on a calculator', band: 'y1', ukCode: 'NCETM-1AS-2', aet: ['aet-learn'], branch: 'sums', homeTip: 'Put 2 spoons and 3 spoons together, then check it on a calculator: 2 + 3 =.' },
        { id: 'take', name: 'Take away with −', skill: 'Taking away on a calculator', band: 'y1', ukCode: 'NCETM-1AS-2', aet: ['aet-learn'], branch: 'sums', homeTip: 'Start with 5 grapes and eat 2. Press 5 − 2 = and see if the calculator agrees.' },
        { id: 'times', name: 'Rows with ×', skill: 'Multiplying on a calculator', band: 'y2', ukCode: 'DfE-Y2-M-Mult', aet: ['aet-learn'], branch: 'sums', homeTip: 'Look for rows: eggs in a box, windows, muffin trays. Press rows × how many in each.' },
        { id: 'share', name: 'Share with ÷', skill: 'Dividing on a calculator', band: 'y2', ukCode: 'DfE-Y2-M-Mult', aet: ['aet-learn'], branch: 'sums', homeTip: 'Share 12 pennies between 3 cups, then check it with 12 ÷ 3.' },
        { id: 'fix', name: 'Fix a slip in a sum', skill: 'Fixing a sum', band: 'y2', ukCode: 'DfE-Y2-M-Inv', aet: ['aet-reg'], branch: 'fixing', homeTip: 'Press 12 + 6 when you wanted 12 + 5. Can he put it right without starting again?' },
        { id: 'about', name: 'About how many?', skill: 'Estimating first', band: 'y3', ukCode: 'DfE-Y3-M-Est', aet: ['aet-learn'], branch: 'checking', homeTip: 'Before pressing, ask: “About how many? More than 50 or less than 50?”' },
        { id: 'slip', name: 'Can that be right?', skill: 'Spotting a wrong answer', band: 'y3', ukCode: 'DfE-Y3-M-Est', aet: ['aet-reg'], branch: 'checking', homeTip: 'Read out a silly total for the shopping (“£300 for milk?”) and let him tell you it can’t be right.' },
        { id: 'back', name: 'Check it backwards', skill: 'Checking with the opposite sum', band: 'y3', ukCode: 'DfE-Y3-M-Est', aet: ['aet-learn'], branch: 'checking', homeTip: 'After any sum, press the opposite one to see if you get back to the start.' },
        { id: 'head', name: 'Head or calculator?', skill: 'Choosing head or calculator', band: 'y4', ukCode: 'DfE-Y4-M-Est', aet: ['aet-pfa'], branch: 'checking', homeTip: 'Race: you use the calculator, he uses his head, for 10 + 10 and 100 + 5.' },
        { id: 'broken', name: 'Broken key', skill: 'Making numbers another way', band: 'y4', ukCode: 'DfE-Y4-M-Est', aet: ['aet-flex'], branch: 'sums', homeTip: 'Say “the 7 key is broken” and find another way to make 7 on the screen.' }
      ]
    },
    'maths/calculator/money.html': {
      title: 'Calculator: money & real life',
      emoji: '🧮',
      section: 'Maths',
      pathway: 'maths-number',
      kind: 'ladder',
      stageSource: 'maths/calculator/ch-money.js',
      href: 'maths/calculator.html?ch=money',
      appOf: 'maths/calculator.html',
      anyOrder: true,
      range: ['y4', 'y6'],
      ukCode: 'DfE-Y4-M-DecMoney',
      aet: ['aet-indep', 'aet-pfa'],
      summary: 'The dot key, reading 4.5 as £4.50 and typing 8p as 0.08, adding prices and working out change, rounding a long answer, and what a left-over means (Years 4 to 6).',
      stages: [
        { id: 'point', name: 'The dot key', skill: 'Decimals on a calculator', band: 'y4', ukCode: 'DfE-Y4-M-Dec', aet: ['aet-learn'], branch: 'money', homeTip: 'Find a dot on something at home: a 1.5 litre bottle, or 2.5 kg on the scales.' },
        { id: 'money', name: 'Money on the screen', skill: 'Reading money on the screen', band: 'y4', ukCode: 'DfE-Y4-M-DecMoney', aet: ['aet-indep'], branch: 'money', homeTip: 'Type a price from a receipt and ask how much it is: “4.5 on the screen, so…?”' },
        { id: 'shop', name: 'At the shop', skill: 'Shopping sums', band: 'y5', ukCode: 'DfE-Y5-M-Coin', aet: ['aet-indep'], branch: 'money', homeTip: 'In a shop, let him add two or three prices on a phone before you pay.' },
        { id: 'round', name: 'Too many digits', skill: 'Rounding money', band: 'y5', ukCode: 'DfE-Y5-M-Rem', aet: ['aet-pfa'], branch: 'sense', homeTip: 'Share a £10 takeaway between 3 on a calculator and decide what each person pays.' },
        { id: 'left', name: 'What’s left over?', skill: 'Left-over parts', band: 'y6', ukCode: 'DfE-Y5-M-Rem', aet: ['aet-pfa'], branch: 'sense', homeTip: 'Ask real ones: “9 of us and 4 in a car. How many cars?” The .25 people need a car too.' }
      ]
    },
    'maths/calculator/power.html': {
      title: 'Calculator: power keys (extra)',
      emoji: '🧮',
      section: 'Maths',
      pathway: 'maths-number',
      kind: 'ladder',
      stageSource: 'maths/calculator/ch-power.js',
      href: 'maths/calculator.html?ch=power',
      appOf: 'maths/calculator.html',
      optional: true,
      range: ['y6', 'y8'],
      ukCode: 'KS3-M-Calc',
      aet: ['aet-learn', 'aet-pfa'],
      summary: 'Extra, hidden until you turn it on: below zero, why two calculators can give two answers, brackets, squares and roots, and percentages with × (Years 6 to 8).',
      stages: [
        { id: 'zero', name: 'Below zero', skill: 'Numbers below zero', band: 'y6', ukCode: 'DfE-Y6-M-Neg', aet: ['aet-learn'], branch: 'further', homeTip: 'Look at the freezer or a winter weather forecast: what does the little − mean?' },
        { id: 'order', name: 'The 2 + 3 × 4 test', skill: 'Testing a calculator', band: 'y6', ukCode: 'DfE-Y6-M-Order', aet: ['aet-flex'], branch: 'further', homeTip: 'Press 2 + 3 × 4 = on two calculators at home. Do they say 14 or 20?' },
        { id: 'brackets', name: 'Brackets ( )', skill: 'Brackets', band: 'y7', ukCode: 'KS3-M-Order', aet: ['aet-learn'], branch: 'further', homeTip: 'Turn a phone calculator sideways and find the ( and ) keys together.' },
        { id: 'squares', name: 'Squares and roots', skill: 'Squares and square roots', band: 'y7', ukCode: 'KS3-M-Powers', aet: ['aet-learn'], branch: 'further', homeTip: 'Build a square from Lego or tiles: 4 rows of 4. Then press 4 and x².' },
        { id: 'percent', name: 'Percentages safely', skill: 'Percentages', band: 'y8', ukCode: 'KS3-M-Percent', aet: ['aet-pfa'], branch: 'further', homeTip: 'Spot a “20% off” sign and work it out together: the price × 0.2 is the money off.' }
      ]
    },

    'maths/patterns.html': {
      title: 'Patterns',
      emoji: '🧩',
      section: 'Maths',
      pathway: 'maths-measure-data',
      kind: 'ladder',
      stageSource: 'maths/patterns/stages.js',
      range: ['eyfs', 'y3'],
      ukCode: 'DfE-Y2-M-Pat',
      aet: ['aet-flex', 'aet-learn'],
      nextChapter: 'Sequences & Rules (Year 4–9)',
      summary: 'Repeating, size, tile, growing, turning, mirror and number patterns in 16 stages, each mixing trains, necklaces, tiles, blocks and machines; then what is missing, the wrong one, the bit that repeats, far along and number machines (EYFS–Y3 + cognitive flexibility).',
      stages: [
        { id: 'copy', name: 'Copy the pattern', skill: 'Copying patterns', band: 'eyfs', ukCode: 'EYFS-NP1', aet: ['aet-learn'], branch: 'repeat', homeTip: 'Make a short line of two kinds of toys (car, block, car, block) and ask him to make one the same.' },
        { id: 'next', name: 'What comes next?', skill: 'What comes next', band: 'eyfs', ukCode: 'EYFS-NP1', aet: ['aet-learn'], branch: 'repeat', homeTip: 'Line up spoons and forks in turn and stop: what comes next?' },
        { id: 'carry', name: 'Carry on the pattern', skill: 'Carrying on patterns', band: 'eyfs', ukCode: 'EYFS-NP1', aet: ['aet-learn'], branch: 'repeat', homeTip: 'Start a bead or Lego pattern and let him carry it on to the end.' },
        { id: 'three', name: 'Bits of three', skill: 'Bits of three', band: 'y1', ukCode: 'DfE-Y1-M-Pat', aet: ['aet-learn'], branch: 'repeat', encompasses: ['next', 'carry'], homeTip: 'Clap, clap, stamp. Clap, clap, stamp. Can he carry on the sound pattern?' },
        { id: 'size', name: 'Small and big', skill: 'Size patterns', band: 'y1', ukCode: 'DfE-Y1-M-Pat', aet: ['aet-learn'], branch: 'size', homeTip: 'Line up cups or toys small, big, small, big, or order three towers from shortest to tallest.' },
        { id: 'tiles', name: 'Across and down', skill: 'Tile patterns', band: 'y1', ukCode: 'DfE-Y1-M-Pat', aet: ['aet-learn', 'aet-flex'], branch: 'tiles', homeTip: 'Look for patterns on floor tiles, brick walls or a chessboard: what repeats across, and down?' },
        { id: 'long', name: 'Bits of four and five', skill: 'Longer patterns', band: 'y2', ukCode: 'DfE-Y2-M-Pat', aet: ['aet-learn'], branch: 'repeat', encompasses: ['three'], homeTip: 'Make a longer pattern (red, red, blue, blue) and stop half-way through a bit.' },
        { id: 'count', name: 'Counting patterns', skill: 'Counting patterns', band: 'y2', ukCode: 'DfE-Y2-M-Pat', aet: ['aet-learn'], branch: 'number', homeTip: 'Count in 2s on the stairs, or in 10s with coins, and stop: what number comes next?' },
        { id: 'grow', name: 'Growing patterns', skill: 'Growing patterns', band: 'y2', ukCode: 'DfE-Y2-M-Pat', aet: ['aet-learn'], branch: 'grow', homeTip: 'Build towers of 1, 2 and 3 blocks: how big is the next one?' },
        { id: 'turns', name: 'Turns and flips', skill: 'Turns and flips', band: 'y2', ukCode: 'DfE-Y2-M-Pat', aet: ['aet-flex'], branch: 'turns', homeTip: 'Turn a toy a quarter turn at a time: where will it point next?' },
        { id: 'mirror', name: 'Mirror pictures', skill: 'Mirror pictures', band: 'y2', ukCode: 'DfE-Y2-M-Pat', aet: ['aet-flex'], branch: 'turns', homeTip: 'Fold a painted paper in half to make a mirror picture, or finish half a face drawn by you.' },
        { id: 'missing', name: 'What is missing?', skill: 'Finding what is missing', band: 'y2', ukCode: 'DfE-Y2-M-Pat', aet: ['aet-learn'], branch: 'detective', homeTip: 'Make a pattern, hide one piece while he looks away, and ask what is missing.' },
        { id: 'wrong', name: 'Spot the wrong one', skill: 'Spotting the wrong one', band: 'y2', ukCode: 'DfE-Y2-M-Pat', aet: ['aet-learn'], branch: 'detective', homeTip: 'Make a pattern with one piece wrong and ask him to find and fix it.' },
        { id: 'repeat', name: 'Which bit repeats?', skill: 'Finding the bit that repeats', band: 'y2', ukCode: 'DfE-Y2-M-Pat', aet: ['aet-learn', 'aet-flex'], branch: 'repeat', homeTip: 'Point to a pattern on clothes or wallpaper: which bit repeats? Make the same pattern with other things.' },
        { id: 'far', name: 'Far along the pattern', skill: 'Far along a pattern', band: 'y3', ukCode: 'DfE-Y3-M-Seq', aet: ['aet-learn'], branch: 'grow', homeTip: 'Red, blue, red, blue: what colour is the 10th one? Check by making it.' },
        { id: 'machine', name: 'Number machines', skill: 'Number machines', band: 'y3', ukCode: 'DfE-Y3-M-Seq', aet: ['aet-learn', 'aet-flex'], branch: 'number', homeTip: 'Play "I am a machine": he says a number, you add 2 and say it back. Can he guess your rule?' },
      ]
    },

    'maths/tally-charts.html': {
      title: 'Tallies and Bar Charts',
      emoji: '📊',
      section: 'Maths',
      pathway: 'maths-measure-data',
      kind: 'ladder',
      stageSource: 'maths/tally-charts.html',
      range: ['y2', 'y3'],
      ukCode: 'DfE-Y2-M-Stat',
      aet: ['aet-learn', 'aet-pfa'],
      nextChapter: 'Line Graphs & Statistics (Year 4–9)',
      summary: 'Tallying pictures, gates of five, drawing and reading bar charts, then adding and comparing from them: "how many altogether", "how many more" and "how many fewer" (DfE Y2–Y3 Statistics).',
      stages: [
        { id: 'chart',  name: 'Count and chart',  skill: 'Making tallies',     band: 'y2', ukCode: 'DfE-Y2-M-Stat', aet: ['aet-learn'], branch: 'tally',     homeTip: 'Make a tally of something you can see: red and blue cars going past, or spoons and forks in the drawer.' },
        { id: 'fewest', name: 'The fewest',       skill: 'Comparing bars',     band: 'y2', ukCode: 'DfE-Y2-M-Stat', aet: ['aet-learn'], branch: 'compare',   homeTip: 'Line up two or three piles of toys and ask which pile has the fewest, then check by counting.' },
        { id: 'fives',  name: 'Gates of five',    skill: 'Making tallies',     band: 'y2', ukCode: 'DfE-Y2-M-Stat', aet: ['aet-learn'], branch: 'tally', encompasses: ['chart'], homeTip: 'Tally up to 12 or 15 things and count the gates in fives: 5, 10, then the ones.' },
        { id: 'twist',  name: 'Turn it round',    skill: 'Reading bar charts', band: 'y2', ukCode: 'DfE-Y2-M-Stat', aet: ['aet-learn', 'aet-flex'], branch: 'reading', homeTip: 'Draw a quick bar chart of three things and ask him to make the tally chart that matches it.' },
        { id: 'four',   name: 'Four kinds',       skill: 'Making tallies',     band: 'y2', ukCode: 'DfE-Y2-M-Stat', aet: ['aet-learn'], branch: 'tally', encompasses: ['fives'], homeTip: 'Sort a bag of mixed things into four groups and tally each one.' },
        { id: 'pair',   name: 'Altogether',       skill: 'Adding from charts', band: 'y2', ukCode: 'DfE-Y2-M-Stat', aet: ['aet-learn', 'aet-pfa'], branch: 'adding', homeTip: 'Ask how many of two kinds there are altogether, using a chart you made together.' },
        { id: 'more',   name: 'How many more?',   skill: 'Comparing bars',     band: 'y3', ukCode: 'DfE-Y3-M-Stat', aet: ['aet-learn', 'aet-pfa'], branch: 'difference', homeTip: 'Compare two piles: "How many more cars than buses?" Count up from the smaller number.' },
        { id: 'fewer',  name: 'How many fewer?',  skill: 'Comparing bars',     band: 'y3', ukCode: 'DfE-Y3-M-Stat', aet: ['aet-learn', 'aet-pfa'], branch: 'difference', encompasses: ['more'], homeTip: 'Ask the same the other way: "How many fewer buses than cars?" It is the same difference.' }
      ]
    },

    'reading/reading-detective.html': {
      title: 'Reading Detective',
      emoji: '🔍',
      section: 'Reading',
      pathway: 'english-reading',
      kind: 'comprehension',
      storySource: 'reading/stories.js',
      range: ['y1', 'y4'],
      ukCode: 'DfE-Y3-R-Ev',
      aet: ['aet-social', 'aet-comm', 'aet-pfa'],
      nextChapter: 'Inference & Text Evidence (Year 4–6)',
      summary: '100 short stories practising literal retrieval, story order, how/why questions, characters’ feelings and tapping the sentence that proves the answer.'
    },

    'story-time/story.html': {
      title: 'Story Time',
      emoji: '📺',
      section: 'Story Time',
      pathway: 'english-reading',
      kind: 'comprehension',
      storiesDir: 'story-time/stories',
      range: ['eyfs', 'y4'],
      ukCode: 'DfE-Y1-R-Ret',
      aet: ['aet-comm', 'aet-social'],
      feedsInto: ['reading/reading-detective.html'],
      nextChapter: 'Reading Detective (Year 1–4)',
      summary: 'Listen to illustrated stories, revisit clues and answer questions about people, events, places and reasons.'
    },

    'school/crayons-quit.html': {
      title: 'The Day the Crayons Quit',
      emoji: '🖍️',
      section: 'School Work',
      pathway: 'english-reading',
      kind: 'comprehension',
      range: ['y1', 'y3'],
      ukCode: 'DfE-Y2-R-Inf',
      aet: ['aet-social', 'aet-comm'],
      summary: 'Class book comprehension: finding facts, problems and fixes, feelings and who said it.'
    },

    'school/crayons-made-friends.html': {
      title: 'The Day the Crayons Made Friends',
      emoji: '🤝',
      section: 'School Work',
      pathway: 'english-reading',
      kind: 'comprehension',
      range: ['y1', 'y3'],
      ukCode: 'DfE-Y2-R-Inf',
      aet: ['aet-social', 'aet-comm'],
      summary: 'Class book comprehension: finding facts, problems and fixes, feelings and putting it together.'
    },

    'science/planets.html': {
      title: 'Solar System Explorer',
      emoji: '🪐',
      section: 'Science',
      pathway: 'science',
      kind: 'deck',
      deckSource: 'science/planets-data.js',
      deckTotal: 10,
      range: ['eyfs', 'y3'],
      ukCode: 'DfE-S-Space',
      aet: ['aet-learn'],
      nextChapter: 'Forces, Materials & States of Matter (Year 3–6)',
      homeTip: 'Spot the Moon at dusk or line up 8 balls/fruits on the table in order from the Sun (Mercury to Neptune).',
      summary: 'Standalone spaced-repetition explorer for the Sun, Moon and eight planets: free exploration plus calm recall of names, order from the Sun, and key features.'
    },

    // My Body: one app, one ladder per chapter (Kas, 21 Dec 2026). The page is science/human-body.html; each
    // chapter is its own activity, science/human-body/<chapter>.html, opened as science/human-body.html?ch=<chapter>.
    // The chapters have no prereqs: the app's route (science/human-body/route.js, on kit/route.js) opens them, a school year at a time.
    'science/human-body.html': {
      title: 'My Body',
      emoji: '🧍',
      section: 'Science',
      pathway: 'science',
      kind: 'program',
      range: ['eyfs', 'y9'],
      ukCode: 'DfE-Y1-S-Body',
      aet: ['aet-learn'],
      homeTip: 'Name body parts in the bath or while dressing: “Arm in the sleeve. Where is your elbow?”',
      summary: 'One program from Reception to Year 9. “Carry on” follows one route in school-year order across the chapters; a grown-up can choose one topic to work on from the Grown-ups button. Each chapter has its own ladder and its own line in this report.'
    },
    'science/human-body/outside.html': {
      title: 'My Body: the outside of my body',
      emoji: '🧍',
      section: 'Science',
      pathway: 'science',
      kind: 'ladder',
      stageSource: 'science/human-body/ch-outside.js',
      href: 'science/human-body.html?ch=outside',
      appOf: 'science/human-body.html',
      range: ['eyfs', 'y2'],
      ukCode: 'DfE-Y1-S-Body',
      aet: ['aet-learn', 'aet-comm'],
      summary: 'Pointing to, naming and labelling the parts of the body (big parts, face, hands, feet, back), the five senses, left and right, and mending a paper person from its pieces. Reception to Year 2.',
      stages: [
        { id: 'big',       name: 'Big parts',             skill: 'Body parts',              band: 'eyfs', ukCode: 'EYFS-S-Body',    aet: ['aet-comm'],    homeTip: 'In the bath, say “touch your tummy”, then let him say one for you to do.' },
        { id: 'face',      name: 'My face',               skill: 'Parts of the face',       band: 'eyfs', ukCode: 'EYFS-S-Body',    aet: ['aet-comm'],    homeTip: 'In the mirror, touch your nose together.' },
        { id: 'name',      name: 'What is it called?',    skill: 'Naming body parts',       band: 'eyfs', ukCode: 'EYFS-S-Body',    aet: ['aet-comm'],    homeTip: 'In a family photo, find everybody’s nose.' },
        { id: 'useit',     name: 'What my body can do',   skill: 'What body parts do',      band: 'eyfs', ukCode: 'EYFS-S-Body',    aet: ['aet-comm'],    homeTip: 'Ask “What do you kick with?” while you play.' },
        { id: 'more',      name: 'Parts that bend',       skill: 'Body parts',              band: 'y1',   ukCode: 'DfE-Y1-S-Body',  aet: ['aet-comm'],    homeTip: 'Walk with stiff legs together, then with knees that bend. Which is easier?' },
        { id: 'handsfeet', name: 'My hands',              skill: 'Parts of the hand',       band: 'y1',   ukCode: 'DfE-Y1-S-Body',  aet: ['aet-comm'],    homeTip: 'Try to pick up a sock without using your thumbs.' },
        { id: 'feet',      name: 'My feet',               skill: 'Parts of the foot',       band: 'y1',   ukCode: 'DfE-Y1-S-Body',  aet: ['aet-comm'],    homeTip: 'Make wet footprints on the floor and find the heel.' },
        { id: 'label',     name: 'Label the body',        skill: 'Labelling the body',      band: 'y1',   ukCode: 'DfE-Y1-S-Body',  aet: ['aet-learn'],   homeTip: 'Draw round him on a big sheet of paper and write the names on it together.' },
        { id: 'senses',    name: 'I see and I hear',      skill: 'Senses',                  band: 'y1',   ukCode: 'DfE-Y1-S-Sense', aet: ['aet-sensory'], homeTip: 'Shut your eyes together and say what you hear.' },
        { id: 'smelltaste', name: 'I smell and I taste',  skill: 'Senses',                  band: 'y1',   ukCode: 'DfE-Y1-S-Sense', aet: ['aet-sensory'], homeTip: 'Smell four things in the kitchen together. He doesn’t have to taste any.' },
        { id: 'skin',      name: 'I feel with my skin',   skill: 'Senses',                  band: 'y1',   ukCode: 'DfE-Y1-S-Sense', aet: ['aet-sensory'], homeTip: 'Put a few things to feel in a bag. He chooses, and he can stop.' },
        { id: 'scenes',    name: 'Which sense?',          skill: 'Senses',                  band: 'y1',   ukCode: 'DfE-Y1-S-Sense', aet: ['aet-sensory'], homeTip: 'When something happens (a doorbell, a smell of toast), ask “Which part told you?”' },
        { id: 'back',      name: 'Front and back',        skill: 'Body parts',              band: 'y2',   ukCode: 'DfE-Y1-S-Body',  aet: ['aet-learn'],   homeTip: 'Use two mirrors, or a photo, to see your own backs. Which parts can you only see that way?' },
        { id: 'sides',     name: 'Left and right',        skill: 'Left and right',          band: 'y2',   ukCode: 'DfE-Y1-S-Body',  aet: ['aet-flex'],    homeTip: 'Stand side by side (not facing him) and raise your left hand together.' },
        { id: 'missing',   name: 'Mend the paper person', skill: 'How the body fits together', band: 'y2', ukCode: 'DfE-Y1-S-Body', aet: ['aet-learn'],   homeTip: 'Cut a paper person into pieces and put it together again. Ask where each piece goes.' }
      ]
    },
    'science/human-body/growing.html': {
      title: 'My Body: growing up',
      emoji: '🌱',
      section: 'Science',
      pathway: 'science',
      kind: 'ladder',
      stageSource: 'science/human-body/ch-growing.js',
      href: 'science/human-body.html?ch=growing',
      appOf: 'science/human-body.html',
      range: ['y2', 'y5'],
      ukCode: 'DfE-Y2-S-Grow',
      aet: ['aet-learn'],
      summary: 'One person grows from a baby to an adult; what a baby, a toddler, a child and an adult can do, and who comes first; the six stages of a life; how fast people grow, from marks on a door frame; how the body changes as it grows and grows old (no puberty).',
      stages: [
        { id: 'grow',    name: 'Babies grow up',        skill: 'Growing up',                     band: 'y2', ukCode: 'DfE-Y2-S-Grow', aet: ['aet-learn'], homeTip: 'Put three photos of him in order: a baby, a toddler, and now.' },
        { id: 'order',   name: 'From baby to adult',    skill: 'Growing up in order',            band: 'y2', ukCode: 'DfE-Y2-S-Grow', aet: ['aet-flex'],  homeTip: 'Ask who in the family drinks milk, reads, and drives a car.' },
        { id: 'stages',  name: 'The stages of life',    skill: 'The stages of a human life',     band: 'y5', ukCode: 'DfE-Y5-S-Age',  aet: ['aet-learn'], homeTip: 'Name the stage for people you know: a baby, a toddler, a child, a teenager, an adult, an older adult.' },
        { id: 'fast',    name: 'How fast do I grow?',    skill: 'How fast people grow',           band: 'y5', ukCode: 'DfE-Y5-S-Age',  aet: ['aet-learn'], homeTip: 'Mark his height on a door frame, and put the date by it.' },
        { id: 'changes', name: 'How the body changes',  skill: 'How the body changes with age', band: 'y5', ukCode: 'DfE-Y5-S-Age',  aet: ['aet-learn'], homeTip: 'Look at photos of one grown-up as a child and now. Ask what changed, and what stayed the same.' }
      ]
    },

    'science/human-body/care.html': {
      title: 'My Body: keeping my body well',
      emoji: '🧼',
      section: 'Science',
      pathway: 'science',
      kind: 'ladder',
      stageSource: 'science/human-body/ch-care.js',
      href: 'science/human-body.html?ch=care',
      appOf: 'science/human-body.html',
      range: ['eyfs', 'y6'],
      ukCode: 'EYFS-S-Care',
      aet: ['aet-indep', 'aet-learn'],
      summary: 'The basics of looking after my body: washing hands step by step and when to do it, and what being thirsty, hungry and tired is telling me; then what everybody needs, the jobs food does, how moving makes me strong, how germs travel and stop, and what my body does asleep; the Sun, and enough of each food; then what weeks of moving, food and sleep do over time, and medicines, smoke, vapes and alcohol (a grown-up can leave that last one out in the app). Reception to Year 6.',
      stages: [
        { id: 'cleanhands', name: 'Clean hands',    skill: 'Washing hands',      band: 'eyfs', ukCode: 'EYFS-S-Care', aet: ['aet-indep'], homeTip: 'Wash hands side by side, and let him choose the soap.' },
        { id: 'foodwater',  name: 'Food and water', skill: 'What my body needs', band: 'eyfs', ukCode: 'EYFS-S-Care', aet: ['aet-indep'], homeTip: 'When he drinks, say “You were thirsty.”' },
        { id: 'needs', name: 'What my body needs', skill: 'Water, food and air', band: 'y2', ukCode: 'DfE-Y2-S-Needs', aet: ['aet-learn'], homeTip: 'Pack a bag for a walk together. Ask “Do we need it, or do we like it?”' },
        { id: 'foodjobs', name: 'Different foods, different jobs', skill: 'What food does in my body', band: 'y2', ukCode: 'DfE-Y2-S-Healthy', aet: ['aet-learn'], homeTip: 'Look at a meal and ask “What job does this do?” Never ask him to eat it.' },
        { id: 'moving', name: 'Moving makes me strong', skill: 'Exercise, heart and breathing', band: 'y2', ukCode: 'DfE-Y2-S-Healthy', aet: ['aet-sensory'], homeTip: 'Have a kitchen dance, then feel your hearts.' },
        { id: 'germs', name: 'Germs', skill: 'How germs move, and what stops them', band: 'y2', ukCode: 'DfE-Y2-S-Healthy', aet: ['aet-indep'], homeTip: 'Wash hands together before you eat. One good wash is enough.' },
        { id: 'sleep', name: 'Sleep', skill: 'What my body does while I sleep', band: 'y2', ukCode: 'DfE-Y2-S-Healthy', aet: ['aet-indep'], homeTip: 'Dim the light a while before bed. If he can’t sleep, resting quietly helps too.' },
        { id: 'suncare', name: 'Sun and my eyes and skin', skill: 'Protecting eyes and skin from the Sun', band: 'y3', ukCode: 'DfE-Y3-S-Light', aet: ['aet-indep'], homeTip: 'Before a sunny walk, let him choose: hat, long sleeves or sun cream. If he hates the feel of cream, long sleeves work too.' },
        { id: 'plate', name: 'Enough of each food', skill: 'Nutrition: different foods in the right amounts', band: 'y3', ukCode: 'DfE-Y3-S-Nutrition', aet: ['aet-learn'], homeTip: 'Look at a meal in a book or a shop and ask which jar each food fills. Some people eat only a few foods. Please don’t use this lesson to ask him to eat more.' },
        { id: 'weeks', name: 'Weeks of moving', skill: 'What exercise does over time', band: 'y6', ukCode: 'DfE-Y6-S-Life', aet: ['aet-learn'], homeTip: 'Pick one kind of moving he likes, and do it together most days for a few weeks.' },
        { id: 'habits', name: 'Food and sleep over time', skill: 'What food and sleep do over time', band: 'y6', ukCode: 'DfE-Y6-S-Life', aet: ['aet-indep'], homeTip: 'Talk about how you both feel after a good sleep. If he sleeps badly, say “One bad night is fine. Resting helps too.”' },
        { id: 'medicines', name: 'Medicines and things that harm', skill: 'What drugs do to the body', band: 'y6', ukCode: 'DfE-Y6-S-Life', aet: ['aet-indep'], homeTip: 'Show him where medicines are kept, and who gives them. If he takes medicine himself, tell him it helps him.' },
      ]
    },
    'science/human-body/teeth.html': {
      title: 'My Body: my teeth',
      emoji: '🦷',
      section: 'Science',
      pathway: 'science',
      kind: 'ladder',
      stageSource: 'science/human-body/ch-teeth.js',
      href: 'science/human-body.html?ch=teeth',
      appOf: 'science/human-body.html',
      range: ['y1', 'y4'],
      ukCode: 'DfE-Y4-S-Teeth',
      aet: ['aet-learn', 'aet-comm'],
      summary: 'The parts of the mouth, then the four kinds of teeth (incisors, canines, premolars, molars), what each kind does, which teeth suit which food, the teeth of meat-eaters and plant-eaters, and how brushing keeps teeth strong. Year 1 to Year 4.',
      stages: [
        { id: 'mouth',   name: 'Inside my mouth',              skill: 'Parts of the mouth',        band: 'y1', ukCode: 'DfE-Y1-S-Body',  aet: ['aet-comm'],  homeTip: 'In a mirror, point to your lips, teeth, tongue and gums and name each one.' },
        { id: 'kinds',   name: 'Kinds of teeth',               skill: 'Kinds of teeth',            band: 'y4', ukCode: 'DfE-Y4-S-Teeth', aet: ['aet-learn'], homeTip: 'In a mirror, find the flat front teeth (incisors) and the pointed ones (canines).' },
        { id: 'jobs',    name: 'What teeth do',                skill: 'What teeth do',             band: 'y4', ukCode: 'DfE-Y4-S-Teeth', aet: ['aet-learn'], homeTip: 'At a meal, name the teeth you use: “I bite with my incisors, I chew with my molars.”' },
        { id: 'food',    name: 'Which teeth for this food?',   skill: 'Which teeth for this food', band: 'y4', ukCode: 'DfE-Y4-S-Teeth', aet: ['aet-learn'], homeTip: 'Bite an apple slowly together: which teeth bite, and which teeth chew?' },
        { id: 'animals', name: 'Meat-eaters and plant-eaters', skill: 'Animal teeth',              band: 'y4', ukCode: 'DfE-Y4-S-Teeth', aet: ['aet-flex'],  homeTip: 'Look at a picture of a dog’s or cat’s teeth and find the long pointed canines.' },
        { id: 'brush',   name: 'Keep my teeth strong',         skill: 'Looking after teeth',       band: 'y4', ukCode: 'DfE-Y4-S-Teeth', aet: ['aet-indep'], homeTip: 'Brush together, and let him brush along the gums, where the sticky film grows. If brushing feels horrible, a softer brush or a milder toothpaste can help.' }
      ]
    },
    'science/human-body/food.html': {
      title: 'My Body: the food’s journey',
      emoji: '🍎',
      section: 'Science',
      pathway: 'science',
      kind: 'ladder',
      stageSource: 'science/human-body/ch-food.js',
      href: 'science/human-body.html?ch=food',
      appOf: 'science/human-body.html',
      range: ['y4', 'y8'],
      ukCode: 'DfE-Y4-S-Digest',
      aet: ['aet-learn'],
      summary: 'Where food goes in and how it leaves the body, the journey from the mouth to the large intestine, where each organ sits, and what each one does to the food, then KS3: big and small molecules, enzymes, villi and the blood, gut bacteria, and explaining digestion. Year 4 to Year 8.',
      stages: [
        { id: 'inout',    name: 'In and out',                          skill: 'The food’s journey',             band: 'y4', ukCode: 'DfE-Y4-S-Digest', aet: ['aet-learn'], homeTip: 'After a meal, ask: “Where did the food go in? Where is it now?” and point to the tummy.' },
        { id: 'journey',  name: 'The food’s journey',                  skill: 'The food’s journey',             band: 'y4', ukCode: 'DfE-Y4-S-Digest', aet: ['aet-learn'], homeTip: 'Trace the journey on his body with a finger: mouth, down the food pipe, stomach, intestines.' },
        { id: 'place',    name: 'Put the parts in place',              skill: 'Where the organs are',           band: 'y4', ukCode: 'DfE-Y4-S-Digest', aet: ['aet-learn'], homeTip: 'Ask him to point to where his stomach is on his own body (under the ribs, a little to the left).' },
        { id: 'jobs',     name: 'What each part does',                 skill: 'What each part does',            band: 'y4', ukCode: 'DfE-Y4-S-Digest', aet: ['aet-learn'], homeTip: 'Name one part and ask for its one job: “The stomach…?” “Churns the food.” Chew a bite together and say “Smaller bits!”' },
        { id: 'gameGap', name: 'Game: Fill the gap', skill: 'What each part does', band: 'y4', ukCode: 'DfE-Y4-S-Digest', aet: ['aet-comm'], homeTip: 'Say “My … churns my food” and offer a silly answer: he puts you right.' },
        { id: 'order',    name: 'The whole journey in order',           skill: 'The food’s journey',             band: 'y4', ukCode: 'DfE-Y4-S-Digest', aet: ['aet-learn'], homeTip: 'Write the parts on cards and lay them out in order from the mouth.' },
        { id: 'gameFeed', name: 'Game: Feed the body', skill: 'The food’s journey', band: 'y4', ukCode: 'DfE-Y4-S-Digest', aet: ['aet-learn'], homeTip: 'At a snack, ask which teeth he is using, then where the food goes next.' },
        { id: 'broken',   name: 'Big molecules, small molecules',      skill: 'Digesting food',                 band: 'y7', ukCode: 'KS3-S-Digest',    aet: ['aet-learn'], homeTip: 'Use a chain of beads: the whole chain is starch, one bead is a sugar. Digestion breaks the chain.' },
        { id: 'enzymes',  name: 'Enzymes',                             skill: 'Enzymes',                        band: 'y7', ukCode: 'KS3-S-Digest',    aet: ['aet-learn'], homeTip: 'Cut a bead chain with scissors: the scissors are the enzyme, and they are not used up.' },
        { id: 'blood',    name: 'Into the blood',                      skill: 'Into the blood',                 band: 'y8', ukCode: 'KS3-S-Absorb',    aet: ['aet-learn'], homeTip: 'Compare a flat towel and a towel with loops: the loops are like villi, with much more surface.' },
        { id: 'bacteria', name: 'The large intestine and gut bacteria', skill: 'Gut bacteria',                  band: 'y8', ukCode: 'KS3-S-Absorb',    aet: ['aet-learn'], homeTip: 'Explain plainly that tiny helpful living things (bacteria) live in everyone’s large intestine.' },
        { id: 'explain',  name: 'Explain digestion',                   skill: 'Explaining digestion',           band: 'y8', ukCode: 'KS3-S-Digest',    aet: ['aet-comm'],  homeTip: 'Ask one “why” question at a time: “Why is the small intestine so long?” and wait.' }
      ]
    },
    'science/human-body/bones.html': {
      title: 'My Body: my bones',
      emoji: '🦴',
      section: 'Science',
      pathway: 'science',
      kind: 'ladder',
      stageSource: 'science/human-body/ch-bones.js',
      href: 'science/human-body.html?ch=bones',
      appOf: 'science/human-body.html',
      range: ['y3', 'y7'],
      ukCode: 'DfE-Y3-S-Skel',
      aet: ['aet-learn'],
      summary: 'What bones do (hold me up, protect soft parts), building the skeleton with plain names, joints that bend, animals with and without bones, a mixed-up body game, then KS3: the science names, the four jobs of the skeleton and kinds of joint.',
      stages: [
        { id: 'jobs', name: 'What if I had no bones?', skill: 'What bones do', band: 'y3', ukCode: 'DfE-Y3-S-Skel', aet: ['aet-learn'], homeTip: 'Put up an umbrella together and look for the hard rods that hold the cloth up.' },
        { id: 'feel', name: 'Bones protect me', skill: 'Bones that protect', band: 'y3', ukCode: 'DfE-Y3-S-Skel', aet: ['aet-sensory'], homeTip: 'When he puts on a helmet, say “This helps your skull look after your brain.”' },
        { id: 'build', name: 'Build my skeleton', skill: 'Where the bones are', band: 'y3', ukCode: 'DfE-Y3-S-Skel', aet: ['aet-learn'], homeTip: 'Draw a body outline and let him draw the skull, ribs and thigh bones in their places.' },
        { id: 'joints', name: 'Joints', skill: 'Joints', band: 'y3', ukCode: 'DfE-Y3-S-Skel', aet: ['aet-sensory'], homeTip: 'Open and shut a door together and look at the hinge. Then bend your knees and elbows.' },
        { id: 'animals', name: 'Bones inside, outside or none', skill: 'Animal skeletons',           band: 'y3', ukCode: 'DfE-Y3-S-Skel', aet: ['aet-flex'],    homeTip: 'With animal pictures, sort them: bones inside, a hard shell outside, or no bones.' },
        { id: 'gameMixed', name: 'Game: Mixed-up body', skill: 'Where the bones are', band: 'y3', ukCode: 'DfE-Y3-S-Skel', aet: ['aet-flex'], homeTip: 'Draw a skeleton with one bone in a silly place, and let him tell you where it should go.' },
        { id: 'science', name: 'The science names',          skill: 'Science names of the bones', band: 'y7', ukCode: 'KS3-S-Skel',    aet: ['aet-learn'],   homeTip: 'Pair each plain name with its science name on cards: thigh bone and femur.' },
        { id: 'blood',   name: 'Bones make blood',           skill: 'The four jobs of the skeleton', band: 'y7', ukCode: 'KS3-S-Skel', aet: ['aet-comm'],    homeTip: 'Ask him to say the four jobs of the skeleton in his own words, one at a time.' },
        { id: 'jointKinds', name: 'Kinds of joint',          skill: 'Kinds of joint',             band: 'y7', ukCode: 'KS3-S-Skel',    aet: ['aet-sensory'], homeTip: 'Move your shoulder round in a circle together, then bend your elbow: one goes round, one only bends like a door.' }
      ]
    },
    'science/human-body/muscles.html': {
      title: 'My Body: my muscles',
      emoji: '💪',
      section: 'Science',
      pathway: 'science',
      kind: 'ladder',
      stageSource: 'science/human-body/ch-muscles.js',
      href: 'science/human-body.html?ch=muscles',
      appOf: 'science/human-body.html',
      range: ['y3', 'y7'],
      ukCode: 'DfE-Y3-S-Skel',
      aet: ['aet-learn'],
      summary: 'How muscles move bones (tap the biceps and the arm bends), pulling and tendons, what each big muscle moves, the brain’s messages to the muscles, muscles that work by themselves, then KS3: antagonistic pairs, the arm as a lever and measuring force.',
      stages: [
        { id: 'move',   name: 'Muscles move bones',              skill: 'Muscles',                  band: 'y3', ukCode: 'DfE-Y3-S-Skel', aet: ['aet-sensory'], homeTip: 'Hold his upper arm gently while he bends it slowly: feel the biceps get shorter and fatter.' },
        { id: 'pull',   name: 'Muscles pull',                    skill: 'How muscles work',         band: 'y3', ukCode: 'DfE-Y3-S-Skel', aet: ['aet-learn'],   homeTip: 'Feel the tendon at the back of the ankle together: it joins the calf muscle to the heel bone.' },
        { id: 'label', name: 'My big muscles', skill: 'Where the big muscles are', band: 'y3', ukCode: 'DfE-Y3-S-Skel', aet: ['aet-sensory'], homeTip: 'Stand on tiptoes together and feel the calf muscle get hard.' },
        { id: 'brain', name: 'My brain tells my muscles', skill: 'The brain and the muscles', band: 'y3', ukCode: 'DfE-Y3-S-Skel', aet: ['aet-learn'], homeTip: 'Say “Brain, tell my hand to wave!” and wave together.' },
        { id: 'byself', name: 'Muscles that work by themselves', skill: 'Muscles inside the body',  band: 'y4', ukCode: 'DfE-Y3-S-Skel', aet: ['aet-learn'],   homeTip: 'Feel the heartbeat in the wrist or chest together: a muscle working without being told.' },
        { id: 'pairs',  name: 'Muscle pairs',                    skill: 'Antagonistic muscles',     band: 'y7', ukCode: 'KS3-S-Muscle',  aet: ['aet-learn'],   homeTip: 'Bend and straighten the arm slowly with a hand on the biceps, then on the triceps.' },
        { id: 'levers', name: 'Joints and levers',               skill: 'Muscles and levers',       band: 'y7', ukCode: 'KS3-S-Muscle',  aet: ['aet-comm'],    homeTip: 'Lift a cup together and name the pivot (elbow), the effort (biceps) and the load (cup).' }
      ]
    },

    'science/human-body/heart.html': {
      title: 'My Body: my heart and blood',
      emoji: '🫀',
      section: 'Science',
      pathway: 'science',
      kind: 'ladder',
      stageSource: 'science/human-body/ch-heart.js',
      href: 'science/human-body.html?ch=heart',
      appOf: 'science/human-body.html',
      range: ['y6', 'y8'],
      ukCode: 'DfE-Y6-S-Circ',
      aet: ['aet-learn'],
      summary: 'Where the heart is and what it does, the arteries and veins (red and blue in pictures; real blood is always red), what the blood carries, the blood going round, the pulse, a fill-the-gaps game, one bite of food followed from the plate to a toe, then KS3: what blood is made of, the four chambers and valves, and the two loops.',
      stages: [
        { id: 'myheart', name: 'My heart',              skill: 'The heart',                          band: 'y6', ukCode: 'DfE-Y6-S-Circ', aet: ['aet-sensory'], homeTip: 'Put his hand flat on the left of his chest, then on yours: feel the heart beating.' },
        { id: 'vessels', name: 'Tubes for my blood',      skill: 'The circulatory system',             band: 'y6', ukCode: 'DfE-Y6-S-Circ', aet: ['aet-learn'],   homeTip: 'Look at the blue lines on the inside of a wrist together: those are veins. Real blood is red.' },
        { id: 'carries', name: 'What my blood carries', skill: 'What the heart, blood vessels and blood do', band: 'y6', ukCode: 'DfE-Y6-S-Circ', aet: ['aet-learn'], homeTip: 'Ask one at a time: “What does the blood carry?” “Oxygen, food and water.”' },
        { id: 'journey', name: 'Round and round',       skill: 'The blood’s journey',                band: 'y6', ukCode: 'DfE-Y6-S-Circ', aet: ['aet-learn'],   homeTip: 'Draw a loop together: heart, arteries, body, veins, back to the heart.' },
        { id: 'pulse',   name: 'My pulse',              skill: 'The pulse',                          band: 'y6', ukCode: 'DfE-Y6-S-Circ', aet: ['aet-sensory'], homeTip: 'Find the pulse on the inside of his wrist with two fingers, before and after jumping 20 times.' },
        { id: 'gameFill', name: 'Game: Fill the two gaps', skill: 'How the parts of the body work together', band: 'y6', ukCode: 'DfE-Y6-S-Circ', aet: ['aet-flex'], homeTip: 'Say a sentence with a gap and let him finish it: “My heart pumps blood to my…”' },
        { id: 'platetotoe', name: 'From my plate to my toe', skill: 'How food and water travel in my body', band: 'y6', ukCode: 'DfE-Y6-S-Circ', aet: ['aet-learn'], homeTip: 'At a meal, follow one bite with a finger: mouth, stomach, small intestine, blood, toe.' },
        { id: 'blood',   name: 'What blood is made of', skill: 'Blood cells',                        band: 'y7', ukCode: 'KS3-S-Blood',   aet: ['aet-learn'],   homeTip: 'Name one part at a time and its job: red cells carry oxygen, white cells fight germs, platelets stop a cut bleeding.' },
        { id: 'inside',  name: 'Inside the heart',      skill: 'The heart’s chambers',               band: 'y8', ukCode: 'KS3-S-Blood',   aet: ['aet-learn'],   homeTip: 'Remind him that a picture of the heart faces you, so its right side is on your left.' },
        { id: 'tubes',   name: 'The heart’s tubes and valves', skill: 'The heart’s blood vessels and valves', band: 'y8', ukCode: 'KS3-S-Blood', aet: ['aet-learn'], homeTip: 'Trace the path with a finger: body, vena cava, heart, pulmonary artery, lungs, pulmonary vein, heart, aorta, body.' },
        { id: 'loops',   name: 'Two loops',             skill: 'The double circulation',             band: 'y8', ukCode: 'KS3-S-Blood',   aet: ['aet-comm'],    homeTip: 'Ask him to tell you the two loops: right side to the lungs, left side to the body.' }
      ]
    },

    'science/human-body/breathing.html': {
      title: 'My Body: breathing',
      emoji: '🌬️',
      section: 'Science',
      pathway: 'science',
      kind: 'ladder',
      stageSource: 'science/human-body/ch-breathing.js',
      href: 'science/human-body.html?ch=breathing',
      appOf: 'science/human-body.html',
      range: ['y2', 'y8'],
      ukCode: 'DfE-Y2-S-Needs',
      aet: ['aet-learn'],
      summary: 'Breathing in and out: the lungs get bigger and smaller, all day and all night; the air going down the windpipe to the lungs; then KS3: the bronchi and diaphragm, how the chest moves to breathe in and out, the air sacs swapping oxygen and carbon dioxide, exercise and asthma, and the bell-jar model.',
      stages: [
        { id: 'air',      name: 'You breathe air',         skill: 'Breathing',               band: 'y2', ukCode: 'DfE-Y2-S-Needs', aet: ['aet-sensory'], homeTip: 'Breathe in slowly together with a hand on the chest: feel it get bigger.' },
        { id: 'airway',   name: 'Where the air goes',      skill: 'The air’s journey',       band: 'y6', ukCode: 'DfE-Y6-S-Circ',  aet: ['aet-learn'],   homeTip: 'Trace the path on his body with one finger: nose, down the neck (windpipe), into the chest (lungs).' },
        { id: 'label',    name: 'The parts for breathing', skill: 'The gas exchange system', band: 'y7', ukCode: 'KS3-S-Gas',      aet: ['aet-learn'],   homeTip: 'Name one part at a time: windpipe, bronchi, lungs, diaphragm.' },
        { id: 'how',      name: 'Breathing in and out',    skill: 'How breathing works',     band: 'y7', ukCode: 'KS3-S-Gas',      aet: ['aet-sensory'], homeTip: 'Hands on the lowest ribs together: breathe in and feel them move up and out.' },
        { id: 'gas',      name: 'Swapping gases',          skill: 'Gas exchange',            band: 'y7', ukCode: 'KS3-S-Gas',      aet: ['aet-learn'],   homeTip: 'Ask: “Which gas goes into the blood?” “Oxygen.” “Which comes out?” “Carbon dioxide.”' },
        { id: 'exercise', name: 'Exercise and asthma',     skill: 'Exercise and asthma',     band: 'y8', ukCode: 'KS3-S-Gas',      aet: ['aet-learn'],   homeTip: 'Count breaths in one minute sitting, then after jumping: more breaths, because the muscles need more oxygen.' },
        { id: 'model',    name: 'The bell-jar model',      skill: 'A model of breathing',    band: 'y8', ukCode: 'KS3-S-Gas',      aet: ['aet-comm'],    homeTip: 'Ask what each part of the model is like: jar = chest, balloons = lungs, sheet = diaphragm.' },
        { id: 'check',    name: 'Breathing: check',        skill: 'Breathing: everything',   band: 'y8', ukCode: 'KS3-S-Gas',      aet: ['aet-comm'],    homeTip: 'Let him explain breathing in to you, in his own words, from the diaphragm to the air coming in.' }
      ]
    },

    'science/human-body/senses.html': {
      title: 'My Body: seeing and hearing',
      emoji: '👁️',
      section: 'Science',
      pathway: 'science',
      kind: 'ladder',
      stageSource: 'science/human-body/ch-senses.js',
      href: 'science/human-body.html?ch=senses',
      appOf: 'science/human-body.html',
      range: ['y3', 'y8'],
      ukCode: 'DfE-Y3-S-Light',
      aet: ['aet-learn'],
      summary: 'The parts of the eye you can see, the message from the eye to the brain, how sound gets into the ear, two games, how light bounces off things into the eye, the pupil in bright and dim light, a game about every part, then KS3: inside the eye (cornea, lens, retina, optic nerve), inside the ear (eardrum, ear bones, cochlea) and hearing ranges.',
      stages: [
        { id: 'myeye',     name: 'My eye',                    skill: 'The eye',                        band: 'y3', ukCode: 'DfE-Y3-S-Light', aet: ['aet-sensory'], homeTip: 'Look at each other’s eyes in a mirror and name the pupil and the iris.' },
        { id: 'eyebrain', name: 'My eye and my brain', skill: 'The eye and the brain', band: 'y3', ukCode: 'DfE-Y3-S-Light', aet: ['aet-learn'], homeTip: 'Hold up an object and ask: “What does your brain tell you it is?”' },
        { id: 'gameBrain', name: 'Game: Be the brain', skill: 'The brain and the muscles', band: 'y3', ukCode: 'DfE-Y3-S-Skel', aet: ['aet-flex'], homeTip: 'Take turns to be the brain: one says “Wave!” and the other one moves.' },
        { id: 'light', name: 'No light, no seeing', skill: 'Light and seeing', band: 'y3', ukCode: 'DfE-Y3-S-Light', aet: ['aet-learn'], homeTip: 'Turn the lamp down together at bedtime, and use a torch to find a favourite toy. Let him hold the torch.' },
        { id: 'hear',      name: 'How I hear',                skill: 'How we hear',                    band: 'y4', ukCode: 'DfE-Y4-S-Sound', aet: ['aet-sensory'], homeTip: 'Twang a ruler on a table edge together: see it vibrate and hear the sound.' },
        { id: 'gameWho', name: 'Game: Who am I?', skill: 'Bones, muscles, teeth and food', band: 'y4', ukCode: 'DfE-Y3-S-Skel', aet: ['aet-comm'], homeTip: 'Play it at home: give one clue at a time about a part of the body.' },
        { id: 'see',       name: 'How I see',                 skill: 'How we see',                     band: 'y6', ukCode: 'DfE-Y6-S-Light', aet: ['aet-learn'],   homeTip: 'Shine a torch on a toy in a dark room: the light bounces off the toy into your eyes.' },
        { id: 'pupil',     name: 'Bright and dim',            skill: 'The pupil',                      band: 'y6', ukCode: 'DfE-Y6-S-Light', aet: ['aet-sensory'], homeTip: 'In a mirror, look at the pupils in a dim room, then turn the light on: they get smaller.' },
        { id: 'gameWhoAll', name: 'Game: Who am I? (all of me)', skill: 'All the parts of the body', band: 'y6', ukCode: 'DfE-Y6-S-Circ', aet: ['aet-comm'], homeTip: 'Give one clue at a time about any part of the body, and let him have a turn at giving the clues.' },
        { id: 'eyeInside', name: 'Inside the eye',            skill: 'The parts of the eye',           band: 'y8', ukCode: 'KS3-S-EyeEar',   aet: ['aet-learn'],   homeTip: 'Ask him to tell you the light’s path: cornea, pupil, lens, retina.' },
        { id: 'earInside', name: 'Inside the ear',            skill: 'The parts of the ear',           band: 'y8', ukCode: 'KS3-S-EyeEar',   aet: ['aet-learn'],   homeTip: 'Ask him to tell you the sound’s path: outer ear, ear canal, eardrum, ear bones, cochlea.' },
        { id: 'range',     name: 'High and low sounds',       skill: 'Auditory range',                 band: 'y8', ukCode: 'KS3-S-EyeEar',   aet: ['aet-learn'],   homeTip: 'Hum a low note and a high note together, and say which has the higher pitch.' },
        { id: 'check',     name: 'Seeing and hearing: check', skill: 'Seeing and hearing: everything', band: 'y8', ukCode: 'KS3-S-EyeEar',   aet: ['aet-comm'],    homeTip: 'Let him explain how you see a ball, in his own words, from the lamp to the brain.' }
      ]
    },

    'science/human-body/cells.html': {
      title: 'My Body: cells',
      emoji: '🔬',
      section: 'Science',
      pathway: 'science',
      kind: 'ladder',
      stageSource: 'science/human-body/ch-cells.js',
      href: 'science/human-body.html?ch=cells',
      appOf: 'science/human-body.html',
      range: ['y7', 'y8'],
      ukCode: 'KS3-S-Cells',
      aet: ['aet-learn'],
      summary: 'The body is made of tiny cells; the parts of a human cell and their jobs; special cells (red blood, nerve, muscle, ciliated); cells to tissues to organs to systems to a person; aerobic and anaerobic respiration.',
      stages: [
        { id: 'tiny',    name: 'Made of cells',            skill: 'Cells',                              band: 'y7', ukCode: 'KS3-S-Cells', aet: ['aet-learn'], homeTip: 'If you have a magnifying glass, look at the skin on the back of a hand: the cells are still too small to see.' },
        { id: 'parts',   name: 'The parts of a cell',      skill: 'The parts of a cell',                band: 'y7', ukCode: 'KS3-S-Cells', aet: ['aet-learn'], homeTip: 'Draw a cell together and label it: cell membrane, cytoplasm, nucleus, mitochondria.' },
        { id: 'jobs',    name: 'What the parts do',        skill: 'What the parts of a cell do',        band: 'y7', ukCode: 'KS3-S-Cells', aet: ['aet-learn'], homeTip: 'Ask one at a time: “What does the nucleus do?” “It controls the cell.”' },
        { id: 'special', name: 'Special cells',            skill: 'Specialised cells',                  band: 'y7', ukCode: 'KS3-S-Cells', aet: ['aet-learn'], homeTip: 'Ask why a nerve cell is long: it reaches far to carry messages.' },
        { id: 'levels',  name: 'From cells to a person',   skill: 'Cells, tissues, organs and systems', band: 'y7', ukCode: 'KS3-S-Cells', aet: ['aet-comm'],  homeTip: 'Say the ladder together, smallest first: cell, tissue, organ, organ system, organism.' },
        { id: 'respire', name: 'Respiration',              skill: 'Respiration',                        band: 'y8', ukCode: 'KS3-S-Resp',  aet: ['aet-learn'], homeTip: 'Say the word summary together: glucose plus oxygen gives carbon dioxide plus water, and energy.' },
        { id: 'check',   name: 'Cells: check',             skill: 'Cells: everything',                  band: 'y8', ukCode: 'KS3-S-Resp',  aet: ['aet-comm'],  homeTip: 'Let him explain what a cell is, in his own words, from the membrane to the mitochondria.' }
      ]
    },

    'science/human-body/body.html': {
      title: 'My Body: the whole body',
      emoji: '🧩',
      section: 'Science',
      pathway: 'science',
      kind: 'ladder',
      stageSource: 'science/human-body/ch-body.js',
      href: 'science/human-body.html?ch=body',
      appOf: 'science/human-body.html',
      range: ['y7', 'y9'],
      ukCode: 'KS3-S-Cells',
      aet: ['aet-learn'],
      summary: 'Which organ system each part belongs to, how the systems work together to bring food and oxygen to every cell, and a check across the whole body.',
      stages: [
        { id: 'systems',  name: 'Organ systems',            skill: 'Organ systems',                 band: 'y7', ukCode: 'KS3-S-Cells', aet: ['aet-learn'], homeTip: 'Name one organ at a time and ask which system it is part of: the stomach, the lungs, the heart.' },
        { id: 'together', name: 'Systems working together', skill: 'How the systems work together', band: 'y8', ukCode: 'KS3-S-Resp',  aet: ['aet-comm'],  homeTip: 'Ask how a sandwich ends up giving his leg muscles energy: digestion, blood, respiration.' },
        { id: 'check',    name: 'The whole body: check',    skill: 'The whole body',                band: 'y9', ukCode: 'KS3-S-Resp',  aet: ['aet-comm'],  homeTip: 'Let him explain one system to you in his own words.' }
      ]
    },

    // Living Earth: one app, one ladder per topic, like My Body (Kas, 23 Dec 2026). The topics have no prereqs: the
    // app's route (science/living-earth/topics.js, on kit/route.js) opens them, a school year at a time.
    'science/living-earth.html': {
      title: 'Living Earth',
      emoji: '🌍',
      section: 'Science',
      pathway: 'science',
      kind: 'program',
      range: ['eyfs', 'y6'],
      ukCode: 'EYFS-S-Seasons',
      aet: ['aet-learn', 'aet-comm'],
      homeTip: 'Look out of the window together and say one short sentence about the weather.',
      summary: 'One program from Reception to Year 6. “Carry on” follows one route in school-year order across nine topics; a grown-up can choose one topic to work on, or where to start, from the Grown-ups button. Each topic has its own ladder and its own line in this report.'
    },
    'science/living-earth/weather.html': {
      title: 'Living Earth: the weather',
      emoji: '🌦️',
      section: 'Science',
      pathway: 'science',
      kind: 'ladder',
      stageSource: 'science/living-earth/ch-weather.js',
      href: 'science/living-earth.html?ch=weather',
      appOf: 'science/living-earth.html',
      range: ['eyfs', 'y2'],
      ukCode: 'EYFS-S-Seasons',
      aet: ['aet-learn', 'aet-comm'],
      summary: 'Finding, making and naming the weather, hot and cold, fog, rainbows and storms, then weather signs, a week of weather and measuring it. Reception to Year 2.',
      stages: [
        { id: 'sun-cloud-rain', name: 'Sun, cloud, rain',     skill: 'Finding the weather', band: 'eyfs', ukCode: 'EYFS-S-Seasons', aet: ['aet-learn'], homeTip: 'Look out of the window together and point to a cloud. Say one short sentence: “That is a cloud.”' },
        { id: 'wind-snow',      name: 'Wind and snow',        skill: 'Making the weather',  band: 'eyfs', ukCode: 'EYFS-S-Seasons', aet: ['aet-learn'], homeTip: 'On a windy day, find something the wind is moving, such as a tree or the washing.' },
        { id: 'weather-words',  name: 'What is the weather?', skill: 'Weather words',       band: 'eyfs', ukCode: 'EYFS-S-Seasons', aet: ['aet-comm'],  homeTip: 'Each morning ask “What is the weather?” and wait for one word: sunny, cloudy, rainy, windy or snowy.' },
        { id: 'hot-cold', name: 'Hot and cold', skill: 'Hot and cold', band: 'eyfs', ukCode: 'EYFS-S-Seasons', aet: ['aet-learn'], homeTip: 'Put an ice cube on a plate and look at it together every few minutes as it melts.' },
        { id: 'fog-rainbow-storm', name: 'Fog, rainbow and storm', skill: 'More weather', band: 'y1', ukCode: 'DfE-Y1-S-Seasons', aet: ['aet-learn'], homeTip: 'On a foggy morning, pick something he can usually see from the window and ask if he can see it now.' },
        { id: 'weather-signs', name: 'Weather signs', skill: 'Weather maps', band: 'y2', ukCode: 'DfE-KS1-G-Maps', aet: ['aet-comm'], homeTip: 'Make a weather key together with a sun for sunny and drops for rain.' },
        { id: 'weather-week', name: 'A week of weather', skill: 'Weather maps', band: 'y2', ukCode: 'DfE-KS1-G-Weather', aet: ['aet-learn'], homeTip: 'Draw the weather on a calendar each day and count the rainy days together.' },
        { id: 'measure-weather', name: 'Measure the weather', skill: 'Measuring the weather', band: 'y2', ukCode: 'DfE-KS1-G-Weather', aet: ['aet-comm'], homeTip: 'Read an indoor thermometer together in the morning and afternoon.' }
      ]
    },
    'science/living-earth/sky.html': {
      title: 'Living Earth: day, night and space',
      emoji: '🌙',
      section: 'Science',
      pathway: 'science',
      kind: 'ladder',
      stageSource: 'science/living-earth/ch-sky.js',
      href: 'science/living-earth.html?ch=sky',
      appOf: 'science/living-earth.html',
      range: ['eyfs', 'y5'],
      ukCode: 'EYFS-S-Seasons',
      aet: ['aet-learn'],
      summary: 'Day and night, then shadows and how they change through the day, then how the Earth turns, goes round the Sun and has the Moon going round it. Reception to Year 5.',
      stages: [
        { id: 'day-night', name: 'Day and night', skill: 'Day and night', band: 'eyfs', ukCode: 'EYFS-S-Seasons', aet: ['aet-learn'], homeTip: 'At bedtime look out of the window and say one short sentence: “It is dark. It is night.”' },
        { id: 'shadows', name: 'Shadows', skill: 'Shadows', band: 'y3', ukCode: 'DfE-Y3-S-Shadows', aet: ['aet-learn'], homeTip: 'Hold a book in front of a torch aimed at a wall and find its shadow.' },
        { id: 'shadow-day', name: 'Shadows through the day', skill: 'Shadows', band: 'y3', ukCode: 'DfE-Y3-S-ShadowSize', aet: ['aet-learn'], homeTip: 'Move a torch closer to a toy and watch its shadow change on the wall.' },
        { id: 'sun-earth-moon', name: 'Sun, Earth and Moon', skill: 'Earth and space', band: 'y5', ukCode: 'DfE-Y5-S-Bodies', aet: ['aet-learn'], homeTip: 'Use a beach ball, a pea and a grain of rice to talk about the Sun, the Earth and the Moon.' },
        { id: 'earth-turns', name: 'Why we have day and night', skill: 'Earth and space', band: 'y5', ukCode: 'DfE-Y5-S-DayNight', aet: ['aet-learn'], homeTip: 'Shine a torch on a ball in a dark room and turn the ball slowly.' },
        { id: 'sun-seems', name: 'The Sun seems to move', skill: 'Earth and space', band: 'y5', ukCode: 'DfE-Y5-S-DayNight', aet: ['aet-learn'], homeTip: 'On a bus or train, watch the trees seem to go past.' },
        { id: 'one-year', name: 'One day, one year', skill: 'Earth and space', band: 'y5', ukCode: 'DfE-Y5-S-Orbit', aet: ['aet-learn'], homeTip: 'Walk once round a chair for one year, and turn on the spot for one day.' },
        { id: 'moon-round', name: 'The Moon goes round the Earth', skill: 'Earth and space', band: 'y5', ukCode: 'DfE-Y5-S-Moon', aet: ['aet-learn'], homeTip: 'Look for the Moon in the day as well as at night.' }
      ]
    },
    'science/living-earth/seasons.html': {
      title: 'Living Earth: the seasons',
      emoji: '🍂',
      section: 'Science',
      pathway: 'science',
      kind: 'ladder',
      stageSource: 'science/living-earth/ch-seasons.js',
      href: 'science/living-earth.html?ch=seasons',
      appOf: 'science/living-earth.html',
      range: ['eyfs', 'y1'],
      ukCode: 'EYFS-S-Seasons',
      aet: ['aet-comm', 'aet-flex'],
      summary: 'The four seasons on one tree, their order, their weather, long and short days, and finding what is in the wrong season. Reception and Year 1.',
      stages: [
        { id: 'summer-winter', name: 'Summer and winter', skill: 'The seasons', band: 'eyfs', ukCode: 'EYFS-S-Seasons', aet: ['aet-comm'], homeTip: 'Look at a tree near home and say what is on it today: green leaves, or bare branches.' },
        { id: 'spring-autumn', name: 'Spring and autumn', skill: 'The seasons', band: 'y1', ukCode: 'DfE-Y1-S-Seasons', aet: ['aet-comm'], homeTip: 'Pick up a fallen leaf or look at some blossom and name the season.' },
        { id: 'round-year', name: 'Round the year', skill: 'The order of the seasons', band: 'y1', ukCode: 'DfE-Y1-S-Seasons', aet: ['aet-flex'], homeTip: 'Point to the seasons in order on a calendar and ask “What comes next?”' },
        { id: 'season-weather', name: 'Weather in each season', skill: 'The seasons', band: 'y1', ukCode: 'DfE-Y1-S-Seasons', aet: ['aet-learn'], homeTip: 'When it rains, say the season too: “It is winter and it is raining.”' },
        { id: 'long-short-days', name: 'Long days and short days', skill: 'Day and night', band: 'y1', ukCode: 'DfE-Y1-S-Seasons', aet: ['aet-learn'], homeTip: 'At the same time each evening, look outside and say whether it is light or dark.' },
        { id: 'season-fix', name: 'What is wrong?', skill: 'The seasons', band: 'y1', ukCode: 'DfE-Y1-S-Seasons', aet: ['aet-learn'], homeTip: 'Put a sun hat by the door on a cold day and let him tell you what is wrong.' }
      ]
    },
    'science/living-earth/land.html': {
      title: 'Living Earth: the land',
      emoji: '⛰️',
      section: 'Science',
      pathway: 'science',
      kind: 'ladder',
      stageSource: 'science/living-earth/ch-land.js',
      href: 'science/living-earth.html?ch=land',
      appOf: 'science/living-earth.html',
      range: ['y2', 'y2'],
      ukCode: 'DfE-KS1-G-Features',
      aet: ['aet-learn', 'aet-comm'],
      summary: 'Hills, mountains, valleys, forests, rivers, lakes, the sea and the coast: finding them, labelling them and looking at them from above. Year 2.',
      stages: [
        { id: 'land-words', name: 'High land and low land', skill: 'Land words', band: 'y2', ukCode: 'DfE-KS1-G-Features', aet: ['aet-learn'], homeTip: 'Make two hills with a blanket and point to the valley between them.' },
        { id: 'water-words', name: 'River, lake and sea', skill: 'Land words', band: 'y2', ukCode: 'DfE-KS1-G-Features', aet: ['aet-learn'], homeTip: 'Trace a river to the sea with a finger on a paper map.' },
        { id: 'coast', name: 'Where the land meets the sea', skill: 'Land words', band: 'y2', ukCode: 'DfE-KS1-G-Features', aet: ['aet-learn'], homeTip: 'Draw an island and run a finger round its coast.' },
        { id: 'label-land', name: 'Label the land', skill: 'Labelling the land', band: 'y2', ukCode: 'DfE-KS1-G-Features', aet: ['aet-comm'], homeTip: 'Draw a hill together and put its name underneath.' },
        { id: 'land-back', name: 'Put the land back', skill: 'Where things belong', band: 'y2', ukCode: 'DfE-KS1-G-Features', aet: ['aet-learn'], homeTip: 'Arrange cushions as mountains and add a scarf for a river between them.' },
        { id: 'from-above', name: 'From the side and from above', skill: 'Looking from above', band: 'y2', ukCode: 'DfE-KS1-G-Maps', aet: ['aet-flex'], homeTip: 'Look at a mug from the side and then from above. Draw its shape each time.' },
        { id: 'land-fix', name: 'Fix the label', skill: 'Labelling the land', band: 'y2', ukCode: 'DfE-KS1-G-Features', aet: ['aet-flex'], homeTip: 'Draw a tree and a hill, swap their labels and ask him to fix them.' }
      ]
    },
    'science/living-earth/places.html': {
      title: 'Living Earth: hot and cold places',
      emoji: '🌵',
      section: 'Science',
      pathway: 'science',
      kind: 'ladder',
      stageSource: 'science/living-earth/ch-places.js',
      href: 'science/living-earth.html?ch=places',
      appOf: 'science/living-earth.html',
      range: ['y2', 'y6'],
      ukCode: 'DfE-KS1-G-Weather',
      aet: ['aet-learn', 'aet-comm'],
      summary: 'The Equator and the Poles, hot lands and cold lands, then climate, climate zones and what grows where. Year 2 and Year 6.',
      stages: [
        { id: 'equator-poles', name: 'The Equator and the Poles', skill: 'Hot and cold places', band: 'y2', ukCode: 'DfE-KS1-G-Weather', aet: ['aet-learn'], homeTip: 'On a globe, trace the Equator and point to the two Poles.' },
        { id: 'hot-cold-lands', name: 'Hot lands and cold lands', skill: 'Hot and cold places', band: 'y2', ukCode: 'DfE-KS1-G-Weather', aet: ['aet-learn'], homeTip: 'Find a snowy place in a picture book and say whether it looks hot or cold.' },
        { id: 'weather-climate', name: 'Weather and climate', skill: 'Climate', band: 'y6', ukCode: 'DfE-KS2-G-Physical', aet: ['aet-learn'], homeTip: 'Say what the weather is like today, then what it is usually like here in winter.' },
        { id: 'climate-zones', name: 'Climate zones', skill: 'Climate', band: 'y6', ukCode: 'DfE-KS2-G-Physical', aet: ['aet-comm'], homeTip: 'Find the Equator on a map or globe and name a hot place near it.' },
        { id: 'what-grows-where', name: 'What grows where', skill: 'Climate', band: 'y6', ukCode: 'DfE-KS2-G-Physical', aet: ['aet-learn'], homeTip: 'Look at a cactus in a shop or a photo and talk about the water in its stem.' }
      ]
    },
    'science/living-earth/ground.html': {
      title: 'Living Earth: under my feet',
      emoji: '⛏️',
      section: 'Science',
      pathway: 'science',
      kind: 'ladder',
      stageSource: 'science/living-earth/ch-ground.js',
      href: 'science/living-earth.html?ch=ground',
      appOf: 'science/living-earth.html',
      range: ['y3', 'y3'],
      ukCode: 'DfE-Y3-S-Soil',
      aet: ['aet-learn', 'aet-flex'],
      summary: 'Digging down through soil to rock, comparing and testing rocks, and how a fossil is made. Year 3.',
      stages: [
        { id: 'dig-down', name: 'Dig down', skill: 'Under the ground', band: 'y3', ukCode: 'DfE-Y3-S-Soil', aet: ['aet-learn'], homeTip: 'Layer brown paper over grey paper and lift the soil to find the rock.' },
        { id: 'soil', name: 'What is soil made of?', skill: 'Under the ground', band: 'y3', ukCode: 'DfE-Y3-S-Soil', aet: ['aet-learn'], homeTip: 'Look at the soil in a plant pot together and spot a bit of leaf or stone.' },
        { id: 'four-rocks', name: 'Four rocks', skill: 'Rocks', band: 'y3', ukCode: 'DfE-Y3-S-Rocks', aet: ['aet-learn'], homeTip: 'Find two different stones in a wall and compare their colours.' },
        { id: 'test-rocks', name: 'Testing rocks', skill: 'Rocks', band: 'y3', ukCode: 'DfE-Y3-S-Rocks', aet: ['aet-learn'], homeTip: 'Drip water onto two paving stones and watch which dries first.' },
        { id: 'fossil-made', name: 'How a fossil is made', skill: 'Fossils', band: 'y3', ukCode: 'DfE-Y3-S-Fossils', aet: ['aet-learn'], homeTip: 'Press a leaf into modelling clay and lift it to see its print.' },
        { id: 'fossil-story', name: 'The fossil’s story', skill: 'Fossils', band: 'y3', ukCode: 'DfE-Y3-S-Fossils', aet: ['aet-flex'], homeTip: 'Draw a shell, a buried shell and a fossil together and put the pictures in order.' }
      ]
    },
    'science/living-earth/water.html': {
      title: 'Living Earth: water',
      emoji: '💧',
      section: 'Science',
      pathway: 'science',
      kind: 'ladder',
      stageSource: 'science/living-earth/ch-water.js',
      href: 'science/living-earth.html?ch=water',
      appOf: 'science/living-earth.html',
      range: ['y4', 'y4'],
      ukCode: 'DfE-Y4-S-Change',
      aet: ['aet-learn', 'aet-comm'],
      summary: 'Ice, water and vapour, solids, liquids and gases, melting and freezing, then the water cycle and its science names. Year 4.',
      stages: [
        { id: 'three-waters', name: 'Ice, water and vapour', skill: 'Ice, water and vapour', band: 'y4', ukCode: 'DfE-Y4-S-Change', aet: ['aet-learn'], homeTip: 'Put an ice cube on a plate and look at it again after an hour.' },
        { id: 'solid-liquid-gas', name: 'Solid, liquid, gas', skill: 'Solid, liquid, gas', band: 'y4', ukCode: 'DfE-Y4-S-States', aet: ['aet-learn'], homeTip: 'At the table, find one thing that pours and one thing that keeps its shape.' },
        { id: 'melt-freeze', name: 'Melting and freezing', skill: 'Melting and freezing', band: 'y4', ukCode: 'DfE-Y4-S-Change', aet: ['aet-learn'], homeTip: 'Fill an ice tray together, freeze it, then watch one cube melt.' },
        { id: 'drying-up', name: 'Drying up', skill: 'The water cycle', band: 'y4', ukCode: 'DfE-Y4-S-WaterCycle', aet: ['aet-learn'], homeTip: 'Draw round a puddle with chalk and see how it shrinks in the sun.' },
        { id: 'drops-on-glass', name: 'Drops on a cold glass', skill: 'The water cycle', band: 'y4', ukCode: 'DfE-Y4-S-WaterCycle', aet: ['aet-learn'], homeTip: 'Take a cold drink out of the fridge and wait for drops on the outside.' },
        { id: 'drop-journey', name: 'The drop’s journey', skill: 'The water cycle', band: 'y4', ukCode: 'DfE-Y4-S-WaterCycle', aet: ['aet-learn'], homeTip: 'When it rains, ask where the water goes next.' },
        { id: 'water-names', name: 'The science names', skill: 'The water cycle', band: 'y4', ukCode: 'DfE-Y4-S-WaterCycle', aet: ['aet-comm'], homeTip: 'Say “evaporation” when washing dries and “condensation” when a cold window has drops on it.' }
      ]
    },
    'science/living-earth/rivers.html': {
      title: 'Living Earth: rivers',
      emoji: '🏞️',
      section: 'Science',
      pathway: 'science',
      kind: 'ladder',
      stageSource: 'science/living-earth/ch-rivers.js',
      href: 'science/living-earth.html?ch=rivers',
      appOf: 'science/living-earth.html',
      range: ['y4', 'y5'],
      ukCode: 'DfE-KS2-G-Physical',
      aet: ['aet-learn', 'aet-comm'],
      summary: 'A river from its source to the sea and its parts, then how ice and water wear the land away and make waterfalls, bends and floods. Year 4 and Year 5.',
      stages: [
        { id: 'river-start', name: 'From start to sea', skill: 'Rivers', band: 'y4', ukCode: 'DfE-KS2-G-Physical', aet: ['aet-learn'], homeTip: 'On a map, trace a river from the hills to the sea with a finger.' },
        { id: 'river-parts', name: 'Parts of a river', skill: 'Rivers', band: 'y4', ukCode: 'DfE-KS2-G-Physical', aet: ['aet-comm'], homeTip: 'By a stream or river, point to the bank and the water.' },
        { id: 'weathering', name: 'Ice breaks rock', skill: 'How rivers change the land', band: 'y5', ukCode: 'DfE-KS2-G-Physical', aet: ['aet-learn'], homeTip: 'Fill a plastic tub to the line with water, freeze it, and see how the ice comes up higher.' },
        { id: 'erosion', name: 'The river carries the bits', skill: 'How rivers change the land', band: 'y5', ukCode: 'DfE-KS2-G-Physical', aet: ['aet-learn'], homeTip: 'Pour water down a pile of sand and see where the sand ends up.' },
        { id: 'waterfall', name: 'How a waterfall is made', skill: 'How rivers change the land', band: 'y5', ukCode: 'DfE-KS2-G-Physical', aet: ['aet-learn'], homeTip: 'Look at a photo of a waterfall and find the rock at the top.' },
        { id: 'meander', name: 'Bends in a river', skill: 'How rivers change the land', band: 'y5', ukCode: 'DfE-KS2-G-Physical', aet: ['aet-learn'], homeTip: 'Find a river on a map and trace its bends with a finger.' },
        { id: 'flood', name: 'When a river floods', skill: 'How rivers change the land', band: 'y5', ukCode: 'DfE-KS2-G-Physical', aet: ['aet-learn'], homeTip: 'After heavy rain, look at a river from a safe place and see how high it is.' },
        { id: 'river-story', name: 'The river’s whole story', skill: 'How rivers change the land', band: 'y5', ukCode: 'DfE-KS2-G-Physical', aet: ['aet-learn'], homeTip: 'Tell the story of a river together, from the hills to the sea.' }
      ]
    },
    'science/living-earth/earth.html': {
      title: 'Living Earth: inside the Earth',
      emoji: '🌋',
      section: 'Science',
      pathway: 'science',
      kind: 'ladder',
      stageSource: 'science/living-earth/ch-earth.js',
      href: 'science/living-earth.html?ch=earth',
      appOf: 'science/living-earth.html',
      range: ['y6', 'y6'],
      ukCode: 'DfE-KS2-G-Physical',
      aet: ['aet-comm', 'aet-learn'],
      summary: 'The layers of the Earth, its plates, how mountains are made, volcanoes and earthquakes, and where they happen. Year 6.',
      stages: [
        { id: 'inside-earth', name: 'Inside the Earth', skill: 'Inside the Earth', band: 'y6', ukCode: 'DfE-KS2-G-Physical', aet: ['aet-comm'], homeTip: 'Cut a peach or an avocado in half and talk about the thin skin, the thick middle and the stone.' },
        { id: 'layers-made-of', name: 'What the layers are made of', skill: 'Inside the Earth', band: 'y6', ukCode: 'DfE-KS2-G-Physical', aet: ['aet-learn'], homeTip: 'Sort things in the kitchen into solid and liquid.' },
        { id: 'plates', name: 'The Earth’s plates', skill: 'Inside the Earth', band: 'y6', ukCode: 'DfE-KS2-G-Physical', aet: ['aet-learn'], homeTip: 'When you cut fingernails, say that the Earth’s plates move about that slowly.' },
        { id: 'fold-mountains', name: 'Making mountains', skill: 'Inside the Earth', band: 'y6', ukCode: 'DfE-KS2-G-Physical', aet: ['aet-learn'], homeTip: 'Push the two ends of a towel together on a table and watch it fold up.' },
        { id: 'volcano-inside', name: 'Inside a volcano', skill: 'Volcanoes and earthquakes', band: 'y6', ukCode: 'DfE-KS2-G-Physical', aet: ['aet-comm'], homeTip: 'Draw a volcano together and name the magma, the vent, the crater and the lava.' },
        { id: 'eruption', name: 'A volcano erupts', skill: 'Volcanoes and earthquakes', band: 'y6', ukCode: 'DfE-KS2-G-Physical', aet: ['aet-learn'], homeTip: 'Tell the story of an eruption in three steps: it rises, it comes out, it cools.' },
        { id: 'earthquakes', name: 'Earthquakes', skill: 'Volcanoes and earthquakes', band: 'y6', ukCode: 'DfE-KS2-G-Physical', aet: ['aet-learn'], homeTip: 'Press your palms together hard and slide them until they slip.' },
        { id: 'where-they-are', name: 'Where earthquakes and volcanoes are', skill: 'Volcanoes and earthquakes', band: 'y6', ukCode: 'DfE-KS2-G-Physical', aet: ['aet-learn'], homeTip: 'Find the UK and Japan on a map or globe. Which one has more big earthquakes?' }
      ]
    },
    'geography/world-explorer.html': {
      title: 'World Explorer',
      emoji: '🌍',
      section: 'Geography',
      pathway: 'geography',
      kind: 'deck',
      deckSource: 'geography/world-data.js',
      deckTotal: 19,
      range: ['eyfs', 'y3'],
      ukCode: 'DfE-G-World',
      aet: ['aet-learn', 'aet-pfa'],
      nextChapter: 'Maps, Climate, Rivers & Settlements (Year 2–6)',
      homeTip: 'Look at a globe or map together when a country comes up on TV, football or food labels, and point to its continent first.',
      summary: 'Standalone interactive atlas and spaced-repetition explorer covering the 7 continents, 12 key countries and their flags.'
    },

    'maths/place-value.html': {
      title: 'Place Value & Bar Models',
      emoji: '🧱',
      section: 'Maths',
      pathway: 'maths-number',
      kind: 'ladder',
      stageSource: 'maths/place-value-data.js',
      studio: true,
      range: ['y2', 'y4'],
      aet: ['aet-learn', 'aet-pfa'],
      prereqs: [{ activity: 'maths/addition.html', minStage: 6, label: 'Addition Stage 6' }],
      feedsInto: [],
      nextChapter: 'Multiplication & Division Arrays (Year 2–4)',
      summary: 'Interactive Base-10 blocks and Singapore bar models bridging Year 2 tens-and-ones (NCETM 2NPV-1) to Year 4 hundreds, partitioning and missing-part equations (NCETM 3NPV-2, 4AS-1).',
      stages: [
        { id: 'read-tens',   name: 'Read tens and ones',       skill: 'Place value: tens and ones', band: 'y2', ukCode: 'NCETM-2NPV-1', aet: ['aet-learn'], branch: 'tens-ones',  homeTip: 'Bundle 10 spoons or Lego bricks together so he sees 24 as two full tens and four loose ones.' },
        { id: 'build-tens',  name: 'Build with Base-10',       skill: 'Building tens and ones',     band: 'y2', ukCode: 'NCETM-2NPV-1', aet: ['aet-learn'], branch: 'tens-ones',  homeTip: 'Ask him to build numbers like 36 or 52 using tens rods first, then ones.' },
        { id: 'compare-100', name: 'Compare 2-digit numbers',  skill: 'Comparing to 100',           band: 'y2', ukCode: 'NCETM-2NPV-2', aet: ['aet-flex'],  branch: 'compare-pv', homeTip: 'Compare house or bus numbers by checking the tens digit first before the ones.' },
        { id: 'hundreds',    name: 'Hundreds, tens and ones',  skill: 'Place value: to 1000',       band: 'y3', ukCode: 'NCETM-3NPV-2', aet: ['aet-learn'], branch: 'hundreds',   homeTip: 'Talk about 3-digit numbers like 245 as 200 + 40 + 5 (expanded form).' },
        { id: 'bar-whole',   name: 'Bar models: find whole',   skill: 'Bar models: combining',      band: 'y3', ukCode: 'NCETM-3AS-1',  aet: ['aet-learn'], branch: 'bar-models', homeTip: 'Sketch two bars joined side by side to show how two parts combine into one total.' },
        { id: 'bar-missing', name: 'Bar models: missing part', skill: 'Bar models: missing part',   band: 'y4', ukCode: 'NCETM-4AS-1',  aet: ['aet-learn', 'aet-pfa'], branch: 'bar-models', homeTip: 'When a whole bar and one part are known, trace the gap together to find the missing part.' }
      ]
    },

    'maths/uk-coins.html': {
      title: 'UK Coins & Shopping',
      emoji: '🪙',
      section: 'Maths',
      pathway: 'maths-measure-data',
      kind: 'ladder',
      stageSource: ['maths/coins-data.js', 'maths/uk-coins/trip-data.js'],
      range: ['eyfs', 'y6'],
      aet: ['aet-indep', 'aet-pfa'],
      feedsInto: [],
      nextChapter: 'Timetables & Measures (Year 4–6)',
      summary: 'British money for real life: knowing coins, notes and the bank card, having enough, paying with the next pound, a basket, a budget, better buys, and money you can’t see: the bank, cards, PINs, phones and buying online. Coin sums (counting, exact money, change, money off) are a side path that never holds him back.',
      stages: [
        // the main path: nothing on it needs a sum (Kas, 22 Dec 2026)
        { id: 'match-coin', name: 'Put the coin in its place', skill: 'Matching coins', band: 'eyfs', ukCode: 'EYFS-M-Coin', aet: ['aet-indep'], branch: 'coin-id', can: 'put each coin back in its own place', homeTip: 'Trace round real coins on paper, then let him put each coin back on its own outline.' },
        { id: 'spot-coin', name: 'Find the coin', skill: 'Recognising UK coins', band: 'eyfs', ukCode: 'EYFS-M-Coin', aet: ['aet-indep'], branch: 'coin-id', can: 'find the coin you ask for', homeTip: 'Put three real coins on the table and ask: “Can you find the 10p?” Swap one coin each time.' },
        { id: 'sort-coin', name: 'Sort the coins', skill: 'Sorting coins', band: 'eyfs', ukCode: 'EYFS-M-Coin', aet: ['aet-indep'], branch: 'coin-id', can: 'sort coins by colour and shape', homeTip: 'Tip out a purse and sort it into bowls: copper, silver and gold-edged. Then sort again by round or with corners.' },
        { id: 'coin-worth', name: 'What is it worth?', skill: 'What coins are worth', band: 'y1', ukCode: 'DfE-Y1-M-Coin', aet: ['aet-indep'], branch: 'coin-value', can: 'say how many pennies a coin is worth', homeTip: 'Swap one 5p for five real pennies, back and forth, so he sees they are the same money.' },
        { id: 'which-more', name: 'Which is worth more?', skill: 'Comparing coins', band: 'y1', ukCode: 'DfE-Y1-M-Coin', aet: ['aet-indep'], branch: 'coin-value', can: 'choose the coin that is worth more', homeTip: 'Hold out a 2p and a 5p: “Which one buys more?” The smaller coin wins. Try 10p and 20p next.' },
        { id: 'coin-heads', name: 'Coins with no number', skill: 'Recognising UK coins', band: 'y1', ukCode: 'DfE-Y1-M-Coin', aet: ['aet-indep'], branch: 'coin-id', can: 'name a coin from the side with no number', homeTip: 'Play heads-up: put coins head side up and guess each one by colour, shape and size before turning it over.' },
        { id: 'meet-notes', name: 'Meet the notes', skill: 'Recognising UK notes', band: 'y1', ukCode: 'DfE-Y1-M-Coin', aet: ['aet-indep'], branch: 'coin-id', can: 'name the £5, £10, £20 and £50 notes', homeTip: 'Show him a real £5 and £10 note. Look at the colour, the size and the number.' },
        { id: 'meet-card', name: 'Meet the bank card', skill: 'Using a bank card', band: 'y1', ukCode: 'DfE-Y1-M-Coin', aet: ['aet-indep', 'aet-pfa'], branch: 'coin-card', can: 'tap a bank card and see if it has paid', homeTip: 'Let him tap your card at the till, then look for “Approved” on the screen together.' },
        { id: 'whole-pounds', name: 'Pay in pounds', skill: 'Paying in pounds', band: 'y1', ukCode: 'DfE-Y1-M-Coin', aet: ['aet-indep', 'aet-pfa'], branch: 'coin-real', can: 'pay a whole-pound price with pound coins', homeTip: 'Put a £3 label on a snack at home and let him count out three real pound coins.' },
        { id: 'enough', name: 'Have I got enough?', skill: 'Having enough money', band: 'y2', ukCode: 'DfE-Y2-M-Coin', aet: ['aet-indep', 'aet-pfa'], branch: 'coin-real', can: 'see if there is enough money for one thing', homeTip: 'Give him three pound coins in a shop and point at a price: “Have you got enough for that?”' },
        { id: 'next-pound', name: 'Give the next pound', skill: 'Paying with the next pound', band: 'y2', ukCode: 'DfE-Y2-M-Coin', aet: ['aet-indep', 'aet-pfa'], branch: 'coin-real', encompasses: ['whole-pounds', 'enough'], can: 'pay for one thing by giving the next pound', homeTip: 'At the till, read the price and count the pounds, then one more: £3.40 needs £4. Let him wait for the change.' },
        { id: 'note-enough', name: 'Which note is enough?', skill: 'Choosing a note', band: 'y3', ukCode: 'DfE-Y3-M-Coin', aet: ['aet-indep', 'aet-pfa'], branch: 'coin-real', can: 'choose a note that is enough', homeTip: 'Show him a price under £10 and two real notes, a £5 and a £10. Which one is enough?' },
        { id: 'price-tags', name: 'Read the price tag', skill: 'Reading £ and p', band: 'y3', ukCode: 'DfE-Y3-M-Coin', aet: ['aet-indep', 'aet-pfa'], branch: 'coin-pay', can: 'read a price in pounds and pence', homeTip: 'Read shelf labels together: “£2.05: two pounds and five pence”. Look out for the zero.' },
        { id: 'basket', name: 'Pay for your basket', skill: 'Paying for a basket', band: 'y3', ukCode: 'DfE-Y3-M-Coin', aet: ['aet-indep', 'aet-pfa'], branch: 'coin-real', encompasses: ['next-pound'], can: 'pay for a basket at the till', homeTip: 'Use a self-checkout for two things. He scans, reads the total and pays.' },
        { id: 'budget', name: 'Shop with a budget', skill: 'Keeping to a budget', band: 'y4', ukCode: 'DfE-Y4-M-Coin', aet: ['aet-indep', 'aet-pfa'], branch: 'coin-real', can: 'choose things that fit in a budget', homeTip: 'Give him £5 to choose snacks for a film night. Add up on your phone as he chooses.' },
        { id: 'best-buy', name: 'Which is the better buy?', skill: 'Better value', band: 'y6', ukCode: 'DfE-Y6-M-Coin', aet: ['aet-indep', 'aet-pfa'], branch: 'coin-real', can: 'choose the better buy', homeTip: 'Look at the small print on a shelf label: it tells you the price for one, or for 100g. Which is lower?' },
        // money you can't see: the bank as a see-through jar (Kas, 22 Dec 2026)
        { id: 'bank-in', name: 'Into the bank', skill: 'Money in the bank', band: 'y3', ukCode: 'DfE-Y3-M-Coin', aet: ['aet-indep', 'aet-pfa'], branch: 'coin-card', can: 'explain that money in the bank is still there when he can’t see it', homeTip: 'Put some coins in a clear jar and write the total on it. Then cover the jar: is the money still there?' },
        { id: 'card-jar', name: 'What a card does', skill: 'What a bank card does', band: 'y3', ukCode: 'DfE-Y3-M-Coin', aet: ['aet-indep', 'aet-pfa'], branch: 'coin-card', encompasses: ['meet-card'], can: 'say whose money a card spends', homeTip: 'When you pay, say whose money it is: “This is my card, so it spends my money.”' },
        { id: 'card', name: 'Pay by card', skill: 'Paying by card', band: 'y5', ukCode: 'DfE-Y5-M-Coin', aet: ['aet-indep', 'aet-pfa'], branch: 'coin-card', encompasses: ['card-jar'], can: 'see how much is left after paying by card', homeTip: 'When you tap your card, show him the balance in your app before and after.' },
        { id: 'card-no', name: 'When the card says no', skill: 'When a card is declined', band: 'y5', ukCode: 'DfE-Y5-M-Coin', aet: ['aet-indep', 'aet-pfa'], branch: 'coin-card', can: 'stay calm and pay another way when a card is declined', homeTip: 'Talk about a time your card did not work, and what you did. Keep it calm: it happens to everyone.' },
        { id: 'card-pin', name: 'My secret number', skill: 'Using a PIN', band: 'y5', ukCode: 'DfE-Y5-M-Coin', aet: ['aet-indep', 'aet-pfa'], branch: 'coin-card', can: 'type a PIN and keep it secret', homeTip: 'Practise with a pretend PIN at home. Never use his real one, or yours, in the app.' },
        { id: 'pay-phone', name: 'Pay with a phone or a watch', skill: 'Paying with a phone', band: 'y5', ukCode: 'DfE-Y5-M-Coin', aet: ['aet-indep', 'aet-pfa'], branch: 'coin-card', encompasses: ['card-jar'], can: 'choose something that can pay without cash', homeTip: 'Pay with your phone together, then show him the payment in your bank app.' },
        { id: 'pay-online', name: 'Buying on a screen', skill: 'Buying online', band: 'y6', ukCode: 'DfE-Y6-M-Coin', aet: ['aet-indep', 'aet-pfa'], branch: 'coin-card', can: 'spot real money in a game, and ask first', homeTip: 'Look at a game together and find the buttons that cost real money. Agree a rule: always ask first.' },
        { id: 'bank-check', name: 'Check my money', skill: 'Checking a bank list', band: 'y6', ukCode: 'DfE-Y6-M-Coin', aet: ['aet-indep', 'aet-pfa'], branch: 'coin-card', can: 'find a mistake in a list of what was spent', homeTip: 'Keep three receipts, then find each one in your bank app together.' },
        // money in my life: ideas, not sums (Kas, 22 Dec 2026)
        { id: 'life-earn', name: 'Where money comes from', skill: 'Where money comes from', band: 'y4', ukCode: 'DfE-Y4-M-Coin', aet: ['aet-pfa'], branch: 'coin-life', can: 'say if money comes in or goes out', homeTip: 'When you go to work or do a job, say it: “I do this work, and money comes in.” When you pay for something, say: “Now money goes out.”' },
        { id: 'life-save', name: 'Save for something', skill: 'Saving up', band: 'y4', ukCode: 'DfE-Y4-M-Coin', aet: ['aet-indep', 'aet-pfa'], branch: 'coin-life', can: 'save a little each week for something he wants', homeTip: 'Choose something small to save for. Put £1 in a clear jar on the same day each week, and tick the weeks off on a chart.' },
        { id: 'life-needs', name: 'Needs and wants', skill: 'Needs and wants', band: 'y4', ukCode: 'DfE-Y4-M-Coin', aet: ['aet-pfa'], branch: 'coin-life', can: 'tell a need from a want', homeTip: 'Unpack the shopping into two groups: things we need, and things that are nice to have. Both are OK. Needs come first.' },
        { id: 'life-bills', name: 'Bills for the home', skill: 'Bills', band: 'y6', ukCode: 'DfE-Y6-M-Coin', aet: ['aet-pfa'], branch: 'coin-life', can: 'say what a bill is for, and pay it first', homeTip: 'Show him one real bill. What is it for? Turn on a light, or a tap, and say: “This is what we pay for.”' },
        { id: 'life-tricks', name: 'Is it a trick?', skill: 'Spotting money tricks', band: 'y6', ukCode: 'DfE-Y6-M-Coin', aet: ['aet-indep', 'aet-pfa'], branch: 'coin-life', can: 'spot a money trick, and tell a grown-up', homeTip: 'Keep one rule on the fridge: if a message asks for money, a PIN or a password, stop and show a grown-up. Practise with a pretend message.' },
        // coin sums, the side path (side: true): small helpings that never hold the main path up; his place on it is saved under "sums"
        { id: 'count-same', name: 'Count in 2s, 5s and 10s', skill: 'Counting coins', band: 'y1', ukCode: 'DfE-Y1-M-Coin', aet: ['aet-indep'], side: true, branch: 'coin-count', can: 'count 2ps, 5ps and 10ps', homeTip: 'Drop 2ps, 5ps or 10ps into a jar one at a time and count aloud in 2s, 5s or 10s.' },
        { id: 'count-small', name: 'Count coins to 20p', skill: 'Counting coins', band: 'y1', ukCode: 'DfE-Y1-M-Coin', aet: ['aet-indep'], side: true, branch: 'coin-count', encompasses: ['count-same'], can: 'count mixed coins to 20p', homeTip: 'Always line coins up biggest value first (10p, then 5p, then 2p, then 1p) before counting on.' },
        { id: 'pay-exact', name: 'Pay the price', skill: 'Paying exact amounts', band: 'y1', ukCode: 'DfE-Y1-M-Coin', aet: ['aet-indep', 'aet-pfa'], side: true, branch: 'coin-pay', encompasses: ['coin-worth'], can: 'pay an exact price up to 20p', homeTip: 'Play a 2-minute kitchen shop where snacks cost up to 20p and he puts the exact coins on a plate.' },
        { id: 'same-amount', name: 'Make it another way', skill: 'Making the same amount', band: 'y2', ukCode: 'DfE-Y2-M-Coin', aet: ['aet-indep'], side: true, branch: 'coin-value', can: 'make the same money in two ways', homeTip: 'Make 20p on a plate, then ask: “Can you make 20p another way?” See how many ways you can find.' },
        { id: 'make-pound', name: 'Make £1', skill: 'Making £1', band: 'y2', ukCode: 'DfE-Y2-M-Coin', aet: ['aet-indep'], side: true, branch: 'coin-value', can: 'make £1 from smaller coins', homeTip: 'Put a £1 coin down and build the same money next to it with 50ps, 20ps and 10ps.' },
        { id: 'count-pound', name: 'Count up to £2', skill: 'Counting to £2', band: 'y2', ukCode: 'DfE-Y2-M-Coin', aet: ['aet-indep'], side: true, branch: 'coin-count', encompasses: ['count-small', 'make-pound'], can: 'count coins up to £2', homeTip: 'Empty the change pot together: pounds first, then silver, and count on aloud.' },
        { id: 'pay-pound', name: 'Shop up to £2', skill: 'Shopping to £2', band: 'y2', ukCode: 'DfE-Y2-M-Coin', aet: ['aet-indep', 'aet-pfa'], side: true, branch: 'coin-pay', encompasses: ['pay-exact'], can: 'pay an exact price up to £2', homeTip: 'Let him pay for one real thing under £2 with coins, with you beside him and no hurry.' },
        { id: 'change', name: 'Give the right change', skill: 'Giving change', band: 'y3', ukCode: 'DfE-Y3-M-Coin', aet: ['aet-indep', 'aet-pfa'], side: true, branch: 'coin-change', can: 'give change by counting up', homeTip: 'Count UP from the price to the coin paid (35p to 50p: 5p makes 40p, 10p makes 50p, so 15p).' },
        { id: 'add-prices', name: 'Add the prices', skill: 'Adding prices', band: 'y4', ukCode: 'DfE-Y4-M-Coin', aet: ['aet-indep', 'aet-pfa'], side: true, branch: 'coin-real', can: 'add two prices', homeTip: 'Pick two things in the shop and add the prices before you get to the till. Check the receipt.' },
        { id: 'change-note', name: 'Change from a note', skill: 'Giving change', band: 'y4', ukCode: 'DfE-Y4-M-Coin', aet: ['aet-indep', 'aet-pfa'], side: true, branch: 'coin-change', encompasses: ['change'], can: 'work out the change from a note', homeTip: 'Let him pay with a £5 note and work out the change by counting up while you wait.' },
        { id: 'percent-off', name: 'Money off in a sale', skill: 'Money off', band: 'y6', ukCode: 'DfE-Y6-M-Coin', aet: ['aet-indep', 'aet-pfa'], side: true, branch: 'coin-real', can: 'work out a sale price', homeTip: 'Find a sale sign and work out the new price together. Start with 50% off.' },
        { id: 'trip-one', name: 'Go shopping', skill: 'Going shopping', band: 'y1', ukCode: 'DfE-Y1-M-Coin', aet: ['aet-indep', 'aet-pfa'], side: 'trip', branch: 'coin-trip', can: 'take a list, buy one thing and bring it home', homeTip: 'Give him a picture list with one thing on it and a few pound coins. Let him find it, pay, and carry it home.' },
        { id: 'trip-pence', name: 'Shop with pounds and pence', skill: 'Going shopping', band: 'y2', ukCode: 'DfE-Y2-M-Coin', aet: ['aet-indep', 'aet-pfa'], side: 'trip', branch: 'coin-trip', can: 'buy one thing with a price in pounds and pence', homeTip: 'Ask him to buy one thing with a price like £2.40. He gives the next pound and takes his change and receipt.' },
        { id: 'trip-three', name: 'Shop for more things', skill: 'Going shopping', band: 'y4', ukCode: 'DfE-Y4-M-Coin', aet: ['aet-indep', 'aet-pfa'], side: 'trip', branch: 'coin-trip', can: 'buy a list of things, adding up with a calculator', homeTip: 'Write a list of three things. He adds the prices on a phone calculator before you get to the till, then checks the receipt.' },
        { id: 'trip-budget', name: 'Stay in your money', skill: 'Going shopping', band: 'y5', ukCode: 'DfE-Y5-M-Coin', aet: ['aet-indep', 'aet-pfa'], side: 'trip', branch: 'coin-trip', can: 'put something back when it costs too much', homeTip: 'Give him a £10 note and a list that costs a little more. Let him choose what to put back.' },
        { id: 'trip-surprise', name: 'When something goes wrong', skill: 'Going shopping', band: 'y6', ukCode: 'DfE-Y6-M-Coin', aet: ['aet-indep', 'aet-pfa'], side: 'trip', branch: 'coin-trip', can: 'find another way when shopping goes wrong', homeTip: 'Before a shopping trip, plan one “what if”: what will you get if it is sold out?' }
      ]
    },

    'science/living-things.html': {
      title: 'Living Things', emoji: '🌱', section: 'Science', pathway: 'science', kind: 'program',
      range: ['eyfs', 'y4'], ukCode: 'EYFS-S-Nature', aet: ['aet-learn', 'aet-comm', 'aet-flex'],
      summary: 'Grow a bean plant from a seed and meet the plants and animals that share its garden.',
      homeTip: 'Find a plant in a book. Point to a leaf and a flower.'
    },
    'science/living-things/first-look.html': {
      title: 'Living Things: First look', emoji: '🌱', section: 'Science', pathway: 'science', kind: 'ladder',
      stageSource: 'science/living-things/ch-first-look.js', href: 'science/living-things.html?ch=first-look',
      appOf: 'science/living-things.html', range: ['eyfs', 'eyfs'], ukCode: 'EYFS-S-Nature',
      aet: ['aet-learn', 'aet-comm', 'aet-flex'], summary: 'Plant a seed, watch it grow into a sunflower, move like the animals and look around a garden and the seashore.',
      stages: [
        { id: 'new-leaf', name: 'Grow a sunflower', skill: 'How a seed grows into a plant', band: 'eyfs', ukCode: 'EYFS-S-Nature', aet: ['aet-learn', 'aet-comm'], homeTip: 'Plant a bean in a clear jar together. Take a photo every few days, then put the photos in order.' },
        { id: 'leaf-flower', name: 'The ladybird walk', skill: 'The parts of a plant, and what holds it up', band: 'eyfs', ukCode: 'EYFS-S-Nature', aet: ['aet-learn', 'aet-comm'], homeTip: 'Look at a real plant together. Ask your child to find the stem, a leaf and the flower, then draw it. If you pull up a weed, look at its roots.' },
        { id: 'apple-branch', name: 'Round and round', skill: 'A flower makes new seeds', band: 'eyfs', ukCode: 'EYFS-S-Nature', aet: ['aet-flex', 'aet-learn'], homeTip: 'Look for the seeds in an old flower or a dandelion clock. Plant one together and see what grows.' },
        { id: 'garden-animals', name: 'Move like it', skill: 'How animals move, and the parts they use', band: 'eyfs', ukCode: 'EYFS-S-Nature', aet: ['aet-comm', 'aet-learn'], homeTip: 'Move like an animal together: flap, hop or slide. Ask which part the animal uses.' },
        { id: 'bird-close', name: 'Whose shadow?', skill: 'Telling an animal from one of its parts', band: 'eyfs', ukCode: 'EYFS-S-Nature', aet: ['aet-comm', 'aet-learn'], homeTip: 'Make shadows on a wall with a torch and some toy animals. Take turns to guess who it is.' },
        { id: 'pond-shore', name: 'Two places', skill: 'What lives in a garden and at the seashore', band: 'eyfs', ukCode: 'EYFS-S-Nature', aet: ['aet-flex', 'aet-learn'], homeTip: 'Look at photos of a beach and a garden together. Find one thing that is the same and one that is different.' }
      ]
    },
    'science/living-things/plants.html': {
      title: 'Living Things: Plants', emoji: '🌱', section: 'Science', pathway: 'science', kind: 'ladder',
      stageSource: 'science/living-things/ch-plants.js', href: 'science/living-things.html?ch=plants',
      appOf: 'science/living-things.html', range: ['y1', 'y4'], ukCode: 'DfE-Y1-S-Plants',
      aet: ['aet-learn', 'aet-comm', 'aet-flex'], summary: 'Name wild and garden plants, open the soil and a fruit, follow trees through a year, sort living things, then grow bulbs and seeds, find out what plants need, see how water, leaves, flowers and seeds do their jobs, and meet plants that never flower.',
      stages: [
        { id: 'wild-flowers', name: 'My flower book', skill: 'Naming wild flowers', band: 'y1', ukCode: 'DfE-Y1-S-Plants', aet: ['aet-comm', 'aet-learn'], homeTip: 'Press a daisy between two heavy books. Look at it together a week later.' },
        { id: 'garden-flowers', name: 'A bunch of flowers', skill: 'Garden flowers', band: 'y1', ukCode: 'DfE-Y1-S-Plants', aet: ['aet-comm', 'aet-learn'], homeTip: 'Look at the flowers in a shop or a garden. Ask which one has a trumpet.' },
        { id: 'plant-tree', name: 'Hide and seek in a tree', skill: 'Parts of a tree', band: 'y1', ukCode: 'DfE-Y1-S-PlantParts', aet: ['aet-flex', 'aet-learn'], homeTip: 'Put your hands round a tree trunk together. Then look up and point to a branch.' },
        { id: 'tree-names', name: 'Leaf rubbing', skill: 'Naming trees', band: 'y1', ukCode: 'DfE-Y1-S-Plants', aet: ['aet-comm', 'aet-learn'], homeTip: 'Put a leaf under thin paper. Rub a crayon over it together.' },
        { id: 'tree-year', name: 'Who keeps their leaves?', skill: 'Deciduous and evergreen trees', band: 'y1', ukCode: 'DfE-Y1-S-Plants', aet: ['aet-flex', 'aet-learn'], homeTip: 'Find a tree with green leaves in winter.' },
        { id: 'roots-stems', name: 'From flower to fruit', skill: 'Flowers, fruit and seeds', band: 'y1', ukCode: 'DfE-Y1-S-PlantParts', aet: ['aet-comm', 'aet-learn'], homeTip: 'Cut an apple in half together. Count the seeds.' },
        { id: 'food-parts', name: 'Make a picnic', skill: 'Parts of plants we eat', band: 'y1', ukCode: 'DfE-Y1-S-PlantParts', aet: ['aet-comm', 'aet-learn'], homeTip: 'Look at a vegetable together. Ask which part of the plant it is.' },
        { id: 'living-or-not', name: 'Living or not living', skill: 'Living and not living', band: 'y1', ukCode: 'DfE-Y2-S-Living', aet: ['aet-flex', 'aet-learn'], homeTip: 'Sort a few things at home: a plant, a spoon, a pet, a toy. Which ones grow?' },
        { id: 'seeds-bulbs', name: 'Seeds and bulbs', skill: 'Plants from bulbs', band: 'y2', ukCode: 'DfE-Y2-S-PlantGrow', aet: ['aet-comm', 'aet-learn'], homeTip: 'Look at an onion together. It is a bulb. Which end is the point?' },
        { id: 'plant-needs', name: 'What a plant needs', skill: 'What plants need', band: 'y2', ukCode: 'DfE-Y2-S-PlantNeeds', aet: ['aet-flex', 'aet-learn'], homeTip: 'Water a house plant together. Is it in the light?' },
        { id: 'grow-big', name: 'From seed to grown plant', skill: 'How a plant grows up', band: 'y2', ukCode: 'DfE-Y2-S-PlantGrow', aet: ['aet-learn', 'aet-comm'], homeTip: 'Find a seedling and a big plant of the same kind in a book or outside.' },
        { id: 'water-up', name: 'Water goes up', skill: 'How water moves in a plant', band: 'y3', ukCode: 'DfE-Y3-S-PlantWater', aet: ['aet-learn', 'aet-comm'], homeTip: 'Put a white flower in water with food colouring. Look again tomorrow.' },
        { id: 'leaf-food', name: 'A leaf makes food', skill: 'How a leaf makes food', band: 'y3', ukCode: 'DfE-Y3-S-PlantJobs', aet: ['aet-comm', 'aet-learn'], homeTip: 'Hold a big leaf up to the light. Find the veins together.' },
        { id: 'room-grow', name: 'Room to grow', skill: 'What different plants need', band: 'y3', ukCode: 'DfE-Y3-S-PlantNeeds', aet: ['aet-flex', 'aet-learn'], homeTip: 'Sow some seeds close together and some far apart. Which grow bigger?' },
        { id: 'pollen-travels', name: 'Pollen travels', skill: 'Pollination and fruit', band: 'y3', ukCode: 'DfE-Y3-S-Flowers', aet: ['aet-learn', 'aet-comm'], homeTip: 'Look inside a flower together. Can you find yellow pollen?' },
        { id: 'seeds-travel', name: 'Seeds travel', skill: 'How seeds spread', band: 'y3', ukCode: 'DfE-Y3-S-Flowers', aet: ['aet-flex', 'aet-learn'], homeTip: 'Blow a dandelion clock, or drop a sycamore seed and watch it spin.' },
        { id: 'no-flowers', name: 'Plants with no flowers', skill: 'Plants without flowers', band: 'y4', ukCode: 'DfE-Y4-S-Groups', aet: ['aet-comm', 'aet-learn'], homeTip: 'Look for moss on a wall, or turn a fern leaf over and find the brown dots.' }
      ]
    },
    'science/living-things/animals.html': {
      title: 'Living Things: Animals', emoji: '🌱', section: 'Science', pathway: 'science', kind: 'ladder',
      stageSource: 'science/living-things/ch-animals.js', href: 'science/living-things.html?ch=animals',
      appOf: 'science/living-things.html', range: ['y1', 'y4'], ukCode: 'DfE-Y1-S-Animals',
      aet: ['aet-learn', 'aet-comm', 'aet-flex'], summary: 'Compare familiar animals by their bodies and food, look after them, see how bones and muscles hold them up and move them, and find their names with yes or no questions.',
      stages: [
        { id: 'fish-birds', name: 'Above and below', skill: 'Fish and birds', band: 'y1', ukCode: 'DfE-Y1-S-Animals', aet: ['aet-comm', 'aet-learn'], homeTip: 'Look for a feather on a walk. Ask which kind of animal it came from.' },
        { id: 'amphibians', name: 'A frog grows up', skill: 'Amphibians', band: 'y1', ukCode: 'DfE-Y1-S-Animals', aet: ['aet-comm', 'aet-learn'], homeTip: 'Look for frogspawn in a pond in spring. Look, but leave it there.' },
        { id: 'reptiles', name: 'The lizard warms up', skill: 'Reptiles', band: 'y1', ukCode: 'DfE-Y1-S-Animals', aet: ['aet-comm', 'aet-learn'], homeTip: 'Feel a stone in the Sun and a stone in the shade. Ask which one a lizard would like.' },
        { id: 'mammals', name: 'Fur and milk', skill: 'Mammals', band: 'y1', ukCode: 'DfE-Y1-S-Animals', aet: ['aet-comm', 'aet-learn'], homeTip: 'Look at a pet or a picture of one together. Ask what covers its body.' },
        { id: 'animal-parts', name: 'Five drawers', skill: 'Sorting animals into groups', band: 'y1', ukCode: 'DfE-Y1-S-AnimalParts', aet: ['aet-flex', 'aet-learn'], homeTip: 'Take two toy animals. Ask what is the same and what is different.' },
        { id: 'two-diets', name: 'Dinner time', skill: 'Herbivores and carnivores', band: 'y1', ukCode: 'DfE-Y1-S-Diets', aet: ['aet-comm', 'aet-learn'], homeTip: 'Look at animals in a field or a book. Ask what they are eating.' },
        { id: 'mixed-diet', name: 'Eating both', skill: 'Omnivores', band: 'y1', ukCode: 'DfE-Y1-S-Diets', aet: ['aet-flex', 'aet-learn'], homeTip: 'Watch a bird in the garden. Does it eat worms, berries or seeds?' },
        { id: 'animal-needs', name: 'What animals need', skill: 'What animals need to live', band: 'y2', ukCode: 'DfE-Y2-S-Needs', aet: ['aet-comm', 'aet-learn'], homeTip: 'Put out a dish of water for the birds together.' },
        { id: 'babies-grow', name: 'Babies grow up', skill: 'Young animals and adults', band: 'y2', ukCode: 'DfE-Y2-S-Grow', aet: ['aet-learn', 'aet-comm'], homeTip: 'Look at a photo of a young animal and its mother. The eggs we eat have no chick inside.' },
        { id: 'right-food', name: 'The right food', skill: 'What animals eat, and how much', band: 'y3', ukCode: 'DfE-Y3-S-Nutrition', aet: ['aet-learn', 'aet-comm'], homeTip: 'Measure out food for a pet, or put seeds out for the birds. Just talk about food here: nobody has to taste anything.' },
        { id: 'bones-inside', name: 'Bones inside', skill: 'Skeletons', band: 'y3', ukCode: 'DfE-Y3-S-Skel', aet: ['aet-comm', 'aet-learn'], homeTip: 'Feel your own ribs and the bumps down your back together.' },
        { id: 'muscles-move', name: 'Muscles pull', skill: 'How muscles move bones', band: 'y3', ukCode: 'DfE-Y3-S-Skel', aet: ['aet-learn', 'aet-comm'], homeTip: 'Bend your arm and feel the muscle on top get short and fat.' },
        { id: 'with-backbone', name: 'With or without a backbone', skill: 'Vertebrates and invertebrates', band: 'y4', ukCode: 'DfE-Y4-S-Groups', aet: ['aet-comm', 'aet-learn'], homeTip: 'Look at animal pictures together. Which ones have a backbone, like you?' },
        { id: 'count-legs', name: 'Count the legs', skill: 'Insects, spiders and others', band: 'y4', ukCode: 'DfE-Y4-S-Groups', aet: ['aet-comm', 'aet-learn'], homeTip: 'Find a ladybird or an ant, or a picture of one. Count its legs together.' },
        { id: 'yes-no-key', name: 'Yes or no', skill: 'Classification keys', band: 'y4', ukCode: 'DfE-Y4-S-Keys', aet: ['aet-flex', 'aet-learn'], homeTip: 'Think of an animal. He asks yes or no questions until he knows its name. Then swap.' }
      ]
    },
    'science/living-things/habitats.html': {
      title: 'Living Things: Habitats', emoji: '🌱', section: 'Science', pathway: 'science', kind: 'ladder',
      stageSource: 'science/living-things/ch-habitats.js', href: 'science/living-things.html?ch=habitats',
      appOf: 'science/living-things.html', range: ['y2', 'y4'], ukCode: 'DfE-Y2-S-Habitat',
      aet: ['aet-learn', 'aet-comm', 'aet-flex'], summary: 'Find out what was ever alive, what a home gives an animal, who lives in the tiny homes of the garden, who eats whom, and what happens when a place changes.',
      stages: [
        { id: 'alive-dead', name: 'Alive, dead, never alive', skill: 'Living, dead and never alive', band: 'y2', ukCode: 'DfE-Y2-S-Living', aet: ['aet-flex', 'aet-learn'], homeTip: 'Pick up a fallen leaf and a stone outside. Which one was alive once?' },
        { id: 'home-fits', name: 'A home that fits', skill: 'Habitats', band: 'y2', ukCode: 'DfE-Y2-S-Habitat', aet: ['aet-comm', 'aet-learn'], homeTip: 'Lift a log or a stone with a grown-up. Is it damp underneath? Put it back gently.' },
        { id: 'tiny-homes', name: 'Tiny homes', skill: 'Microhabitats', band: 'y2', ukCode: 'DfE-Y2-S-Micro', aet: ['aet-flex', 'aet-learn'], homeTip: 'Look in a leaf pile together. Who lives there?' },
        { id: 'food-chains', name: 'Who eats what', skill: 'Food chains', band: 'y2', ukCode: 'DfE-Y2-S-Chain', aet: ['aet-flex', 'aet-learn'], homeTip: 'Find a bird in a book. What does it eat?' },
        { id: 'hot-cold', name: 'Hot and cold places', skill: 'Animals and plants that fit their place', band: 'y2', ukCode: 'DfE-Y2-S-Habitat', aet: ['aet-learn', 'aet-comm'], homeTip: 'Press a finger, then a flat hand, into sand. Which sinks more?' },
        { id: 'wet-places', name: 'The rainforest and the ocean', skill: 'Animals and plants that fit their place', band: 'y2', ukCode: 'DfE-Y2-S-Habitat', aet: ['aet-flex', 'aet-learn'], homeTip: 'Look for rainforest and ocean animals in a book.' },
        { id: 'hunters', name: 'Hunters and hunted', skill: 'Producers, predators and prey', band: 'y4', ukCode: 'DfE-Y4-S-Chains', aet: ['aet-comm', 'aet-learn'], homeTip: 'Look at an owl and a mouse in a book. Which one has eyes that look forward?' },
        { id: 'one-goes', name: 'When one goes away', skill: 'Changes in a food chain', band: 'y4', ukCode: 'DfE-Y4-S-Changes', aet: ['aet-flex', 'aet-learn'], homeTip: 'Look for greenfly and ladybirds on a plant. Which are there more of?' },
        { id: 'place-changes', name: 'When a place changes', skill: 'How animals live with change', band: 'y4', ukCode: 'DfE-Y4-S-Changes', aet: ['aet-flex', 'aet-learn'], homeTip: 'Put seeds out for the birds in winter and see who comes.' },
        { id: 'people-help', name: 'People can help', skill: 'How people change places', band: 'y4', ukCode: 'DfE-Y4-S-Changes', aet: ['aet-learn', 'aet-flex'], homeTip: 'Do one small thing for wildlife together, such as sowing a few flower seeds in a pot.' }
      ]
    },
    'science/habitats.html': {
      title: 'Living Things & Habitats',
      emoji: '🌿',
      section: 'Science',
      pathway: 'science',
      kind: 'deck',
      deckSource: 'science/habitats-data.js',
      deckTotal: 12,
      range: ['eyfs', 'y4'],
      ukCode: 'DfE-S-Hab',
      aet: ['aet-learn'],
      nextChapter: 'Forces, Materials & States of Matter (Year 3–6)',
      homeTip: 'Spot one living thing, its shelter and what it eats whenever you walk past a park, garden or pond.',
      summary: 'Standalone interactive visual guide and spaced-repetition deck exploring 12 UK and world habitats, living things, adaptations and simple food chains.'
    },

    'library/reader.html': {
      title: 'Library',
      emoji: '📚',
      section: 'Library',
      pathway: 'english-reading',
      kind: 'reading',
      catalogSource: 'books/catalog.json',
      range: ['eyfs', 'y4'],
      ukCode: 'DfE-Y1-R-Ret',
      aet: ['aet-comm', 'aet-learn', 'aet-indep'],
      nextChapter: 'Reading Detective & Independent Comprehension (Year 1–4)',
      homeTip: 'Keep reading cosy and pressure-free — let him choose Read Myself or Read it to me, and revisit any words he tapped for help during a relaxed 2-minute chat later.',
      summary: 'Calm native picture books written in literal British English with tap-a-word British voice clips, gentle phonics breakdown, and optional full-page narration (EYFS–Year 4).'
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

  /* ---------- 6. SEND-Friendly Mastery State Classification (B Squared / Maintenance Model) ---------- */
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

  // A stage on a side path: passed once that path's own ladder has gone past it. Its place is saved under the page's "sums".
  function sidePassed(manifest, prog, stageId) {
    var path = (manifest.stages.filter(function (s) { return s.id === stageId; })[0] || {}).side;             // true = coin sums, 'trip' = shopping trips
    var at = prog && prog[path === 'trip' ? 'trip' : 'sums'], ids = manifest.stages.filter(function (s) { return s.side === path; }).map(function (s) { return s.id; });
    return !!at && (!!at.expert || ids.indexOf(stageId) < ids.indexOf(String(at.sid || '')));
  }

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

  /* Maps SEND mastery + hint/support ratio onto AET Independence scale (NYD -> Emerging -> Developing -> Achieved) */
  function independenceStage(opts) {
    opts = opts || {};
    var tried = Number(opts.tried) || 0;
    var pct = opts.pct != null ? Number(opts.pct) : null;
    var days = Number(opts.days) || 0;
    var hints = Number(opts.hints) || 0;
    var passed = !!opts.passed;
    if (tried === 0 && !passed) return AET_STAGES['nyd'];
    var hintRate = tried ? (hints / tried) : 0;
    if ((passed || (tried >= 6 && days >= 2)) && (pct == null || pct >= 82) && hintRate <= 0.15) {
      return AET_STAGES['achieved'];
    }
    if (tried >= 4 && (pct == null || pct >= 68) && hintRate <= 0.35) {
      return AET_STAGES['developing'];
    }
    return AET_STAGES['emerging'];
  }

  /* ---------- 7. Whole-Game, AET Profile & Whole-Hub Analytics Builders ---------- */
  function isoToday(refIso) {
    if (refIso && /^\d{4}-\d{2}-\d{2}/.test(String(refIso))) return String(refIso).slice(0, 10);
    var d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  function daysAgoIso(n, refIso) {
    var base = refIso && /^\d{4}-\d{2}-\d{2}/.test(String(refIso))
      ? new Date(String(refIso).slice(0, 10) + 'T12:00:00Z')
      : new Date();
    base.setUTCDate(base.getUTCDate() - n);
    return base.getUTCFullYear() + '-' + String(base.getUTCMonth() + 1).padStart(2, '0') + '-' + String(base.getUTCDate()).padStart(2, '0');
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

    var skillMap = {};
    var recentAll = [];
    var totalTried = 0, totalFirst = 0, totalImpulsive = 0, totalHints = 0;
    var resultsPrompted = 0, analyticsPrompted = 0, memPrompted = 0;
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

    if (analyticsAll && typeof analyticsAll === 'object') {
      if (Array.isArray(analyticsAll.days)) analyticsAll.days.forEach(function (d) { daySet[d] = 1; });
      if (analyticsAll.weekly && typeof analyticsAll.weekly === 'object') {
        Object.keys(analyticsAll.weekly).forEach(function (wk) {
          var w = analyticsAll.weekly[wk];
          if (w) weeklyMap[wk] = { t: Number(w.t) || 0, f: Number(w.f) || 0, imp: Number(w.imp) || 0, prompted: Number(w.prompted) || 0 };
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
            prompted: Number(v.prompted) || 0,
            msSum: Number(v.msSum) || 0,
            msCount: Number(v.msCount) || 0
          };
          totalTried += skillMap[sk].t;
          totalFirst += skillMap[sk].f;
          totalImpulsive += skillMap[sk].imp;
          totalHints += skillMap[sk].hints;
          analyticsPrompted += skillMap[sk].prompted;
          msSum += skillMap[sk].msSum;
          msCount += skillMap[sk].msCount;
        });
      }
    }

    var usedResultsForSkills = !analyticsAll || !analyticsAll.skills || Object.keys(analyticsAll.skills).length === 0;
    gameResults.forEach(function (r) {
      if (r.finishedAt) {
        var day = String(r.finishedAt).slice(0, 10);
        daySet[day] = 1;
        if (String(r.finishedAt) > lastPlayedAt) lastPlayedAt = String(r.finishedAt);
        var wk = weekKey(r.finishedAt);
        if (wk && usedResultsForSkills) {
          var w = weeklyMap[wk] || (weeklyMap[wk] = { t: 0, f: 0, imp: 0, prompted: 0 });
          if (Array.isArray(r.items) && r.items.length) {
            r.items.forEach(function (it) {
              if (!it) return;
              if (it.impulsive) { w.imp++; return; }
              if (it.support === 'prompted' || it.support === 'assisted') { w.prompted = (w.prompted || 0) + 1; return; }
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
        var sup = it.support === 'prompted' || it.support === 'assisted';
        if (sup) resultsPrompted++;
        if (!imp && !sup) recentAll.push(ok ? 1 : 0);
        if (usedResultsForSkills) {
          var skName = it.type || 'Other';
          var sm = skillMap[skName] || (skillMap[skName] = { name: skName, t: 0, f: 0, recent: [], hints: 0, imp: 0, prompted: 0, msSum: 0, msCount: 0 });
          if (imp) { sm.imp++; totalImpulsive++; return; }
          if (sup) { sm.prompted = (sm.prompted || 0) + 1; return; }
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

    var stages = [];
    var currentStageNum = prog ? (Number(prog.level) || 1) : 0;
    var currentStageId = prog ? String(prog.sid || '') : '';
    // A chapter of a program can be up to date but not finished: every stage its route has opened is done, and the
    // next one waits for a later school year (prog.resting). It is shown at the last stage he passed.
    var isResting = !!(prog && prog.resting && !prog.expert && manifest && manifest.stages && currentStageNum > 1);
    if (isResting) currentStageId = manifest.stages[Math.min(currentStageNum - 2, manifest.stages.length - 1)].id;
    var focusAreas = [];
    var highestSecureBand = null;
    var workingBand = null;

    if (manifest && manifest.stages) {
      var mem = (prog && prog.mem) || {};
      var progSkills = (prog && prog.skills) || {};
      var progFocus = (prog && prog.focus) || {};
      var skippedIds = (prog && Array.isArray(prog.skipped)) ? prog.skipped : [];
      var hasMatchingSid = !!(currentStageId && manifest.stages.some(function (s) { return s.id === currentStageId; }));

      manifest.stages.forEach(function (stDef, idx) {
        var n = idx + 1;
        var m = mem[stDef.id] || {};
        var ps = progSkills[stDef.id] || {};
        var skFallback = skillMap[stDef.skill] || null;
        var singleSkill = manifest.stages.filter(function (x) { return x.skill === stDef.skill; }).length === 1;
        var tried = Number(ps.t) || Number(m.t) || (skFallback && singleSkill ? skFallback.t : 0);
        var first = Number(ps.f) || Number(m.f) || (skFallback && singleSkill ? skFallback.f : 0);
        var recent = Array.isArray(m.recent) && m.recent.length ? m.recent.slice(-10)
          : (skFallback && singleSkill ? skFallback.recent.slice(-10) : []);
        // side = a stage of a side path (UK Coins' coin sums, and its shopping trips): done when that path's own place is past it
        var passed = stDef.side ? sidePassed(manifest, prog, stDef.id)
          : !!(prog && (prog.expert || n < currentStageNum) && skippedIds.indexOf(stDef.id) < 0);
        var isCurrent = !!(prog && (stDef.id === currentStageId || (!hasMatchingSid && n === currentStageNum)));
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
        var obj = stDef.ukCode ? objectiveInfo(stDef.ukCode) : null;
        var indep = independenceStage({
          tried: tried,
          pct: recPct != null ? recPct : allPct,
          days: daysCount,
          hints: skFallback && singleSkill ? skFallback.hints : 0,
          passed: passed
        });

        var firstAt = String(m.firstAt || (Array.isArray(m.days) && m.days.length ? m.days[0] : '') || '');
        var passedAt = String(m.passedAt || '');
        var masteredAt = String(m.masteredAt || '');
        var promptedCount = Number(m.prompted) || 0;
        memPrompted += promptedCount;
        var focusEntry = progFocus[stDef.id] || null;
        var clearedAt = (focusEntry && !focusEntry.active && focusEntry.clearedAt) ? String(focusEntry.clearedAt).slice(0, 10) : '';

        var row = {
          n: n,
          id: stDef.id,
          name: stDef.name,
          skill: stDef.skill,
          branch: stDef.branch || stDef.id,
          band: stDef.band,
          bandInfo: bandInfo(stDef.band),
          ukCode: stDef.ukCode || '',
          ukObjective: obj,
          aet: Array.isArray(stDef.aet) ? stDef.aet.slice() : [],
          independence: indep,
          homeTip: stDef.homeTip || '',
          can: passed && stDef.can ? stDef.can : '',
          tried: tried,
          first: first,
          prompted: promptedCount,
          allPct: allPct,
          recPct: recPct,
          recentCount: recent.length,
          days: daysCount,
          box: box,
          nextDue: m.due || '',
          firstAt: firstAt,
          passedAt: passedAt,
          masteredAt: masteredAt,
          clearedAt: clearedAt,
          passed: passed,
          current: isCurrent,
          side: !!stDef.side,
          skipped: isSkipped,
          focus: isFocus,
          focusMeta: isFocus ? focusEntry : null,
          state: state
        };
        stages.push(row);

        if (isFocus || state.code === 'refresh') {
          focusAreas.push({
            stageId: stDef.id,
            name: stDef.name,
            branch: row.branch,
            band: stDef.band,
            ukCode: stDef.ukCode || '',
            reason: isFocus ? (focusEntry.reason || 'Needs steady practice') : 'Slipped in a recent review',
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
            ukCode: (manifest && manifest.ukCode) || '',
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

    var bandBreakdown = [];
    if (!stages.length && !deckSummary) {
      var rawBands = {};
      var hasAnalyticsBands = !!(analyticsAll && analyticsAll.bands && typeof analyticsAll.bands === 'object' && Object.keys(analyticsAll.bands).length > 0);
      if (hasAnalyticsBands) {
        Object.keys(analyticsAll.bands).forEach(function (bk) {
          var bv = analyticsAll.bands[bk];
          if (!bv || !BAND_MAP[bk]) return;
          rawBands[bk] = {
            t: Number(bv.t) || 0,
            f: Number(bv.f) || 0,
            recent: Array.isArray(bv.recent) ? bv.recent.slice(-20) : [],
            imp: Number(bv.imp) || 0,
            prompted: Number(bv.prompted) || 0
          };
        });
      } else {
        gameResults.forEach(function (r) {
          (r.items || []).forEach(function (it) {
            if (!it || !it.band) return;
            var bk = String(it.band).trim().toLowerCase();
            if (!BAND_MAP[bk]) return;
            var b = rawBands[bk] || (rawBands[bk] = { t: 0, f: 0, recent: [], imp: 0, prompted: 0 });
            if (it.impulsive) { b.imp++; return; }
            if (it.support === 'prompted' || it.support === 'assisted') { b.prompted++; return; }
            b.t++;
            if (it.firstTry) b.f++;
            b.recent.push(it.firstTry ? 1 : 0);
            if (b.recent.length > 20) b.recent.shift();
          });
        });
      }

      var workingBand3 = null;
      var workingBand1 = null;
      BANDS.forEach(function (bDef) {
        var bv = rawBands[bDef.id];
        if (!bv || (bv.t === 0 && bv.prompted === 0)) return;
        var recPct = bv.recent.length ? Math.round(100 * bv.recent.reduce(function (a, x) { return a + (x ? 1 : 0); }, 0) / bv.recent.length) : null;
        var allPct = bv.t ? Math.round(100 * bv.f / bv.t) : null;
        var effPct = recPct != null ? recPct : allPct;
        var st = masteryState({ tried: bv.t, first: bv.f, recent: bv.recent, days: Object.keys(daySet).length });
        bandBreakdown.push({
          band: bDef.id,
          bandInfo: bDef,
          tried: bv.t,
          first: bv.f,
          prompted: bv.prompted,
          allPct: allPct,
          recPct: recPct,
          state: st
        });
        if (bv.t >= 6 && effPct != null && effPct >= 80) highestSecureBand = bDef.id;
        if (bv.t >= 3) workingBand3 = bDef.id;
        else if (bv.t >= 1) workingBand1 = bDef.id;
      });
      if (workingBand3 || workingBand1) {
        workingBand = workingBand3 || workingBand1;
      }
    }

    // Native Library reading analytics (pure picture-book reading — never fake quiz accuracy)
    var readingSummary = null;
    if (manifest && manifest.kind === 'reading') {
      var booksReadObj = (prog && prog.booksRead && typeof prog.booksRead === 'object') ? prog.booksRead : {};
      var trickyObj = (prog && prog.trickyWords && typeof prog.trickyWords === 'object') ? prog.trickyWords : {};
      var booksList = [];
      var bandMap = {};
      var totalReads = 0, selfReads = 0, listenReads = 0;

      Object.keys(booksReadObj).forEach(function (bid) {
        var b = booksReadObj[bid];
        if (!b || typeof b !== 'object') return;
        var bBand = BAND_MAP[b.band] ? b.band : 'y1';
        var reads = Math.max(1, Number(b.reads) || 1);
        var bModes = b.modes && typeof b.modes === 'object' ? b.modes : {};
        var bSelf = Math.max(0, Number(bModes.self) || 0);
        var bListen = Math.max(0, Number(bModes.listen) || 0);
        if (bSelf + bListen === 0) {
          if (b.lastMode === 'listen') bListen = reads;
          else bSelf = reads;
        }
        totalReads += reads;
        selfReads += bSelf;
        listenReads += bListen;
        if (b.lastAt) {
          var dStr = String(b.lastAt).slice(0, 10);
          daySet[dStr] = 1;
          if (!lastPlayedAt || dStr > lastPlayedAt.slice(0, 10)) lastPlayedAt = String(b.lastAt);
        }
        booksList.push({
          id: bid,
          title: String(b.title || bid),
          band: bBand,
          bandInfo: bandInfo(bBand),
          reads: reads,
          selfReads: bSelf,
          listenReads: bListen,
          lastAt: b.lastAt ? String(b.lastAt) : '',
          lastMode: b.lastMode === 'listen' ? 'listen' : 'self'
        });
        var bm = bandMap[bBand] || (bandMap[bBand] = { uniqueBooks: 0, totalReads: 0, selfReads: 0, listenReads: 0 });
        bm.uniqueBooks += 1;
        bm.totalReads += reads;
        bm.selfReads += bSelf;
        bm.listenReads += bListen;
      });

      booksList.sort(function (a, b) {
        return String(b.lastAt || '').localeCompare(String(a.lastAt || '')) || a.title.localeCompare(b.title);
      });

      var booksByBand = [];
      BANDS.forEach(function (bDef) {
        var bm = bandMap[bDef.id];
        if (!bm || bm.uniqueBooks === 0) return;
        booksByBand.push({
          band: bDef.id,
          bandInfo: bDef,
          uniqueBooks: bm.uniqueBooks,
          totalReads: bm.totalReads,
          selfReads: bm.selfReads,
          listenReads: bm.listenReads
        });
        workingBand = bDef.id;
        if (bm.selfReads >= 2 || (bm.uniqueBooks >= 2 && bm.selfReads >= 1)) {
          highestSecureBand = bDef.id;
        }
      });

      var trickyList = Object.keys(trickyObj).map(function (wKey) {
        var tw = trickyObj[wKey];
        if (!tw || typeof tw !== 'object') return null;
        if (tw.lastAt) daySet[String(tw.lastAt).slice(0, 10)] = 1;
        return {
          word: wKey,
          count: Math.max(1, Number(tw.count) || 1),
          lastAt: tw.lastAt ? String(tw.lastAt) : '',
          band: BAND_MAP[tw.band] ? tw.band : ''
        };
      }).filter(Boolean).sort(function (a, b) {
        return b.count - a.count || String(b.lastAt || '').localeCompare(String(a.lastAt || '')) || a.word.localeCompare(b.word);
      });

      readingSummary = {
        uniqueBooks: booksList.length,
        totalReads: totalReads,
        selfReads: selfReads,
        listenReads: listenReads,
        booksList: booksList,
        booksByBand: booksByBand,
        trickyWords: trickyList.slice(0, 30)
      };
    }

    // Legacy fallback ONLY for pre-tagged saves where bandBreakdown is empty
    if (!workingBand && manifest && manifest.kind !== 'comprehension' && manifest.kind !== 'reading' && !bandBreakdown.length && totalTried > 0) {
      var overallPct = totalTried ? Math.round(100 * totalFirst / totalTried) : 0;
      workingBand = overallPct >= 80 ? manifest.range[1] : manifest.range[0];
      if (overallPct >= 80 && totalTried >= 10) highestSecureBand = manifest.range[1];
      else if (overallPct >= 70 && totalTried >= 5) highestSecureBand = manifest.range[0];
    }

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

    var weeks = Object.keys(weeklyMap).sort().slice(-8).map(function (wk) {
      var w = weeklyMap[wk];
      return { week: wk, tried: w.t, first: w.f, pct: w.t ? Math.round(100 * w.f / w.t) : 0, imp: w.imp || 0 };
    });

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
    var recentPct = (manifest && manifest.kind === 'reading')
      ? null
      : (recentWindow.length >= 4
        ? Math.round(100 * recentWindow.reduce(function (a, b) { return a + b; }, 0) / recentWindow.length)
        : (prog && Array.isArray(prog.last10) && prog.last10.length
          ? Math.round(100 * prog.last10.reduce(function (a, b) { return a + b; }, 0) / prog.last10.length)
          : (recentWindow.length ? Math.round(100 * recentWindow.reduce(function (a, b) { return a + b; }, 0) / recentWindow.length) : (totalTried ? Math.round(100 * totalFirst / totalTried) : null))));
    var allTimePct = (manifest && manifest.kind === 'reading')
      ? null
      : (totalTried ? Math.round(100 * totalFirst / totalTried) : null);
    var activeDays = Object.keys(daySet).sort();
    var weekCut = daysAgoIso(6);
    var daysThisWeek = activeDays.filter(function (d) { return d >= weekCut; }).length;
    var impulsiveTotal = Math.max(totalImpulsive, prog ? (Number(prog.impulsiveCount) || 0) : 0);

    var mainTotal = stages.filter(function (x) { return !x.side; }).length;     // a side path isn't counted in "Stage 5 of 17"
    var curStageObj = stages.filter(function (x) { return x.current; })[0] || null;
    var masteredCount = stages.filter(function (x) { return x.state.rank >= 5; }).length;
    var isPlacing = !!(prog && prog.placing);
    var totalPrompted = Math.max(memPrompted, resultsPrompted, analyticsPrompted);
    var promptNote = '';
    if (totalPrompted >= 5 && (totalTried === 0 || totalPrompted / (totalTried + totalPrompted) >= 0.3)) {
      promptNote = 'Completed ' + totalPrompted + ' items with a gentle clue or prompt — try pausing a few extra seconds before stepping in to help build independent recall.';
    }
    var stuckAlert = null;
    if (prog && prog.stuckAlert && typeof prog.stuckAlert === 'object' && prog.stuckAlert.sid) {
      var sa = prog.stuckAlert;
      var saStage = stages.filter(function (s) { return s.id === sa.sid; })[0] || null;
      stuckAlert = {
        sid: String(sa.sid),
        stage: saStage ? saStage.n : (Number(sa.stage) || 1),
        name: saStage ? saStage.name : (sa.name || String(sa.sid)),
        since: sa.since || '',
        reason: sa.reason || 'Foundational step needs gentle hands-on support before moving on',
        band: saStage ? saStage.band : (manifest ? manifest.range[0] : 'pre-ks'),
        ukCode: saStage ? saStage.ukCode : '',
        recPct: saStage ? saStage.recPct : recentPct,
        homeTip: saStage ? saStage.homeTip : ''
      };
    }

    var headline = '';
    if (manifest && manifest.kind === 'reading') {
      if (readingSummary && readingSummary.uniqueBooks > 0) {
        headline = 'Read ' + readingSummary.uniqueBooks + ' ' + (readingSummary.uniqueBooks === 1 ? 'book' : 'books') +
          ' (' + readingSummary.totalReads + ' total ' + (readingSummary.totalReads === 1 ? 'read' : 'reads') + ': ' +
          readingSummary.selfReads + ' Read Myself · ' + readingSummary.listenReads + ' Read it to me)' +
          (workingBand ? ' · reading up to ' + bandInfo(workingBand).name : '') + '.';
      } else if (readingSummary && readingSummary.trickyWords.length > 0) {
        headline = 'Exploring Library books (' + readingSummary.trickyWords.length + ' ' +
          (readingSummary.trickyWords.length === 1 ? 'word' : 'words') + ' tapped for help so far).';
      } else {
        headline = 'Not started yet. Calm picture books ready to read at his own pace (' +
          bandInfo(manifest.range[0]).name + '–' + bandInfo(manifest.range[1]).name + ').';
      }
    } else if (!totalTried && !prog) {
      headline = 'Not started yet. Starts gently at ' + (manifest ? bandInfo(manifest.range[0]).name : 'Foundations') + '.';
    } else if (prog && prog.expert && manifest) {
      headline = 'Completed all ' + mainTotal + ' stages (' + bandInfo(manifest.range[1]).name + ' level) — keeping sharp with spaced reviews' +
        (focusAreas.length ? ' and strengthening ' + focusAreas.length + ' focus ' + (focusAreas.length === 1 ? 'area' : 'areas') + '.' : '.');
    } else if (isResting && curStageObj) {
      var laterStage = stages[curStageObj.n] || null;
      headline = 'Up to date: ' + curStageObj.n + ' of ' + stages.length + ' stages done (' + curStageObj.bandInfo.name + ').' +
        (laterStage ? ' The next one, ' + laterStage.name + ', opens when his route reaches ' + laterStage.bandInfo.name + '.' : '') +
        (focusAreas.length ? ' Gently reinforcing: ' + focusAreas.map(function (f) { return f.name; }).slice(0, 2).join(', ') + '.' : '');
    } else if (isPlacing && curStageObj) {
      headline = 'Finding starting level (trying Stage ' + curStageObj.n + ': ' + curStageObj.name + ').';
    } else if (curStageObj) {
      headline = 'Working at ' + curStageObj.bandInfo.name + ' (Stage ' + curStageObj.n + ' of ' + mainTotal + ': ' + curStageObj.name + '). ' +
        (masteredCount ? masteredCount + ' ' + (masteredCount === 1 ? 'stage' : 'stages') + ' secure so far.' : 'Building early confidence.') +
        (focusAreas.length ? ' Gently reinforcing: ' + focusAreas.map(function (f) { return f.name; }).slice(0, 2).join(', ') + '.' : '');
    } else if (deckSummary) {
      headline = 'Recognises ' + deckSummary.known + ' of ' + deckSummary.total + ' cards confidently' +
        (deckSummary.mastered ? ' (' + deckSummary.mastered + ' in solid long-term memory).' : '.') +
        (focusAreas.length ? ' Gently revisiting: ' + focusAreas.map(function (f) { return f.name; }).slice(0, 3).join(', ') + '.' : '');
    } else if (manifest && manifest.kind === 'comprehension') {
      var compPct = recentPct != null ? recentPct : allTimePct;
      if (workingBand && totalTried > 0) {
        headline = 'Reading ' + bandInfo(workingBand).name + ' stories (' + compPct + '% right first time across ' + totalTried + ' ' +
          (totalTried === 1 ? 'question' : 'questions') +
          (highestSecureBand ? ' · secure up to ' + bandInfo(highestSecureBand).name : '') + ').';
      } else if (totalTried > 0) {
        headline = (allTimePct != null ? allTimePct + '% right first time across ' + totalTried + ' ' + (totalTried === 1 ? 'question' : 'questions') : 'In progress') + '.';
      } else {
        headline = 'Opened and exploring stories — comprehension mastery appears as independent questions are answered.';
      }
    } else if (manifest && manifest.kind === 'standalone' && bandBreakdown.length > 0 && workingBand && totalTried > 0) {
      var standPct = recentPct != null ? recentPct : allTimePct;
      headline = 'Working at ' + bandInfo(workingBand).name + ' (' + standPct + '% right first time across ' + totalTried + ' ' +
        (totalTried === 1 ? 'puzzle' : 'puzzles') +
        (highestSecureBand ? ' · secure up to ' + bandInfo(highestSecureBand).name : '') + ').';
    } else {
      headline = (allTimePct != null ? allTimePct + '% right first time across ' + totalTried + ' items' : 'In progress') +
        (activeDays.length ? ' on ' + activeDays.length + (activeDays.length === 1 ? ' day.' : ' days.') : '.');
    }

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

    var gameIndep = independenceStage({
      tried: totalTried,
      pct: recentPct != null ? recentPct : allTimePct,
      days: activeDays.length,
      hints: totalHints,
      passed: !!(prog && prog.expert) || (deckSummary && deckSummary.known >= Math.ceil(deckSummary.total * 0.6))
    });

    return {
      activity: cleanAct,
      manifest: manifest,
      title: manifest ? manifest.title : cleanAct,
      section: manifest ? manifest.section : '',
      kind: manifest ? manifest.kind : 'standalone',
      ukCode: (manifest && manifest.ukCode) || (curStageObj && curStageObj.ukCode) || '',
      aet: manifest && Array.isArray(manifest.aet) ? manifest.aet.slice() : [],
      independence: gameIndep,
      started: manifest && manifest.kind === 'reading'
        ? !!(readingSummary && (readingSummary.uniqueBooks > 0 || readingSummary.trickyWords.length > 0)) || gameResults.length > 0
        : !!(totalTried > 0 || prog),
      placing: isPlacing,
      expert: !!(prog && prog.expert),
      resting: isResting,
      currentStage: curStageObj,
      mainTotal: mainTotal,
      currentStep: prog ? (Number(prog.step) || 0) : 0,
      workingBand: workingBand ? bandInfo(workingBand) : null,
      highestSecureBand: highestSecureBand ? bandInfo(highestSecureBand) : null,
      rangeInfo: manifest ? [bandInfo(manifest.range[0]), bandInfo(manifest.range[1])] : null,
      totalTried: totalTried,
      totalFirst: totalFirst,
      totalPrompted: totalPrompted,
      promptNote: promptNote,
      stuckAlert: stuckAlert,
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
      bandBreakdown: bandBreakdown,
      readingSummary: readingSummary,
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

  /* ---------- 7b. Autism Education Trust (AET) 8-Branch Profile Builder ---------- */
  function summarizeAET(store, gameReports) {
    store = store || { results: [], settings: {} };
    var settings = store.settings || {};
    var sensory = settings.sensory && typeof settings.sensory === 'object' ? settings.sensory : {};
    var plan = settings['plan:today'] && typeof settings['plan:today'] === 'object' ? settings['plan:today'] : null;

    var buckets = {};
    AET_BRANCHES.forEach(function (b) {
      buckets[b.id] = {
        id: b.id,
        name: b.name,
        pfa: b.pfa,
        desc: b.desc,
        tried: 0,
        first: 0,
        hints: 0,
        impulsive: 0,
        days: {},
        secureStages: 0,
        chapters: [],
        seenChapters: {}
      };
    });

    function addChapter(bid, rep) {
      var bk = buckets[bid];
      if (!bk || bk.seenChapters[rep.activity]) return;
      bk.seenChapters[rep.activity] = 1;
      bk.chapters.push({ activity: rep.activity, title: rep.title, started: rep.started });
    }

    var totalHubTried = 0, totalHubFirst = 0, totalHubImp = 0, hubDays = {};

    Object.keys(GAMES).forEach(function (act) {
      var g = GAMES[act];
      var rep = gameReports[act] || summarizeGame(act, store);
      totalHubTried += rep.totalTried;
      totalHubFirst += rep.totalFirst;
      totalHubImp += rep.impulsiveTotal;
      rep.activeDays.forEach(function (d) { hubDays[d] = 1; });

      // Attach game-level AET tags
      (g.aet || []).forEach(function (bid) { addChapter(bid, rep); });

      if (rep.stages.length) {
        rep.stages.forEach(function (st) {
          var tags = st.aet && st.aet.length ? st.aet : (g.aet || []);
          tags.forEach(function (bid) {
            var bk = buckets[bid];
            if (!bk) return;
            addChapter(bid, rep);
            if (st.tried > 0 || st.passed) {
              bk.tried += st.tried || (st.passed ? 4 : 0);
              bk.first += st.first || (st.passed ? 4 : 0);
              if (st.state.rank >= 5) bk.secureStages++;
              rep.activeDays.forEach(function (d) { bk.days[d] = 1; });
            }
          });
        });
      } else if (rep.started) {
        (g.aet || []).forEach(function (bid) {
          var bk = buckets[bid];
          if (!bk) return;
          bk.tried += rep.totalTried;
          bk.first += rep.totalFirst;
          bk.hints += rep.totalHints;
          if (rep.deckSummary && rep.deckSummary.known >= Math.ceil(rep.deckSummary.total * 0.5)) bk.secureStages++;
          else if (rep.allTimePct != null && rep.allTimePct >= 80 && rep.totalTried >= 6) bk.secureStages++;
          rep.activeDays.forEach(function (d) { bk.days[d] = 1; });
        });
      }
    });

    // Build final 8-branch AET profile rows
    return AET_BRANCHES.map(function (b) {
      var bk = buckets[b.id];
      var dayCount = Object.keys(bk.days).length;
      var pct = bk.tried ? Math.round(100 * bk.first / bk.tried) : null;
      var stage = independenceStage({
        tried: bk.tried,
        pct: pct,
        days: dayCount,
        hints: bk.hints,
        passed: bk.secureStages >= 2
      });
      var supportNote = '';

      if (b.id === 'aet-sensory') {
        var activeSupports = [];
        if (sensory.voiceRate && Number(sensory.voiceRate) < 0.95) activeSupports.push('0.85× calm voice');
        if (sensory.sittingLength && Number(sensory.sittingLength) < 10) activeSupports.push(sensory.sittingLength + '-item sittings');
        if (sensory.spaciousText) activeSupports.push('spacious reading text');
        if (sensory.readingRuler) activeSupports.push('reading ruler');
        if (totalHubTried > 0) {
          stage = AET_STAGES['achieved'];
          supportNote = activeSupports.length
            ? ('Accessing learning independently with active access supports: ' + activeSupports.join(', ') + '.')
            : 'Accessing learning independently with standard calm hub settings.';
        } else {
          stage = AET_STAGES['nyd'];
          supportNote = activeSupports.length
            ? ('Active access supports ready: ' + activeSupports.join(', ') + '.')
            : 'Sensory Profile ready to tailor whenever needed.';
        }
      } else if (b.id === 'aet-reg') {
        var hubDayCount = Object.keys(hubDays).length;
        if (totalHubTried === 0) {
          stage = AET_STAGES['nyd'];
          supportNote = 'Pacing and calm-focus data builds as he plays.';
        } else {
          var impRatio = totalHubTried ? (totalHubImp / (totalHubTried + totalHubImp)) : 0;
          if (impRatio > 0.15) {
            stage = AET_STAGES['emerging'];
            supportNote = totalHubImp + ' calm pause(s) triggered on rapid taps — shorter sittings help.';
          } else if (impRatio > 0.04 || hubDayCount < 2) {
            stage = AET_STAGES['developing'];
            supportNote = 'Mostly steady pacing across ' + totalHubTried + ' items (' + totalHubImp + ' fast-tap pause' + (totalHubImp === 1 ? '' : 's') + ').';
          } else {
            stage = AET_STAGES['achieved'];
            supportNote = 'Sustained calm, unhurried pacing across ' + hubDayCount + ' days (' + totalHubTried + ' items).';
          }
        }
      } else {
        if (b.id === 'aet-flex' && plan && Array.isArray(plan.steps) && plan.steps.length) {
          var doneSteps = plan.steps.filter(function (s) { return s && s.done; }).length;
          supportNote = 'Now & Next active (' + doneSteps + '/' + plan.steps.length + ' done)' +
            (pct != null ? ' · ' + pct + '% first-try on mixed-rule tasks.' : '.');
          if (stage.rank === 0 && doneSteps > 0) stage = AET_STAGES['developing'];
        } else if (bk.tried > 0) {
          supportNote = pct + '% independent first-try across ' + bk.tried + ' items' +
            (bk.secureStages ? ' · ' + bk.secureStages + ' secure step' + (bk.secureStages === 1 ? '' : 's') : '') + '.';
        } else {
          supportNote = 'Linked to ' + bk.chapters.map(function (c) { return c.title; }).slice(0, 3).join(', ') + '.';
        }
      }

      return {
        id: b.id,
        name: b.name,
        pfa: b.pfa,
        desc: b.desc,
        stage: stage,
        pct: pct,
        tried: bk.tried,
        days: dayCount,
        secureStages: bk.secureStages,
        supportNote: supportNote,
        chapters: bk.chapters
      };
    });
  }

  /* ---------- 8. Cross-Chapter Progression Graph & Blueprint Self-Validator ---------- */
  function progressionGraph(store) {
    store = store || { results: [], settings: {} };
    var edges = [];
    var readyNext = [];

    Object.keys(GAMES).forEach(function (act) {
      var g = GAMES[act];
      var vis = chapterVisibility(act, store);
      (g.prereqs || []).forEach(function (pr) {
        edges.push({ from: pr.activity, to: act, kind: 'unlocks', minStage: pr.minStage || 1, label: pr.label || '' });
      });
      (g.supersededBy || []).forEach(function (sup) {
        edges.push({ from: sup.activity, to: act, kind: 'graduates', minStage: sup.minStage || 1, label: sup.label || '' });
      });
      (g.feedsInto || []).forEach(function (target) {
        edges.push({ from: act, to: target, kind: 'feedsInto', label: g.title + ' → ' + (GAMES[target] ? GAMES[target].title : target) });
      });
      if (vis.status === 'active' && !vis.started && g.prereqs && g.prereqs.length) {
        readyNext.push({ activity: act, title: g.title, reason: 'Newly unlocked from prerequisite progress' });
      }
    });

    return { edges: edges, readyNext: readyNext };
  }

  function validateBlueprint() {
    var errors = [];
    var pathwayIds = {};
    PATHWAYS.forEach(function (p) { pathwayIds[p.id] = 1; });

    Object.keys(GAMES).forEach(function (act) {
      var g = GAMES[act];
      if (!pathwayIds[g.pathway]) errors.push(act + ': unknown pathway "' + g.pathway + '"');
      if (!Array.isArray(g.range) || g.range.length !== 2 || !BAND_MAP[g.range[0]] || !BAND_MAP[g.range[1]]) {
        errors.push(act + ': invalid range');
      } else if (bandIndex(g.range[0]) > bandIndex(g.range[1])) {
        errors.push(act + ': range start exceeds range end');
      }
      if (g.ukCode && !OBJECTIVES[g.ukCode]) errors.push(act + ': unknown ukCode "' + g.ukCode + '"');
      (g.aet || []).forEach(function (a) {
        if (!AET_MAP[a]) errors.push(act + ': unknown AET branch "' + a + '"');
      });
      (g.prereqs || []).forEach(function (pr) {
        var target = GAMES[pr.activity];
        if (!target) errors.push(act + ': prereq targets missing game "' + pr.activity + '"');
        else if (target.stages && pr.minStage > target.stages.length) {
          errors.push(act + ': prereq minStage ' + pr.minStage + ' exceeds ' + pr.activity + ' stages (' + target.stages.length + ')');
        }
      });
      (g.supersededBy || []).forEach(function (sup) {
        var target = GAMES[sup.activity];
        if (!target) errors.push(act + ': supersededBy targets missing game "' + sup.activity + '"');
        else if (target.stages && sup.minStage > target.stages.length) {
          errors.push(act + ': supersededBy minStage ' + sup.minStage + ' exceeds ' + sup.activity + ' stages (' + target.stages.length + ')');
        }
      });
      (g.feedsInto || []).forEach(function (fi) {
        if (!GAMES[fi]) errors.push(act + ': feedsInto targets missing game "' + fi + '"');
      });

      if (g.kind === 'ladder') {
        if (!Array.isArray(g.stages) || !g.stages.length) errors.push(act + ': ladder game has no stages[]');
        var seenIds = {};
        (g.stages || []).forEach(function (st, idx) {
          if (!st.id) errors.push(act + ': stage #' + (idx + 1) + ' missing id');
          if (seenIds[st.id]) errors.push(act + ': duplicate stage id "' + st.id + '"');
          seenIds[st.id] = 1;
          if (!BAND_MAP[st.band]) errors.push(act + ' stage ' + st.id + ': unknown band "' + st.band + '"');
          if (!st.ukCode || !OBJECTIVES[st.ukCode]) errors.push(act + ' stage ' + st.id + ': missing or unknown ukCode "' + st.ukCode + '"');
          if (!Array.isArray(st.aet) || !st.aet.length) errors.push(act + ' stage ' + st.id + ': missing aet[] tags');
          (st.aet || []).forEach(function (a) {
            if (!AET_MAP[a]) errors.push(act + ' stage ' + st.id + ': unknown AET branch "' + a + '"');
          });
        });
        (g.stages || []).forEach(function (st) {
          if (st.encompasses != null) {
            if (!Array.isArray(st.encompasses)) {
              errors.push(act + ' stage ' + st.id + ': encompasses must be an array');
            } else {
              st.encompasses.forEach(function (encId) {
                if (!seenIds[encId]) errors.push(act + ' stage ' + st.id + ': encompasses unknown stage "' + encId + '"');
                if (encId === st.id) errors.push(act + ' stage ' + st.id + ': encompasses cannot reference itself');
              });
            }
          }
        });
      }
    });

    // Detect cycles in prereqs graph
    var visiting = {}, visited = {};
    function dfs(node) {
      if (visiting[node]) { errors.push('Cycle detected in prereqs involving ' + node); return; }
      if (visited[node]) return;
      visiting[node] = 1;
      var g = GAMES[node];
      if (g && Array.isArray(g.prereqs)) {
        g.prereqs.forEach(function (pr) { if (GAMES[pr.activity]) dfs(pr.activity); });
      }
      delete visiting[node];
      visited[node] = 1;
    }
    Object.keys(GAMES).forEach(dfs);

    return { ok: errors.length === 0, errors: errors };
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
            name: s.name, band: s.bandInfo.short, ukCode: s.ukCode, pct: s.recPct != null ? s.recPct : s.allPct,
            state: s.state.label, rank: s.state.rank
          });
        }
      });
      if (!rep.stages.length) {
        rep.skills.forEach(function (sk) {
          if (sk.tried >= 5 && (sk.recPct != null ? sk.recPct : sk.allPct) >= 85) {
            allStrengths.push({
              activity: act, gameTitle: rep.title, section: rep.section,
              name: sk.name, band: rep.workingBand ? rep.workingBand.short : '', ukCode: rep.ukCode, pct: sk.recPct != null ? sk.recPct : sk.allPct,
              state: sk.state.label, rank: sk.state.rank
            });
          } else if (sk.tried >= 4 && (sk.recPct != null ? sk.recPct : sk.allPct) < 65) {
            allFocus.push({
              activity: act, gameTitle: rep.title, section: rep.section,
              name: sk.name, band: rep.workingBand ? rep.workingBand.id : 'y1', ukCode: rep.ukCode,
              reason: 'Needs steady practice (' + (sk.recPct != null ? sk.recPct : sk.allPct) + '% recently)',
              recPct: sk.recPct
            });
          }
        });
      }
    });

    (store.results || []).forEach(function (r) {
      if (!r || !r.finishedAt || String(r.finishedAt).slice(0, 10) < weekCut) return;
      if (Array.isArray(r.items) && r.items.length) {
        r.items.forEach(function (it) {
          if (!it) return;
          if (it.impulsive) { weekImpulsive++; return; }
          if (it.support === 'prompted' || it.support === 'assisted') return;
          weekTried++;
          if (it.firstTry) weekFirst++;
        });
      } else {
        weekTried += Number(r.total) || 0;
        weekFirst += Math.min(Number(r.total) || 0, Number(r.score) || 0);
      }
    });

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
      aetProfile: summarizeAET(store, gameReports),
      aetBranches: AET_BRANCHES,
      pfaPillars: PFA_PILLARS,
      progression: progressionGraph(store),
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

  /* ---------- 9. Progressive Chapter Visibility & Parent-Controlled Retirement Engine ---------- */
  function chapterVisibility(activity, store) {
    store = store || { results: [], settings: {} };
    var settings = store.settings || {};
    var cleanAct = String(activity || '').split(/[?#]/)[0];
    var manifest = GAMES[cleanAct] || null;
    var overrides = settings['chapters:overrides'] && typeof settings['chapters:overrides'] === 'object'
      ? settings['chapters:overrides'] : {};
    var rawOverride = overrides[cleanAct] || 'auto';
    // Treat any legacy saved 'completed' override cleanly as 'retired'
    var override = rawOverride === 'completed' ? 'retired'
      : (rawOverride === 'active' || rawOverride === 'retired' || rawOverride === 'locked' ? rawOverride : 'auto');

    function unwrapProg(raw) {
      if (!raw || typeof raw !== 'object') return null;
      return (raw.data && typeof raw.data === 'object') ? raw.data : raw;
    }
    var autoStatus = 'active';
    var autoReason = 'Ready to play';
    var readyToRetire = false;
    var retireReason = '';
    var prog = unwrapProg(settings['progress:' + cleanAct]);
    var started = !!(prog && (
      Number(prog.level) > 0 ||
      Number(prog.rounds) > 0 ||
      (prog.cards && Object.keys(prog.cards).length) ||
      (prog.booksRead && Object.keys(prog.booksRead).length)
    ));
    var activeDaysMap = {};

    if (prog && prog.mem && typeof prog.mem === 'object') {
      Object.keys(prog.mem).forEach(function (sid) {
        var m = prog.mem[sid];
        if (m && Array.isArray(m.days)) {
          m.days.forEach(function (d) { if (d) activeDaysMap[String(d).slice(0, 10)] = 1; });
        }
      });
    }
    var anMap = settings['analytics:v1'] && settings['analytics:v1'][cleanAct];
    if (anMap && Array.isArray(anMap.days)) {
      anMap.days.forEach(function (d) { if (d) activeDaysMap[String(d).slice(0, 10)] = 1; });
    }
    if (Array.isArray(store.results)) {
      for (var r = 0; r < store.results.length; r++) {
        var res = store.results[r];
        if (res && String(res.activity || '').split(/[?#]/)[0] === cleanAct) {
          started = true;
          if (res.finishedAt) activeDaysMap[String(res.finishedAt).slice(0, 10)] = 1;
        }
      }
    }

    // Never auto-retire or auto-hide a mastered/superseded game.
    // Instead surface readyToRetire + plain-English retireReason for the parent in Parent Report.
    if (prog && prog.expert) {
      var activeFocusCount = 0;
      if (prog.focus && typeof prog.focus === 'object') {
        Object.keys(prog.focus).forEach(function (fid) {
          if (prog.focus[fid] && prog.focus[fid].active) activeFocusCount++;
        });
      }
      // "Knows it" (RULES.md §11): every stage done, then right again on a later day (prog.checkedAt), nothing stuck.
      if (prog.checkedAt && activeFocusCount === 0) {
        readyToRetire = true;
        retireReason = 'Finished every stage, then got it right again on a later day (' + String(prog.checkedAt).slice(0, 10) + '), with nothing stuck';
      }
    } else if (manifest && manifest.kind === 'deck' && prog && prog.cards && manifest.deckTotal) {
      var mCards = 0;
      Object.keys(prog.cards).forEach(function (cid) {
        var c = prog.cards[cid];
        if (c && ((Number(c.box) || 0) >= 3 || ((Number(c.f) || 0) >= 2 && (Number(c.t) || 0) >= 2 && c.f / c.t >= 0.8))) mCards++;
      });
      if (mCards >= manifest.deckTotal) {
        readyToRetire = true;
        retireReason = 'All ' + manifest.deckTotal + ' cards mastered';
      }
    }

    if (!readyToRetire && manifest && Array.isArray(manifest.supersededBy)) {
      for (var s = 0; s < manifest.supersededBy.length; s++) {
        var sup = manifest.supersededBy[s];
        var supProg = unwrapProg(settings['progress:' + sup.activity]);
        if (supProg && (supProg.expert || (Number(supProg.level) || 0) >= Number(sup.minStage || 99))) {
          readyToRetire = true;
          retireReason = 'Covered by ' + (sup.label || sup.activity);
          break;
        }
      }
    }

    if (!started && manifest && Array.isArray(manifest.prereqs) && manifest.prereqs.length) {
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

    // An extra chapter stays hidden until a grown-up shows it (e.g. the calculator's Power Keys).
    if (manifest && manifest.optional) {
      autoStatus = 'locked';
      autoReason = 'Extra, for later. Hidden until you show it';
    } else if (!started && manifest && manifest.appOf && !manifest.anyOrder) autoReason = 'Opens by itself on the ' + (GAMES[manifest.appOf] ? GAMES[manifest.appOf].title : 'app') + ' route';
    if (autoStatus === 'active' && readyToRetire) {
      autoReason = 'Ready to retire · ' + retireReason;
    }

    var finalStatus = (override === 'active' || override === 'retired' || override === 'locked') ? override : autoStatus;
    var reason = override !== 'auto'
      ? (override === 'active' ? 'Kept active by grown-up' : override === 'retired' ? 'Retired (hidden from child)' : 'Locked (hidden from child)')
      : autoReason;

    return {
      activity: cleanAct,
      status: finalStatus,
      autoStatus: autoStatus,
      override: override,
      reason: reason,
      readyToRetire: readyToRetire,
      retireReason: retireReason,
      started: started,
      studio: !!(manifest && manifest.studio),
      optional: !!(manifest && manifest.optional)
    };
  }

  function sectionVisibility(items, store) {
    var active = [], retired = [], locked = [];
    (items || []).forEach(function (it) {
      var vis = chapterVisibility(it.page || it.activity, store);
      var entry = Object.assign({}, it, { visibility: vis });
      if (vis.status === 'retired') retired.push(entry);
      else if (vis.status === 'locked') locked.push(entry);
      else active.push(entry);
    });
    return { active: active, retired: retired, locked: locked };
  }

  /* ---------- 10. Baseline vs Now & Weekly Learning Story Engine ---------- */
  function captureBaseline(store, opts) {
    store = store || { results: [], settings: {} };
    opts = opts || {};
    var today = isoToday(opts.today);
    var label = String(opts.label || 'Starting point snapshot').slice(0, 60);
    var gamesSnap = {};

    Object.keys(GAMES).forEach(function (act) {
      var rep = summarizeGame(act, store);
      if (!rep.started) return;
      gamesSnap[act] = {
        at: today,
        manual: true,
        stage: rep.currentStage ? rep.currentStage.n : (rep.expert && rep.stages.length ? rep.mainTotal : 1),
        sid: rep.currentStage ? rep.currentStage.id : '',
        stageName: rep.currentStage ? rep.currentStage.name : '',
        expert: !!rep.expert,
        band: rep.workingBand ? rep.workingBand.id : (rep.manifest ? rep.manifest.range[0] : 'pre-ks'),
        masteredCount: rep.masteredCount || 0,
        knownCards: rep.deckSummary ? rep.deckSummary.known : 0,
        masteredCards: rep.deckSummary ? rep.deckSummary.mastered : 0,
        accuracyPct: rep.recentPct != null ? rep.recentPct : rep.allTimePct,
        independence: rep.independence ? rep.independence.code : 'emerging'
      };
    });

    return {
      startedAt: today,
      label: label,
      games: gamesSnap
    };
  }

  function resolveGameBaseline(act, rep, store) {
    var settings = (store && store.settings) || {};
    var hubBase = settings['baseline:v1'] && typeof settings['baseline:v1'] === 'object' ? settings['baseline:v1'] : null;
    var gBase = hubBase && hubBase.games && hubBase.games[act] ? hubBase.games[act] : null;
    var progWrap = settings['progress:' + act];
    var prog = progWrap && progWrap.data && typeof progWrap.data === 'object' ? progWrap.data : null;
    var pBase = prog && prog.baseline && typeof prog.baseline === 'object' ? prog.baseline : null;
    var isPlacing = !!(prog && prog.placing === true);
    var earliestDay = rep.activeDays && rep.activeDays.length ? rep.activeDays[0] : '';

    // Prefer a settled v4 ladder baseline over an auto-captured Day-1 Stage-1 snapshot,
    // unless a parent explicitly clicked "Set Today as Starting Point" (manual: true) or gBase is newer.
    var usePBase = !!(pBase && pBase.at && !isPlacing && (!gBase || (!gBase.manual && !(String(gBase.at || '') > String(pBase.at || '')))));

    var at = (usePBase ? pBase.at : ((gBase && gBase.at) || (pBase && pBase.at))) || earliestDay || (hubBase && hubBase.startedAt) || '';
    var stageNum = usePBase
      ? (Number(pBase.stage) > 0 ? Number(pBase.stage) : 1)
      : ((gBase && Number(gBase.stage) > 0) ? Number(gBase.stage)
        : (pBase && Number(pBase.stage) > 0) ? Number(pBase.stage) : 1);
    var stageObj = rep.stages && rep.stages.length ? (rep.stages[Math.max(0, Math.min(rep.stages.length - 1, stageNum - 1))] || rep.stages[0]) : null;
    var bandId = (!usePBase && gBase && gBase.band && BAND_MAP[gBase.band]) ? gBase.band
      : (stageObj ? stageObj.band : (rep.manifest ? rep.manifest.range[0] : 'pre-ks'));
    var masteredCount = (!usePBase && gBase && gBase.masteredCount != null) ? Number(gBase.masteredCount) : Math.max(0, stageNum - 1);
    var knownCards = (!usePBase && gBase && gBase.knownCards != null) ? Number(gBase.knownCards)
      : (pBase && pBase.known != null ? Number(pBase.known) : 0);
    var masteredCards = (!usePBase && gBase && gBase.masteredCards != null) ? Number(gBase.masteredCards)
      : (pBase && pBase.mastered != null ? Number(pBase.mastered) : 0);
    var accThen = (!usePBase && gBase && gBase.accuracyPct != null) ? Number(gBase.accuracyPct)
      : (rep.weeks && rep.weeks.length > 1 ? rep.weeks[0].pct : null);
    var indepCode = (!usePBase && gBase && gBase.independence && AET_STAGES[gBase.independence]) ? gBase.independence : 'emerging';

    return {
      at: at,
      placing: isPlacing,
      inferred: !gBase && !pBase,
      stage: stageNum,
      stageName: (!usePBase && gBase && gBase.stageName) || (stageObj ? stageObj.name : ''),
      band: bandId,
      bandInfo: bandInfo(bandId),
      masteredCount: masteredCount,
      knownCards: knownCards,
      masteredCards: masteredCards,
      accuracyPct: accThen,
      independence: AET_STAGES[indepCode] || AET_STAGES['emerging']
    };
  }

  function learningStory(store, opts) {
    store = store || { results: [], settings: {} };
    opts = opts || {};
    var today = isoToday(opts.today);
    var win = opts.window === 'month' ? 'month' : (opts.window === 'since-baseline' ? 'since-baseline' : 'week');
    var settings = store.settings || {};
    var hubBase = settings['baseline:v1'] && typeof settings['baseline:v1'] === 'object' ? settings['baseline:v1'] : null;

    // Gather all game reports once
    var gameReports = {};
    var earliestHubDay = '';
    Object.keys(GAMES).forEach(function (act) {
      var rep = summarizeGame(act, store);
      gameReports[act] = rep;
      if (rep.activeDays.length && (!earliestHubDay || rep.activeDays[0] < earliestHubDay)) {
        earliestHubDay = rep.activeDays[0];
      }
    });

    var baselineDate = (hubBase && hubBase.startedAt) || earliestHubDay || today;
    var baselineLabel = (hubBase && hubBase.label) || (earliestHubDay ? 'First recorded session' : 'Not started yet');
    var sinceDate = win === 'week' ? daysAgoIso(6, today)
      : (win === 'month' ? daysAgoIso(29, today) : baselineDate);
    var prevSinceDate = win === 'week' ? daysAgoIso(13, today)
      : (win === 'month' ? daysAgoIso(59, today) : '');
    var windowLabel = win === 'week' ? 'Last 7 days'
      : (win === 'month' ? 'Last 30 days' : 'Since starting point');

    // Window activity stats from results[]
    var wTried = 0, wFirst = 0, wImp = 0, pTried = 0, pFirst = 0;
    var wDays = {}, wGames = {};
    (store.results || []).forEach(function (r) {
      if (!r || !r.finishedAt) return;
      var day = String(r.finishedAt).slice(0, 10);
      if (day > today) return;
      var act = String(r.activity || '').split(/[?#]/)[0];
      var inCur = day >= sinceDate;
      var inPrev = prevSinceDate && day >= prevSinceDate && day < sinceDate;
      if (!inCur && !inPrev) return;

      var t = 0, f = 0, imp = 0;
      if (Array.isArray(r.items) && r.items.length) {
        r.items.forEach(function (it) {
          if (!it) return;
          if (it.impulsive) { imp++; return; }
          if (it.support === 'prompted' || it.support === 'assisted') return;
          t++;
          if (it.firstTry) f++;
        });
      } else {
        t = Number(r.total) || 0;
        f = Math.min(t, Number(r.score) || 0);
      }

      if (inCur) {
        wTried += t; wFirst += f; wImp += imp;
        wDays[day] = 1;
        if (act) wGames[act] = 1;
      } else if (inPrev) {
        pTried += t; pFirst += f;
      }
    });

    var wAcc = wTried ? Math.round(100 * wFirst / wTried) : null;
    var pAcc = pTried ? Math.round(100 * pFirst / pTried) : null;
    var accDelta = (wAcc != null && pAcc != null) ? (wAcc - pAcc) : null;

    // 1. What He Learned (new stages passed/mastered, Focus Areas cleared, new deck cards, strong skills)
    var learned = [];
    // 2. Baseline vs Now comparison per started chapter
    var baselineCompare = [];
    // 3. What's Struggling Right Now (concept focus areas + tricky patterns + pacing)
    var struggling = [];
    // 4. What to Teach Next (exact upcoming stages, focus branches, or newly unlocked chapters)
    var nextToTeach = [];
    var nextSeen = {};

    Object.keys(GAMES).forEach(function (act) {
      var rep = gameReports[act];
      var progWrap = settings['progress:' + act];
      var prog = progWrap && progWrap.data && typeof progWrap.data === 'object' ? progWrap.data : null;

      if (rep.started) {
        var base = resolveGameBaseline(act, rep, store);
        var isPlacing = !!(base.placing || rep.placing);
        var nowStageNum = rep.expert && rep.stages.length ? rep.mainTotal
          : (rep.currentStage ? rep.currentStage.n : 1);
        var nowBand = rep.workingBand || (rep.manifest ? bandInfo(rep.manifest.range[0]) : bandInfo('pre-ks'));
        var stagesGained = (!isPlacing && rep.stages.length) ? Math.max(0, (rep.masteredCount || 0) - (base.masteredCount || 0)) : 0;
        if (!isPlacing && rep.stages.length && nowStageNum > base.stage) {
          stagesGained = Math.max(stagesGained, nowStageNum - base.stage);
        }
        var cardsGained = rep.deckSummary ? Math.max(0, rep.deckSummary.known - (base.knownCards || 0)) : 0;
        var bandImproved = !isPlacing && (nowBand.order > base.bandInfo.order);
        var indepImproved = !isPlacing && (rep.independence.rank > base.independence.rank);

        var startDesc = isPlacing
          ? 'Finding starting level…'
          : (rep.stages.length
            ? ('Stage ' + base.stage + ': ' + (base.stageName || rep.stages[0].name))
            : (rep.deckSummary ? (base.knownCards + ' of ' + rep.deckSummary.total + ' cards')
              : (base.accuracyPct != null ? (base.accuracyPct + '% first-try') : 'First session')));
        var nowDesc = rep.stages.length
          ? (rep.expert ? ('All ' + rep.mainTotal + ' stages complete') : ('Stage ' + nowStageNum + ': ' + (rep.currentStage ? rep.currentStage.name : '')))
          : (rep.deckSummary ? (rep.deckSummary.known + ' of ' + rep.deckSummary.total + ' cards known')
            : (rep.readingSummary ? (rep.readingSummary.uniqueBooks + ' ' + (rep.readingSummary.uniqueBooks === 1 ? 'book' : 'books') + ' read')
              : ((rep.recentPct != null ? rep.recentPct : rep.allTimePct) != null ? ((rep.recentPct != null ? rep.recentPct : rep.allTimePct) + '% first-try') : 'Practising')));

        var gainedParts = [];
        if (stagesGained > 0) gainedParts.push('+' + stagesGained + ' ' + (stagesGained === 1 ? 'stage' : 'stages'));
        if (cardsGained > 0) gainedParts.push('+' + cardsGained + ' new ' + (cardsGained === 1 ? 'card' : 'cards'));
        if (bandImproved) gainedParts.push(base.bandInfo.short + ' → ' + nowBand.short);
        if (indepImproved) gainedParts.push(base.independence.short + ' → ' + rep.independence.short);
        var gainText = isPlacing
          ? 'Finding starting level…'
          : (gainedParts.length ? gainedParts.join(' · ')
            : (rep.totalTried >= 5 ? ('Building fluency (' + rep.totalTried + ' items)') : 'Just started'));

        baselineCompare.push({
          activity: act,
          title: rep.title,
          section: rep.section,
          kind: rep.kind,
          placing: isPlacing,
          startedAt: base.at,
          inferred: base.inferred,
          startLabel: startDesc,
          startBand: isPlacing ? '—' : base.bandInfo.short,
          nowLabel: nowDesc,
          nowBand: nowBand.short,
          stagesGained: stagesGained,
          cardsGained: cardsGained,
          bandImproved: bandImproved,
          indepStart: base.independence,
          indepNow: rep.independence,
          gainText: gainText,
          hasGain: !isPlacing && (stagesGained > 0 || cardsGained > 0 || bandImproved || indepImproved),
          accuracyNow: rep.recentPct != null ? rep.recentPct : rep.allTimePct
        });

        // Newly learned ladder stages & cleared Focus Areas within timeframe
        rep.stages.forEach(function (st) {
          var focusClearedInWindow = !!(st.clearedAt && st.clearedAt >= sinceDate && st.clearedAt <= today);
          if (focusClearedInWindow) {
            learned.push({
              kind: 'focus-cleared',
              priority: 4,
              activity: act,
              gameTitle: rep.title,
              section: rep.section,
              name: st.name + ' (Focus area cleared)',
              bandShort: st.bandInfo.short,
              ukCode: st.ukCode,
              ukTitle: st.ukObjective ? st.ukObjective.title : '',
              at: st.clearedAt,
              detail: 'Previously tricky — now cleared cleanly across multiple days!'
            });
            return;
          }
          if (isPlacing) return;
          if (st.n < base.stage) return;
          var passDate = st.passedAt || st.masteredAt || '';
          var learnedInWindow = passDate && passDate >= sinceDate && passDate <= today;
          // In "since-baseline" view, also credit stages passed beyond the starting stage even if legacy save had no passedAt
          if (!learnedInWindow && win === 'since-baseline' && st.passed && st.n >= base.stage && st.n < nowStageNum) {
            learnedInWindow = true;
            passDate = passDate || (st.firstAt || rep.lastPlayedAt.slice(0, 10) || '');
          }
          if (learnedInWindow) {
            learned.push({
              kind: 'stage',
              priority: st.masteredAt && st.masteredAt >= sinceDate ? 3 : 2,
              activity: act,
              gameTitle: rep.title,
              section: rep.section,
              name: st.name,
              bandShort: st.bandInfo.short,
              ukCode: st.ukCode,
              ukTitle: st.ukObjective ? st.ukObjective.title : '',
              at: passDate,
              detail: st.state.rank >= 6 ? 'Mastered independently across days' : 'Stage passed & moving into spaced review'
            });
          }
        });

        // Newly learned Knowledge Deck cards in timeframe
        if (rep.deckSummary && prog && prog.cards) {
          var newCards = [];
          Object.keys(prog.cards).forEach(function (cid) {
            var c = prog.cards[cid];
            if (!c) return;
            var hitDate = c.knownAt || c.masteredAt || (Array.isArray(c.days) && c.days.length && c.box >= 2 ? c.days[c.days.length - 1] : '');
            if (hitDate && hitDate >= sinceDate && hitDate <= today && Number(c.box) >= 2) {
              newCards.push({ id: cid, at: hitDate });
            }
          });
          if (newCards.length) {
            var latestCardAt = newCards.map(function (x) { return x.at; }).sort().slice(-1)[0];
            learned.push({
              kind: 'deck',
              priority: 2,
              activity: act,
              gameTitle: rep.title,
              section: rep.section,
              name: newCards.length + ' new ' + (newCards.length === 1 ? 'card' : 'cards') + ' learned',
              bandShort: nowBand.short,
              ukCode: rep.ukCode,
              ukTitle: rep.ukCode && OBJECTIVES[rep.ukCode] ? OBJECTIVES[rep.ukCode].title : '',
              at: latestCardAt,
              detail: rep.deckSummary.known + ' of ' + rep.deckSummary.total + ' cards now recognised confidently'
            });
          }
        }

        // Standalone games active in window with strong mastery
        if (!rep.stages.length && !rep.deckSummary && wGames[act] && rep.allTimePct != null && rep.allTimePct >= 80 && rep.totalTried >= 4) {
          learned.push({
            kind: 'standalone',
            priority: 1,
            activity: act,
            gameTitle: rep.title,
            section: rep.section,
            name: rep.title + ' (' + (rep.recentPct != null ? rep.recentPct : rep.allTimePct) + '% first-try)',
            bandShort: nowBand.short,
            ukCode: rep.ukCode,
            ukTitle: rep.ukCode && OBJECTIVES[rep.ukCode] ? OBJECTIVES[rep.ukCode].title : '',
            at: rep.lastPlayedAt ? rep.lastPlayedAt.slice(0, 10) : today,
            detail: 'Strong independent comprehension & accuracy this period'
          });
        }

        // Stuck-on-Stair coaching alert (hard foundational step held with full scaffolding)
        if (rep.stuckAlert) {
          var sa = rep.stuckAlert;
          struggling.push({
            kind: 'stuck',
            activity: act,
            gameTitle: rep.title,
            section: rep.section,
            name: sa.name,
            bandShort: bandInfo(sa.band).short,
            ukCode: sa.ukCode || '',
            pct: sa.recPct,
            why: sa.reason,
            examples: [],
            homeTip: sa.homeTip || ''
          });
          var saKey = act + '|' + sa.sid;
          if (!nextSeen[saKey]) {
            nextSeen[saKey] = 1;
            nextToTeach.push({
              priority: 6,
              activity: act,
              gameTitle: rep.title,
              section: rep.section,
              skillName: sa.name,
              bandShort: bandInfo(sa.band).short,
              ukCode: sa.ukCode || '',
              ukTitle: sa.ukCode && OBJECTIVES[sa.ukCode] ? OBJECTIVES[sa.ukCode].title : '',
              reason: 'Foundational step — gentle hands-on practice before moving on',
              homeTip: sa.homeTip || ''
            });
          }
        }

        // Struggling items (Focus Areas + Tricky Error Patterns)
        rep.focusAreas.forEach(function (f) {
          var pattern = rep.trickyPatterns.filter(function (tp) {
            return tp.stageId === f.stageId || tp.skill.toLowerCase() === String(f.name || '').toLowerCase();
          })[0] || null;
          struggling.push({
            kind: 'focus',
            activity: act,
            gameTitle: rep.title,
            section: rep.section,
            name: f.name,
            bandShort: bandInfo(f.band).short,
            ukCode: f.ukCode || '',
            pct: f.recPct,
            why: f.reason || 'Needs steady practice',
            examples: pattern && pattern.examples.length ? pattern.examples.slice(0, 2) : [],
            homeTip: f.homeTip || ''
          });
        });

        if (!rep.focusAreas.length && !rep.stuckAlert && rep.trickyPatterns.length) {
          var topPat = rep.trickyPatterns[0];
          if (topPat.count >= 2) {
            struggling.push({
              kind: 'pattern',
              activity: act,
              gameTitle: rep.title,
              section: rep.section,
              name: topPat.errorType ? topPat.errorType.replace(/[-_]+/g, ' ') : topPat.skill,
              bandShort: nowBand.short,
              ukCode: rep.ukCode || '',
              pct: rep.recentPct,
              why: 'Missed ' + topPat.count + ' times recently',
              examples: topPat.examples.slice(0, 2),
              homeTip: (rep.homeTips[0] && rep.homeTips[0].text) || ''
            });
          }
        }

        // Next to Teach: current working stage OR next unmastered stage
        if (rep.currentStage && !rep.expert && !rep.resting) {
          var cs = rep.currentStage;
          var key = act + '|' + cs.id;
          if (!nextSeen[key]) {
            nextSeen[key] = 1;
            nextToTeach.push({
              priority: cs.focus ? 4 : (wGames[act] ? 3 : 2),
              activity: act,
              gameTitle: rep.title,
              section: rep.section,
              skillName: cs.name,
              bandShort: cs.bandInfo.short,
              ukCode: cs.ukCode,
              ukTitle: cs.ukObjective ? cs.ukObjective.title : '',
              reason: cs.focus ? 'Active focus area — gentle daily reps help most'
                : ('Current step (Stage ' + cs.n + ' of ' + rep.mainTotal + ')'),
              homeTip: cs.homeTip || ''
            });
          }
        }
      }
    });

    // Also surface newly unlocked chapters in Next to Teach
    var graph = progressionGraph(store);
    graph.readyNext.forEach(function (rn) {
      var g = GAMES[rn.activity];
      if (!g || nextSeen[rn.activity]) return;
      nextSeen[rn.activity] = 1;
      var firstStage = g.stages && g.stages[0] ? g.stages[0] : null;
      nextToTeach.push({
        priority: 3,
        activity: rn.activity,
        gameTitle: g.title,
        section: g.section,
        skillName: firstStage ? firstStage.name : g.title,
        bandShort: bandInfo(g.range[0]).short,
        ukCode: (firstStage && firstStage.ukCode) || g.ukCode || '',
        ukTitle: firstStage && firstStage.ukCode && OBJECTIVES[firstStage.ukCode] ? OBJECTIVES[firstStage.ukCode].title : '',
        reason: rn.reason,
        homeTip: (firstStage && firstStage.homeTip) || g.homeTip || ''
      });
    });

    // Prioritize focus areas into Next to Teach too if not already listed
    struggling.forEach(function (st) {
      var k = st.activity + '|' + st.name;
      if (st.kind === 'focus' && !nextSeen[k]) {
        nextSeen[k] = 1;
        nextToTeach.push({
          priority: 5,
          activity: st.activity,
          gameTitle: st.gameTitle,
          section: st.section,
          skillName: st.name,
          bandShort: st.bandShort,
          ukCode: st.ukCode,
          ukTitle: st.ukCode && OBJECTIVES[st.ukCode] ? OBJECTIVES[st.ukCode].title : '',
          reason: 'Focus area needing gentle reinforcement',
          homeTip: st.homeTip
        });
      }
    });

    // Sort lists cleanly
    learned.sort(function (a, b) { return b.priority - a.priority || String(b.at || '').localeCompare(String(a.at || '')); });
    baselineCompare.sort(function (a, b) {
      return (b.hasGain ? 1 : 0) - (a.hasGain ? 1 : 0) || b.stagesGained - a.stagesGained || b.cardsGained - a.cardsGained || a.title.localeCompare(b.title);
    });
    nextToTeach.sort(function (a, b) { return b.priority - a.priority; });

    // Deduplicate Next to Teach by activity so parent gets varied actionable suggestions (up to 4)
    var uniqueNext = [];
    var usedAct = {};
    nextToTeach.forEach(function (item) {
      if (uniqueNext.length >= 4 || usedAct[item.activity]) return;
      usedAct[item.activity] = 1;
      uniqueNext.push(item);
    });

    // Build human 5-second headline summary
    var activeDayCount = Object.keys(wDays).length;
    var gamesPlayedCount = Object.keys(wGames).length;
    var headline = '';
    if (wTried === 0 && baselineCompare.length === 0) {
      headline = 'No sessions recorded yet. As soon as he plays his first game, his starting point is saved automatically so you can compare where he started against every new skill he learns.';
    } else if (wTried === 0) {
      var emptyLead = win === 'since-baseline' ? 'No new sessions logged since his baseline reset' : ('No sessions logged in the ' + windowLabel.toLowerCase() + ' yet');
      headline = emptyLead + '. Switch to "Since Start" to review his baseline progress across ' + baselineCompare.length + ' started ' + (baselineCompare.length === 1 ? 'chapter' : 'chapters') + '.';
    } else {
      var parts = [];
      var leadPrefix = win === 'since-baseline' ? 'Since his starting point' : ('In the ' + windowLabel.toLowerCase());
      parts.push(leadPrefix + ', he practised on ' + activeDayCount + ' ' + (activeDayCount === 1 ? 'day' : 'days') + ' across ' + gamesPlayedCount + ' ' + (gamesPlayedCount === 1 ? 'chapter' : 'chapters') + ' (' + wAcc + '% right first time)');
      if (learned.length) {
        var topNames = learned.slice(0, 2).map(function (l) { return l.name; }).join(' and ');
        parts.push('unlocked ' + learned.length + ' new ' + (learned.length === 1 ? 'milestone' : 'milestones') + ' including ' + topNames);
      } else {
        parts.push('built steady fluency on ' + wTried + ' items');
      }
      if (struggling.length) {
        parts.push('has ' + struggling.length + ' gentle focus ' + (struggling.length === 1 ? 'area' : 'areas') + ' queued for extra practice');
      } else {
        parts.push('has no tricky focus areas holding him back');
      }
      headline = parts[0] + ', ' + parts[1] + ', and ' + parts[2] + '.';
    }

    var pacingNote = '';
    if (wImp > 0) {
      pacingNote = 'Fast/rapid tapping happened on ' + wImp + ' ' + (wImp === 1 ? 'item' : 'items') + ' in this period — kept separate from his real understanding so rushing isn’t mistaken for not knowing.';
    } else if (wTried > 0) {
      pacingNote = 'Calm, steady pacing throughout this period (no rapid-tap resets).';
    }

    return {
      window: win,
      windowLabel: windowLabel,
      today: today,
      sinceDate: sinceDate,
      baselineDate: baselineDate,
      baselineLabel: baselineLabel,
      hasSavedBaseline: !!hubBase,
      headline: headline,
      pacingNote: pacingNote,
      windowStats: {
        activeDays: activeDayCount,
        gamesPlayed: gamesPlayedCount,
        tried: wTried,
        first: wFirst,
        accuracyPct: wAcc,
        prevAccuracyPct: pAcc,
        accuracyDelta: accDelta,
        impulsive: wImp
      },
      learned: learned.slice(0, 8),
      baselineCompare: baselineCompare,
      struggling: struggling.slice(0, 6),
      nextToTeach: uniqueNext
    };
  }

  var api = {
    version: 79,
    BANDS: BANDS,
    PRE_KS_STANDARDS: PRE_KS_STANDARDS,
    AET_BRANCHES: AET_BRANCHES,
    AET_STAGES: AET_STAGES,
    PFA_PILLARS: PFA_PILLARS,
    OBJECTIVES: OBJECTIVES,
    PATHWAYS: PATHWAYS,
    GAMES: GAMES,
    MASTERY_META: MASTERY_META,
    band: bandInfo,
    bandInfo: bandInfo,
    bandIndex: bandIndex,
    objective: objectiveInfo,
    game: game,
    stageMeta: stageMeta,
    masteryState: masteryState,
    independenceStage: independenceStage,
    summarizeAET: summarizeAET,
    summarizeGame: summarizeGame,
    summarizeHub: summarizeHub,
    progressionGraph: progressionGraph,
    validateBlueprint: validateBlueprint,
    chapterVisibility: chapterVisibility,
    sectionVisibility: sectionVisibility,
    captureBaseline: captureBaseline,
    learningStory: learningStory
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.Curriculum = api;
})(typeof window !== 'undefined' ? window : null);
