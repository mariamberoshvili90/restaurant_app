export interface AddToCartRequest {
  productId: number;
  quantity: number;
}

export interface CartActionResponse {
  isSuccess: boolean;
  error: {
    message: string;
    statusCode: number;
  } | null;
}

export interface CartItem {
  id: number;
  quantity: number;
  product: {
    id: number;
    name: string;
    description: string;
    vegeterian: boolean;
    spiciness: number;
    rate: number;
    price: number;
    image: string;
    canDelete: boolean;
  };
}

export interface Cart {
  totalItems: number;
  totalPrice: number;
  items: CartItem[];
}

export interface CartResponse {
  data: Cart;
}

export interface AddToCartRequest {
  productId: number;
  quantity: number;
}

export interface EditCartQuantityRequest {
  itemId: number;
  quantity: number;
}

export interface CartActionResponse {
  isSuccess: boolean;
  error: {
    message: string;
    statusCode: number;
  } | null;
}
export interface CartItem {
  id: number;
  quantity: number;
  product: {
    id: number;
    name: string;
    description: string;
    vegeterian: boolean;
    spiciness: number;
    rate: number;
    price: number;
    image: string;
    canDelete: boolean;
  };
}

export interface Cart {
  totalItems: number;
  totalPrice: number;
  items: CartItem[];
}

export interface CartResponse {
  data: Cart;
}

export interface AddToCartRequest {
  productId: number;
  quantity: number;
}

export interface EditCartQuantityRequest {
  itemId: number;
  quantity: number;
}

export interface CartActionResponse {
  isSuccess: boolean;
  error: {
    message: string;
    statusCode: number;
  } | null;
}