{
  const { width, height, pitch, teams } = Soccer.config;
  const { left, right, top, bottom, midX, midY, goalHalf } = pitch;
  const ivory = '#fff0d8';
  const ink = '#19162a';

  Soccer.createRenderer = function createRenderer(canvas, seed) {
    const ctx = canvas.getContext('2d');
    const backdrop = document.createElement('canvas');
    backdrop.width = width;
    backdrop.height = height;
    const bg = backdrop.getContext('2d');
    let random = Soccer.random(seed);
    let stadium;
    const fans = [];
    const confetti = Array.from({ length: 108 }, () => [random(), random(), random(), random()]);

    function rect(c, x, y, w, h, color) {
      c.fillStyle = color;
      c.fillRect(x, y, w, h);
    }
    function shape(c, points, color) {
      c.beginPath();
      points.forEach(([x, y], index) => index ? c.lineTo(x, y) : c.moveTo(x, y));
      c.closePath();
      c.fillStyle = color;
      c.fill();
    }
    function line(c, x, y, x2, y2, color, size = 1) {
      c.strokeStyle = color;
      c.lineWidth = size;
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x2, y2);
      c.stroke();
    }
    function ellipse(c, x, y, rx, ry, color) {
      c.fillStyle = color;
      c.beginPath();
      c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
      c.fill();
    }
    function label(value, x, y, size, color = ivory, { align = 'center', weight = 800, spacing = 0, family = 'system-ui' } = {}) {
      ctx.font = `${weight} ${size}px ${family}`;
      ctx.textAlign = align;
      ctx.textBaseline = 'middle';
      ctx.letterSpacing = `${spacing}px`;
      ctx.fillStyle = color;
      ctx.fillText(value, x, y);
    }

    function sunset() {
      const sky = bg.createLinearGradient(0, 0, 0, 241);
      ['#241a41', '#563251', '#ad595e', '#f5a36d'].forEach((color, index) => sky.addColorStop(index / 3, color));
      rect(bg, 0, 0, width, 244, sky);
      const halo = bg.createRadialGradient(1010, 107, 14, 1010, 107, 164);
      halo.addColorStop(0, '#ffd79688');
      halo.addColorStop(1, '#ffd79600');
      rect(bg, 820, 0, 380, 242, halo);
      ellipse(bg, 1010, 107, 51, 51, '#ffc58a');
      for (let band = 0; band < 6; band++) {
        const y = 101 + band * 8;
        rect(bg, 952, y, 117, 2 + band * 0.6, '#bc7066');
      }
      for (let i = 0; i < 21; i++) {
        const x = random() * width;
        const y = 28 + random() * 132;
        const w = 27 + random() * 145;
        line(bg, x, y, x + w, y, '#ffa9862c', 1 + random() * 3);
      }
      shape(bg, [[0, 161], [93, 123], [156, 143], [226, 122], [332, 169], [448, 157], [569, 187], [707, 139],
        [807, 170], [920, 135], [1050, 176], [1195, 142], [1280, 158], [1280, 244], [0, 244]], '#553951');
      shape(bg, [[0, 178], [130, 155], [288, 177], [360, 160], [540, 190], [680, 174], [823, 182], [966, 168],
        [1137, 187], [1280, 168], [1280, 244], [0, 244]], '#353047');
    }

    function terraces() {
      rect(bg, 0, 194, width, 541, '#221c2e');
      for (const [x, y, w, rows, count] of [[28, 172, 1224, 4, 156], [27, 687, 1226, 4, 145], [10, 266, 68, 29, 7], [1202, 266, 68, 29, 7]]) {
        for (let row = 0; row < rows; row++) {
          const yy = y + row * 13;
          rect(bg, x, yy + 6, w, 7, row % 2 ? '#45304a' : '#503749');
          for (let col = 0; col < count; col++) {
            if (random() < 0.17) continue;
            const xx = x + (col + 0.35 + random() * 0.46) * w / count;
            fans.push({ x: xx, y: yy + random() * 3, color: ['#fa925b', '#60beb1', '#cf729f', '#ffce8e', '#76648d'][Math.floor(random() * 5)], offset: random() * 7 });
          }
        }
      }
      for (const x of [104, 1176]) {
        line(bg, x, 217, x + (x < midX ? 12 : -12), 96, '#392c44', 5);
        rect(bg, x - 24, 94, 49, 14, '#4b354b');
        for (let lamp = 0; lamp < 5; lamp++) {
          const lx = x - 18 + lamp * 9;
          ellipse(bg, lx, 100, 3, 3, '#ffeac9');
        }
      }
    }

    function turf() {
      const grass = bg.createLinearGradient(0, 210, 0, 682);
      Soccer.stadiums.grass[stadium].forEach((color, index) => grass.addColorStop([0, 0.56, 1][index], color));
      rect(bg, 82, 218, 1116, 457, '#16352e');
      rect(bg, 88, 222, 1104, 443, grass);
      for (let stripe = 0; stripe < 12; stripe++) {
        if (stripe % 2 === 0) rect(bg, left + stripe * (right - left) / 12, top, (right - left) / 12, bottom - top, '#c4f27b15');
      }
      for (let i = 0; i < 14000; i++) {
        rect(bg, 89 + random() * 1102, 223 + random() * 441, 1 + random() * 3, 1,
          random() > 0.5 ? '#c8ef9b16' : '#0c392d22');
      }
      bg.strokeStyle = '#e8f1c9';
      bg.lineWidth = 2.5;
      bg.strokeRect(left, top, right - left, bottom - top);
      line(bg, midX, top, midX, bottom, '#e8f1c9', 2.5);
      bg.beginPath();
      bg.arc(midX, midY, 61, 0, Math.PI * 2);
      bg.stroke();
      ellipse(bg, midX, midY, 3, 3, '#e8f1c9');
      for (const sign of [-1, 1]) {
        const x = sign < 0 ? left : right;
        bg.strokeRect(x, midY - 119, -sign * 147, 238);
        bg.strokeRect(x, midY - 77, -sign * 55, 154);
        ellipse(bg, x - sign * 106, midY, 3, 3, '#e8f1c9');
        bg.beginPath();
        bg.arc(x - sign * 106, midY, 60, sign < 0 ? -0.82 : Math.PI - 0.82, sign < 0 ? 0.82 : Math.PI + 0.82);
        bg.stroke();
        const netX = x + sign * 39;
        rect(bg, Math.min(netX, x), midY - goalHalf, 39, goalHalf * 2, '#9cbdad43');
        for (let y = midY - goalHalf + 7; y < midY + goalHalf; y += 8) line(bg, x, y, netX, y, '#e0e6c28e');
        for (let i = 7; i < 39; i += 8) line(bg, x + sign * i, midY - goalHalf, x + sign * i, midY + goalHalf, '#e0e6c28e');
        line(bg, x, midY - goalHalf, netX, midY - goalHalf, '#fff3d8', 4);
        line(bg, x, midY + goalHalf, netX, midY + goalHalf, '#fff3d8', 4);
        line(bg, netX, midY - goalHalf, netX, midY + goalHalf, '#fff3d8', 4);
        for (const y of [top, bottom]) {
          ellipse(bg, x, y, 4, 4, '#ffbd72');
          shape(bg, [[x, y - 13], [x + 12, y - 10], [x, y - 6]], sign < 0 ? teams[0].color : teams[1].color);
          line(bg, x, y, x, y - 13, '#fff2d6', 1.5);
        }
      }
      rect(bg, 0, 729, width, 71, ink);
      line(bg, 0, 729, width, 729, '#775166', 2);
    }

    function stands(state, time) {
      const cheering = state.celebration > 0 || state.phase === 'end';
      for (const fan of fans) {
        const lift = cheering ? Math.abs(Math.sin(time * 9 + fan.offset)) * 7 : 0;
        rect(ctx, fan.x - 2, fan.y + 4 - lift, 5, 5 + lift * 0.2, fan.color);
        rect(ctx, fan.x - 1, fan.y + 1 - lift, 3, 3, '#e9af89');
        if (cheering && fan.offset < 2) line(ctx, fan.x - 3, fan.y + 5 - lift, fan.x - 5, fan.y - lift, fan.color, 2);
      }
      for (const [x, name, color] of state.kits.map((team, side) => [side ? 951 : 169, team.name.toUpperCase(), team.color])) {
        rect(ctx, x, 670, 160, 21, ink);
        rect(ctx, x, 670, 160, 2, color);
        label(name, x + 80, 682, 10, color, { spacing: 2 });
      }
    }

    function scoreboard(state) {
      const x = 327;
      shape(ctx, [[x, 21], [953, 21], [941, 84], [339, 84]], '#171529');
      line(ctx, 347, 83, 933, 83, '#a46775', 1);
      const seconds = Math.floor(state.time);
      const clock = `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
      for (const [team, position] of [[0, 453], [1, 827]]) {
        const style = state.kits[team];
        const badge = team === 0 ? 362 : 917;
        shape(ctx, [[badge - 8, 39], [badge + 8, 39], [badge + 6, 55], [badge, 61], [badge - 6, 55]], style.color);
        line(ctx, badge - 4, 53, badge + 4, 45, style.dark, 2.4);
        label(style.short, position, 53, 15, style.light, { spacing: 1.1 });
      }
      rect(ctx, 552, 30, 176, 45, '#30263b');
      rect(ctx, 603, 30, 74, 45, '#0e1020');
      label(state.score[0], 581, 53, 32);
      label(state.score[1], 699, 53, 32);
      rect(ctx, 390, 88, 500, 24, '#171529');
      label(`GOLDEN HOUR CUP · MATCH ${state.cup.round + 1} OF 3 · ${state.fixture.stadium}`,
        640, 100, 15, ivory, { spacing: 2 });
      label(clock, 640, 53, 20, '#ffdbad', { family: 'monospace' });
    }

    function drawPlayer(player, state, time) {
      const selected = player.team === 0 && state.selected === player && state.phase !== 'end';
      const winning = state.phase === 'end' && state.score[player.team] > state.score[1 - player.team];
      const celebrating = winning || (state.celebration > 0 && state.scorer === player.team);
      const { x, y } = player;
      const hop = celebrating ? Math.abs(Math.sin(time * 8 + player.role * 1.2)) * 10 : 0;
      const gait = Math.sin(player.gait) * 3;
      const team = state.kits[player.team];
      const kit = player.role === 0 ? team.light : team.color;
      if (stadium === 'DAWN') shape(ctx, [[x - 9, y], [x + 8, y], [x + 53, y + 16], [x + 39, y + 20]], '#28364957');
      ellipse(ctx, x + 5, y + 8, 17, 8, '#102e2675');
      if (selected) {
        ctx.strokeStyle = '#fff3a5';
        ctx.lineWidth = 2.3;
        ctx.beginPath();
        ctx.ellipse(x, y + 7, 19, 10, 0, 0, Math.PI * 2);
        ctx.stroke();
        shape(ctx, [[x - 7, y - 41], [x + 7, y - 41], [x, y - 32]], '#fff3a5');
      }
      ctx.save();
      ctx.translate(x, y - hop);
      if (player.slide > 0) ctx.rotate(player.face * 1.02 * player.slide / 0.26);
      const skin = ['#e2a172', '#a96c52', '#f6b989', '#bb805f', '#d99975'][(player.role + player.team) % 5];
      line(ctx, -5, 3, -7, 12 + gait, '#20263a', 6);
      line(ctx, 5, 3, 7, 12 - gait, '#20263a', 6);
      line(ctx, -10, 13 + gait, -4, 13 + gait, '#fdf1d7', 3);
      line(ctx, 4, 13 - gait, 10, 13 - gait, '#fdf1d7', 3);
      for (const sign of [-1, 1]) line(ctx, sign * 9, -9, sign * 17, celebrating ? -21 : 0, skin, 4);
      shape(ctx, [[-15, -11], [-8, -17], [8, -17], [15, -11], [12, -5], [9, -7], [8, 4], [-8, 4], [-9, -7], [-12, -5]], team.dark);
      shape(ctx, [[-13, -11], [-7, -16], [7, -16], [13, -11], [11, -7], [8, -9], [7, 3], [-7, 3], [-8, -9], [-11, -7]], kit);
      line(ctx, -6, 1, 6, -11, player.role ? team.light : team.color, 3);
      ellipse(ctx, player.face * 1.7, -20, 7.1, 7.8, skin);
      ellipse(ctx, -player.face * 0.8, -24, 6.6, 4.5, '#352438');
      rect(ctx, player.face * 4, -20, 2, 1.5, '#39263b');
      ctx.restore();
      if (selected) {
        rect(ctx, x - 15, y + 19, 30, 4, '#192b2d');
        rect(ctx, x - 15, y + 19, 30 * player.stamina, 4, player.stamina < 0.25 ? '#ff925b' : '#e9ed90');
        if (state.charge > 0) rect(ctx, x - 15, y + 25, 30 * state.charge, 3, '#ffab69');
      }
    }

    function drawBall(ball) {
      for (let i = ball.trail.length - 1; i >= 0; i--) {
        const point = ball.trail[i];
        const opacity = (1 - i / ball.trail.length) * 0.75;
        if (i > 0) {
          const before = ball.trail[i - 1];
          line(ctx, point.x, point.y - point.z, before.x, before.y - before.z, `rgba(255,227,155,${opacity})`, 2 + opacity * 9);
        }
      }
      ellipse(ctx, ball.x + ball.z * 0.19, ball.y + 4, 8 + ball.z * 0.1, 4 + ball.z * 0.04, '#0f302a84');
      const y = ball.y - ball.z;
      const radius = 6.5 + ball.z * 0.095;
      ellipse(ctx, ball.x, y, radius + 1.2, radius + 1.2, '#25463b');
      ellipse(ctx, ball.x, y, radius, radius, '#fff7d9');
      shape(ctx, [[ball.x - 3, y - 2], [ball.x + 1, y - 4], [ball.x + 4, y - 1], [ball.x + 2, y + 3], [ball.x - 2, y + 3]], '#29263a');
    }

    function ticker(state) {
      if (!state.commentary) return;
      rect(ctx, 0, 692, width, 37, '#15192d');
      rect(ctx, 0, 692, width, 1, '#c4a270');
      label('LIVE', 74, 712, 13, '#ffcf88', { spacing: 2 });
      rect(ctx, 112, 703, 1, 17, '#765975');
      label(state.commentary.line, 133, 712, 17, ivory, { align: 'left', weight: 650 });
    }

    function controls(state) {
      rect(ctx, 0, 729, width, 71, ink);
      line(ctx, 0, 729, width, 729, '#775166', 1);
      const hints = [['WASD / ↑↓←→', 'MOVE'], ['CLICK', 'PASS'], ['HOLD SPACE', 'SHOOT'], ['SHIFT', 'SPRINT'], ['Q / TAB', 'SWITCH'], ['X', 'SLIDE TACKLE']];
      const positions = [169, 345, 521, 683, 834, 996];
      hints.forEach(([key, action], index) => {
        const x = positions[index];
        label(key, x, 752, 14, ivory, { family: 'monospace' });
        label(action, x, 774, 10, '#c5aabb', { spacing: 2 });
      });
      if (state.phase === 'play') {
        const x = 1122;
        label('STAMINA', x + 46, 750, 10, '#c5aabb', { spacing: 1.6 });
        rect(ctx, x, 767, 92, 5, '#3f354d');
        rect(ctx, x, 767, 92 * state.selected.stamina, 5, state.selected.stamina < 0.25 ? '#ff8b49' : '#c3e681');
      }
    }

    function drawConfetti(time) {
      confetti.forEach(([x, y, spin, color], i) => {
        const px = 80 + x * 1120 + Math.sin(time * 3 + spin * 12) * 22;
        const py = 168 + ((y + time * (0.14 + spin * 0.08)) % 1) * 520;
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(time * spin * 5 + i);
        rect(ctx, 0, 0, 4 + spin * 7, 2 + Math.abs(Math.cos(time * 7 + i)) * 3, [teams[0].color, teams[1].color, ivory][Math.floor(color * 3)]);
        ctx.restore();
      });
    }

    function cupTable(state, time) {
      const final = state.phase === 'champions';
      const rows = Soccer.tournament.standings(state.cup);
      const winner = teams[rows[0].team];
      rect(ctx, 0, 112, width, 617, '#101325be');
      if (final) drawConfetti(time);
      rect(ctx, 220, 147, 840, 530, '#14172c');
      rect(ctx, 220, 147, 840, 4, '#ffc978');
      label(final ? 'GOLDEN HOUR CUP CHAMPIONS' : 'GOLDEN HOUR CUP STANDINGS', 640, 184, 18, '#ffce8a', { spacing: 4 });
      label(final ? winner.name.toUpperCase() : `ROUND ${state.cup.round + 1} COMPLETE`, 640, 237, 44, final ? winner.light : ivory);
      if (final) {
        ctx.strokeStyle = '#ffb75f';
        ctx.lineWidth = 5;
        ctx.strokeRect(911, 209, 75, 24);
        shape(ctx, [[919, 196], [978, 196], [972, 230], [959, 244], [952, 244], [952, 257],
          [971, 257], [971, 266], [926, 266], [926, 257], [945, 257], [945, 244], [938, 244], [925, 230]], '#ffd185');
      }
      const columns = [621, 692, 765, 839, 913, 985];
      ['P', 'W', 'L', 'GF', 'GA', 'PTS'].forEach((heading, index) =>
        label(heading, columns[index], 298, 13, '#c7b5cb', { spacing: 1 }));
      rows.forEach((row, index) => {
        const y = 335 + index * 59;
        const kit = teams[row.team];
        rect(ctx, 260, y - 24, 760, 48, index === 0 ? '#383047' : '#21243a');
        rect(ctx, 260, y - 24, 5, 48, kit.color);
        label(index + 1, 291, y, 17, '#d9c7db');
        label(kit.name, 327, y, 24, kit.light, { align: 'left' });
        [row.played, row.won, row.lost, row.goals, row.against, row.points].forEach((value, col) =>
          label(value, columns[col], y, 21, col === 5 ? '#ffd185' : ivory));
      });
      const other = state.cup.otherResult;
      if (other) {
        const [home, away] = other.teams.map(team => teams[team].name);
        const penalties = other.decidedByPenalties ? ` · ${teams[other.winner].name} won on penalties` : '';
        label(`Elsewhere · ${home} ${other.score.join('–')} ${away}${penalties}`, 640, 568, 15, '#d9c7db');
      }
      label(final ? 'R  /  RESTART CUP' : 'ENTER  /  NEXT MATCH     ·     R  /  RESTART CUP',
        640, 629, 15, '#ffd185', { spacing: 2 });
    }

    function freeKickOverlay(state) {
      const { ball, setPiece } = state;
      ctx.save();
      ctx.setLineDash([8, 8]);
      line(ctx, ball.x, ball.y, setPiece.target.x, setPiece.target.y, '#fff3aa', 3);
      ctx.restore();
      const { x, y } = setPiece.target;
      line(ctx, x - 9, y, x + 9, y, '#fff3aa', 2);
      line(ctx, x, y - 9, x, y + 9, '#fff3aa', 2);
      rect(ctx, 422, 117, 436, 83, '#17172dee');
      rect(ctx, 422, 117, 436, 3, '#ffc978');
      label('FREE KICK', 640, 147, 31, '#ffd185', { spacing: 3 });
      label(setPiece.team ? `${state.kits[1].name} prepare to shoot` : 'Aim with mouse · Hold and release Space',
        640, 178, 16);
      rect(ctx, 567, 190, 146, 4, '#544254');
      rect(ctx, 567, 190, 146 * state.charge, 4, '#ffb86e');
    }

    function shootoutOverlay(state) {
      const { goal, penaltySpot } = Soccer.setpieces;
      const { score, team, attempts, flight } = state.penalties;
      const defendingKit = state.kits[1 - team];
      rect(ctx, 225, 129, 830, 535, '#13182cf7');
      rect(ctx, 225, 129, 830, 3, '#ffd185');
      label('PENALTY SHOOTOUT', 640, 163, 24, '#ffd185', { spacing: 4 });
      label(`${state.kits[0].short}     ${score.join(' – ')}     ${state.kits[1].short}`, 640, 207, 37);
      attempts.forEach((results, side) => {
        const recent = results.slice(-5);
        for (let i = 0; i < 5; i++) {
          const x = (side ? 759 : 411) + 27 * i;
          ellipse(ctx, x, 249, 6, 6, recent[i] === undefined ? '#556079' : recent[i] ? '#98e4ae' : '#ff8a8e');
        }
      });
      rect(ctx, goal.left, goal.top, goal.right - goal.left, goal.bottom - goal.top, '#243756');
      for (let x = goal.left; x <= goal.right; x += 24) line(ctx, x, goal.top, x, goal.bottom, '#657a8b', 1);
      for (let y = goal.top; y <= goal.bottom; y += 18) line(ctx, goal.left, y, goal.right, y, '#657a8b', 1);
      line(ctx, goal.left, goal.bottom, goal.left, goal.top, ivory, 5);
      line(ctx, goal.left, goal.top, goal.right, goal.top, ivory, 5);
      line(ctx, goal.right, goal.top, goal.right, goal.bottom, ivory, 5);
      const progress = flight ? Math.min(1, flight.time / 0.48) : 0;
      const diveX = flight ? 640 + (flight.dive - 640) * progress : 640;
      ctx.save();
      ctx.translate(diveX, 442 - progress * 42);
      if (flight) ctx.rotate(Math.sign(flight.dive - 640) * progress * 1.1);
      line(ctx, -14, 31, -6, 11, defendingKit.dark, 8);
      line(ctx, 14, 31, 6, 11, defendingKit.dark, 8);
      line(ctx, -23, -11, 23, -11, defendingKit.color, 9);
      rect(ctx, -13, -15, 26, 29, defendingKit.light);
      ellipse(ctx, 0, -24, 8, 9, '#da946d');
      ctx.restore();
      const endpoint = flight?.aim || penaltySpot;
      ellipse(ctx, penaltySpot.x + (endpoint.x - penaltySpot.x) * progress,
        penaltySpot.y + (endpoint.y - penaltySpot.y) * progress, 10 - progress * 4, 10 - progress * 4, ivory);
      const prompt = team === 0 ? 'Click inside the goal to shoot' : 'Click a side of the goal to dive';
      label(flight?.recorded ? (flight.scored ? 'GOAL!' : 'SAVED!') : prompt, 640, 618, 22, '#ffd185');
    }

    function overlay(state, time) {
      if (state.phase === 'freekick') {
        freeKickOverlay(state);
      } else if (state.phase === 'shootout') {
        shootoutOverlay(state);
      } else if (state.phase === 'table' || state.phase === 'champions') {
        cupTable(state, time);
      } else if (state.phase === 'title') {
        ctx.save();
        ctx.transform(1, 0, -0.13, 1, 0, 0);
        label('SENJA STRIKERS', 652 + 3, 132 + 4, 60, '#482840', { weight: 950, spacing: -1.7 });
        label('SENJA STRIKERS', 652, 132, 60, ivory, { weight: 950, spacing: -1.7 });
        ctx.restore();
        shape(ctx, [[543, 172], [743, 172], [732, 205], [532, 205]], '#ffad72');
        label('GOLDEN HOUR CUP', 640, 155, 16, '#ffd297', { spacing: 4 });
        label('ENTER  /  KICK OFF', 639, 189, 13, ink, { spacing: 1.5 });
      } else if (state.phase === 'end') {
        rect(ctx, 150, 233, 980, 420, '#17253745');
        drawConfetti(time);
        shape(ctx, [[422, 319], [872, 319], [851, 558], [407, 558]], '#151527');
        const result = state.penalties?.score || state.score;
        const winningTeam = state.kits[Number(result[1] > result[0])];
        const winner = winningTeam.color;
        line(ctx, 422, 319, 872, 319, winner, 3);
        label('FULL TIME', 640, 351, 16, '#ffb67f', { spacing: 4 });
        label(state.score.join(' – '), 640, 413, 72, ivory, { weight: 950 });
        const margin = state.penalties ? ` · ${result.join('–')} ON PENALTIES` : '';
        label(`${winningTeam.name.toUpperCase()} WIN${margin}`, 640, 475, 19, winningTeam.light, { spacing: 1 });
        label('ENTER FOR STANDINGS · R RESTARTS CUP', 640, 525, 13, '#d7b8cb', { spacing: 2 });
      } else if (state.celebration > 0) {
        drawConfetti(time);
        shape(ctx, [[475, 276], [815, 276], [802, 369], [462, 369]], ink);
        label('GOAL!', 640, 312, 48, state.kits[state.scorer].light, { weight: 950 });
        label(state.kits[state.scorer].name.toUpperCase(), 640, 351, 12, ivory, { spacing: 2.5 });
      } else if (state.pause > 0) {
        rect(ctx, 554, 157, 172, 38, '#171529');
        line(ctx, 554, 157, 726, 157, '#ffd185', 2);
        label('KICK OFF', 640, 177, 18, ivory, { spacing: 4 });
      }
    }

    function buildStadium(state) {
      stadium = state.fixture.stadium;
      random = Soccer.random(seed);
      fans.length = 0;
      const art = { rect, shape, ellipse };
      if (stadium === 'NIGHT') Soccer.stadiums.night(bg, art, random);
      else if (stadium === 'DAWN') Soccer.stadiums.dawn(bg, art, random);
      else sunset();
      terraces();
      turf();
      if (stadium === 'NIGHT') Soccer.stadiums.floodlights(bg, art);
    }
    return function render(state, time) {
      if (stadium !== state.fixture.stadium) buildStadium(state);
      ctx.drawImage(backdrop, 0, 0);
      stands(state, time);
      scoreboard(state);
      for (const player of [...state.players].sort((a, b) => a.y - b.y)) drawPlayer(player, state, time);
      drawBall(state.ball);
      controls(state);
      overlay(state, time);
      ticker(state);
    };
  };
}
