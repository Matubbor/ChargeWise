import {
  ChangeDetectionStrategy,
  Component,
  inject,
  signal,
} from '@angular/core';

import {
  FormBuilder,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';

import {
  ActivatedRoute,
  Router,
  RouterLink,
} from '@angular/router';

import { finalize } from 'rxjs';

import { apiErrorMessage } from '../../services/api-utils';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  imports: [
    ReactiveFormsModule,
    RouterLink,
  ],
  templateUrl: './login.html',
  styleUrl: '../auth.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Login {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  readonly submitting = signal(false);
  readonly error = signal('');

  readonly sessionExpired =
    this.route.snapshot.queryParamMap.get('sessionExpired') === 'true';

  readonly form = this.fb.nonNullable.group({
    email: [
      '',
      [
        Validators.required,
        Validators.email,
      ],
    ],

    password: [
      '',
      [
        Validators.required,
        Validators.minLength(6),
      ],
    ],
  });

  submit(): void {
    console.log('LOGIN: submit() called');

    this.error.set('');

    if (this.submitting()) {
      console.log('LOGIN: request already running');
      return;
    }

    const email =
      this.form.controls.email.value.trim().toLowerCase();

    const password =
      this.form.controls.password.value;

    if (!email) {
      this.form.controls.email.markAsTouched();

      this.error.set(
        'Please enter your email address.',
      );

      return;
    }

    if (this.form.controls.email.invalid) {
      this.form.controls.email.markAsTouched();

      this.error.set(
        'Please enter a valid email address.',
      );

      return;
    }

    if (!password) {
      this.form.controls.password.markAsTouched();

      this.error.set(
        'Please enter your password.',
      );

      return;
    }

    if (password.length < 6) {
      this.form.controls.password.markAsTouched();

      this.error.set(
        'Your password must contain at least 6 characters.',
      );

      return;
    }

    this.submitting.set(true);

    this.auth
      .login({
        email,
        password,
      })
      .pipe(
        finalize(() => {
          this.submitting.set(false);
          console.log('LOGIN: request finished');
        }),
      )
      .subscribe({
        next: async (response) => {
          console.log('LOGIN: successful response', response);
          console.log('LOGIN: token stored', Boolean(this.auth.token));
          console.log(
            'LOGIN: authenticated state',
            this.auth.isAuthenticated(),
          );
          console.log(
            'LOGIN: current user',
            this.auth.currentUser(),
          );

          const requestedReturnUrl =
            this.route.snapshot.queryParamMap.get('returnUrl');

          const destination =
            requestedReturnUrl &&
            requestedReturnUrl.startsWith('/') &&
            !requestedReturnUrl.startsWith('//') &&
            requestedReturnUrl !== '/login'
              ? requestedReturnUrl
              : '/dashboard';

          console.log(
            'LOGIN: navigating to',
            destination,
          );

          try {
            const navigationSucceeded =
              await this.router.navigateByUrl(destination);

            console.log(
              'LOGIN: navigation result',
              navigationSucceeded,
            );

            console.log(
              'LOGIN: current URL after navigation',
              this.router.url,
            );

            if (!navigationSucceeded) {
              this.error.set(
                'Login succeeded, but Angular could not open the dashboard.',
              );
            }
          } catch (navigationError) {
            console.error(
              'LOGIN: navigation failed',
              navigationError,
            );

            this.error.set(
              'Login succeeded, but the dashboard could not be opened. Check the browser console.',
            );
          }
        },

        error: (error: unknown) => {
          console.error(
            'LOGIN: request failed',
            error,
          );

          this.error.set(
            apiErrorMessage(
              error,
              'Unable to sign in. Check your email and password and make sure the backend is running.',
            ),
          );
        },
      });
  }
}