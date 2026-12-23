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
    if (!Kit.soundsOn()) Skies.stop();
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
  $('gpBtn').onclick = () => {
    const p = ladder.panel();
    $('report').innerHTML = '<p>' + Kit.esc(p.where) + '</p>' +
      p.skills.map(k => Kit.esc(k.name) + ' — ' + k.f + ' of ' + k.t).join('<br>') +
      '<p>' + Kit.esc(p.rule) + '</p>';
    $('stage').innerHTML = p.stages.map(st =>
      `<option value="${st.n}" ${st.current ? 'selected' : ''}>${st.n}. ${st.name}</option>`).join('');
    $('restart').textContent = 'Start again from stage 1';
    $('treat').replaceChildren();
    Field.offers($('treat'), ladder, openGame);
    if(ladder.stage===63&&ladder.state.expert)Ending.button($('treat'),watchAgain);
    panel.showModal();
    pause();
  };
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
  soundControls();
  return panel;
}
