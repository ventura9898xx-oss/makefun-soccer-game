{
  const { width } = Soccer.config;
  const grass = {
    NIGHT: ['#51b77f', '#298961', '#236b57'],
    DUSK: ['#2f9d64', '#217954', '#1c5c4c'],
    DAWN: ['#83a56b', '#4b855d', '#356c59'],
  };

  function gradient(ctx, colors) {
    const sky = ctx.createLinearGradient(0, 0, 0, 220);
    colors.forEach((color, index) => sky.addColorStop(index / (colors.length - 1), color));
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, 244);
  }

  function night(ctx, art, random) {
    gradient(ctx, ['#060c26', '#121c46', '#24476a']);
    for (let i = 0; i < 110; i++) {
      const x = random() * width;
      const y = random() * 169;
      art.ellipse(ctx, x, y, 0.5 + random(), 0.8, '#cee8ff9e');
    }
    art.ellipse(ctx, 1006, 66, 21, 21, '#c5def3');
    art.ellipse(ctx, 1015, 58, 20, 20, '#121c42');
    art.shape(ctx, [[0, 179], [150, 148], [255, 165], [341, 146], [507, 178], [704, 151],
      [867, 172], [1018, 146], [1125, 164], [1280, 139], [1280, 236], [0, 236]], '#121b39');
  }

  function dawn(ctx, art, random) {
    gradient(ctx, ['#99bbd4', '#f0bbc1', '#ffe4ad']);
    for (let i = 0; i < 22; i++) {
      const x = random() * width;
      const y = 22 + random() * 134;
      art.ellipse(ctx, x, y, 45 + random() * 90, 2 + random() * 3, '#fff1d34d');
    }
    art.ellipse(ctx, 244, 151, 46, 46, '#fff5c3');
    art.shape(ctx, [[0, 172], [112, 151], [225, 180], [392, 148], [537, 175], [662, 158], [836, 183],
      [978, 150], [1104, 176], [1280, 150], [1280, 236], [0, 236]], '#a57a89');
  }

  function floodlights(ctx, art) {
    for (const x of [104, 1176]) {
      const sign = x < width / 2 ? 1 : -1;
      const cone = ctx.createLinearGradient(x, 102, x + sign * 238, 349);
      cone.addColorStop(0, '#c5edff72');
      cone.addColorStop(1, '#c5edff00');
      art.shape(ctx, [[x - 16, 100], [x + 16, 100], [x + sign * 490, 363], [x + sign * 49, 396]], cone);
      const halo = ctx.createRadialGradient(x, 100, 2, x, 100, 66);
      halo.addColorStop(0, '#edfaffdf');
      halo.addColorStop(1, '#b5e7ff00');
      art.rect(ctx, x - 66, 34, 132, 132, halo);
      art.rect(ctx, x - 24, 95, 48, 9, '#f0fcff');
    }
  }

  Soccer.stadiums = { grass, night, dawn, floodlights };
}
