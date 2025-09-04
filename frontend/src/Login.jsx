import { useState } from "react"
import api from "./axios"

export default function Login({ onLogin }) {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")

  const handleLogin = async () => {
    try {
      const res = await api.post("/user/login", { email, password })
      const token = res.data.token
      localStorage.setItem("token", token)
      onLogin(token)
    } catch {
      alert("Login failed")
    }
  }

  const handleRegister = async () => {
    try {
      await api.post("/user/register", { email, password })
      alert("Registered! Now login.")
    } catch {
      alert("Register failed")
    }
  }

  return (
    <div>
      <h2>Login / Register</h2>
      <input type="email" placeholder="email" value={email} onChange={(e) => setEmail(e.target.value)} />
      <input type="password" placeholder="password" value={password} onChange={(e) => setPassword(e.target.value)} />
      <button onClick={handleLogin}>Login</button>
      <button onClick={handleRegister}>Register</button>
    </div>
  )
}
