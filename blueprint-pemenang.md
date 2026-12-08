# Winner Blueprint — Senja Strikers v2 (best-soccer-game-20261207-1600)

Written 8 Dec 2026, before the v2 build, per Imam's Winner-Imitation Rule
(playbook: `~/workspace/custom-skills/makefun_bounty_playbook/SKILL.md`).
Patterns and specs only — no code, art, or text copied from any other entry.

## What could be measured (blind rounds hide the top of the field)

- The leaderboard and round board are HIDDEN for this bounty (verified via
  connector 8 Dec): no top-10 titles, screenshots, or build volumes are
  visible. The only field data available is our own rounds + the five
  entries above/below us after round 2 (CLI `rounds`).
- Baseline to beat — our v1 "Senja Strikers" (submission
  01a25170-ec49-760a-963d-b5c7af3fbafa, commit 838b5090):
  round 1: 473 / 9,305, score 682,659. Round 2: 4,856 / 12,105, same
  score 682,659 (the score is stable; the field grew). v1 build volume:
  720 authored of 748 counted lines (96.2%), 3 sessions, 15 text turns,
  3 screenshots (start / play / end of ONE match, one stadium, 2 teams).
- Neighbours after round 2 (places 4,851–4,861, scores 682,180–682,925 —
  a very tight band): titles are ALL English, event-branded, and several
  carry a format spec: "Lantern League — Midnight Six-a-Side Soccer",
  "FLOODLIGHT Night 7v7 Soccer", "Floodlight Final: Ember Rovers v
  Cobalt Athletic", "Ember Cup — Floodlight Final", "Comet Cup: Rooftop
  Five", "Ember League — Foxes vs Wolves". Pattern: LEAGUE/CUP/FINAL
  framing, named teams on both sides, floodlight/night settings, format
  counts (6-a-side, 7v7) in the title.
- Judging (kit RULES.txt): the judge sees ONE contact sheet (cover large
  on top, the rest small below) + a short source outline (file paths,
  sizes, first declarations). Criterion 1 = completeness of a soccer game
  VISIBLE in the screenshots: pitch, two goals, two teams, ball,
  scoreboard, clock, a match that can end. Criterion 5 = source
  structure as shown by file/function names. The sheet takes most of the
  judge's tokens — screenshots dominate.

## Gaps in v1 against that pattern

1. Single friendly match, 2 teams, 1 stadium (sunset only), 1 kit pair.
2. Only 3 screenshots; no tournament/league context, no set pieces, no
   table — the sheet shows one match, not a competition.
3. Title is a bare name ("Senja Strikers") with no spec, no cup/league
   framing, no format count — every neighbour title carries one.
4. Build volume (720 authored lines) is far below the measured winner
   floor from the point-and-click post-mortem (≥3,000 authored lines /
   ≥250 turns for a ~13.8k field; this field is 12.1k).

## v2 targets (hard numbers for the build brief)

- **Format:** "Golden Hour Cup" — a 4-team mini tournament: Senja
  Strikers + Bayu Rovers + 2 NEW teams with distinct jerseys
  (Karang City, Lembah United). Player plays Senja through 3 fixtures;
  points table (standings) updated between matches; champion screen
  with trophy + confetti at the end.
- **Stadium variants:** at least 3 backdrops across fixtures — Golden
  Hour dusk (existing sunset), Night Floodlights, Dawn — visibly
  different on the contact sheet.
- **Set pieces:** slide tackle + fouls that concede FREE KICKS (aim
  with mouse, charge with Space, defensive wall); PENALTY SHOOTOUT
  when a cup fixture ends level (alternating kicks, click to aim,
  keeper dives).
- **Live English commentary ticker** naming events as they happen
  (kickoff, chances, goals, free kicks, full time, champions).
- **Scoreboard** shows fixture label (e.g. "GOLDEN HOUR CUP · MATCH 2
  OF 3 · NIGHT"), both team shorts, score, match clock.
- **Screenshots: always 4**, four DIFFERENT dense states:
  1. `1-kickoff.jpg` (cover) — cup kickoff under floodlights, fixture
     banner + commentary line visible, both teams lined up.
  2. `2-action.jpg` — mid-match dusk action, shot on goal with ball
     trail, score + clock visible.
  3. `3-setpiece.jpg` — free kick moment: wall, aim guide, "FREE KICK"
     banner.
  4. `4-champions.jpg` — final standings table + champions celebration
     (trophy, confetti) or full-time result with the table.
  Each ≤256 KiB, long side ≤1280, short side ≥480 (kit spec).
- **Title as English spec sheet** (repo About + README heading + page
  title): "Senja Strikers — Golden Hour Cup: 4 teams · 3 stadiums ·
  free kicks & penalty shootouts · live commentary · league table".
- **Volume:** grow authored source substantially toward the winner
  floor — new modules with clear single jobs and descriptive names
  (tournament.js, setpieces.js, commentary.js, stadiums.js), existing
  files revised by targeted edits (≥2 write/edit passes on revised
  files). Report the final authored-line and turn counts honestly.
- **All in-game text in English.** No copied names/art/code from any
  commercial game or other entry; all team names are our own.

## Safety rule for the final

v2 is judged from round 3. After round 3 publishes, compare its score
with the v1 baseline (682,659): if v2 scores WORSE, pin v1 as final
(`final best-soccer-game-20261207-1600 01a25170-...`) before the 16:00
UTC deadline; if the round-3 result is not visible in time and there is
any doubt near the deadline, pin v1. Never leave a worse version as the
counted entry.
