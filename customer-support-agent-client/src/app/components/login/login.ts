import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { Auth } from '../../services/auth';
import { MatSnackBar } from '@angular/material/snack-bar';

@Component({
  selector: 'app-login',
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
  templateUrl: './login.html',
  styleUrl: './login.css',
})

export class Login implements OnInit{
  loginForm! : FormGroup;
  loading = false;
  returnUrl:string = '/chat';
  hidePassword = true;

  constructor(
    private formBuilder: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private authService: Auth,
    private snackBar: MatSnackBar
  ){}


  ngOnInit(): void {
  
  if(this.authService.isAuthenticated()){
    this.router.navigate(['/chat']);
  }

  this.loginForm = this.formBuilder.group({
    userName: ['',Validators.required],
    password: ['',Validators.required]
  });
    this.returnUrl = this.route.snapshot.queryParams['returnUrl'] || '/chat';
  }

  get f() { return this.loginForm.controls; }

  onSubmit(): void {
      if(this.loginForm.invalid){
        return;
      }
      this.loading = true;
      this.authService.login(this.loginForm.value).subscribe({
        next: () =>{
          this.snackBar.open('Login successful', 'Close', {duration: 3000});
          this.router.navigate([this.returnUrl])
        },error: (err) =>{
          this.loading = false;
          this.snackBar.open(err.error.message || 'Login failed', 'Close', {duration: 5000});
        }
      });
  }

  navigateToRegister(): void {
  this.router.navigate(['/register']);
  }

}
