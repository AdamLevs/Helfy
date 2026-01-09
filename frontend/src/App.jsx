import { useState } from "react"

export default function App() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [msg, setMsg] = useState("")
  const [user, setUser] = useState(null)

  async function login() {
    if (!email.includes("@")) {
      setMsg("Need email")
      return
    }
    if (password.length < 6) {
      setMsg("Password too short")
      return
    }

    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password })
    })

    const data = await res.json()
    if (!res.ok) {
      setMsg("Failed")
      return
    }

    localStorage.setItem("token", data.token)
    setMsg("OK")

    const meRes = await fetch("/api/me", {
      headers: { Authorization: "Bearer " + data.token }
    })
    const me = await meRes.json()
    setUser(me)
  }

  return (
    <div style={{ padding: 20 }}>
      <h3>Login</h3>
      <input placeholder="email" value={email} onChange={e => setEmail(e.target.value)} />
      <br />
      <input placeholder="password" type="password" value={password} onChange={e => setPassword(e.target.value)} />
      <br />
      <button onClick={login}>Login</button>
      <p>{msg}</p>
      {user && <pre>{JSON.stringify(user, null, 2)}</pre>}
    </div>
  )
}