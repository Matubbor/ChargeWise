import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'app-feedback',
  template: `
    @if (loading()) {
      <div class="state-card" role="status"><span class="spinner"></span><p>{{ loadingText() }}</p></div>
    } @else if (error()) {
      <div class="state-card error-card" role="alert"><span class="state-icon">!</span><h3>Unable to load</h3><p>{{ error() }}</p></div>
    } @else if (empty()) {
      <div class="state-card"><span class="state-icon">○</span><h3>{{ emptyTitle() }}</h3><p>{{ emptyText() }}</p></div>
    }
  `,
  styles: [`
    .state-card{min-height:230px;border:1px solid var(--cw-border);border-radius:var(--radius-lg);background:var(--cw-surface);box-shadow:var(--shadow);display:grid;place-content:center;justify-items:center;text-align:center;padding:36px;color:var(--cw-text-secondary)}
    .state-card h3{color:var(--cw-text-primary);margin:12px 0 5px}.state-card p{margin:0;max-width:440px}.state-icon{width:42px;height:42px;border:1px solid var(--cw-gold);border-radius:50%;display:grid;place-items:center;color:var(--cw-gold-dark);background:var(--cw-gold-soft)}
    .error-card .state-icon{border-color:var(--danger);color:var(--danger)}
  `],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Feedback {
  loading = input(false);
  error = input('');
  empty = input(false);
  loadingText = input('Loading live ChargeWise data…');
  emptyTitle = input('Nothing here yet');
  emptyText = input('There is no data to display.');
}
