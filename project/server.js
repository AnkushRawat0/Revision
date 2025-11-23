const express = require('express');

const app  = express() ;
const userRoutes = require("./src/routes/user.routes");
const productRoutes = require("./src/routes/product.route");
const { errorHandler } = require("./src/middlewares/error.middleware");
const { requestLogger } = require("./src/middlewares/logger.middleware");



app.use(express.json()) ;

app.use((req, res, next) => {
  res.setHeader("Content-Security-Policy", "default-src *; connect-src *;");
  next();
});


// custom logger (with UUID)
app.use(requestLogger);

// routes
app.use("/api/users", userRoutes);
app.use("/api", productRoutes);


// global error handler
app.use(errorHandler);


app.listen(3000,()=>{
    console.log('Server is running on port 3000');
})