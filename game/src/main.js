{
  const canvas = document.querySelector('#game');
  const status = document.querySelector('#status');
  const params = new URLSearchParams(location.search);
  const parsedSeed = Number.parseInt(params.get('seed'), 10);
  const seed = Number.isFinite(parsedSeed) ? parsedSeed : 1;
  const world = Soccer.createWorld(seed);
  const render = Soccer.createRenderer(canvas, seed);
  const shot = params.get('shot');

  if (shot) {
    Soccer.stageShot(shot, world);
    render(world.state, world.state.time);
    requestAnimationFrame(() => { window.__shotReady = true; });
  } else {
    const audio = Soccer.createAudio();
    const input = Soccer.createInput(canvas, audio.unlock);
    const { step } = Soccer.config;
    let last = performance.now();
    let accumulator = 0;
    let animation = 0;

    let announced;
    function announceEvents() {
      const { events, commentary } = world.state;
      for (const event of events.splice(0)) audio.play(event);
      if (commentary && commentary !== announced) {
        status.textContent = commentary.line;
        announced = commentary;
      }
    }
    document.addEventListener('visibilitychange', () => {
      accumulator = 0;
      last = performance.now();
      input.clear();
    });
    status.textContent = 'Senja Strikers — Golden Hour Cup. Press Enter or click the pitch to kick off.';
    function frame(now) {
      const elapsed = Math.min(0.25, (now - last) / 1000);
      last = now;
      animation += elapsed;
      accumulator += elapsed;
      while (accumulator >= step) {
        const controls = input.read();
        const phase = world.state.phase;
        if (phase === 'title' && controls.start) {
          world.start();
          input.clear();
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
