import { Injectable } from '@angular/core';
import { environment } from '../../environments/environment';
import { BehaviorSubject, Observable, take, tap } from 'rxjs';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { LoginRequest, RegisterRequest } from '../models/user';
import { AuthResponse } from '../models/auth-response';

@Injectable({
  providedIn: 'root',
})
export class Auth {
  private apiUrl = `${environment.apiUrl}/Auth`;
  private currentUserSubject: BehaviorSubject<string|null>;
  public currentUser: Observable<string|null>;
  
  constructor(private http: HttpClient, private router: Router) {
    this.currentUserSubject = new BehaviorSubject<string|null>(
      localStorage.getItem('currentUser')
    );
    this.currentUser = this.currentUserSubject.asObservable();
  }


  public get currentUserValue(): string|null {
    return this.currentUserSubject.value;
  }

  public get token(): string | null {
  return localStorage.getItem('token');
  }

  
private handleAuthResponse(response: AuthResponse): void {
  localStorage.setItem('token', response.token);
  localStorage.setItem('currentUser', response.userName);
  this.currentUserSubject.next(response.userName);
}

  register(request: RegisterRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/register`, request)
    .pipe(
      tap(response => this.handleAuthResponse(response))
    );
  }

  login(request: LoginRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/login`, request).
    pipe(
      tap(response=> this.handleAuthResponse(response))
    );
  }

  logout(): void{
    localStorage.removeItem('token');
    localStorage.removeItem('currentUser');
    this.currentUserSubject.next(null);
    this.router.navigate(['/login']);
    }


    isAuthenticated(): boolean {
    const token = this.token;
    return !!token && !this.isTokenExpired(token);
  }
 
   private isTokenExpired(token: string): boolean {
    try{
        const payLoad = JSON.parse(atob(token.split('.')[1]));
        const expiry = payLoad.exp * 1000;
        return Date.now() > expiry;
    }catch{
      return true;
    }
  }

}
