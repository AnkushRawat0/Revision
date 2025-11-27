const rateLimit = require("express-rate-limit");
const failedAttempts = {} ; 


const bruteForceWindow = 10 * 60 * 1000; // 10 minutes
const maxFailedAttempts = 5;


//global rate limiter (throttle api calls)

const loginRequestLimiter = rateLimit({
    windowMs : bruteForceWindow,
    max : 50 ,
    message : "Too many requests  ,slow down " ,
    standardHeaders : true,
    legacyHeaders : false,
    
})

//custom failed login tracker

const trackFailedLogin =(ip) =>{
    const currentTime  = Date.now() ;

    if(!failedAttempts[ip]){
        failedAttempts[ip] = {count : 1 , firstAttempt: now};
        return ; 
    }

    const diff = now - failedAttempts[ip].firstAttempt ; 
    if(diff > bruteForceWindow){
        //reset window 
        failedAttempts[ip] = {count : 1 , firstAttempt: now};
    }else{
        failedAttempts[ip].count++  ;
    }
};

const isIPBlocked = (ip) =>{
    const record = failedAttempts[ip];
    if(!record) return false ;

    if(record.count >= maxFailedAttempts){
        const timePassed = Date.now() - record.firstAttempt ;
        if(timePassed <= bruteForceWindow){
            return true ; // still in blocked window
        }
    }
    return false ;
}

//reset on sucess
const resetIP = (ip) => {
  if (failedAttempts[ip]) {
    delete failedAttempts[ip];
  }
};

//export functions

module.exports = {
    loginRequestLimiter,
    trackFailedLogin,
    isIPBlocked,
    resetIP
}