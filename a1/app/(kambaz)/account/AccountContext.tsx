"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import usersJson from "../database/users.json";

export type User = (typeof usersJson)[number];

type AccountContextValue = {
  currentUser: User | null;
  ready: boolean;
  setCurrentUser: (user: User | null) => void;
};

const AccountContext = createContext<AccountContextValue | null>(null);
const STORAGE = "kambaz-user";

export function AccountProvider({ children }: { children: ReactNode }) {
  const [currentUser, setCurrentUserState] = useState<User | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const raw = sessionStorage.getItem(STORAGE);
    if (raw) {
      try {
        setCurrentUserState(JSON.parse(raw) as User);
      } catch {
        sessionStorage.removeItem(STORAGE);
      }
    }
    setReady(true);
  }, []);

  const setCurrentUser = (user: User | null) => {
    setCurrentUserState(user);
    if (user) sessionStorage.setItem(STORAGE, JSON.stringify(user));
    else sessionStorage.removeItem(STORAGE);
  };

  return (
    <AccountContext.Provider value={{ currentUser, ready, setCurrentUser }}>
      {children}
    </AccountContext.Provider>
  );
}

export function useAccountContext() {
  const value = useContext(AccountContext);
  if (!value) {
    throw new Error("useAccountContext must be used inside AccountProvider");
  }
  return value;
}
