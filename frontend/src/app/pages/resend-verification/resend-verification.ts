import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { apiErrorMessage } from '../../services/api-utils';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-resend-verification',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './resend-verification.html',
  styleUrl: '../auth.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ResendVerification {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly route = inject(ActivatedRoute);
  readonly submitting = signal(false);
  readonly message = signal('');
  readonly messageType = signal<'success' | 'info' | 'error'>('success');
  readonly form = this.fb.nonNullable.group({
    email: [this.route.snapshot.queryParamMap.get('email') || '', [Validators.required, Validators.email]],
  });

  submit(): void {
    if (this.form.invalid || this.submitting()) { this.form.markAllAsTouched(); return; }
    this.submitting.set(true);
    this.message.set('');
    this.auth.resendVerification(this.form.getRawValue().email).pipe(finalize(() => this.submitting.set(false))).subscribe({
      next: (response) => {
        this.message.set(response.message || 'Your request has been processed.');
        this.messageType.set(response.emailSent === true || response.alreadyVerified === true ? 'success' : 'info');
      },
      error: (error) => { this.messageType.set('error'); this.message.set(apiErrorMessage(error)); },
    });
  }
}
