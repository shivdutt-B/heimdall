import React, { useState } from "react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "../Helper/Auth";
import { useSignIn } from "../../hooks/useSignIn";
import { useSignUp } from "../../hooks/useSignUp";
import { useRecoilValue } from "recoil";
import { authState } from "../../store/auth";

export const Auth = () => {
  const { signIn } = useSignIn();
  const { signUp } = useSignUp();
  const auth = useRecoilValue(authState);

  const [signInForm, setSignInForm] = useState({
    email: "",
    password: "",
  });

  const [signUpForm, setSignUpForm] = useState({
    name: "",
    email: "",
    password: "",
  });

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    await signIn(signInForm);
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    await signUp(signUpForm);
  };

  return (
    <div className="flex justify-center items-center min-h-screen bg-bg-dark text-white/80">
      <style>
        {`
          @keyframes slideFadeIn {
            0% { opacity: 0; transform: translateY(10px) scale(0.18); }
            100% { opacity: 1; transform: translateY(0) scale(1); }
          }
          .animate-slideFadeIn {
            animation: slideFadeIn 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards;
          }
        `}
      </style>

      <div className="w-full max-w-[400px] px-4">
        <Tabs defaultValue="signin" className="w-full">
          <TabsList className="h-10 bg-transparent grid w-full grid-cols-2 p-0 rounded-[4px] gap-3">
            <TabsTrigger
              value="signin"
              className="data-[state=active]:bg-emerald-500 data-[state=active]:text-black data-[state=active]:font-medium rounded-[2px] transition-all duration-200 cursor-pointer bg-white text-black"
            >
              Sign In
            </TabsTrigger>
            <TabsTrigger
              value="signup"
              className="data-[state=active]:bg-emerald-500 bg-white text-black data-[state=active]:text-black data-[state=active]:font-medium rounded-[2px] transition-all duration-200 cursor-pointer"
            >
              Sign Up
            </TabsTrigger>
          </TabsList>

          <TabsContent value="signin" className="animate-slideFadeIn">
            <form onSubmit={handleSignIn}>
              <div className="bg-transparent p-6 border border-gray-700 shadow-lg rounded-[4px]">
                <div className="mb-4">
                  <h2 className="text-xl font-semibold bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">
                    Sign In
                  </h2>
                  <p className="text-sm text-white/60">
                    Enter your credentials to access your account
                  </p>
                </div>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <label htmlFor="email" className="text-sm font-medium">
                      Email
                    </label>
                    <input
                      id="email"
                      type="email"
                      value={signInForm.email}
                      onChange={(e) =>
                        setSignInForm((prev) => ({
                          ...prev,
                          email: e.target.value,
                        }))
                      }
                      className="w-full p-2 bg-transparent border border-gray-700 rounded-[2px] focus:outline-none focus:ring-1 focus:ring-emerald-500 transition-all duration-300 hover:border-emerald-400"
                      placeholder="name@example.com"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <label htmlFor="password" className="text-sm font-medium">
                      Password
                    </label>
                    <input
                      id="password"
                      type="password"
                      value={signInForm.password}
                      onChange={(e) =>
                        setSignInForm((prev) => ({
                          ...prev,
                          password: e.target.value,
                        }))
                      }
                      className="w-full p-2 bg-transparent border border-gray-700 rounded-[2px] focus:outline-none focus:ring-1 focus:ring-emerald-500 transition-all duration-300 hover:border-emerald-400"
                      placeholder="••••••••"
                      required
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={
                      auth.loading || !signInForm.email || !signInForm.password
                    }
                    className="w-full bg-emerald-500 text-black font-medium py-2 rounded-[2px] hover:bg-emerald-600 transition-colors cursor-pointer disabled:opacity-50 disabled:hover:scale-100"
                  >
                    {auth.loading ? "Processing..." : "Sign In"}
                  </button>
                </div>
              </div>
            </form>
          </TabsContent>

          <TabsContent value="signup" className="animate-slideFadeIn">
            <form onSubmit={handleSignUp}>
              <div className="bg-transparent p-6 border border-gray-700 shadow-lg rounded-[2px] min-h-[400px]">
                <div className="mb-4">
                  <h2 className="text-xl font-semibold bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">
                    Create Account
                  </h2>
                  <p className="text-sm text-white/60">
                    Enter your details to create a new account
                  </p>
                </div>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <label htmlFor="name" className="text-sm font-medium">
                      Name
                    </label>
                    <input
                      id="name"
                      type="text"
                      value={signUpForm.name}
                      onChange={(e) =>
                        setSignUpForm((prev) => ({
                          ...prev,
                          name: e.target.value,
                        }))
                      }
                      className="w-full p-2 bg-transparent border border-gray-700 rounded-[2px] focus:outline-none focus:ring-1 focus:ring-emerald-500 transition-all duration-300 hover:border-emerald-400"
                      placeholder="John Doe"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <label
                      htmlFor="signup-email"
                      className="text-sm font-medium"
                    >
                      Email
                    </label>
                    <input
                      id="signup-email"
                      type="email"
                      value={signUpForm.email}
                      onChange={(e) =>
                        setSignUpForm((prev) => ({
                          ...prev,
                          email: e.target.value,
                        }))
                      }
                      className="w-full p-2 bg-transparent border border-gray-700 rounded-[2px] focus:outline-none focus:ring-1 focus:ring-emerald-500 transition-all duration-300 hover:border-emerald-400"
                      placeholder="name@example.com"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <label
                      htmlFor="signup-password"
                      className="text-sm font-medium"
                    >
                      Password
                    </label>
                    <input
                      id="signup-password"
                      type="password"
                      value={signUpForm.password}
                      onChange={(e) =>
                        setSignUpForm((prev) => ({
                          ...prev,
                          password: e.target.value,
                        }))
                      }
                      className="w-full p-2 bg-transparent border border-gray-700 rounded-[2px] focus:outline-none focus:ring-1 focus:ring-emerald-500 transition-all duration-300 hover:border-emerald-400"
                      placeholder="••••••••"
                      required
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={auth.loading}
                    className="w-full bg-emerald-500 text-black font-medium py-2 rounded-[2px] hover:bg-emerald-600 transition-colors cursor-pointer disabled:opacity-50 disabled:hover:scale-100"
                  >
                    {auth.loading ? "Creating Account..." : "Create Account"}
                  </button>
                </div>
              </div>
            </form>
          </TabsContent>
        </Tabs>

        {auth.error && (
          <div className="mt-4 p-3 bg-red-900/50 border border-red-500/50 text-red-200 rounded-[2px] text-sm">
            {auth.error}
          </div>
        )}
      </div>
    </div>
  );
};

export default Auth;
