import { User as FirebaseUser } from 'firebase/auth';

// Fix: Explicitly define properties on the User interface.
// The properties from the base FirebaseUser were not being inferred correctly
// during type checking. Adding them here ensures that properties like `uid`,
// `email`, and `emailVerified` are recognized as available on the `currentUser` object,
// resolving errors in components that use it.
export interface User extends FirebaseUser {
  uid: string;
  email: string | null;
  emailVerified: boolean;
}

export interface Note {
  id: string;
  userId: string;
  content: string;
  createdAt: number;
}

export type ToastType = 'success' | 'error' | 'info';

export interface ToastMessage {
  id: string;
  type: ToastType;
  message: string;
}
