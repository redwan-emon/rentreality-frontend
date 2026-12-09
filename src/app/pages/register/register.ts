
import { Component, inject, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import { RouterLink } from '@angular/router';

import { Auth } from '../../services/auth';

@Component({
  selector: 'app-register',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './register.html',
  styleUrls: ['../login/login.css', './register.css']
})
export class Register {

  private readonly authService = inject(Auth);

  readonly isSubmitting = signal(false);
  readonly isRegistered = signal(false);
  readonly errorMessage = signal('');

  readonly registerForm = new FormGroup({
    username: new FormControl('', {
      nonNullable: true,
      validators: [
        Validators.required,
        Validators.minLength(3),
        Validators.maxLength(30)
      ]
    }),

    email: new FormControl('', {
      nonNullable: true,
      validators: [
        Validators.required,
        Validators.email
      ]
    }),

    password: new FormControl('', {
      nonNullable: true,
      validators: [
        Validators.required,
        Validators.minLength(12)
      ]
    })
  });

  submit(): void {

    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched();
      return;
    }

    this.isSubmitting.set(true);
    this.errorMessage.set('');

    const formData = this.registerForm.getRawValue();

    this.authService.register({
      username: formData.username.trim(),
      email: formData.email.trim().toLowerCase(),
      password: formData.password
    }).subscribe({
      next: () => {
        this.isSubmitting.set(false);
        this.isRegistered.set(true);
        this.registerForm.reset();
      },

      error: (error: HttpErrorResponse) => {
        this.isSubmitting.set(false);

        if (error.status === 409) {
          this.errorMessage.set(
            'An account with this email already exists.'
          );
        } else if (error.status === 400) {
          this.errorMessage.set(
            error.error?.error || 'Invalid registration details.'
          );
        } else if (error.status === 0) {
          this.errorMessage.set(
            'Cannot connect to Flask. Check the backend server.'
          );
        } else {
          this.errorMessage.set(
            'Registration failed. Please try again.'
          );
        }
      }
    });
  }
}
