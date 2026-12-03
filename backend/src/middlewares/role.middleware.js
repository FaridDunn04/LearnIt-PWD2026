const { errorResponse } =require('../utils/response.util');

const authorizeRole = (...allowedRoles) => {
    return (req,res,next) => {
        if(!req.user ||!allowedRoles.includes(req.user.role)){
            return errorResponse(res,403,'Akses ditolak, Anda tidak memiliki Izin.');
        }

        
        next();
    };
};

module.exports =authorizeRole;