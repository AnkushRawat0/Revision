

exports.sendResponse = (res, data , message = "sucess ") => {
    res.status(200).json({
    success: true,
    message,
    data
   });
}