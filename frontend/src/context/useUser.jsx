import { createContext, useContext, useState } from "react"

const UserContext = createContext()

export function UserProvider({ children }) {
  const [user, setUser] = useState({
    email: "",
    password: "",
    token: localStorage.getItem("token") || null,
  })

  const signOut = () => {
    setUser({ email: "", password: "", token: null })
    localStorage.removeItem("token")
  }

  return (
    <UserContext.Provider value={{ user, setUser, signOut }}>
      {children}
    </UserContext.Provider>
  )
}

export function useUser() {
  return useContext(UserContext)
}
