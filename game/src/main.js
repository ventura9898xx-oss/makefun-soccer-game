{
  const canvas = document.querySelector('#game');
  const status = document.querySelector('#status');
  const world = Soccer.createWorld();
  const params = new URLSearchParams(location.search);
  const parsedSeed = Number.parseInt(params.get('seed'), 10);
  const render = Soccer.createRenderer(canvas, Number.isFinite(parsedSeed) ? parsedSeed : 1);
  const shot = params.get('shot');

  if (shot) {
    Soccer.stageShot(shot, world);
    render(world.state, world.state.time);
    requestAnimationFrame(() => { window.__shotReady = true; });
  } else {
    const audio = Soccer.createAudio();
    const input = Soccer.createInput(canvas, audio.unlock);
    const { step, teams } = Soccer.config;
    let last = performance.now();
    let accumulator = 0;
    let animation = 0;

    function announceEvents() {
      for (const event of world.state.events.splice(0)) {
        audio.play(event);
        const { score, scorer } = world.state;
        if (event === 'goal') status.textContent = `Goal for ${teams[scorer].name}. ${score.join(' to ')}.`;
        if (event === 'fulltime') {
          const winner = score[0] === score[1] ? 'Draw.' : `${teams[Number(score[1] > score[0])].name} win.`;
          status.textContent = `Full time. ${score.join(' to ')}. ${winner} Press R to play again.`;
        }
      }
    }
    document.addEventListener('visibilitychange', () => {
      accumulator = 0;
      last = performance.now();
      input.clear();
    });
    status.textContent = 'Senja Strikers. Press Enter or click the pitch to kick off.';
    function frame(now) {
      const elapsed = Math.min(0.25, (now - last) / 1000);
      last = now;
      animation += elapsed;
      accumulator += elapsed;
      while (accumulator >= step) {
        const controls = input.read();
        const phase = world.state.phase;
        if ((phase === 'title' && controls.start) || (phase === 'end' && controls.restart)) {
          world.start();
          input.clear();
          status.textContent = 'Kick off. Senja Strikers against Bayu Rovers.';
        } else world.step(controls);
        announceEvents();
        accumulator -= step;
      }
      render(world.state, animation);
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }
}
