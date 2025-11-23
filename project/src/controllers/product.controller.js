const productService = require('../services/product.service');
const { sendResponse } = require("../utils/response");
exports.getProducts = async(req,res,next) => {
    try{
        const products = await productService.getProducts();
        sendResponse(res,products);

    }catch(err){
        next(err);

    }
}
