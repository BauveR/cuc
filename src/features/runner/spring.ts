/** Muelle amortiguado (rebota un poco): la base del efecto gelatina. */
export class Spring {
  x = 0
  v = 0

  constructor(
    private readonly k: number,
    private readonly d: number,
  ) {}

  /** Avanza dt segundos hacia `target` (4 subpasos: estable con dt grandes). */
  step(target: number, dt: number): number {
    const h = dt / 4
    for (let i = 0; i < 4; i++) {
      const a = -this.k * (this.x - target) - this.d * this.v
      this.v += a * h
      this.x += this.v * h
    }
    return this.x
  }
}
