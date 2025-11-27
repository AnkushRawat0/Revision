const mongoose = require('mongoose');

const RefreshTokenSchema = new mongoose.Schema({
    jti: {type :String, required : true },
    createdAt : { type: Date , default: Date.now  },
      expiresAt: { type: Date, required: true },
  deviceInfo: { type: String }, // optional: record device/browser info
})


const UserSchema = new mongoose.Schema({
    email : {type :String , required : true , unique : true , lowercase : true},
    passwordHash : { type : String , required : true },
    roles : {type : [String] , default : ['user']},
    refreshTokens : {type : [RefreshTokenSchema] , default : []}
}, { timestamps : true })

module.exports = mongoose.model("User", UserSchema);