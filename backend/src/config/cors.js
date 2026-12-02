const corsOptions = {
    origin : (origin, callback)=>{
        const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
        .split(',')
        .map((url)=>url.trim());

        if(!origin || allowedOrigins.includes(origin)){
            callback(null,true);
        }else{
            callback(new Error('Origin tidak di izinkan oleh kebijakan CORS'));
        }
    },

    credentials :true,
    methods: ['GET','POST','PUT','PATCH','DELETE','OPTIONS'],
    allowedHeaders : ['Content-Type', 'Authorization'],
};

module.exports= corsOptions;