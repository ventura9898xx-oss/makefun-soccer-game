'use strict';

const Soccer = {};
Soccer.config = {
  width: 1280,
  height: 800,
  step: 1 / 60,
  duration: 120,
  pitch: { left: 150, right: 1130, top: 233, bottom: 653, midX: 640, midY: 443, goalHalf: 57 },
  teams: [
    { name: 'Senja Strikers', short: 'SEN', color: '#ff8b49', light: '#ffd196', dark: '#562641' },
    { name: 'Bayu Rovers', short: 'BAY', color: '#54e3cf', light: '#c8fff0', dark: '#16394b' },
    { name: 'Karang City', short: 'KAR', color: '#f34c70', light: '#ffbec8', dark: '#591a39' },
    { name: 'Lembah United', short: 'LEM', color: '#ac80ff', light: '#e6d3ff', dark: '#39266b' },
  ],
};
