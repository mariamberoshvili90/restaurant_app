import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { ProductApiResponse, ProductDetailsResponse, ProductFilterParams } from '../../models/product.model';
import { API_KEY, API_URL } from '../api.config';

@Injectable({
  providedIn: 'root'
})
export class ProductService {
  private http = inject(HttpClient);

  
private headers = new HttpHeaders({
  'X-STEP-KEY': API_KEY
});

  getProducts(take: number = 50, page: number = 1): Observable<ProductApiResponse> {


    const params = new HttpParams()
      .set('Take', take)
      .set('Page', page);

    return this.http.get<ProductApiResponse>(
      `${API_URL}/products`,
      { headers:this.headers, params }
    );
  }

  getProductById(id: number): Observable<ProductDetailsResponse> {
  const headers = new HttpHeaders({
    'X-STEP-KEY': API_KEY
  });

  return this.http.get<ProductDetailsResponse>(
    `${API_URL}/products/${id}`,
    { headers }
  );
};

getFilteredProducts(
  filters: ProductFilterParams
): Observable<ProductApiResponse> {
  let params = new HttpParams();

  if (filters.query) {
    params = params.set('Query', filters.query);
  }

  if (filters.vegetarian !== undefined) {
    params = params.set('Vegetarian', filters.vegetarian);
  }

  if (filters.spiciness !== undefined) {
    params = params.set('Spiciness', filters.spiciness);
  }

  if (filters.rate !== undefined) {
    params = params.set('Rate', filters.rate);
  }

  if (filters.minPrice !== undefined) {
    params = params.set('MinPrice', filters.minPrice);
  }

  if (filters.maxPrice !== undefined) {
    params = params.set('MaxPrice', filters.maxPrice);
  }

  if (filters.categoryId !== undefined) {
    params = params.set('CategoryId', filters.categoryId);
  }

  params = params
    .set('Take', filters.take ?? 10)
    .set('Page', filters.page ?? 1);

  return this.http.get<ProductApiResponse>(
    `${API_URL}/products/filter`,
    {
      headers: this.headers,
      params
    }
  );
}


}