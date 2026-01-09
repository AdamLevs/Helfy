# Helfy Home Task

login application with TiDB, Kafka, and CDC monitoring.

Run the entire project with one command:
```bash
docker compose up --build
```

## Default Credentials - 
- Email: `helfy@test.com`
- Password: `helfy123`
(both can be replaced at - TiDB-db/init.sql, for new pass hash just run pass-hash_creator.js)

## Services

- **Frontend**: http://localhost:8088 -> where the acual site it 
- **Backend API**: http://localhost:8080 -> The backend
- **TiDB**: localhost:4000
- **Kafka**: localhost:9092 
- **TiCDC**: localhost:8300

## Architecture
1. Frontend (React) - Login interface
2. Backend (Node.js/Express) - REST API with authentication
3. TiDB - Database with CDC enabled
4. Kafka - Message broker for CDC events
5. TiCDC - Captures database changes
6. Kafka Consumer - Processes CDC events and logs them
