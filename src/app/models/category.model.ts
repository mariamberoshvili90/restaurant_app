export interface Category {
  id?: number;
  name?: string | null;
  canDelete?: boolean;
}

export interface CreateCategoryRequest {
  name?: string | null;
}

export interface UpdateCategoryRequest {
  name?: string | null;
}
export interface CategoryApiResponse {
  data: Category[];
}