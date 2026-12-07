{
  const { pitch } = Soccer.config;
  const pilot = { autopilot: true };

  function stepPlayShot(world) {
    // Let both teams move into position before Senja's automated attack.
    world.step(world.state.time < 5 ? undefined : pilot);
  }

  function playFrameScore(state) {
    const { ball, players, score, selected } = state;
    if (state.time < 20 || state.time > 90) return -Infinity;
    if (state.celebration > 0 || state.pause > 0 || score[0] < 1 || score[0] > 2 || score[1] !== 0) return -Infinity;
    if (selected.team !== 0) return -Infinity;
    if (ball.owner || ball.trail.length < 8 || Math.hypot(ball.vx, ball.vy) < 285) return -Infinity;
    if (Math.hypot(ball.x - pitch.midX, ball.y - pitch.midY) < 24) return -Infinity;
    const others = players.filter(player => player !== selected);
    const clearance = Math.min(...others.map(player =>
      Math.min(Math.hypot(player.x - selected.x, player.y - selected.y),
        Math.hypot(player.x - selected.x, player.y - selected.y + 25))));
    const ballInFrame = ball.x > pitch.left + 65 && ball.x < pitch.right - 65;
    const ballClearance = Math.min(...players.map(player =>
      Math.hypot(player.x - ball.x, player.y - 13 - (ball.y - ball.z))));
    const tail = ball.trail[ball.trail.length - 1];
    const trailSpan = Math.hypot(ball.x - tail.x, ball.y - ball.z - (tail.y - tail.z));
    return (ballInFrame ? 9 : 0) + trailSpan + ball.z * 0.52
      + Math.min(clearance, 80) * 0.38 + Math.min(ballClearance, 52) * 0.24 + (score[0] === 1 ? 14 : 0);
  }

  Soccer.stageShot = function stageShot(name, world) {
    if (name !== 'play' && name !== 'end') return;
    world.start();
    if (name === 'end') {
      while (world.state.phase === 'play') world.step(pilot);
      return;
    }

    let bestTick = null;
    let bestScore = -Infinity;
    while (world.state.time < 90) {
      stepPlayShot(world);
      if (world.state.score[0] > 2) break;
      const score = playFrameScore(world.state);
      if (score > bestScore) {
        bestTick = world.state.tick;
        bestScore = score;
      }
    }
    if (bestTick === null) throw new Error('No active play frame matched the screenshot criteria');
    world.start();
    while (world.state.tick < bestTick) stepPlayShot(world);
  };
}
