const env = require('./config/env');
const connectDB = require('./config/db');
const app = require('./app');

// Validate environment variables and log warnings (e.g. dev mode / missing AI key)
env.validateEnv();

// Connect to MongoDB Atlas
connectDB();

app.listen(env.PORT, () => {
  console.log(`Server running on http://localhost:${env.PORT}`);
});
