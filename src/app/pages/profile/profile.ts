import { Component, inject, OnInit, signal } from '@angular/core';
import { DatePipe } from '@angular/common';

import {
  AbstractControl,
  FormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  ValidatorFn,
  Validators,
} from '@angular/forms';

import { UserService } from '../../core/services/user';
import { UserProfile } from '../../models/profile.model';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth';

// Custom Validator: ამოწმებს ემთხვევა თუ არა პაროლები
export const passwordMatchValidator: ValidatorFn = (
  control: AbstractControl
): ValidationErrors | null => {

  const newPassword = control.get('newPassword')?.value;
  const confirmPassword = control.get('confirmPassword')?.value;

  if (!newPassword || !confirmPassword) {
    return null;
  }

  return newPassword === confirmPassword
    ? null
    : { passwordMismatch: true };
};

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [DatePipe, ReactiveFormsModule],
  templateUrl: './profile.html',
  styleUrl: './profile.scss',
})
export class Profile implements OnInit {
  private userService = inject(UserService);
  private fb = inject(FormBuilder);
  private router = inject(Router);

  // Profile Signals
  profile = signal<UserProfile | null>(null);

  isLoading = signal(false);
  isEditing = signal(false);
  isSaving = signal(false);

  errorMessage = signal('');
  successMessage = signal('');

  isDeletingAccount = signal(false);

deleteAccountError = signal('');

  // Profile Form
  profileForm = this.fb.nonNullable.group({
    firstName: ['', Validators.required],
    lastName: ['', Validators.required],

    phoneNumber: ['', [Validators.pattern(/^\+?[0-9\s()-]{7,20}$/)]],

    picture: ['', [Validators.pattern(/^https?:\/\/[^\s]+$/i)]],

    address: [''],

    age: [1, [Validators.required, Validators.min(1), Validators.max(120)]],
  });

  // Change Password Signals
  isChangingPassword = signal(false);

  passwordSuccessMessage = signal('');
  passwordErrorMessage = signal('');

  // Change Password Form
  changePasswordForm = this.fb.nonNullable.group(
    {
      oldPassword: ['', Validators.required],

      newPassword: [
        '',
        [
          Validators.required,
          Validators.minLength(8),
          Validators.pattern(/^(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).+$/),
        ],
      ],

      confirmPassword: ['', Validators.required],
    },
    {
      validators: passwordMatchValidator,
    },
  );
  private authService = inject(AuthService);

  ngOnInit(): void {
    this.loadProfile();
  }

  // Load Profile
  loadProfile(): void {
    this.isLoading.set(true);
    this.errorMessage.set('');

    this.userService.getProfile().subscribe({
      next: (response) => {
        this.profile.set(response.data);
        this.isLoading.set(false);
      },

      error: (error) => {
        console.error('Profile API Error:', error);

        this.errorMessage.set(`Could not load profile. Status: ${error.status}`);

        this.isLoading.set(false);
      },
    });
  }

  // Edit Profile
  editProfile(): void {
    const user = this.profile();

    if (!user) return;

    this.profileForm.patchValue({
      firstName: user.firstName,
      lastName: user.lastName,
      phoneNumber: user.phoneNumber ?? '',
      picture: user.picture ?? '',
      address: user.address ?? '',
      age: user.age ?? 1,
    });

    this.isEditing.set(true);
    this.successMessage.set('');
    this.errorMessage.set('');
  }

  // Cancel Editing
  cancelEditing(): void {
    this.isEditing.set(false);
    this.profileForm.reset();
    this.errorMessage.set('');
  }

  saveProfile(): void {
    if (this.profileForm.invalid || this.isSaving()) {
      this.profileForm.markAllAsTouched();
      return;
    }

    this.isSaving.set(true);
    this.errorMessage.set('');
    this.successMessage.set('');

    const updatedData = this.profileForm.getRawValue();

    this.userService.updateProfile(updatedData).subscribe({
      next: (response) => {
        this.isSaving.set(false);

        if (response.isSuccess) {
          this.isEditing.set(false);
          this.successMessage.set('Profile updated successfully!');

          this.loadProfile();
        } else {
          this.errorMessage.set(response.error?.message ?? 'Could not update profile.');
        }
      },

      error: (error) => {
        console.error('Update Profile Error:', error);

        this.isSaving.set(false);

        this.errorMessage.set(
          error.error?.detail ??
            error.error?.title ??
            'Could not update profile. Please try again.',
        );
      },
    });
  }

  // Change Password
  onChangePassword(): void {

  if (this.changePasswordForm.invalid || this.isChangingPassword()) {
    this.changePasswordForm.markAllAsTouched();
    return;
  }

  this.isChangingPassword.set(true);
  this.passwordErrorMessage.set('');
  this.passwordSuccessMessage.set('');

  const passwordData = this.changePasswordForm.getRawValue();

  this.userService.changePassword(passwordData).subscribe({

    next: response => {

      this.isChangingPassword.set(false);

      if (response.isSuccess) {

        this.passwordSuccessMessage.set(
          'Password changed successfully!'
        );

        this.changePasswordForm.reset();

      } else {

        this.passwordErrorMessage.set(
          response.error?.message ?? 'Could not change password.'
        );
      }
    },

    error: error => {

      this.isChangingPassword.set(false);

      console.error('Change Password Error:', error);

      this.passwordErrorMessage.set(
        error.error?.detail ??
        error.error?.title ??
        error.error?.error?.message ??
        'Could not change password. Please try again.'
      );
    }
  });
}


deleteAccount(): void {
  const confirmed = confirm(
    'Are you sure you want to delete your account? This action cannot be undone.'
  );

  if (!confirmed || this.isDeletingAccount()) {
    return;
  }

  this.isDeletingAccount.set(true);
  this.deleteAccountError.set('');

  this.userService.deleteAccount().subscribe({
    next: response => {
      this.isDeletingAccount.set(false);

      if (response.isSuccess) {

        // Clear authentication tokens
        this.authService.logout();

        // Redirect to Menu page
        this.router.navigate(['/menu'], {
          replaceUrl: true
        });

      } else {
        this.deleteAccountError.set(
          response.error?.message ?? 'Could not delete account.'
        );
      }
    },

    error: error => {
      console.error('Delete Account Error:', error);

      this.isDeletingAccount.set(false);

      this.deleteAccountError.set(
        error.error?.detail ??
        error.error?.title ??
        'Could not delete account. Please try again.'
      );
    }
  });
}

}
