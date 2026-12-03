
export interface UserProfile {
  id: number;
  createdAt: string;
  updatedAt: string;
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string | null;
  picture: string | null;
  address: string | null;
  age: number | null;
}

export interface ProfileResponse {
  data: UserProfile;
}

export interface EditUserRequest {
  firstName: string;
  lastName: string;
  phoneNumber: string;
  picture: string;
  address: string;
  age: number;
}
export interface UserActionResponse {
  isSuccess: boolean;
  error: {
    message: string;
    statusCode: number;
  } | null;
}

export interface ChangePasswordRequest {
  oldPassword: string;
  newPassword: string;
  confirmPassword: string;
}



