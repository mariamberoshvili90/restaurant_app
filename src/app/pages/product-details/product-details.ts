import { Component, inject, signal, computed } from '@angular/core';
import { ActivatedRoute, RouterLink, Router } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { distinctUntilChanged, filter, map, switchMap } from 'rxjs';
import { ProductService } from '../../core/services/product';
import { AuthService } from '../../core/services/auth';
import { CartService } from '../../core/services/cart';
@Component({
  selector: 'app-product-details',
  imports: [RouterLink],
  standalone: true,
  templateUrl: './product-details.html',
  styleUrl: './product-details.scss',
})
export class ProductDetails {
  private route = inject(ActivatedRoute);
  private productService = inject(ProductService);

  private router = inject(Router);
  private authService = inject(AuthService);
  private cartService = inject(CartService);

  isAdding = signal(false);
  cartMessage = signal('');
  cartError = signal('');

  product = toSignal(
    this.route.paramMap.pipe(
      map((params) => Number(params.get('id'))),
      filter((id) => Number.isInteger(id) && id > 0),
      distinctUntilChanged(),
      switchMap((id) => this.productService.getProductById(id)),
      map((response) => response.data),
    ),
    { initialValue: null },
  );
  quantity = signal(1);

  increaseQuantity(): void {
    this.quantity.update((value) => value + 1);
  }

  decreaseQuantity(): void {
    this.quantity.update((value) => Math.max(1, value - 1));
  }

  private allProducts = toSignal(
    this.productService.getProducts(50, 1).pipe(map((response) => response.data.products ?? [])),
    { initialValue: [] },
  );

  recommendedProducts = computed(() => {
    const currentProduct = this.product();
    const products = this.allProducts();

    if (!currentProduct) {
      return [];
    }

    const otherProducts = products.filter((item) => item.id !== currentProduct.id);

    const sameCategory = otherProducts.filter(
      (item) => item.categoryId === currentProduct.categoryId,
    );

    const otherCategories = otherProducts.filter(
      (item) => item.categoryId !== currentProduct.categoryId,
    );

    return [...sameCategory, ...otherCategories].slice(0, 4);
  });

addToCart(productId: number | undefined, quantity: number = 1): void {
  // ვამოწმებთ ავტორიზაციას
  if (!this.authService.isAuthenticated()) {
    this.router.navigate(['/login'], {
      queryParams: {
        returnUrl: this.router.url
      }
    });

    return;
  }

  // ვამოწმებთ პროდუქტის ID-ს და მიმდინარე მოთხოვნას
  if (!productId || this.isAdding()) {
    return;
  }

  this.isAdding.set(true);
  this.cartMessage.set('');
  this.cartError.set('');

  // ვამოწმებთ კალათას და ვამატებთ ან ვზრდით რაოდენობას
  this.cartService.addOrIncrease(productId, quantity).subscribe({
    next: response => {
      this.isAdding.set(false);

      if (response.isSuccess) {
        this.cartMessage.set('Added to cart successfully!');
      } else {
        this.cartError.set(
          response.error?.message ?? 'Could not add product to cart.'
        );
      }
    },

    error: () => {
      this.isAdding.set(false);
      this.cartError.set('Something went wrong. Please try again.');
    }
  });
}
}
