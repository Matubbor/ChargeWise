import { ChangeDetectionStrategy, Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { apiErrorMessage } from '../../services/api-utils';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-verify-email',
  imports: [RouterLink],
  templateUrl: './verify-email.html',
  styleUrl: './verify-email.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class VerifyEmail implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly auth = inject(AuthService);
  readonly loading = signal(true);
  readonly success = signal(false);
  readonly message = signal('Verifying your secure link…');

  ngOnInit(): void {
    const token = this.route.snapshot.queryParamMap.get('token');
    if (!token) {
      this.loading.set(false);
      this.message.set('This verification link is missing its secure token.');
      return;
    }
    this.auth.verifyEmail(token).pipe(finalize(() => this.loading.set(false))).subscribe({
      next: (response) => { this.success.set(true); this.message.set(response.message || 'Email verified successfully.'); },
      error: (error) => this.message.set(apiErrorMessage(error, 'This verification link is invalid or has expired.')),
    });
  }
}
