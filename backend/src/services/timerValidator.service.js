const LATENCY_TOLERANCE_MS = 30 * 1000;

const getDeadlineMs = (waktuMulai, durasiMenit) =>{
    return new Date(waktuMulai).getTime() + Number(durasiMenit) * 60 * 1000;
};

const getRemainingSeconds = (waktuMulai, durasiMenit , now = new Date()) => {
    const deadlineMs =getDeadlineMs(waktuMulai,durasiMenit);
    const diffMs = deadlineMs -now.getTime();
    return Math.max(0,Math.floor(diffMs/1000));
};

const isWithinTimeLimit = (waktuMulai, durasiMenit , withTolerance = false, now = new Date()) => {
    const deadlineMs =getDeadlineMs(waktuMulai,durasiMenit);
    const limitMs = withTolerance? deadlineMs + LATENCY_TOLERANCE_MS :deadlineMs;
    return now.getTime() <=limitMs;
};

module.exports={
    getDeadlineMs,
    getRemainingSeconds,
    isWithinTimeLimit,
};