import { Component, computed, inject, OnInit, signal } from '@angular/core';

import { RouterLink, Router } from '@angular/router';

import { EMPTY, expand, map, toArray } from 'rxjs';

import { CategoryService } from '../../../core/services/category.service';
import { ProductService } from '../../../core/services/product';

import { Category } from '../../../models/category.model';

import { Product, ProductApiResponse, ProductFilterParams } from '../../../models/product.model';
import { AuthService } from '../../../core/services/auth';
import { CartService } from '../../../core/services/cart';

@Component({
  selector: 'app-menu',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './menu.html',
  styleUrl: './menu.scss',
})
export class Menu implements OnInit {
  private categoryService = inject(CategoryService);
  private productService = inject(ProductService);

  // Categories
  categories = signal<Category[]>([]);
  isLoading = signal(false);
  errorMessage = signal<string | null>(null);

  // Products displayed on the page
  products = signal<Product[]>([]);
  isProductsLoading = signal(false);
  productsError = signal<string | null>(null);

  // All products for generating filter options
  allProductsForFilters = signal<Product[]>([]);
  filterOptionsError = signal<string | null>(null);

  private router = inject(Router);
  private authService = inject(AuthService);
  private cartService = inject(CartService);

  addingProductId = signal<number | null>(null);
  cartMessage = signal('');
  cartError = signal('');

  // Dynamic filter limits
  minAvailablePrice = computed(() => {
    const prices = this.allProductsForFilters()
      .map((product) => product.price)
      .filter((price): price is number => typeof price === 'number');

    return prices.length ? Math.floor(Math.min(...prices)) : 0;
  });

  maxAvailablePrice = computed(() => {
    const prices = this.allProductsForFilters()
      .map((product) => product.price)
      .filter((price): price is number => typeof price === 'number');

    return prices.length ? Math.ceil(Math.max(...prices)) : 100;
  });

  maxAvailableRating = computed(() => {
    const ratings = this.allProductsForFilters()
      .map((product) => product.rate)
      .filter((rate): rate is number => typeof rate === 'number');

    return ratings.length ? Math.max(...ratings) : 5;
  });

  maxAvailableSpiciness = computed(() => {
    const levels = this.allProductsForFilters()
      .map((product) => product.spiciness)
      .filter((level): level is number => typeof level === 'number');

    return levels.length ? Math.max(...levels) : 5;
  });

  // Selected filters
  selectedCategoryId = signal<number | null>(null);
  searchQuery = signal('');

  vegetarianOnly = signal(false);

  selectedSpiciness = signal<number | null>(null);
  selectedRating = signal<number | null>(null);

  selectedMinPrice = signal<number | null>(null);
  selectedMaxPrice = signal<number | null>(null);

  // Pagination
  currentPage = signal(1);
  hasMore = signal(false);

  ngOnInit(): void {
    this.loadCategories();
    this.loadFilterOptions();
    this.loadProducts();
  }

  // Load categories
  loadCategories(): void {
    this.isLoading.set(true);
    this.errorMessage.set(null);

    this.categoryService.getCategories().subscribe({
      next: (response) => {
        const filteredCategories = response.data.filter(
          (category) => category.name?.toLowerCase() !== 'string',
        );

        this.categories.set(filteredCategories);
        this.isLoading.set(false);
      },
      error: (error: unknown) => {
        console.error('Categories loading failed:', error);
        this.errorMessage.set('Failed to load categories. Please try again.');
        this.isLoading.set(false);
      },
    });
  }

  // Load all products to calculate filter ranges
  loadFilterOptions(): void {
    this.filterOptionsError.set(null);

    this.productService
      .getProducts(50, 1)
      .pipe(
        expand((response: ProductApiResponse, index: number) => {
          if (response.data.hasMore) {
            return this.productService.getProducts(50, index + 2);
          }

          return EMPTY;
        }),
        toArray(),
        map((responses) => responses.flatMap((response) => response.data.products ?? [])),
      )
      .subscribe({
        next: (allProducts) => {
          this.allProductsForFilters.set(allProducts);
        },
        error: (error: unknown) => {
          console.error('Filter options loading failed:', error);
          this.filterOptionsError.set('Failed to load filter options.');
        },
      });
  }

  // Load filtered products
  loadProducts(): void {
    this.isProductsLoading.set(true);
    this.productsError.set(null);

    const filters: ProductFilterParams = {
      take: 10,
      page: this.currentPage(),
    };

    const query = this.searchQuery().trim();

    if (query) {
      filters.query = query;
    }

    const categoryId = this.selectedCategoryId();

    if (categoryId !== null) {
      filters.categoryId = categoryId;
    }

    if (this.vegetarianOnly()) {
      filters.vegetarian = true;
    }

    const spiciness = this.selectedSpiciness();

    if (spiciness !== null) {
      filters.spiciness = spiciness;
    }

    const rating = this.selectedRating();

    if (rating !== null) {
      filters.rate = rating;
    }

    const minPrice = this.selectedMinPrice();

    if (minPrice !== null) {
      filters.minPrice = minPrice;
    }

    const maxPrice = this.selectedMaxPrice();

    if (maxPrice !== null) {
      filters.maxPrice = maxPrice;
    }

    this.productService.getFilteredProducts(filters).subscribe({
      next: (response) => {
        this.products.set(response.data.products ?? []);
        this.hasMore.set(response.data.hasMore ?? false);
        this.isProductsLoading.set(false);
      },
      error: (error: unknown) => {
        console.error('Products loading failed:', error);
        this.productsError.set('Failed to load products. Please try again.');
        this.isProductsLoading.set(false);
      },
    });
  }

  // Search
  onSearch(event: Event): void {
    const input = event.target as HTMLInputElement;

    this.searchQuery.set(input.value);
    this.currentPage.set(1);
    this.loadProducts();
  }

  // Category
  toggleCategory(categoryId: number): void {
    const currentId = this.selectedCategoryId();

    this.selectedCategoryId.set(currentId === categoryId ? null : categoryId);

    this.currentPage.set(1);
    this.loadProducts();
  }

  // Vegetarian
  onVegetarianChange(value: boolean): void {
    this.vegetarianOnly.set(value);
    this.currentPage.set(1);
    this.loadProducts();
  }

  // Range filters
  onRangeChange(event: Event, filter: 'spiciness' | 'rating' | 'minPrice' | 'maxPrice'): void {
    const input = event.target as HTMLInputElement;
    const value = Number(input.value);

    switch (filter) {
      case 'spiciness':
        this.selectedSpiciness.set(value);
        break;

      case 'rating':
        this.selectedRating.set(value);
        break;

      case 'minPrice':
        this.selectedMinPrice.set(
          Math.min(value, this.selectedMaxPrice() ?? this.maxAvailablePrice()),
        );
        break;

      case 'maxPrice':
        this.selectedMaxPrice.set(
          Math.max(value, this.selectedMinPrice() ?? this.minAvailablePrice()),
        );
        break;
    }

    this.currentPage.set(1);
    this.loadProducts();
  }

  // Pagination
  previousPage(): void {
    if (this.currentPage() > 1) {
      this.currentPage.update((page) => page - 1);
      this.loadProducts();
    }
  }

  nextPage(): void {
    if (this.hasMore()) {
      this.currentPage.update((page) => page + 1);
      this.loadProducts();
    }
  }

  // Clear filters
  clearAllFilters(): void {
    this.searchQuery.set('');
    this.selectedCategoryId.set(null);
    this.vegetarianOnly.set(false);

    this.selectedSpiciness.set(null);
    this.selectedRating.set(null);

    this.selectedMinPrice.set(null);
    this.selectedMaxPrice.set(null);

    this.currentPage.set(1);
    this.loadProducts();
  };

  addToCart(productId: number | undefined): void {
  if (!this.authService.isAuthenticated()) {
    this.router.navigate(['/login'], {
      queryParams: {
        returnUrl: this.router.url
      }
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
