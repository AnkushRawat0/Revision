const helmet = require("helmet");
app.use(helmet());

//cors
const cors = require("cors");

app.use(cors({
  origin: "http://localhost:5173",
  credentials: true
}));

//rate limiting 
const rateLimit = require("express-rate-limit");

const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200, // 200 req per 15 mins per IP
});

app.use(globalLimiter);

//login specific limiter 
const loginLimiter = rateLimit({
    windows : 10 * 60 * 1000, //10 mins
    max : 5, //5 req per 10 mins per IP
    message :"too many login attempts "
})
