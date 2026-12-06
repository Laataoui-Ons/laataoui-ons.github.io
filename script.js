// Scrolling FSK waveform: the tone changes frequency with each bit, like the AFSK/GMSK signals in the thesis.
(function () {
  var canvas = document.getElementById('scope');
  if (!canvas) return;
  var ctx = canvas.getContext('2d');
  var bits = [1, 0, 1, 1, 0, 0, 1, 0, 1, 0, 0, 1, 1, 0, 1, 0];
  var bw = 70, k0 = 0.05, k1 = 0.14, period = bits.length * bw;
  var perPeriod = bits.reduce(function (s, b) { return s + (b ? k1 : k0) * bw; }, 0);
  var w, h, offset = 0;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function phase(g) {            // continuous phase at distance g
    var n = Math.floor(g / period), r = g - n * period, acc = n * perPeriod;
    for (var i = 0; i < bits.length && r > 0; i++) {
      var seg = Math.min(r, bw);
      acc += (bits[i] ? k1 : k0) * seg;
      r -= seg;
    }
    return acc;
  }

  function resize() {
    var d = window.devicePixelRatio || 1;
    w = canvas.clientWidth; h = canvas.clientHeight;
    canvas.width = w * d; canvas.height = h * d;
    ctx.setTransform(d, 0, 0, d, 0, 0);
  }

  function draw() {
    ctx.clearRect(0, 0, w, h);
    ctx.strokeStyle = '#dbe3ef'; ctx.lineWidth = 1;          // graticule
    ctx.beginPath();
    for (var x = 0; x <= w; x += w / 10) { ctx.moveTo(x, 0); ctx.lineTo(x, h); }
    for (var y = 0; y <= h; y += h / 6) { ctx.moveTo(0, y); ctx.lineTo(w, y); }
    ctx.stroke();

    ctx.strokeStyle = '#b9d0f3'; ctx.lineWidth = 10; ctx.lineCap = 'round'; // soft pastel glow under the trace
    trace();
    ctx.strokeStyle = '#16233b'; ctx.lineWidth = 2.5;
    trace();

    var edge = (bw - (offset % bw));                          // bit boundary markers
    ctx.fillStyle = '#f5a94e';
    for (var bx = edge; bx < w; bx += bw) ctx.fillRect(bx - 1, h - 12, 2, 12);
  }

  function trace() {
    ctx.beginPath();
    for (var px = 0; px <= w; px += 2) {
      var y = h / 2 + Math.sin(phase(px + offset)) * h * 0.32;
      px === 0 ? ctx.moveTo(px, y) : ctx.lineTo(px, y);
    }
    ctx.stroke();
  }

  function loop() { offset += 1.1; draw(); requestAnimationFrame(loop); }

  resize();
  window.addEventListener('resize', function () { resize(); draw(); });
  draw();
  if (!reduce) requestAnimationFrame(loop);
})();
