import { Component, inject, signal } from '@angular/core';
import {
  FormBuilder,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';

import { AuthService } from '../../../core/services/auth';

@Component({
  selector: 'app-verify-email',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './verify-email.html',
  styleUrl: './verify-email.scss'
})
export class VerifyEmail {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  isLoading = signal(false);
  errorMessage = signal('');

  verifyForm = this.fb.nonNullable.group({
    email: [
      this.route.snapshot.queryParamMap.get('email') ?? '',
      [Validators.required, Validators.email]
    ],
    code: ['', Validators.required]
  });

  onSubmit(): void {
    if (this.verifyForm.invalid) {
      this.verifyForm.markAllAsTouched();
      return;
    }

    this.isLoading.set(true);
    this.errorMessage.set('');

    this.authService.verifyEmail(this.verifyForm.getRawValue()).subscribe({
      next: response => {
        this.isLoading.set(false);

        if (response.isVerified) {
          this.router.navigate(['/menu']);
        } else {
          this.errorMessage.set('Email verification was not completed.');
        }
      },
      error: error => {
        this.isLoading.set(false);
        this.errorMessage.set(
          error.error?.detail || 'Invalid verification code. Please try again.'
        );
      }
    });
  }
}