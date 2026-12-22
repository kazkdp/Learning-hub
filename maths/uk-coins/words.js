/* UK Coins & Shopping – what Ollie says out loud (window.CoinWords; node can load it to list the lines).
   The screen shows the whole instruction with its prices. Out loud it is short, so that every line can be recorded:
     CoinWords.spoken(text)   the words to say ('' = say nothing)
     CoinWords.doing(it)      in "Watch me": what Ollie says he is doing in this example
     CoinWords.step(it, a, v) in "Watch me": what he says as he does each thing
   The recorded lines are in tools/voice-lines/uk-coins.json; VOICE.md says how to record new ones. */
(function (root) {
  'use strict';
  var M = '(?:£[\\d.]+|\\d+p)';          // an amount: 5p, £2, £2.50
  var R = function (s) { return new RegExp('^' + s.replace(/~/g, M) + '$'); };
  var SHORT = [
    [R('Pay (~) for .*'), 'Pay $1.'],
    [R('It costs ~\\. Which note is just enough\\?'), 'Which note is just enough?'],
    [R('Find the smallest note that is more .*'), 'Find the smallest note that is more than the price.'],
    [R('It costs ~\\. (Give the next pound|Count out the pounds)\\.'), '$1.'],
    [R('Count ~\\. Then give one more pound\\.'), 'Count the pounds. Then give one more.'],
    [R('Count one coin for each pound\\. Stop .*'), 'Count one coin for each pound.'],
    [R('It is ~ altogether\\. (.*)'), 'Look at the total. $1'],
    [R('It costs ~\\. Have you got enough\\?'), 'Have you got enough?'],
    [R('You have ~\\. Is that ~ or more\\?'), 'Look at your money. Is it more than the price?'],
    [R('It costs ~\\. Tap the card to pay\\.'), 'Tap the card to pay.'],
    [R('Sold out: [^.]*\\. (.*)'), 'It is sold out. $1'], [R('It costs ~\\. Pay with your note\\.'), 'Pay with your note.'],
    [R('Now is there enough for the .*'), 'Now is there enough for this?'],
    [R('How much did you spend at the .*'), 'How much did you spend there?'],
    [R('It costs ~\\. Is there enough in the bank\\?'), 'Is there enough in the bank?'],
    [R('There is ~ in the bank\\. Is that ~ or more\\?'), 'Look at the money in the bank. Is it more than the price?'],
    [R('That is ~\\. The price is ~\\.'), 'Look at the price again.'],
    [R('It costs ~\\. They gave ~\\. Give the change\\.'), 'Give the change.'],
    [R('Count up from ~ to ~\\.'), 'Count up from the price.'],
    [R('Start with the biggest coin that fits .*'), 'Start with the biggest coin that fits.'],
    [R('You have ~\\. Count on to 100p\\.'), 'Count on to 100p.'],
    [R('Add up the prices\\. Stay .*'), 'Add up the prices. Don’t go over.'],
    [R('It was ~\\. Now (\\d+)% off\\..*'), 'Now it is $1 percent off. What do you pay?'],
    // not yet
    [R('That is ~\\. It is over ~\\. Swap one\\.'), 'That is too much money. Swap one.'],
    [R('~ is not enough for ~\\.'), 'That is not enough.'],
    [R('~ is too much\\. Fewer pounds will do\\.'), 'That is too much. Fewer pounds will do.'],
    [R('That is ~\\. It is too much\\. Take ~ off\\.'), 'That is too much. Take some off.'],
    [R('That is ~\\. You need ~ more\\.'), 'That is not enough. Add some more.'],
    [R('and ~ makes (~)'), '$1.'], [R('I put in (~)'), '$1.'],
    // the money games
    [R('~ is too much\\. Try another coin\\.'), 'That is too much. Try another coin.'],
    [R('The coins left can’t make ~\\. Try another way\\.'), 'The coins left can’t make it. Try another way.'],
    [R('It costs ~\\. Is this the right money\\?'), 'Is this the right money?'],
    [R('It costs ~\\. Have they given enough\\?'), 'Have they given enough?'],
    [R('Count the coins\\. The price is ~\\.'), 'Count the coins. Then look at the price.'],
    [R('You need ~ more, please\\.'), 'I need some more, please.'], [R('Here is ~ change\\.'), 'Here is your change.']
  ];
  function spoken(text) {
    var t = String(text == null ? '' : text).trim(), i, m;
    for (i = 0; i < SHORT.length; i++) if (SHORT[i][0].test(t)) { t = t.replace(SHORT[i][0], SHORT[i][1]); break; }
    if ((m = t.match(/^(?:£([\d.]+)|(\d+)p)\.?$/))) {     // just an amount: every pence, then fives to £2 and whole pounds to £10; others are there to read
      var p = m[2] ? +m[2] : Math.round(+m[1] * 100);
      return p < 100 || (p <= 200 && p % 5 === 0) || (p <= 1000 && p % 100 === 0) ? t.replace(/\.$/, '') + '.' : '';
    }
    return t.replace(/(\d+)% /g, '$1 percent ');
  }

  var DOING = {
    inout: 'Does money come in, or does it go out?', save: 'I save one pound each week.', yet: 'I look at the price. Then I look at the bank.', bill: 'I pay the bill first.',
    match: 'I put this coin in its place.', sort: 'I sort the coins.', scale: 'I make the scales level.', more: 'I look for the coin that is worth more.',
    count: 'I count the money.', pay: 'I look at the price. Then I pay.', same: 'I make the same money with different coins.', pound: 'I add coins to make £1.',
    next: 'I count the pounds. Then I give one more.', till: 'I scan my things. Then I pay.', paid: 'I look at the screen.', cardok: 'I look at the price. Then I look at the money in the bank.', change: 'I count up from the price.', enough: 'I look at the price. Then I count my coins.', basket: 'I add the pounds. Then I add the pence.',
    bankin: 'I put my money in the bank.', whichjar: 'I look whose card it is.', pin: 'I type my PIN. It is a secret.', payway: 'I look for something that can pay.', ask: 'I look at the picture. Then I choose.', oddline: 'I check my receipts.',
    putback: 'I look at the prices. One thing has to go back.', instead: 'It is sold out. That is OK. I choose something else.', bytap: 'I tap the card to pay.',
    shelves: 'I look at my list.', calc: 'I add the prices with the calculator.',
    budget: 'I choose things, and I stay in my budget.', card: 'I tap my card to pay.', deal: 'I look at the price for just one.', off: 'I take some money off the price.'
  };
  function doing(it) {
    if (it.kind === 'find') return it.price ? 'I look for a note that is enough.' : it.face !== 'n' ? 'There is no number. I look at the colour and the shape.' : 'I look for the ' + root.CoinsData.formatMoney(it.answer) + (it.answer >= 500 ? ' note.' : ' coin.');
    if (it.kind === 'place') return 'I have a ' + it.held + '. Where does it go?';
    if (it.whole) return 'I count one coin for each pound.';
    return DOING[it.kind];
  }
  var CHECK = { scale: 'I let go. The scales are level.', budget: 'I press Buy. I have not gone over.', pay: 'I press Pay.', next: 'I press Pay.', till: 'I press Pay.', change: 'That is the change.', same: 'That is the same money.', pound: 'That is £1.' };
  var POT = { copper: 'This one is copper.', silver: 'This one is silver.', gold: 'This one is gold round the edge.', round: 'This one is round.', corners: 'This one has corners.' };
  /* a = what is pressed (its data-act), v = its value, run = the money so far */
  function step(it, a, v, run) {
    var fm = root.CoinsData.formatMoney;
    if (a === 'check') return CHECK[it.kind];
    if (a === 'pot') return POT[v];
    if (a === 'add') return (it.kind === 'next' || it.kind === 'till') && !it.whole && run === it.target ? 'And one more.' : fm(run) + '.';
    if (a === 'get') return 'I put it in my basket.';
    if (a === 'bank') return 'In it goes.';
    if (a === 'tapcard') return 'I tap the card.';
    if (a === 'tapit') return it.fail ? 'The card did not work.' : 'I tap the card.';
    if (a === 'putback') return 'I put this one back. Now I have enough.';
    if (a === 'swap') return 'I choose this one.';
    if (it.kind === 'bytap') return 'I pay another way. That is OK.';
    if (a === 'jar') return 'It spends the money in this bank.';
    if (a === 'key') return v === 'OK' ? 'I press OK.' : '';
    if (a === 'week') return 'One more week. One more pound.';
    if (a === 'buyit') return 'Now I have enough. I can buy it.';
    if (a === 'paybill') return 'I pay the bill.';
    if (it.kind === 'bankin') return 'My money is in the bank.';
    if (it.kind === 'payway') return 'I can tap this one.';
    if (it.why) return it.why;
    if (a === 'scan') return 'I scan this one.';
    if (a === 'tap') return '';
    if (a === 'spot') return { card: 'The card goes on the card reader.', coin: 'The coin goes in the money box.', note: 'The note goes in the till.' }[it.held];
    if (a === 'shelf') return 'I choose this one.';
    if (a === 'hole') return 'Same shape, same colour, same size.';
    if (a === 'deal') return 'This one costs less for each one.';
    if (it.kind === 'paid') return it.answer ? 'It says Approved. Yes, it has paid.' : 'It has not paid yet.';
    if (it.kind === 'cardok') return it.answer ? 'Yes. There is enough.' : 'No. There is not enough.';
    if (it.kind === 'card') return 'This is how much is left.';
    if (a === 'pick' && it.price) return 'This note is enough.';
    if (it.kind === 'more') return 'This one is worth more.';
    if (it.kind === 'enough') return it.answer ? 'Yes. I have enough.' : 'No. I do not have enough.';
    return 'I press this one.';
  }

  var api = { spoken: spoken, doing: doing, step: step, DOING: DOING, CHECK: CHECK, POT: POT };
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.CoinWords = api;
})(typeof window !== 'undefined' ? window : globalThis);
