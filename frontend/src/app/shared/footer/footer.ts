import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';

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
        <nav class="footer-nav" aria-label="Footer navigation">
          @if (auth.isAdmin()) {
            <a routerLink="/ports">Charging ports</a>
            <a routerLink="/admin/ports">Admin ports</a>
            <a routerLink="/profile">Profile</a>
          } @else if (auth.isAuthenticated()) {
            <a routerLink="/ports">Charging ports</a>
            <a routerLink="/profile">Profile</a>
          } @else {
            <a routerLink="/ports">Explore chargers</a>
            <a routerLink="/register">Create account</a>
          }
        </nav>
      </div>
      <div class="container legal">© 2026 ChargeWise. Built for a smarter electric future.</div>
    </footer>
  `,
  styles: [`
    .footer { padding: 64px 0 24px; background: var(--cw-surface); border-top: 1px solid var(--cw-border); color: var(--cw-text-secondary); }
    .footer-grid { display:grid; grid-template-columns: minmax(0, 2fr) minmax(220px, auto); gap:40px; align-items:start; }
    .footer-brand { color:var(--cw-text-primary); font-size:1.3rem; font-weight:800; }.footer-brand span{color:var(--gold)}
    .footer p { max-width: 390px; line-height:1.7; }
    .footer-nav { display:flex; flex-wrap:wrap; justify-content:flex-end; gap:12px 22px; }
    .footer-nav a { color:var(--cw-text-secondary); cursor:pointer; }
    .footer-nav a:hover, .footer-nav a:focus-visible { color:var(--cw-gold-dark); }
    .legal { margin-top:42px; padding-top:20px; border-top:1px solid var(--cw-border); font-size:.76rem; }
    @media(max-width:700px){.footer-grid{grid-template-columns:1fr}.footer-nav{justify-content:flex-start}}
  `],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Footer {
  readonly auth = inject(AuthService);
}
