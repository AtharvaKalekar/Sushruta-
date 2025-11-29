# Testing Routes

## Steps to Fix "Route not found" Error

1. **Make sure the server is running:**
   ```bash
   cd Backend
   nodemon server.js
   ```

2. **Check server logs** - You should see:
   ```
   ✅ AI routes registered:
      GET  /api/ai/test
      POST /api/ai/consult
   ✅ AI routes registered at /api/ai
   🚀 Server running on port 5000
   ```

3. **Test the test endpoint first:**
   ```bash
   curl http://localhost:5000/api/ai/test
   ```
   Should return: `{"message":"AI routes are working!","path":"/api/ai/test"}`

4. **If test endpoint works, try the consult endpoint:**
   ```bash
   curl -X POST http://localhost:5000/api/ai/consult \
     -H "Content-Type: application/json" \
     -d '{"symptom": "fever"}'
   ```

## Common Issues:

1. **Server not restarted** - After code changes, restart nodemon
2. **Port conflict** - Make sure nothing else is using port 5000
3. **Import errors** - Check server logs for any import/initialization errors
4. **Middleware order** - Routes must be registered before the 404 handler

## In Postman:

- **Method:** POST
- **URL:** `http://localhost:5000/api/ai/consult`
- **Headers:** 
  - `Content-Type: application/json`
- **Body (raw JSON):**
  ```json
  {
    "symptom": "fever and cough"
  }
  ```

