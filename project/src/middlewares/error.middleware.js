exports.errorHandler = (err ,req, res ,next) =>{
    console.log("Error",err);

    res.status(err.status || 500).json({
        success : false , 
        requestId : req.id ,
        message : err.message || "Internal Server Error"
    })
    
}