import {
  createContext,
  useContext,
  useEffect,
  useState
} from "react";

const AuthContext = createContext();

export const AuthProvider = ({
  children
}) => {

  // ======================================================
  // STATES
  // ======================================================

  const [token, setToken] =
    useState(null);

  const [role, setRole] =
    useState(null);

  const [loading, setLoading] =
    useState(true);

  // ======================================================
  // RESTORE LOGIN
  // ======================================================

  useEffect(() => {

    const restoreAuth = async () => {

      try {

        const storedToken =
          localStorage.getItem("token");

        const storedRole =
          localStorage.getItem("role");

        console.log(
          "RESTORING AUTH..."
        );

        console.log(
          "TOKEN:",
          storedToken
        );

        console.log(
          "ROLE:",
          storedRole
        );

        // =========================================
        // NO TOKEN
        // =========================================

        if (!storedToken) {

          setToken(null);

          setRole(null);

          return;

        }

        // =========================================
        // DECODE TOKEN
        // =========================================

        const payload = JSON.parse(
          atob(
            storedToken.split(".")[1]
          )
        );

        console.log(
          "PAYLOAD:",
          payload
        );

        // =========================================
        // CHECK EXPIRY
        // =========================================

        const currentTime =
          Date.now() / 1000;

        if (
          payload.exp &&
          payload.exp < currentTime
        ) {

          console.log(
            "TOKEN EXPIRED"
          );

          localStorage.removeItem(
            "token"
          );

          localStorage.removeItem(
            "role"
          );

          setToken(null);

          setRole(null);

          return;

        }

        // =========================================
        // RESTORE STATE
        // =========================================

        setToken(storedToken);

        setRole(
          Number(
            storedRole ||
            payload.role_id
          )
        );

      } catch (err) {

        console.log(
          "AUTH RESTORE ERROR:",
          err
        );

        localStorage.removeItem(
          "token"
        );

        localStorage.removeItem(
          "role"
        );

        setToken(null);

        setRole(null);

      } finally {

        setLoading(false);

      }

    };

    restoreAuth();

  }, []);

  // ======================================================
  // LOGIN
  // ======================================================

  const login = (newToken) => {

    try {

      // =========================================
      // SAVE TOKEN
      // =========================================

      localStorage.setItem(
        "token",
        newToken
      );

      // =========================================
      // DECODE TOKEN
      // =========================================

      const payload = JSON.parse(
        atob(
          newToken.split(".")[1]
        )
      );

      console.log(
        "LOGIN PAYLOAD:",
        payload
      );

      // =========================================
      // SAVE ROLE
      // =========================================

      localStorage.setItem(
        "role",
        payload.role_id
      );

      // =========================================
      // UPDATE STATE
      // =========================================

      setToken(newToken);

      setRole(
        Number(payload.role_id)
      );

    } catch (err) {

      console.log(
        "LOGIN ERROR:",
        err
      );

    }

  };

  // ======================================================
  // LOGOUT
  // ======================================================

  const logout = () => {

    localStorage.removeItem(
      "token"
    );

    localStorage.removeItem(
      "role"
    );

    setToken(null);

    setRole(null);

  };

  // ======================================================
  // PROVIDER
  // ======================================================

  return (

    <AuthContext.Provider
      value={{
        token,
        role,
        loading,
        login,
        logout,
        isAuthenticated: !!token
      }}
    >

      {children}

    </AuthContext.Provider>

  );

};

export const useAuth = () =>
  useContext(AuthContext);