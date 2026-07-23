// main.jsx
import { createContext, useCallback, useEffect, useState } from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";
import "./index.css";
import { BrowserRouter } from "react-router-dom";
import axios from "axios";
import API from "../config";

export const Context = createContext({
  isAuthorized: null,
  setIsAuthorized: () => {},
  user: null,
  setUser: () => {},
  authLoading: true,
  refreshUser: async () => {},
});

const AppWrapper = () => {
  const [isAuthorized, setIsAuthorized] = useState(null); // null = abhi pata nahi
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  // Auth ab sirf yahin se resolve hota hai. Pehle App.jsx bhi apna alag
  // fetchUser chala raha tha (aur wahan `axios` import hi nahi tha), jiski
  // wajah se isAuthorized true/false ke beech ping-pong karta tha aur Navbar
  // `navbarHide` (display:none) le kar gayab ho jata tha.
  const refreshUser = useCallback(async () => {
    try {
      const { data } = await axios.get(API.GET_USER, { withCredentials: true });
      setUser(data?.data ?? null);
      setIsAuthorized(true);
      return true;
    } catch {
      setUser(null);
      setIsAuthorized(false);
      return false;
    } finally {
      setAuthLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  return (
    <Context.Provider
      value={{
        isAuthorized,
        setIsAuthorized,
        user,
        setUser,
        authLoading,
        refreshUser,
      }}
    >
      <App />
    </Context.Provider>
  );
};

ReactDOM.createRoot(document.getElementById("root")).render(
  <BrowserRouter>
    <AppWrapper />
  </BrowserRouter>
);
