export interface Product {
  id?: number;
  name?: string | null;
  description?: string | null;
  vegeterian?: boolean;
  spiciness?: number;
  rate?: number;
  price?: number;
  image?: string | null;
  canDelete?: boolean;
}

export interface PagedResponse {
  products?: Product[] | null;
  hasMore?: boolean;
}

export interface CreateProductRequest {
  name?: string | null;
  description?: string | null;
  vegetarian?: boolean;
  spiciness?: number;
  price?: number;
  image?: string | null;
  method?: string | null;
  ingredients?: string[] | null;
  categoryId?: number;
}

export interface UpdateProductRequest {
  name?: string | null;
  description?: string | null;
  vegetarian?: boolean | null;
  spiciness?: number | null;
  price?: number | null;
  image?: string | null;
  method?: string | null;
  ingredients?: string[] | null;
  categoryId?: number | null;
}

export interface ProductApiResponse {
  data: PagedResponse;
}

export interface ProductDetails extends Product {
  vegetarian?: boolean;
  method?: string | null;
  ingredients?: string[] | null;
  categoryId?: number;
  isUserCreated?: boolean;
  key?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface ProductDetailsResponse {
  data: ProductDetails;
  meta: {
    name: string;
    description: string;
    website: string;
    location: string;
    email: string;
  };
}

export interface Product {
  id?: number;
  name?: string | null;
  description?: string | null;
  vegeterian?: boolean;
  spiciness?: number;
  rate?: number;
  price?: number;
  image?: string | null;
  canDelete?: boolean;
  categoryId?: number;
}

export interface ProductFilterParams {
  query?: string;
  vegetarian?: boolean;
  spiciness?: number;
  rate?: number;
  minPrice?: number;
  maxPrice?: number;
  categoryId?: number;
  take?: number;
  page?: number;
}