{
  const { pitch } = Soccer.config;
  const pilot = { autopilot: true };

  function stepPlayShot(world, delay) {
    // Let both teams move into position before Senja's automated attack.
    world.step(world.state.time < delay ? undefined : pilot);
  }

  function playFrameScore(state) {
    const { ball, players, score, selected } = state;
    if (state.time < 9 || state.time > 90) return -Infinity;
    if (state.celebration > 0 || state.pause > 0 || score[0] !== 1 || score[1] !== 0) return -Infinity;
    if (selected.team !== 0) return -Infinity;
    if (ball.owner || ball.receiver || ball.kicker?.team !== 0 || ball.vx < 285 || ball.trail.length < 8 || Math.hypot(ball.vx, ball.vy) < 285) return -Infinity;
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
      + Math.min(clearance, 80) * 0.38 + Math.min(ballClearance, 52) * 0.24;
  }

  function winStagedFixture(world, score) {
    world.state.score = score;
    world.finish(0);
    world.step({ start: true });
  }

  function arriveAtRound(world, round) {
    world.start();
    for (let index = 0; index < round; index++) {
      winStagedFixture(world, [2 + index, index]);
      world.step({ start: true });
    }
  }

  Soccer.stageShot = function stageShot(name, world) {
    if (name === 'kickoff') {
      world.start();
      return;
    }
    if (name === 'freekick') {
      arriveAtRound(world, 2);
      world.state.score = [1, 1];
      world.state.tick = 4032;
      world.state.time = world.state.tick * Soccer.config.step;
      Soccer.setpieces.freeKick(world.state, 0, { x: 838, y: 493 });
      world.state.setPiece.target = { x: pitch.right + 22, y: pitch.midY - 49 };
      world.state.charge = 0.68;
      return;
    }
    if (name === 'champions') {
      arriveAtRound(world, 2);
      winStagedFixture(world, [3, 2]);
      world.state.time = Soccer.config.duration;
      return;
    }
    if (name !== 'play') throw new Error(`Unknown screenshot scene: ${name}`);
    for (const delay of [3, 0]) {
      arriveAtRound(world, 1);
      let bestTick = null;
      let bestScore = -Infinity;
      while (world.state.phase === 'play' && world.state.time < 90) {
        stepPlayShot(world, delay);
        if (world.state.score[0] > 1 || world.state.score[1] > 0) break;
        const score = playFrameScore(world.state);
        if (score > bestScore) {
          bestTick = world.state.tick;
          bestScore = score;
        }
      }
      if (bestTick !== null) {
        arriveAtRound(world, 1);
        while (world.state.tick < bestTick) stepPlayShot(world, delay);
        return;
      }
    }
    throw new Error('No active play frame matched the screenshot criteria');
  };
}
