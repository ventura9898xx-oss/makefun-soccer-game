{
  const { pitch, duration, step } = Soccer.config;
  const { distance, clamp, direction, nearest, createFormation, supportPosition, keeperPosition, attackingPlay } = Soccer.tactics;
  const kickoff = (state, team) => {
    for (const player of state.players) {
      player.x = player.homeX;
      player.y = player.homeY;
      player.face = direction(player.team);
      player.ready = 0;
      player.recover = 0;
      player.slide = 0;
      player.slideCooldown = 0;
    }
    const striker = state.teams[team][4];
    striker.x = pitch.midX - direction(team) * 21;
    striker.y = pitch.midY;
    state.selected = state.teams[0][4];
    state.manual = 0;
    state.charge = 0;
    state.ball = { x: pitch.midX, y: pitch.midY, vx: 0, vy: 0, z: 0, vz: 0, owner: striker, lock: 0, trail: [] };
    state.pause = 0.6;
  };

  function movePlayer(player, dx, dy, dt, sprint, speed, stopAtTarget = false) {
    const length = Math.hypot(dx, dy);
    const run = sprint && length > 0 && player.stamina > 0.05;
    player.stamina = clamp(player.stamina + dt * (run ? -0.31 : 0.21), 0, 1);
    const pace = speed * (0.84 + player.stamina * 0.16) * (run ? 1.48 : 1);
    if (length < 0.01) return;
    const travel = stopAtTarget ? Math.min(length, pace * dt) : pace * dt;
    player.x = clamp(player.x + dx / length * travel, pitch.left + 11, pitch.right - 11);
    player.y = clamp(player.y + dy / length * travel, pitch.top + 11, pitch.bottom - 11);
    player.gait += travel * 0.18;
    if (Math.abs(dx) > 1) player.face = Math.sign(dx);
  }

  function kick(state, player, target, power, shot) {
    const ball = state.ball;
    const dx = target.x - player.x;
    const dy = target.y - player.y;
    const length = Math.hypot(dx, dy) || 1;
    const speed = shot ? 645 + 325 * power : clamp(length * 1.67, 365, 730);
    ball.x = player.x + dx / length * 21;
    ball.y = player.y + dy / length * 21;
    ball.vx = dx / length * speed;
    ball.vy = dy / length * speed;
    const keeperRelease = !shot && player.role === 0;
    ball.z = keeperRelease ? 25 : 0;
    ball.vz = shot ? 95 + power * 63 : keeperRelease ? 68 : 0;
    ball.owner = null;
    ball.lock = 0.18;
    ball.kicker = player;
    ball.receiver = shot ? null : target;
    ball.trail.length = 0;
    if (!shot && player.team === 0) state.selected = target;
    state.charge = 0;
    state.events.push('kick');
    if (shot && state.phase === 'play') Soccer.commentary.chance(state, player.team);
  }

  function selectPass(player, teammates, pointer) {
    const dx = pointer.x - player.x;
    const dy = pointer.y - player.y;
    const length = Math.hypot(dx, dy);
    const rate = teammate => {
      const tx = teammate.x - player.x;
      const ty = teammate.y - player.y;
      const gap = Math.hypot(tx, ty);
      const alignment = length && gap ? (tx * dx + ty * dy) / (length * gap) : 0;
      return alignment * 250 - distance(teammate, pointer) * 0.38 - gap * 0.12;
    };
    return teammates.filter(teammate => teammate !== player).reduce((best, teammate) => rate(teammate) > rate(best) ? teammate : best);
  }

  function runPlayers(state, input, dt) {
    const { ball, teams } = state;
    state.manual = Math.max(0, state.manual - dt);
    const defending = ball.owner?.team !== 0 && ball.receiver?.team !== 0;
    const chasers = teams.map(team => nearest(team.slice(1), ball));
    if (input.switchPlayer) {
      if (defending) {
        state.selected = nearest(teams[0].filter(player => player !== state.selected), ball);
      } else {
        const index = teams[0].indexOf(state.selected);
        state.selected = teams[0][(index + 1) % teams[0].length];
      }
      state.manual = 1.25;
    } else if (defending && state.manual === 0 && distance(chasers[0], ball) + 42 < distance(state.selected, ball)) {
      state.selected = chasers[0];
    }

    if (input.autopilot && ball.owner?.team === 0) state.selected = ball.owner;
    const controlled = state.selected;
    if (ball.owner === controlled && !input.autopilot) {
      if (input.pass) kick(state, controlled, selectPass(controlled, teams[0], input.pass), 0, false);
      else if (input.shoot) {
        const y = pitch.midY + clamp((pitch.midY - controlled.y) * -0.26, -42, 42);
        kick(state, controlled, { x: pitch.right + 15, y }, Math.max(0.12, state.charge), true);
      } else if (input.charge) state.charge = Math.min(1, state.charge + dt / 0.73);
    } else {
      state.charge = 0;
    }

    for (const player of state.players) {
      const friendly = teams[player.team];
      const opponents = teams[1 - player.team];
      player.ready = Math.max(0, player.ready - dt);
      player.recover = Math.max(0, player.recover - dt);
      if (player === controlled && !input.autopilot) {
        movePlayer(player, input.x || 0, input.y || 0, dt, input.sprint, 208);
        continue;
      }

      let target;
      let pressing = false;
      if (ball.owner === player) {
        const play = attackingPlay(player, friendly, opponents, player.team === 0);
        if (player.ready === 0 && play.shot) kick(state, player, play.shot, play.power, true);
        else if (player.ready === 0 && play.pass) kick(state, player, play.pass, 0, false);
        target = play.move || player;
      } else if (player.role === 0) {
        target = keeperPosition(player, ball);
      } else if (ball.receiver === player || (chasers[player.team] === player && ball.owner?.team !== player.team)) {
        target = { x: ball.x + ball.vx * 0.07, y: ball.y + ball.vy * 0.07 };
        pressing = true;
      } else {
        target = supportPosition(player, ball, ball.owner?.team === player.team);
      }
      const pace = player.role === 0 ? 167 : player.team === 0 ? 202 : pressing ? 187 : 162;
      movePlayer(player, target.x - player.x, target.y - player.y, dt, pressing && input.autopilot && player.team === 0, pace, true);
    }
  }

  function collect(state, player) {
    const { ball } = state;
    ball.owner = player;
    ball.receiver = null;
    ball.z = ball.vz = ball.vx = ball.vy = 0;
    ball.trail.length = 0;
    ball.lock = 0.46;
    player.ready = player.role ? 0.24 : 0.44;
    if (player.team === 0) state.selected = player;
    state.charge = 0;
  }

  function resolveSlide(state, input) {
    const pieces = Soccer.setpieces;
    const attempt = pieces.chooseSlide(state, input);
    if (!attempt) return;
    const { player, aim } = attempt;
    const carrier = state.ball.owner;
    const result = pieces.trySlide(state, player, aim);
    if (result === 'won') {
      collect(state, player);
      carrier.recover = 0.85;
      state.events.push('kick');
    } else if (result === 'foul') {
      const progress = (carrier.x - pitch.midX) * direction(carrier.team);
      if (progress >= 0) {
        pieces.freeKick(state, carrier.team, carrier);
      } else {
        // Restart immediately with the fouled side in possession in its own half.
        collect(state, carrier);
        player.recover = 1.2;
        state.events.push('whistle');
        Soccer.commentary.say(state, `Foul. ${state.kits[carrier.team].name} keep possession.`);
      }
    }
  }

  function scoreGoal(state, team) {
    state.score[team] += 1;
    state.scorer = team;
    state.celebration = 2.15;
    state.events.push('goal');
    Soccer.commentary.goal(state, team);
  }

  function advanceBall(state, dt) {
    const { ball } = state;
    ball.lock = Math.max(0, ball.lock - dt);
    if (ball.owner) {
      const player = ball.owner;
      ball.x = player.x + player.face * 16;
      ball.y = player.y + 7;
      const tackler = nearest(state.teams[1 - player.team], ball);
      if (!ball.lock && !tackler.recover && distance(tackler, ball) < (tackler.role ? 19 : 25)) {
        collect(state, tackler);
        player.recover = 1.05;
        state.events.push('kick');
      }
      if (player.role !== 0 && (ball.x <= pitch.left || ball.x >= pitch.right) && Math.abs(ball.y - pitch.midY) < pitch.goalHalf) {
        scoreGoal(state, ball.x >= pitch.right ? 0 : 1);
      }
      return;
    }

    const speed = Math.hypot(ball.vx, ball.vy);
    if (speed > 285) {
      ball.trail.unshift({ x: ball.x, y: ball.y, z: ball.z });
      ball.trail.length = Math.min(12, ball.trail.length);
    } else ball.trail.pop();
    ball.x += ball.vx * dt;
    ball.y += ball.vy * dt;
    ball.z = Math.max(0, ball.z + ball.vz * dt);
    ball.vz = ball.z > 0 ? ball.vz - 290 * dt : 0;
    const drag = Math.exp(-(ball.z > 0 ? 0.27 : ball.receiver ? 1.15 : 1.83) * dt);
    ball.vx *= drag;
    ball.vy *= drag;

    const keeper = state.teams[ball.x < pitch.midX ? 0 : 1][0];
    if (ball.z < 28 && ball.vx * direction(keeper.team) < 0 && distance(keeper, ball) < 21) {
      collect(state, keeper);
      state.events.push('save');
      return;
    }
    if (ball.x < pitch.left || ball.x > pitch.right) {
      if (Math.abs(ball.y - pitch.midY) < pitch.goalHalf && ball.z < 55) {
        scoreGoal(state, ball.x > pitch.right ? 0 : 1);
        return;
      }
      ball.x = clamp(ball.x, pitch.left, pitch.right);
      ball.vx *= -0.69;
    }
    if (ball.y < pitch.top || ball.y > pitch.bottom) {
      ball.y = clamp(ball.y, pitch.top, pitch.bottom);
      ball.vy *= -0.73;
    }
    if (ball.z > 18) return;
    const receiver = nearest(state.players.filter(player => player !== ball.kicker || !ball.lock), ball);
    if (distance(receiver, ball) < (speed > 590 ? 16 : 23)) collect(state, receiver);
    if (speed < 115) ball.receiver = null;
  }

  Soccer.createWorld = function createWorld(seed = 1) {
    const world = {
      reset(cup = Soccer.tournament.create(seed)) {
        const players = createFormation();
        const fixture = Soccer.tournament.fixtures[cup.round];
        this.state = {
          random: Soccer.random(seed ^ Math.imul(cup.round + 1, 0x71ea310f)),
          cup, fixture, kits: [Soccer.config.teams[0], Soccer.config.teams[fixture.opponent]],
          players, teams: [players.slice(0, 5), players.slice(5)], score: [0, 0], tick: 0,
          elapsed: 0, time: 0, events: [], celebration: 0, scorer: null, phase: 'title',
        };
        kickoff(this.state, 0);
      },
      start(cup) {
        this.reset(cup);
        this.state.phase = 'play';
        this.state.events.push('whistle');
        Soccer.commentary.kickoff(this.state);
      },
      finish(winner) {
        const state = this.state;
        Soccer.tournament.complete(state.cup, state.score, winner);
        state.phase = 'end';
        state.events.push('fulltime');
        Soccer.commentary.fullTime(state, winner);
      },
      step(input = {}) {
        const state = this.state;
        state.elapsed += step;
        if (input.restart && ['end', 'table', 'champions'].includes(state.phase)) {
          this.start();
          return;
        }
        if (input.start && state.phase === 'end') {
          state.phase = state.cup.round === 2 ? 'champions' : 'table';
          if (state.phase === 'champions') Soccer.commentary.champions(state);
          return;
        }
        if (input.start && state.phase === 'table') {
          state.cup.round++;
          this.start(state.cup);
          return;
        }
        if (state.phase === 'freekick') {
          Soccer.setpieces.updateFreeKick(state, input, kick);
          return;
        }
        if (state.phase === 'shootout') {
          const winner = Soccer.setpieces.updateShootout(state, input);
          if (winner !== null) this.finish(winner);
          return;
        }
        if (state.phase !== 'play') return;
        state.tick += 1;
        state.time = Math.min(duration, state.tick * step);
        if (state.time >= duration) {
          if (state.score[0] === state.score[1]) Soccer.setpieces.beginShootout(state);
          else this.finish(Number(state.score[1] > state.score[0]));
          return;
        }
        if (state.celebration > 0) {
          state.celebration -= step;
          if (state.celebration <= 0) kickoff(state, 1 - state.scorer);
        } else if (state.pause > 0) state.pause -= step;
        else {
          for (const player of state.players) {
            player.slide = Math.max(0, player.slide - step);
            player.slideCooldown = Math.max(0, player.slideCooldown - step);
          }
          resolveSlide(state, input);
          if (state.phase === 'play') {
            runPlayers(state, input, step);
            advanceBall(state, step);
          }
        }
      },
    };
    world.reset();
    return world;
  };
}
