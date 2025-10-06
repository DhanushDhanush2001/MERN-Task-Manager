const express = require("express");
const dotenv = require("dotenv");
const cookieParser = require("cookie-parser");
const cors = require("cors");
const path = require("path");
const connectDB = require("./config/db");
const authRoute = require("./routes/authRoutes");
const userRoute = require("./routes/userRoutes");
const taskRoute = require("./routes/taskRoutes");
const reportRoute = require("./routes/reportRoutes");


// Load environment variables
dotenv.config({ path: path.join(__dirname, 'config/.env') });

const app = express();
const port = process.env.PORT || 8000 
app.use(express.json())
app.use(cookieParser())
app.use(express.urlencoded({ extended: true }))

//Middleware to handle CORS

app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5713", // frontend URL
    methods: ["GET", "POST", "PUT", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true, // ✅ allow cookies
  })
);

//Connect DataBase
connectDB();


app.use('/api/auth',authRoute);
app.use('/api/user',userRoute);
app.use('/api/task',taskRoute);
app.use('/api/report',reportRoute);



app.listen(port, () => {
  console.log(`app listening on port ${port}`)
})

