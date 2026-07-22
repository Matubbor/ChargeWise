import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-footer',
  imports: [RouterLink],
  template: `
    <footer class="footer">
      <div class="container footer-grid">
        <div>
          <a routerLink="/" class="footer-brand">Charge<span>Wise</span></a>
          <p>Intelligent charging for the road ahead.</p>
        </div>
        <nav aria-label="Footer navigation">
          <a routerLink="/ports">Explore chargers</a>
          <a routerLink="/login">Account</a>
        </nav>
        <p class="coursework">COM661 Coursework 2<br>Angular · Express · MongoDB</p>
      </div>
      <div class="container legal">© 2026 ChargeWise. Built for a smarter electric future.</div>
    </footer>
  `,
  styles: [`
    .footer { padding: 64px 0 24px; background: var(--cw-surface); border-top: 1px solid var(--cw-border); color: var(--cw-text-secondary); }
    .footer-grid { display:grid; grid-template-columns: 2fr 1fr 1fr; gap:40px; align-items:start; }
    .footer-brand { color:var(--cw-text-primary); font-size:1.3rem; font-weight:800; }.footer-brand span{color:var(--gold)}
    .footer p { max-width: 390px; line-height:1.7; }
    nav { display:grid; gap:12px; } nav a { color:var(--cw-text-secondary); } nav a:hover { color:var(--cw-gold-dark); }
    .coursework { text-align:right; font-size:.8rem; }.legal { margin-top:42px; padding-top:20px; border-top:1px solid var(--cw-border); font-size:.76rem; }
    @media(max-width:700px){.footer-grid{grid-template-columns:1fr}.coursework{text-align:left}}
  `],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Footer {}
