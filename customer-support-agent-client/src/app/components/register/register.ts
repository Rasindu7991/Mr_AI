import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { Auth } from '../../services/auth';
import { Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';

@Component({
  selector: 'app-register',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './register.html',
  styleUrl: './register.css',
})
export class Register implements OnInit {
registerForm!: FormGroup;
loading=false;
hidePassword=true;
hideConfirmPassword=true;

constructor(private formBuilder: FormBuilder, private router: Router, private authService: Auth,
  private snackBar: MatSnackBar) {}

  ngOnInit(): void {
    // Redirect to chat if already logged in
    if (this.authService.isAuthenticated()) {
      this.router.navigate(['/chat']);
    }

    this.registerForm = this.formBuilder.group({
      userName: ['', [Validators.required, Validators.minLength(3)]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', Validators.required]
    }, {
      validators: this.passwordMatchValidator
    });
  }


    get f() { return this.registerForm.controls; }
    
   passwordMatchValidator(formGroup: FormGroup): { [key: string]: boolean } | null {
    const password = formGroup.get('password');
    const confirmPassword = formGroup.get('confirmPassword');
    
    if (!password || !confirmPassword) {
      return null;
    }

    return password.value === confirmPassword.value ? null : { passwordMismatch: true };
  }

  onSubmit(): void {
  if (this.registerForm.invalid) {
    return;
  }

  this.loading = true;
  const { userName, email, password } = this.registerForm.value;

  this.authService.register({ userName, email, password })
    .subscribe({
      next: () => {
        this.snackBar.open('Registration successful! Redirecting to chat...', 'Close', { duration: 3000 });
        this.router.navigate(['/chat']);
      },
      error: (error) => {
        this.loading = false;
        this.snackBar.open(
          error.error?.message || 'Registration failed. Username may already exist.',
          'Close',
          { duration: 5000 }
        );
      }
    });
}

navigateToLogin(): void {
  this.router.navigate(['/login']);
}
}
