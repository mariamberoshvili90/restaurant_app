
import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CartService } from '../../core/services/cart';
import { Cart } from '../../models/cart.model';



@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './cart.html',
  styleUrl: './cart.scss'
})
export class CartComponent implements OnInit {
  private cartService = inject(CartService);

  // Cart data
  cart = signal<Cart | null>(null);

  // Loading and errors
  isLoading = signal(false);
  errorMessage = signal('');

  // Item actions
  updatingItemId = signal<number | null>(null);
  deletingItemId = signal<number | null>(null);

  // Success and error messages
  cartMessage = signal('');
  cartError = signal('');

  totalItems = computed(() =>
  this.cart()?.items.reduce(
    (total, item) => total + item.quantity,
    0
  ) ?? 0
);

totalPrice = computed(() =>
  this.cart()?.items.reduce(
    (total, item) => total + item.product.price * item.quantity,
    0
  ) ?? 0
);

  ngOnInit(): void {
    this.loadCart();
  }

  // Load cart products
  loadCart(): void {
    this.isLoading.set(true);
    this.errorMessage.set('');

    this.cartService.getCart().subscribe({
      next: response => {
        this.cart.set(response.data);
        this.isLoading.set(false);
      },
      error: () => {
        this.isLoading.set(false);
        this.errorMessage.set('Could not load your cart. Please try again.');
      }
    });
  }

  // Change product quantity
  changeQuantity(
    itemId: number,
    currentQuantity: number,
    change: number
  ): void {
    const newQuantity = currentQuantity + change;

    if (
      newQuantity < 1 ||
      this.updatingItemId() !== null ||
      this.deletingItemId() !== null
    ) {
      return;
    }

    this.updatingItemId.set(itemId);
    this.cartMessage.set('');
    this.cartError.set('');

    this.cartService.editQuantity(itemId, newQuantity).subscribe({
      next: response => {
        this.updatingItemId.set(null);

        if (response.isSuccess) {
          this.cartMessage.set('Cart updated successfully!');
          this.loadCart();
        } else {
          this.cartError.set(
            response.error?.message ?? 'Could not update quantity.'
          );
        }
      },
      error: () => {
        this.updatingItemId.set(null);
        this.cartError.set('Something went wrong. Please try again.');
      }
    });
  }

  // Remove product from cart
  removeItem(itemId: number): void {
    if (
      this.deletingItemId() !== null ||
      this.updatingItemId() !== null
    ) {
      return;
    }

    this.deletingItemId.set(itemId);
    this.cartMessage.set('');
    this.cartError.set('');

    this.cartService.removeFromCart(itemId).subscribe({
      next: response => {
        this.deletingItemId.set(null);

        if (response.isSuccess) {
          this.cartMessage.set('Product removed successfully!');
          this.loadCart();
        } else {
          this.cartError.set(
            response.error?.message ?? 'Could not remove product.'
          );
        }
      },
      error: () => {
        this.deletingItemId.set(null);
        this.cartError.set('Something went wrong. Please try again.');
      }
    });
  }
}
