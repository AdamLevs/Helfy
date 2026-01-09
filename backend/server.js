import express from "express"
import mysql from "mysql2/promise"
import bcrypt from "bcryptjs"
import { v4 as uuidv4 } from "uuid"
import log4js from "log4js"

log4js.configure({
  appenders: { out: { type: "stdout" } },
  categories: { default: { appenders: ["out"], level: "info" } }
})

const logger = log4js.getLogger("api")

const app = express()
app.use(express.json())

let db

async function checkToken(req, res, next) {
  const auth = req.headers["authorization"] || ""
  const token = auth.replace("Bearer ", "")
  if (!token) return res.status(401).json({ error: "no_token" })
  
  const [rows] = await db.query("SELECT user_id FROM user_tokens WHERE token = ? LIMIT 1", [token])
  if (!rows.length) return res.status(401).json({ error: "bad_token" })
  
  req.userId = rows[0].user_id
  next()
}

app.post("/auth/login", async (req, res) => {
  const email = req.body.email || ""
  const password = req.body.password || ""

  if (!email.includes("@") || password.length < 6) {
    return res.status(400).json({ error: "bad_input" })
  }

  const [users] = await db.query("SELECT id, password_hash FROM users WHERE email = ?", [email])
  if (!users.length) return res.status(401).json({ error: "wrong" })

  const user = users[0]
  const match = await bcrypt.compare(password, user.password_hash)
  if (!match) return res.status(401).json({ error: "wrong" })

  const token = uuidv4().replace(/-/g, "")
  await db.query("INSERT INTO user_tokens (user_id, token) VALUES (?, ?)", [user.id, token])
  
  logger.info(JSON.stringify({
    timestamp: new Date().toISOString(),
    userId: user.id,
    action: "login",
    ip: req.ip
  }))

  res.json({ token })
})

app.get("/me", checkToken, async (req, res) => {
  const [rows] = await db.query("SELECT id, email, created_at FROM users WHERE id = ?", [req.userId])
  res.json(rows[0])
})

try {
  db = await mysql.createPool({
    host: process.env.DB_HOST || "tidb",
    port: process.env.DB_PORT || 4000,
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
    database: process.env.DB_NAME || "appdb"
  })

  const port = process.env.PORT || 3000
  app.listen(port, () => {
    logger.info(JSON.stringify({
      timestamp: new Date().toISOString(),
      action: "started",
      port
    }))
  })
} catch (err) {
  logger.info(JSON.stringify({ error: err.message }))
  process.exit(1)
}
