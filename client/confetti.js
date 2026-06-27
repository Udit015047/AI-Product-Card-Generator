// Premium lightweight canvas confetti system for the success celebration
export function triggerConfetti(canvas) {
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  const dpr = window.devicePixelRatio || 1;
  
  // Set canvas size to match the viewport
  const resizeCanvas = () => {
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
    ctx.scale(dpr, dpr);
  };
  
  resizeCanvas();

  const colors = [
    '#7C5CFC', // Accent Purple
    '#4F8CFF', // Accent Blue
    '#42E8E0', // Accent Cyan
    '#F472FF', // Accent Pink
    '#22C55E', // Success Green
    '#F59E0B'  // Warning Yellow
  ];

  const particles = [];
  const particleCount = 120;

  // Create particles spawning from the center bottom (or mid screen)
  const spawnX = window.innerWidth / 2;
  const spawnY = window.innerHeight * 0.65; // Spawn roughly around the card position

  for (let i = 0; i < particleCount; i++) {
    const angle = Math.random() * Math.PI * 2;
    // Launch outward in all directions
    const speed = 3 + Math.random() * 8;
    particles.push({
      x: spawnX,
      y: spawnY,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - (2 + Math.random() * 4), // Initial upward boost
      size: 4 + Math.random() * 6,
      color: colors[Math.floor(Math.random() * colors.length)],
      opacity: 1,
      rotation: Math.random() * 360,
      rotationSpeed: (Math.random() - 0.5) * 10,
      gravity: 0.15,
      friction: 0.96,
      life: 1.0,
      decay: 0.01 + Math.random() * 0.015
    });
  }

  let animationFrameId;

  function update() {
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

    let activeParticles = 0;

    particles.forEach(p => {
      if (p.opacity <= 0) return;
      activeParticles++;

      // Apply physics
      p.vx *= p.friction;
      p.vy *= p.friction;
      p.vy += p.gravity;
      p.x += p.vx;
      p.y += p.vy;

      p.rotation += p.rotationSpeed;
      p.opacity -= p.decay;

      // Draw particle
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate((p.rotation * Math.PI) / 180);
      ctx.globalAlpha = Math.max(0, p.opacity);
      ctx.fillStyle = p.color;
      
      // Draw a premium rounded rect/pill particle
      ctx.beginPath();
      ctx.roundRect(-p.size / 2, -p.size, p.size, p.size * 2, p.size / 3);
      ctx.fill();
      
      ctx.restore();
    });

    if (activeParticles > 0) {
      animationFrameId = requestAnimationFrame(update);
    } else {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      cancelAnimationFrame(animationFrameId);
    }
  }

  update();
}
