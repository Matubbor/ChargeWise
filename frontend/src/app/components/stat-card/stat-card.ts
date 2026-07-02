import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'app-stat-card',
  template: `
    <article class="stat-card">
      <div class="stat-top"><span>{{ eyebrow() }}</span><span class="stat-icon" aria-hidden="true">{{ icon() }}</span></div>
      <strong>{{ value() }}</strong>
      <p>{{ detail() }}</p>
    </article>
  `,
  styles: [`
    .stat-card{padding:25px;border:1px solid var(--line);border-radius:var(--radius);background:linear-gradient(145deg,rgba(42,47,56,.74),rgba(25,27,33,.9));box-shadow:var(--shadow)}
    .stat-top{display:flex;justify-content:space-between;align-items:center;color:#aeb0b6;text-transform:uppercase;letter-spacing:.12em;font-size:.68rem}.stat-icon{color:var(--gold);font-size:1.15rem}
    strong{display:block;margin-top:23px;color:var(--pearl);font:500 clamp(2rem,4vw,2.8rem)/1 var(--font-display)}p{margin:10px 0 0;color:var(--muted);font-size:.78rem}
  `],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StatCard {
  eyebrow = input.required<string>();
  value = input.required<string | number>();
  detail = input('');
  icon = input('↗');
}
