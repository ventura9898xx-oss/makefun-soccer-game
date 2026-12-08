{
  Soccer.createInput = function createInput(canvas, onGesture) {
    const keys = new Set();
    const watched = new Set(['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight',
      'Space', 'ShiftLeft', 'ShiftRight', 'KeyQ', 'Tab', 'Enter', 'KeyR', 'KeyX']);
    let pending = {};
    let pointer;
    function active(...codes) {
      return Number(codes.some(code => keys.has(code)));
    }

    window.addEventListener('keydown', event => {
      if (!watched.has(event.code) || event.ctrlKey || event.metaKey || event.altKey) return;
      event.preventDefault();
      if (event.repeat) return;
      onGesture();
      keys.add(event.code);
      if (event.code === 'Enter' || event.code === 'Space') pending.start = true;
      if (event.code === 'KeyX') pending.tackle = true;
      if (event.code === 'KeyR') pending.restart = true;
      if (event.code === 'KeyQ' || event.code === 'Tab') pending.switchPlayer = true;
    });
    window.addEventListener('keyup', event => {
      if (keys.delete(event.code) && event.code === 'Space') pending.shoot = true;
    });
    function canvasPoint(event) {
      const bounds = canvas.getBoundingClientRect();
      return { x: (event.clientX - bounds.left) * canvas.width / bounds.width,
        y: (event.clientY - bounds.top) * canvas.height / bounds.height };
    }
    canvas.addEventListener('pointermove', event => { pointer = canvasPoint(event); });
    canvas.addEventListener('pointerdown', event => {
      if (event.button !== 0) return;
      canvas.focus({ preventScroll: true });
      onGesture();
      pointer = canvasPoint(event);
      pending.pass = pointer;
      pending.start = true;
    });
    function clear() {
      keys.clear();
      pending = {};
    }
    window.addEventListener('blur', clear);
    return {
      clear,
      read() {
        const input = {
          ...pending,
          pointer,
          x: active('KeyD', 'ArrowRight') - active('KeyA', 'ArrowLeft'),
          y: active('KeyS', 'ArrowDown') - active('KeyW', 'ArrowUp'),
          sprint: active('ShiftLeft', 'ShiftRight'),
          charge: active('Space'),
        };
        pending = {};
        return input;
      },
    };
  };
}
