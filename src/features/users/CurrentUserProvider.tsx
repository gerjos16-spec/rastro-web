import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { CurrentUserContext } from "./CurrentUserContext";
import { USERS } from "./users";

export function CurrentUserProvider({ children }: { children: ReactNode }) {
  // Al arrancar: el último usuario elegido o, si no hay, el primero.
  // La función de dentro solo se ejecuta la primera vez
  const [userId, setUserId] = useState(() => localStorage.getItem("userId") ?? USERS[0].id);

  // Cada vez que cambia el usuario, se guarda para la próxima vez que se abra la web
  useEffect(() => {
    localStorage.setItem("userId", userId);
  }, [userId]);

  // El usuario con ese id (si no está, por ejemplo un id viejo en localStorage, el primero)
  const user = USERS.find((u) => u.id === userId) ?? USERS[0];

  return (
    <CurrentUserContext.Provider value={{ user, changeUser: setUserId }}>
      {children}
    </CurrentUserContext.Provider>
  );
}
