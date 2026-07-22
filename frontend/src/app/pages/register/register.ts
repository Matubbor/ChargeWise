import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { AbstractControl, FormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { apiErrorMessage } from '../../services/api-utils';
import { AuthService } from '../../services/auth.service';

function passwordsMatch(control: AbstractControl): ValidationErrors | null {
  return control.get('password')?.value === control.get('confirmPassword')?.value ? null : { passwordMismatch: true };
}

@Component({
  selector: 'app-register',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './register.html',
  styleUrl: '../auth.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Register {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  readonly submitting = signal(false);
  readonly message = signal('');
  readonly messageType = signal<'success' | 'info' | 'error'>('success');
  readonly registeredEmail = signal('');
  readonly form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(80)]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
    confirmPassword: ['', Validators.required],
  }, { validators: passwordsMatch });

  submit(): void {
    if (this.form.invalid || this.submitting()) {
      this.form.markAllAsTouched();
      return;
    }
    this.message.set('');
    this.submitting.set(true);
    const { name, email, password } = this.form.getRawValue();
    this.auth.register({ name, email, password }).pipe(finalize(() => this.submitting.set(false))).subscribe({
      next: (response) => {
        this.registeredEmail.set(email);
        this.message.set(response.message || 'Registration complete. Please verify your email.');
        this.messageType.set(response.success === true && response.emailSent === true ? 'success' : 'info');
      },
      error: (error) => {
        this.messageType.set('error');
        this.message.set(apiErrorMessage(error, 'Unable to create your account.'));
      },
    });
  }
}
