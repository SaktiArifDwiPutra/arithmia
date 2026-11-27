async function bootstrap() {
  if (!globalThis.Phaser) {
    const mod = await import('phaser');
    globalThis.Phaser = globalThis.Phaser || mod.default || mod;
  }
  await import('./game.js');
}

bootstrap();
