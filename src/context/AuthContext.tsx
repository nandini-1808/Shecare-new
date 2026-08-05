"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { auth, isFirebaseConfigured } from "@/lib/firebaseClient";

export interface HealthProfile {
  name: string;
  age: number;
  gender: string;
  height: number;
  weight: number;
  medicalHistory: string;
  allergies: string;
  healthGoals: string;
  cycleLength?: number;
  lastPeriodDate?: string;
  conditions?: string;
  bloodGroup?: string;
  pregnancyStatus?: string;
}

export interface User {
  email: string;
  name: string;
  role?: string;
  profile?: HealthProfile;
}

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  signup: (email: string, password: string, name: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  saveOnboardingProfile: (profile: Omit<HealthProfile, "name">) => Promise<void>;
  deleteUserAccount: () => Promise<{ success: boolean; error?: string }>;
  loginWithGoogle: (preOpenedPopup?: Window | null) => Promise<{ success: boolean; error?: string }>;
}

function isTokenExpired(token: string): boolean {
  if (!token) return true;
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return true;
    const payload = JSON.parse(atob(parts[1].replace(/-/g, "+").replace(/_/g, "/")));
    if (typeof payload.exp !== "number") return false;
    const now = Math.floor(Date.now() / 1000);
    return payload.exp < now;
  } catch {
    return true;
  }
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();

  // Load user session on mount
  useEffect(() => {
    if (typeof window !== "undefined") {
      const savedUser = localStorage.getItem("unicare_user");
      const token = localStorage.getItem("unicare_token");

      if (savedUser && savedUser !== "undefined" && token) {
        if (isTokenExpired(token)) {
          console.warn("Session token has expired. Logging out.");
          localStorage.removeItem("unicare_user");
          localStorage.removeItem("unicare_token");
          setUser(null);
        } else {
          try {
            setUser(JSON.parse(savedUser));
          } catch {
            console.error("Failed to parse unicare_user from localStorage");
            localStorage.removeItem("unicare_user");
            localStorage.removeItem("unicare_token");
          }
        }
      } else {
        if (savedUser || token) {
          localStorage.removeItem("unicare_user");
          localStorage.removeItem("unicare_token");
        }
        setUser(null);
      }
      setIsLoading(false);
    }
  }, []);


  // Simple auth routing guards
  useEffect(() => {
    if (isLoading) return;

    // Check token validity on route transition
    if (typeof window !== "undefined") {
      const token = localStorage.getItem("unicare_token");
      if (token && isTokenExpired(token)) {
        console.warn("Token expired on route change");
        localStorage.removeItem("unicare_user");
        localStorage.removeItem("unicare_token");
        setUser(null);
        router.push("/login");
        return;
      }
    }

    const publicPages = ["/", "/login", "/signup", "/privacy", "/terms"];
    const isPublicPage = publicPages.includes(pathname);

    if (!user) {
      // Redirect unauthenticated user attempting to access private routes
      if (!isPublicPage) {
        router.push("/login");
      }
    } else {
      // Authenticated user
      const hasCompletedOnboarding = !!user.profile;
      
      if (!hasCompletedOnboarding) {
        // Force onboarding if profile is missing, unless they are already there or logging out
        if (pathname !== "/onboarding" && pathname !== "/privacy" && pathname !== "/terms") {
          router.push("/onboarding");
        }
      } else {
        // Reroute authenticated & onboarded users away from login/signup/onboarding to dashboard
        if (pathname === "/login" || pathname === "/signup" || pathname === "/onboarding") {
          router.push("/dashboard");
        }
      }
    }
  }, [user, isLoading, pathname, router]);

  const handleResponse = async (response: Response, defaultError: string) => {
    let data: unknown = null;
    const contentType = response.headers.get("content-type");
    if (contentType && contentType.includes("application/json")) {
      try {
        data = await response.json();
      } catch {
        throw new Error("Unable to parse server response. Please check server logs.");
      }
    } else {
      const text = await response.text();
      const trimmedText = text ? text.trim() : "";
      if (trimmedText === "Internal Server Error" || trimmedText.includes("Bad Gateway") || response.status === 502 || response.status === 504) {
        throw new Error("Unable to connect to the backend server. Please make sure the Python backend server is running on port 8000.");
      }
      if (trimmedText && trimmedText.length < 150) {
        throw new Error(trimmedText);
      }
      throw new Error("Server returned an invalid response. Please ensure the backend server is running.");
    }

    if (response.status === 401) {
      if (typeof window !== "undefined") {
        localStorage.removeItem("unicare_user");
        localStorage.removeItem("unicare_token");
      }
      setUser(null);
      throw new Error("Your session has expired. Please log in again.");
    }

    if (!response.ok) {
      throw new Error((data as { error?: string })?.error || defaultError);
    }
    return data;
  };

  const login = async (email: string, password: string) => {
    try {
      let token = "";
      if (isFirebaseConfigured && auth) {
        const { signInWithEmailAndPassword } = await import("firebase/auth");
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        token = await userCredential.user.getIdToken();
      }

      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          ...(token ? { "Authorization": `Bearer ${token}` } : {})
        },
        body: JSON.stringify({ email, password })
      });

      const data = await handleResponse(response, "Login failed") as { token?: string; user?: User };

      const finalToken = token || data.token;
      localStorage.setItem("unicare_user", JSON.stringify(data.user));
      if (finalToken) {
        localStorage.setItem("unicare_token", finalToken);
      }
      setUser(data.user ?? null);
      return { success: true };
    } catch (err: unknown) {
      console.error("Login fetch error:", err);
      const msg = err instanceof Error ? err.message : "Unable to connect to the login server.";
      return { success: false, error: msg };
    }
  };

  const signup = async (email: string, password: string, name: string) => {
    try {
      let token = "";
      if (isFirebaseConfigured && auth) {
        const { createUserWithEmailAndPassword } = await import("firebase/auth");
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        token = await userCredential.user.getIdToken();
      }

      const response = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          ...(token ? { "Authorization": `Bearer ${token}` } : {})
        },
        body: JSON.stringify({ email, password, name })
      });

      const data = await handleResponse(response, "Signup failed") as { token?: string; user?: User };

      const finalToken = token || data.token;
      localStorage.setItem("unicare_user", JSON.stringify(data.user));
      if (finalToken) {
        localStorage.setItem("unicare_token", finalToken);
      }
      setUser(data.user ?? null);
      return { success: true };
    } catch (err: unknown) {
      console.error("Signup fetch error:", err);
      const msg = err instanceof Error ? err.message : "Unable to connect to the registration server.";
      return { success: false, error: msg };
    }
  };

  const logout = async () => {
    if (isFirebaseConfigured && auth) {
      try {
        const { signOut } = await import("firebase/auth");
        await signOut(auth);
      } catch (err) {
        console.error("Firebase logout error:", err);
      }
    }
    localStorage.removeItem("unicare_user");
    localStorage.removeItem("unicare_token");
    setUser(null);
    router.push("/login");
  };

  const saveOnboardingProfile = async (profileData: Omit<HealthProfile, "name">) => {
    if (!user) return;

    try {
      const token = localStorage.getItem("unicare_token");
      const response = await fetch("/api/auth/onboarding", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token || ""}`
        },
        body: JSON.stringify({
          email: user.email,
          ...profileData
        })
      });

      const data = await handleResponse(response, "Onboarding failed") as { user?: User };

      localStorage.setItem("unicare_user", JSON.stringify(data.user));
      setUser(data.user ?? null);
      router.push("/dashboard");
    } catch {
      console.error("Onboarding fetch error");
    }
  };

  const deleteUserAccount = async () => {
    if (!user) return { success: false, error: "Not logged in" };

    try {
      const token = localStorage.getItem("unicare_token");
      const response = await fetch("/api/auth/delete", {
        method: "DELETE",
        headers: {
          "Authorization": `Bearer ${token || ""}`
        }
      });

      await handleResponse(response, "Delete failed");

      // If in Firebase mode, delete current Firebase user credentials too
      if (isFirebaseConfigured && auth && auth.currentUser) {
        try {
          const { deleteUser } = await import("firebase/auth");
          await deleteUser(auth.currentUser);
        } catch {
          console.warn("Could not delete Firebase user directly from client (might require reauthentication)");
        }
      }

      localStorage.removeItem("unicare_user");
      localStorage.removeItem("unicare_token");
      setUser(null);
      router.push("/login");
      return { success: true };
    } catch {
      console.error("Delete account error");
      return { success: false, error: "Failed to contact deletion server." };
    }
  };

  const loginWithGoogle = async (preOpenedPopup?: Window | null) => {
    try {
      let email = "";
      let name = "";
      let token = "";

      if (isFirebaseConfigured && auth) {
        const { signInWithPopup, GoogleAuthProvider } = await import("firebase/auth");
        const provider = new GoogleAuthProvider();
        provider.setCustomParameters({ prompt: "select_account" });
        const userCredential = await signInWithPopup(auth, provider);
        const fbUser = userCredential.user;
        email = fbUser.email || "";
        name = fbUser.displayName || "";
        token = await fbUser.getIdToken();
      } else {
        const popup = preOpenedPopup ?? window.open("", "_blank", "width=500,height=600");
        if (!popup) {
          throw new Error("Google login popup could not be opened.");
        }

        // Wait for the popup to send credentials back via postMessage
        const result = await new Promise<{ email: string; name: string }>((resolve, reject) => {
          const handleMessage = (event: MessageEvent) => {
            if (event.origin !== window.location.origin) return;
            if (event.data && event.data.email) {
              window.removeEventListener("message", handleMessage);
              resolve(event.data);
            }
          };
          window.addEventListener("message", handleMessage);

          // Periodically check if the popup was closed without selecting an account
          const checkClosed = setInterval(() => {
            if (popup.closed) {
              clearInterval(checkClosed);
              window.removeEventListener("message", handleMessage);
              reject(new Error("Sign in cancelled."));
            }
          }, 500);
        });

        email = result.email;
        name = result.name;
      }

      const response = await fetch("/api/auth/google", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { "Authorization": `Bearer ${token}` } : {})
        },
        body: JSON.stringify({ email, name })
      });

      const data = await handleResponse(response, "Google login failed") as { token?: string; user?: User };

      const finalToken = token || data.token;
      localStorage.setItem("unicare_user", JSON.stringify(data.user));
      if (finalToken) {
        localStorage.setItem("unicare_token", finalToken);
      }
      setUser(data.user ?? null);
      return { success: true };
    } catch (err) {
      console.error("Google login error:", err);
      const msg = err instanceof Error ? err.message : "Failed to sign in with Google.";
      return { success: false, error: msg };
    }
  };

  return (
    <AuthContext.Provider value={{ user, isLoading, login, signup, logout, saveOnboardingProfile, deleteUserAccount, loginWithGoogle }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
