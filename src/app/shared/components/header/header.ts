import { Component, signal, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, Router } from '@angular/router';

import { AuthService } from '../../../core/services/auth';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './header.html',
  styleUrl: './header.scss',
})


  export class Header {
  private router = inject(Router);

  // AuthService-ს template-შიც გამოვიყენებთ
  authService = inject(AuthService);

  isMenuOpen = signal(false);
  isAccountMenuOpen = signal(false);

  toggleMenu(): void {
    this.isMenuOpen.update(value => !value);
  }

  closeMenu(): void {
    this.isMenuOpen.set(false);
  }

  toggleAccountMenu(): void {
    this.isAccountMenuOpen.update(value => !value);
  }

  logout(): void {
    this.authService.logout();
    this.isAccountMenuOpen.set(false);
    this.closeMenu();
    this.router.navigate(['/']);
  }

  closeAccountMenu(){
      this.isAccountMenuOpen.set(false);
  }

}
