{
  const fixtures = [
    { opponent: 1, stadium: 'NIGHT', setting: 'under the floodlights', other: [2, 3] },
    { opponent: 2, stadium: 'DUSK', setting: 'at golden hour', other: [3, 1] },
    { opponent: 3, stadium: 'DAWN', setting: 'at dawn', other: [1, 2] },
  ];

  function create(seed) {
    return {
      round: 0,
      random: Soccer.random(seed ^ 0x984fed31),
      table: Soccer.config.teams.map((_, team) => ({
        team, played: 0, won: 0, lost: 0, goals: 0, against: 0, points: 0,
      })),
    };
  }

  function record(cup, teams, score, winner) {
    teams.forEach((team, side) => {
      const row = cup.table[team];
      row.played++;
      row.goals += score[side];
      row.against += score[1 - side];
      if (side === winner) {
        row.won++;
        row.points += 3;
      } else row.lost++;
    });
  }

  function complete(cup, score, winner) {
    const { opponent, other } = fixtures[cup.round];
    record(cup, [0, opponent], score, winner);
    const simulated = other.map(() => Math.floor(cup.random() * 4));
    const decidedByPenalties = simulated[0] === simulated[1];
    const winningSide = decidedByPenalties ? Number(cup.random() >= 0.5) : Number(simulated[1] > simulated[0]);
    record(cup, other, simulated, winningSide);
    cup.otherResult = { teams: other, score: simulated, winner: other[winningSide], decidedByPenalties };
  }

  function standings(cup) {
    return [...cup.table].sort((a, b) =>
      b.points - a.points || (b.goals - b.against) - (a.goals - a.against) ||
      b.goals - a.goals || a.team - b.team);
  }

  Soccer.tournament = { fixtures, create, complete, standings };
}
