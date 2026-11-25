function responseApiData(estatus, message, data) {
    return {
        success: estatus,
        msg:  message,
        data
    }
}
module.exports = {
    responseApiData
}