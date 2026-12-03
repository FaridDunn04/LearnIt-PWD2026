const {verifyToken} = require('../config/jwt');
const {errorResponse} = require('../utils/response.util');


const authenticate = (req,res,next) => {
    const authHeader =req.headers.authorization;

    if(!authHeader || !authHeader.startsWith('Bearer ')){
        return errorResponse(res,401,'Akses di tolak. Token tidak di temukan');
    }

    const token = authHeader.split(' ')[1];

    try{
        const decode=verifyToken(token);
        req.user =decode;
        next();
    }catch(error){
        return errorResponse(res,401,'Token tidak valid atau sudah kadaluarsa. ');
    }
};

module.exports = authenticate;