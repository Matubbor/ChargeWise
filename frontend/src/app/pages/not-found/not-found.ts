import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-not-found',
  imports: [RouterLink],
  template: `
    <section class="not-found">
      <div><span class="code">404</span><span class="eyebrow">Route unavailable</span><h1>This road ends here.</h1><p>The page you requested is not part of the ChargeWise network.</p><div><a class="btn btn-primary" routerLink="/">Return home</a><a class="btn btn-secondary" routerLink="/ports">Find chargers</a></div></div>
    </section>
  `,
  styles: [`
    .not-found{min-height:70vh;display:grid;place-items:center;text-align:center;padding:80px 5vw;background:var(--cw-page-bg)}
    .not-found>div{max-width:700px}.code{display:block;color:rgba(201,164,76,.18);font:600 9rem/.72 var(--font-display);margin-bottom:-5px}.not-found h1{font-size:3.7rem;margin:12px}.not-found p{color:var(--cw-text-secondary)}.not-found>div>div{display:flex;gap:12px;justify-content:center;margin-top:28px}@media(max-width:650px){.code{font-size:6.5rem}.not-found h1{font-size:2.5rem}}@media(max-width:450px){.not-found>div>div{flex-direction:column}}
  `],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NotFound {}
