{
  const { pitch } = Soccer.config;
  const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  const direction = team => team === 0 ? 1 : -1;
  const formation = [[30, 0], [225, -112], [225, 112], [353, 0], [457, 85]];

  function nearest(players, target) {
    return players.reduce((best, player) => !best || distance(player, target) < distance(best, target) ? player : best, null);
  }

  function createFormation() {
    return [0, 1].flatMap(team => formation.map(([depth, offset], role) => {
      const x = (team === 0 ? pitch.left : pitch.right) + direction(team) * depth;
      const y = pitch.midY + offset * direction(team);
      return { team, role, x, y, homeX: x, homeY: y, face: direction(team), stamina: 1, gait: 0 };
    }));
  }

  function supportPosition(player, ball, attacking) {
    const shift = clamp((ball.x - pitch.midX) * 0.47, -190, 190);
    return {
      x: clamp(player.homeX + shift + (attacking ? 52 * direction(player.team) : 0), pitch.left + 45, pitch.right - 45),
      y: clamp(player.homeY + (ball.y - pitch.midY) * 0.22, pitch.top + 34, pitch.bottom - 34),
    };
  }

  function keeperPosition(player, ball) {
    const sign = direction(player.team);
    const line = player.team === 0 ? pitch.left : pitch.right;
    const depth = (ball.x - line) * sign;
    const incoming = ball.vx * sign < -80 && depth < 205;
    const projectedY = incoming ? ball.y + ball.vy * Math.max(0, depth - 20) / Math.abs(ball.vx) : ball.y;
    return {
      x: line + sign * (depth < 115 && !ball.owner && ball.z < 16 ? clamp(depth, 18, 70) : 20),
      y: pitch.midY + clamp((projectedY - pitch.midY) * (incoming ? 0.83 : 0.38), -51, 51),
    };
  }

  function passingLane(from, to, opponents) {
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    return Math.min(...opponents.map(opponent => {
      const ratio = clamp(((opponent.x - from.x) * dx + (opponent.y - from.y) * dy) / (dx * dx + dy * dy || 1), 0, 1);
      return Math.hypot(opponent.x - from.x - dx * ratio, opponent.y - from.y - dy * ratio);
    }));
  }

  function attackingPlay(player, teammates, opponents, ambitious = false) {
    const sign = direction(player.team);
    const goal = player.team === 0 ? pitch.right : pitch.left;
    const depth = (goal - player.x) * sign;
    const keeper = opponents[0];
    const aim = pitch.midY + (keeper.y >= pitch.midY ? -46 : 46);
    if (player.role && depth < (ambitious ? 285 : 235) && Math.abs(player.y - pitch.midY) < 160) {
      return { shot: { x: goal + sign * 14, y: aim }, power: ambitious ? 0.82 : 0.58 };
    }

    const defender = nearest(opponents, player);
    if (player.role === 0 || distance(defender, player) < (ambitious ? 74 : 59)) {
      const candidates = teammates.filter(teammate => teammate !== player && teammate.role);
      const rate = teammate => {
        const progress = (teammate.x - player.x) * sign;
        const lane = passingLane(player, teammate, opponents);
        const space = distance(nearest(opponents, teammate), teammate);
        return Math.min(lane, 90) * 1.8 + Math.min(space, 110) * 0.65 + progress * 0.69 - distance(player, teammate) * 0.28;
      };
      const receiver = candidates.reduce((best, teammate) => rate(teammate) > rate(best) ? teammate : best);
      if (player.role === 0 || rate(receiver) > 12) return { pass: receiver };
    }
    const lane = player.y - defender.y;
    return { move: { x: player.x + sign * 110, y: pitch.midY + (distance(defender, player) < 95 ? (lane >= 0 ? 92 : -92) : 0) } };
  }

  Soccer.tactics = { distance, clamp, direction, nearest, createFormation, supportPosition, keeperPosition, attackingPlay };
}
