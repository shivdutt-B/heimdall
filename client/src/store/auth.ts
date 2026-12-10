import { atom } from "recoil";

interface User {
  name: string;
  email: string;
}

interface AuthState {
  user: User | null;
  loading: boolean;
  error: string | null;
}

export const authState = atom<AuthState>({
  key: "authState",
  default: {
    user: null,
    loading: true,
    error: null,
  },
});
