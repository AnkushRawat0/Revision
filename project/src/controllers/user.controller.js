const { sendResponse } = require("../utils/response");

const userService = require('../services/user.service');



exports.getUsers = async(req , res, next) =>{
    try{
        const users = await userService.getUsers();
        sendResponse(res,users);

    }catch(err){
        next(err);

    }
}

