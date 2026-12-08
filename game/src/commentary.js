{
  function say(state, line) {
    state.commentary = { line, timestamp: state.elapsed };
  }

  function kickoff(state) {
    const [home, away] = state.kits;
    say(state, `Kick off in the Golden Hour Cup — ${home.name} face ${away.name} ${state.fixture.setting}.`);
  }

  function chance(state, side) {
    say(state, `${state.kits[side].name} go for goal!`);
  }

  function goal(state, side) {
    say(state, `Goal for ${state.kits[side].name}! ${state.kits[0].short} ${state.score.join('–')} ${state.kits[1].short}.`);
  }

  function fullTime(state, winner) {
    const penalties = state.penalties ? ` They win the shootout ${state.penalties.score[winner]}–${state.penalties.score[1 - winner]}.` : '';
    say(state, `Full time — ${state.kits[winner].name} take three points.${penalties}`);
  }

  function champions(state) {
    const winner = Soccer.tournament.standings(state.cup)[0].team;
    say(state, `Full time — ${Soccer.config.teams[winner].name} lift the Golden Hour Cup!`);
  }

  Soccer.commentary = { say, kickoff, chance, goal, fullTime, champions };
}
