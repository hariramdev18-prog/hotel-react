import {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";
import { authAPI } from "../services/api";

/* =======================
   TYPES
======================= */

interface User {
  id: number;
  name: string;
  email: string;
  role?: string;
  roles?: string[];
  permissions?: string[];
  user_metadata?: {
    full_name?: string;
  };
  created_at?: string;
  updated_at?: string;
  last_login?: string;
}

interface LoginResponse {
  success: boolean;
  message: string;
  data: {
    user: User;
    access_token: string;
  };
}

interface ActionResponse {
  success: boolean;
  message?: string;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<ActionResponse>;
  logout: () => Promise<void>;
  updateProfile: (name: string) => Promise<ActionResponse>;
  changePassword: (data: {
    current_password: string;
    password: string;
    password_confirmation: string;
  }) => Promise<ActionResponse>;
  hasPermission: (permission: string) => boolean;
  hasRole: (role: string) => boolean;
}

/* =======================
   CONTEXT
======================= */

const AuthContext = createContext<AuthContextType | null>(null);

/* =======================
   PROVIDER
======================= */

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  /* =======================
     INIT AUTH
  ======================= */

  useEffect(() => {
    const initAuth = async () => {
      const token = localStorage.getItem("auth_token");
      const storedUser = localStorage.getItem("user");

      if (token && storedUser && storedUser !== "undefined") {
        try {
          const parsedUser = JSON.parse(storedUser) as User;
          setUser(parsedUser);
          await checkAuth();
        } catch {
          localStorage.clear();
          setUser(null);
        }
      }

      setLoading(false);
    };

    initAuth();
  }, []);

  /* =======================
     CHECK AUTH
  ======================= */

  const checkAuth = async (): Promise<void> => {
    try {
      const response = await authAPI.getUser<{
        success: boolean;
        data: User;
      }>();

      const user = response.data.data;

      if (!user?.id) {
        throw new Error("Invalid user payload");
      }

      setUser(user);
      localStorage.setItem("user", JSON.stringify(user));
    } catch (error: any) {
      const status = error.response?.status;
      if (status === 401 || status === 403) {
        await logout();
      } else {
        console.error("checkAuth failed:", error);
      }
    }
  };

  /* =======================
     LOGIN
  ======================= */

  const login = async (
    email: string,
    password: string,
  ): Promise<ActionResponse> => {
    try {
      const response = await authAPI.login<LoginResponse>({
        email,
        password,
      });

      const { user, access_token } = response.data.data;

      localStorage.setItem("auth_token", access_token);
      localStorage.setItem("user", JSON.stringify(user));
      setUser(user);

      return { success: true };
    } catch (error: any) {
      return {
        success: false,
        message: error.response?.data?.message || "Login failed",
      };
    }
  };

  /* =======================
     UPDATE PROFILE
  ======================= */

  const updateProfile = async (name: string): Promise<ActionResponse> => {
    try {
      const res = await authAPI.updateProfile<{
        success: boolean;
        data: User;
        message?: string;
      }>({ name });

      if (!res.data.success) {
        return {
          success: false,
          message: res.data.message || "Profile update failed",
        };
      }

      setUser(res.data.data);
      localStorage.setItem("user", JSON.stringify(res.data.data));

      return { success: true };
    } catch (error: any) {
      return {
        success: false,
        message: error.response?.data?.message || "Profile update failed",
      };
    }
  };

  /* =======================
     CHANGE PASSWORD
  ======================= */

  const changePassword = async (data: {
    current_password: string;
    password: string;
    password_confirmation: string;
  }): Promise<ActionResponse> => {
    try {
      const res = await authAPI.changePassword<{
        success: boolean;
        message?: string;
      }>(data);
      console.log(`+++++++++++++`);
      console.log(res);

      if (!res.data.success) {
        return {
          success: false,
          message: res.data.message || "Password change failed",
        };
      }

      return { success: true };
    } catch (error: any) {
      return {
        success: false,
        message: error.response?.data?.message || "Password change failed",
      };
    }
  };

  /* =======================
     LOGOUT
  ======================= */

  const logout = async (): Promise<void> => {
    try {
      await authAPI.logout();
    } finally {
      localStorage.removeItem("auth_token");
      localStorage.removeItem("user");
      setUser(null);
      window.location.href = "/auth";
    }
  };

  /* =======================
     ROLE / PERMISSION
  ======================= */

  const hasRole = (role: string): boolean =>
    user?.roles?.includes(role) ?? false;

  const hasPermission = (permission: string): boolean => {
    if (user?.roles?.includes("admin")) return true;
    return user?.permissions?.includes(permission) ?? false;
  };

  /* =======================
     CONTEXT VALUE
  ======================= */

  const value: AuthContextType = {
    user,
    loading,
    login,
    logout,
    updateProfile,
    changePassword,
    hasPermission,
    hasRole,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

/* =======================
   HOOK
======================= */

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
};
