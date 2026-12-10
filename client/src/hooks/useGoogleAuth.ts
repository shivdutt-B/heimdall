import { useRecoilState } from "recoil";
import axios from "axios";
import { authState } from "../store/auth";
import { useNavigate } from "react-router-dom";

export const useGoogleAuth = () => {
  const [, setAuth] = useRecoilState(authState);
  const navigate = useNavigate();

  const googleAuth = async (credential: string) => {
    try {
      setAuth((prev) => ({ ...prev, loading: true, error: null }));

      const response = await axios.post(
        `${import.meta.env.VITE_BACKEND_URL}/api/auth/google`,
        { credential }
      );

      const { token, user } = response.data;
      localStorage.setItem("token", token);
      setAuth({ user, loading: false, error: null });
      navigate("/dashboard");
    } catch (error) {
      let errorMessage = "Google sign-in failed. Please try again.";
      if (axios.isAxiosError(error) && error.response?.data?.message) {
        errorMessage = error.response.data.message;
      }
      setAuth((prev) => ({ ...prev, loading: false, error: errorMessage }));
    }
  };

  return { googleAuth };
};
