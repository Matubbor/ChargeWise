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
    .stat-card{height:100%;padding:25px;border:1px solid var(--cw-border);border-radius:var(--radius);background:var(--cw-surface);box-shadow:var(--shadow);transition:transform .2s ease,box-shadow .2s ease}
    .stat-card:hover{transform:translateY(-3px);box-shadow:var(--shadow-hover)}
    .stat-top{display:flex;justify-content:space-between;align-items:center;color:var(--cw-text-secondary);text-transform:uppercase;letter-spacing:.12em;font-size:.68rem;font-weight:700}.stat-icon{color:var(--cw-gold-dark);font-size:1.15rem}
    strong{display:block;margin-top:23px;color:var(--cw-text-primary);font:600 2.45rem/1 var(--font-display)}p{margin:10px 0 0;color:var(--cw-text-secondary);font-size:.78rem}
    @media(max-width:650px){strong{font-size:2.1rem}}
  `],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StatCard {
  eyebrow = input.required<string>();
  value = input.required<string | number>();
  detail = input('');
  icon = input('↗');
}
