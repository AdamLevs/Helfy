import { Kafka } from "kafkajs"
import log4js from "log4js"

log4js.configure({
  appenders: { out: { type: "stdout" } },
  categories: { default: { appenders: ["out"], level: "info" } }
})

const logger = log4js.getLogger("consumer")

const kafka = new Kafka({ 
  clientId: "consumer", 
  brokers: [process.env.KAFKA_BROKERS || "kafka:9092"] 
})
const consumer = kafka.consumer({ groupId: "consumer-group" })

await consumer.connect()
await consumer.subscribe({ topic: process.env.KAFKA_TOPIC || "tidb_cdc", fromBeginning: true })

logger.info(JSON.stringify({
  timestamp: new Date().toISOString(),
  action: "started"
}))

await consumer.run({
  eachMessage: async ({ message }) => {
    const text = message.value.toString()
    let data
    try {
      data = JSON.parse(text)
    } catch {
      data = { raw: text }
    }

    logger.info(JSON.stringify({
      timestamp: new Date().toISOString(),
      userId: null,
      action: "db_change",
      ip: null,
      change: data
    }))
  }
})