import bcrypt from "bcryptjs"

const hash = await bcrypt.hash("helfy123")
console.log(hash)
