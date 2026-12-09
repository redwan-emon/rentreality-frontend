
import { Component, inject, signal } from '@angular/core';
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';

import { HttpErrorResponse } from '@angular/common/http';
import {
  ActivatedRoute,
  Router,
  RouterLink
} from '@angular/router';
import { Auth } from '../../services/auth';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class Login {

private readonly authService = inject(Auth);
private readonly router = inject(Router);
private readonly route = inject(ActivatedRoute);

  readonly isSubmitting = signal(false);
  readonly errorMessage = signal('');

  readonly loginForm = new FormGroup({
    email: new FormControl('', {
      nonNullable: true,
      validators: [
        Validators.required,
        Validators.email
      ]
    }),

    password: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required]
    })
  });

  submit(): void {

    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.isSubmitting.set(true);
    this.errorMessage.set('');

    const credentials = this.loginForm.getRawValue();

    this.authService.login(credentials).subscribe({
      next: () => {
        this.isSubmitting.set(false);
        
const returnUrl =
  this.route.snapshot.queryParamMap.get('returnUrl');

const destination =
  returnUrl?.startsWith('/') &&
  !returnUrl.startsWith('//')
    ? returnUrl
    : '/';

void this.router.navigateByUrl(destination);

      },

      error: (error: HttpErrorResponse) => {
        this.isSubmitting.set(false);

        if (error.status === 401) {
          this.errorMessage.set(
            'Invalid email or password.'
          );
        } else if (error.status === 0) {
          this.errorMessage.set(
            'Cannot connect to the server. Check that Flask is running.'
          );
        } else {
          this.errorMessage.set(
            'Login failed. Please try again.'
          );
        }
      }
    });
  }
}
