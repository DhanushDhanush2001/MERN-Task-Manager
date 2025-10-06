exports.generatedOtp = ()=>{
    return Math.floor(Math.random() * 900000) + 100000 ///10000 to 99999
}