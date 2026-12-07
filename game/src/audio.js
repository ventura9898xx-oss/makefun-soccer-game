{
  Soccer.createAudio = function createAudio() {
    let context;
    let noise;
    function unlock() {
      if (!window.AudioContext) return;
      if (!context) {
        context = new AudioContext();
        noise = context.createBuffer(1, context.sampleRate * 2, context.sampleRate);
        const samples = noise.getChannelData(0);
        for (let index = 0; index < samples.length; index += 1) samples[index] = Math.random() * 2 - 1;
      }
      if (context.state === 'suspended') context.resume().catch(() => {});
    }
    function tone(from, to, length, volume, offset = 0, type = 'sine') {
      const start = context.currentTime + offset;
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.type = type;
      oscillator.frequency.setValueAtTime(from, start);
      oscillator.frequency.exponentialRampToValueAtTime(to, start + length);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(volume, start + 0.016);
      gain.gain.exponentialRampToValueAtTime(0.001, start + length);
      oscillator.connect(gain).connect(context.destination);
      oscillator.start(start);
      oscillator.stop(start + length);
    }
    function crowd(length, frequency, volume) {
      const start = context.currentTime;
      const source = context.createBufferSource();
      const filter = context.createBiquadFilter();
      const gain = context.createGain();
      source.buffer = noise;
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(frequency, start);
      filter.frequency.exponentialRampToValueAtTime(frequency * 0.55, start + length);
      filter.Q.value = 0.7;
      gain.gain.setValueAtTime(0.002, start);
      gain.gain.linearRampToValueAtTime(volume, start + Math.min(length * 0.25, 0.13));
      gain.gain.exponentialRampToValueAtTime(0.001, start + length);
      source.connect(filter).connect(gain).connect(context.destination);
      source.start(start);
      source.stop(start + length);
    }
    function play(event) {
      if (context?.state !== 'running') return;
      if (event === 'kick' || event === 'save') {
        tone(event === 'kick' ? 150 : 105, 51, 0.12, 0.27, 0, 'triangle');
        crowd(0.09, 1250, 0.2);
      } else if (event === 'goal') {
        crowd(1.85, 1270, 0.56);
        crowd(1.4, 465, 0.43);
        tone(392, 440, 0.29, 0.07, 0.18, 'triangle');
        tone(587, 660, 0.4, 0.07, 0.32, 'triangle');
      } else {
        tone(1880, 2120, 0.2, 0.07);
        tone(2370, 2000, 0.22, 0.065, 0.065);
        if (event === 'fulltime') tone(2240, 1820, 0.38, 0.085, 0.32);
      }
    }
    return { unlock, play };
  };
}
