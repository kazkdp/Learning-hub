// On the front page there is no lesson (no ladder), so only the route and the sound are shown.
function setupPanel({ watchAgain, ladder, show, warmups, voiceOn, openGame, next, demonstrate, pause, resume }) {
  const $ = id => document.getElementById(id);
  function soundControls() {
    const on = Kit.soundsOn() || voiceOn();
    $('soundBtn').setAttribute('aria-label', on ? 'Sound on' : 'Sound off');
    $('soundBtn').innerHTML = '<span class="ico">' + (on ? '🔔' : '🔕') +
      '</span><span class="tool-text">Sound ' + (on ? 'on' : 'off') + '</span>';
    $('sounds').textContent = 'Sounds ' + (Kit.soundsOn() ? 'on' : 'off');
    $('voice').textContent = 'Voice ' + (voiceOn() ? 'on' : 'off');
    if (!voiceOn()) Kit.stopSpeaking();
    if (ladder && !Kit.soundsOn()) Skies.stop();
  }
  $('soundBtn').onclick = () => {
    const on = !Kit.soundsOn() && !voiceOn();
    Kit.setting('sounds',on);
    Kit.setting('readAloud',on);
    soundControls();
  };
  $('sounds').onclick = () => { Kit.setting('sounds',!Kit.soundsOn()); soundControls(); };
  $('voice').onclick = () => { Kit.setting('readAloud',!voiceOn()); soundControls(); };
  const panel = $('panel');
  // Where "Carry on" goes: a year to start around, and one topic to work on.
  function route() {
    const { program, open } = Topics, topics = program.topics(), now = program.program().startAt || 'eyfs';
    const button = (parent, words, on, action, to = '') => {
      const btn = document.createElement('button');
      btn.className = 'pp-key' + (on ? ' is-lead' : '');
      btn.setAttribute('aria-pressed', String(on));
      btn.textContent = words;
      btn.onclick = () => { action?.(); open(to); };
      parent.append(btn);
    };
    $('startAround').replaceChildren(); $('topicList').replaceChildren();
    for (const s of Route.STARTS) button($('startAround'), s.name, s.id === now, () => program.startAround(s.id));
    button($('topicList'), 'Let the app choose', !topics.some(t => t.chosen), () => program.choose(''));
    for (const t of topics) {
      if (t.year !== null) button($('topicList'), `${t.title} (${Route.yearName(t.year)}, ${t.stage} of ${t.of} done)`, t.chosen, () => program.choose(t.ch));
      else button($('topicList'), t.title + ' (all done: practise again)', false, null, t.ch);
    }
  }
  $('gpBtn').onclick = () => {
    route();
    $('lessonTools').hidden = !ladder;
    if (!ladder) return panel.showModal();
    const p = ladder.panel();
    $('report').innerHTML = '<p>' + Kit.esc(p.where) + '</p>' +
      p.skills.map(k => Kit.esc(k.name) + ' — ' + k.f + ' of ' + k.t).join('<br>') +
      '<p>' + Kit.esc(p.rule) + '</p>';
    $('stage').innerHTML = p.stages.map(st =>
      `<option value="${st.n}" ${st.current ? 'selected' : ''}>${st.n}. ${st.name}</option>`).join('');
    $('restart').textContent = 'Start this topic again';
    $('treat').replaceChildren();
    Field.offers($('treat'), ladder, openGame);
    if(Topics.program.allDone())Ending.button($('treat'),watchAgain);
    panel.showModal();
    pause();
  };
  soundControls();
  if (!ladder) return panel;
  panel.onclose = () => { resume(); };
  function leaveForLesson() {
    panel.close();
    show.stop();
    // Starting a lesson from the end card also starts the next sitting.
    if (ladder.sitting() >= ladder.RULES.sitting) {
      ladder.newSitting();
      Hands.newSitting();
    }
  }
  function change(action) {
    leaveForLesson();
    warmups.length = 0;
    action();
    next();
  }
  $('move').onclick = () => change(() => ladder.moveTo(+$('stage').value));
  $('easier').onclick = () => change(ladder.easier);
  $('harder').onclick = () => change(ladder.harder);
  $('replay').onclick = () => {
    leaveForLesson();
    demonstrate({card:ladder.state.seen.includes(ladder.stage) ? 'again' : 'new', stage:ladder.stage});
  };
  $('restart').onclick = () => {
    if ($('restart').textContent.startsWith('Tap')) change(() => { Weather.keep.reset(); Hands.newSitting(); ladder.restart(); });
    else $('restart').textContent = 'Tap again to restart and keep stars';
  };
  return panel;
}
