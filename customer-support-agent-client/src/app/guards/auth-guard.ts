import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivate, GuardResult, MaybeAsync, Router, RouterStateSnapshot } from '@angular/router';
import { Auth } from '../services/auth';

@Injectable({
  providedIn: 'root'
})
export class authGuard implements CanActivate {
constructor(
  private router: Router,
  private authService: Auth
) { }


  canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): MaybeAsync<GuardResult> {
    if (this.authService.isAuthenticated()) {
        return true;
      }
    this.router.navigate(['/login'], { queryParams: { returnUrl: state.url } });
    return false;
  }


}