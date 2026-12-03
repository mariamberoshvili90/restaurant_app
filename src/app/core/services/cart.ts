import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, switchMap } from 'rxjs';

import { API_KEY, API_URL } from '../api.config';

import {
  CartResponse,
  CartActionResponse,
  AddToCartRequest,
  EditCartQuantityRequest
} from '../../models/cart.model';

@Injectable({
  providedIn: 'root'
})
export class CartService {
  private http = inject(HttpClient);

  private headers = new HttpHeaders({
    'X-STEP-KEY': API_KEY,
    Accept: 'text/plain'
  });

  // კალათის წამოღება
  getCart(): Observable<CartResponse> {
    return this.http.get<CartResponse>(
      `${API_URL}/cart`,
      { headers: this.headers }
    );
  }

  // ახალი პროდუქტის დამატება
  addToCart(
    productId: number,
    quantity: number
  ): Observable<CartActionResponse> {
    const body: AddToCartRequest = {
      productId,
      quantity
    };

    return this.http.post<CartActionResponse>(
      `${API_URL}/cart/add-to-cart`,
      body,
      { headers: this.headers }
    );
  }

  // არსებული პროდუქტის რაოდენობის შეცვლა
  editQuantity(
    itemId: number,
    quantity: number
  ): Observable<CartActionResponse> {
    const body: EditCartQuantityRequest = {
      itemId,
      quantity
    };

    return this.http.put<CartActionResponse>(
      `${API_URL}/cart/edit-quantity`,
      body,
      { headers: this.headers }
    );
  }

  // მთავარი მეთოდი: დამატება ან რაოდენობის გაზრდა
  addOrIncrease(
    productId: number,
    quantity: number = 1
  ): Observable<CartActionResponse> {

    return this.getCart().pipe(
      switchMap(response => {

        const existingItem = response.data.items.find(
          item => item.product.id === productId
        );

        if (existingItem) {
          // პროდუქტი უკვე არსებობს — ვზრდით რაოდენობას
          return this.editQuantity(
            existingItem.id,
            existingItem.quantity + quantity
          );
        }

        // პროდუქტი არ არსებობს — ვამატებთ ახალს
        return this.addToCart(productId, quantity);
      })
    );
  };

  removeFromCart(itemId: number): Observable<CartActionResponse> {
  return this.http.delete<CartActionResponse>(
    `${API_URL}/cart/remove-from-cart/${itemId}`,
    { headers: this.headers }
  );
}
}