const multer = require("multer");

const storage = multer.memoryStorage(); // keep in memory
const upload = multer({ storage });

module.exports = upload; // default export
