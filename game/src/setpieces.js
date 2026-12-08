{
  const { pitch, step } = Soccer.config;
  const { clamp, distance, direction, nearest } = Soccer.tactics;
  const goal = { left: 400, right: 880, top: 307, bottom: 487 };
  const penaltySpot = { x: 640, y: 563 };
  const message = (state, line) => Soccer.commentary.say(state, line);

  function trySlide(state, player, input = {}) {
    const { owner, x, y } = state.ball;
    if (!owner || owner.team === player.team || player.slideCooldown > 0 || distance(owner, player) > 49) return null;
    const dx = input.x || input.y ? input.x : x - player.x;
    const dy = input.x || input.y ? input.y : y - player.y;
    const length = Math.hypot(dx, dy) || 1;
    const origin = { x: player.x, y: player.y };
    const reach = { x: dx / length * 34, y: dy / length * 34 };
    const gap = target => {
      const t = clamp(((target.x - origin.x) * reach.x + (target.y - origin.y) * reach.y) / 1156, 0, 1);
      return Math.hypot(target.x - origin.x - t * reach.x, target.y - origin.y - t * reach.y);
    };
    player.x = clamp(origin.x + reach.x, pitch.left + 11, pitch.right - 11);
    player.y = clamp(origin.y + reach.y, pitch.top + 11, pitch.bottom - 11);
    player.slideCooldown = 1.1;
    player.slide = 0.26;
    const ballGap = gap({ x, y });
    const contact = gap(owner) < 18;
    if (ballGap < 12 && (!contact || ballGap < gap(owner) + 3)) return 'won';
    if (contact) return 'foul';
    return null;
  }

  function chooseSlide(state, input) {
    const owner = state.ball.owner;
    if (!owner || input.autopilot) return null;
    if (input.tackle && owner.team === 1) return { player: state.selected, aim: input };
    const candidates = state.teams[1 - owner.team].filter(player => player.role && player !== state.selected && !player.slideCooldown);
    const defender = nearest(candidates, owner);
    if (!defender || distance(defender, owner) > 45 || state.random() >= step * 1.1) return null;
    const bias = (state.random() - 0.5) * 2.6;
    const angle = Math.atan2(owner.y - defender.y, owner.x - defender.x) + bias;
    return { player: defender, aim: { x: Math.cos(angle), y: Math.sin(angle) } };
  }

  function freeKick(state, team, spot) {
    const sign = direction(team);
    const x = clamp(spot.x, pitch.left + 20, pitch.right - 20);
    const y = clamp(spot.y, pitch.top + 38, pitch.bottom - 38);
    const taker = nearest(state.teams[team].slice(1), { x, y });
    const target = { x: team === 0 ? pitch.right : pitch.left, y: pitch.midY };
    const angle = Math.atan2(target.y - y, target.x - x);
    const wallX = x + Math.cos(angle) * 92;
    const wallY = y + Math.sin(angle) * 92;
    const walls = state.teams[1 - team].slice(1, 4);
    walls.forEach((player, index) => {
      const offset = (index - 1) * 30;
      player.x = clamp(wallX - Math.sin(angle) * offset, pitch.left + 15, pitch.right - 15);
      player.y = clamp(wallY + Math.cos(angle) * offset, pitch.top + 14, pitch.bottom - 14);
      player.face = -sign;
    });
    const keeper = state.teams[1 - team][0];
    keeper.x = target.x - sign * 23;
    keeper.y = pitch.midY;
    taker.x = x - sign * 23;
    taker.y = y;
    taker.face = sign;
    Object.assign(state.ball, { x, y, z: 0, vx: 0, vy: 0, vz: 0, owner: null, receiver: null, trail: [] });
    if (team === 0) state.selected = taker;
    state.charge = 0;
    state.phase = 'freekick';
    state.setPiece = { team, taker, walls, target, wait: 1.3 };
    state.events.push('whistle');
    message(state, `Free kick in a dangerous area… ${state.kits[team].name} stand over the ball.`);
  }

  function updateFreeKick(state, input, kick) {
    const piece = state.setPiece;
    const { ball } = state;
    if (piece.team === 0) {
      if (input.pointer) piece.target = input.pointer;
      if (input.charge) state.charge = Math.min(1, state.charge + step / 0.9);
      if (!input.shoot) return;
    } else {
      piece.wait -= step;
      if (piece.wait > 0) return;
      piece.target.y += state.random() < 0.5 ? -45 : 45;
      state.charge = 0.82;
    }
    const angle = Math.atan2(piece.target.y - ball.y, piece.target.x - ball.x);
    piece.taker.x = ball.x - Math.cos(angle) * 21;
    piece.taker.y = ball.y - Math.sin(angle) * 21;
    kick(state, piece.taker, piece.target, Math.max(0.16, state.charge), true);
    state.phase = 'play';
    state.setPiece = null;
  }

  function beginShootout(state) {
    state.phase = 'shootout';
    state.penalties = { team: 0, attempts: [[], []], score: [0, 0], flight: null };
    message(state, 'Level at full time. The Golden Hour Cup fixture goes to penalties.');
    state.events.push('whistle');
  }

  function remainingWinner(penalties) {
    const [home, away] = penalties.score;
    const [a, b] = penalties.attempts.map(attempts => attempts.length);
    if (a >= 5 && a === b && home !== away) return Number(away > home);
    if (a <= 5 && b <= 5 && home > away + 5 - b) return 0;
    if (a <= 5 && b <= 5 && away > home + 5 - a) return 1;
    return null;
  }

  function takePenalty(state, point) {
    const penalties = state.penalties;
    const humanShot = penalties.team === 0;
    const inside = point.x >= goal.left && point.x <= goal.right && point.y >= goal.top && point.y <= goal.bottom;
    if (!inside) return;
    const aim = humanShot ? point : {
      x: goal.left + 24 + state.random() * (goal.right - goal.left - 48),
      y: goal.top + 20 + state.random() * (goal.bottom - goal.top - 40),
    };
    const dive = humanShot ? goal.left + 42 + state.random() * (goal.right - goal.left - 84)
      : point.x < 640 ? 466 : 814;
    const scored = Math.abs(dive - aim.x) > 103;
    penalties.flight = { aim, dive, scored, time: 0 };
    state.events.push('kick');
  }

  function updateShootout(state, input) {
    const penalties = state.penalties;
    const flight = penalties.flight;
    if (!flight) {
      if (input.pass) takePenalty(state, input.pass);
      return null;
    }
    flight.time += step;
    if (!flight.recorded && flight.time >= 0.48) {
      const team = penalties.team;
      penalties.attempts[team].push(flight.scored);
      if (flight.scored) penalties.score[team]++;
      state.events.push(flight.scored ? 'goal' : 'save');
      message(state, `${state.kits[team].name}: ${flight.scored ? 'scores' : 'saved'}! Penalties ${penalties.score.join('–')}.`);
      flight.recorded = true;
    }
    if (flight.time < 1.45) return null;
    const winner = remainingWinner(penalties);
    if (winner !== null) return winner;
    penalties.flight = null;
    penalties.team = 1 - penalties.team;
    return null;
  }

  Soccer.setpieces = { trySlide, chooseSlide, freeKick, updateFreeKick, beginShootout, updateShootout, goal, penaltySpot };
}
