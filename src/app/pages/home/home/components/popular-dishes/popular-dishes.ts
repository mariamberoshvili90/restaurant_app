import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';

import { ProductService } from '../../../../../core/services/product';
import { AuthService } from '../../../../../core/services/auth';
import { CartService } from '../../../../../core/services/cart';

@Component({
  selector: 'app-popular-dishes',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './popular-dishes.html',
  styleUrl: './popular-dishes.scss'
})
export class PopularDishes {
  private productService = inject(ProductService);
  private authService = inject(AuthService);
  private cartService = inject(CartService);
  private router = inject(Router);

  popularDishes = toSignal(
    this.productService.getProducts(50, 1).pipe(
      map(response =>
        [...(response.data.products ?? [])]
          .sort((a, b) => (b.rate ?? 0) - (a.rate ?? 0))
          .slice(0, 6)
      )
    ),
    { initialValue: [] }
  );

  addingProductId = signal<number | null>(null);
  cartMessage = signal('');
  cartError = signal('');

  addToCart(productId: number | undefined): void {
    // თუ მომხმარებელი ავტორიზებული არ არის
    if (!this.authService.isAuthenticated()) {
      this.router.navigate(['/login'], {
        queryParams: { returnUrl: this.router.url }
      });
      return;
    }

    if (!productId || this.addingProductId() !== null) {
      return;
    }

    this.addingProductId.set(productId);
    this.cartMessage.set('');
    this.cartError.set('');

    this.cartService.addOrIncrease(productId, 1).subscribe({
      next: response => {
        this.addingProductId.set(null);

        if (response.isSuccess) {
          this.cartMessage.set('Product added to cart successfully!');
        } else {
          this.cartError.set(
            response.error?.message ?? 'Could not add product to cart.'
          );
        }
      },
      error: () => {
        this.addingProductId.set(null);
        this.cartError.set('Something went wrong. Please try again.');
      }
    });
  }
}