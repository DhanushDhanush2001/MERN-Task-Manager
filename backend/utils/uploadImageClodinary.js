const { v2: cloudinary } = require("cloudinary");

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

exports.uploadImageClodinary = async (image) => {
  // Ensure we have a Buffer
  const buffer = image.buffer instanceof Buffer ? image.buffer : Buffer.from(image.buffer);

  const uploadImage = await new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: "TaskManager" },
      (error, uploadResult) => {
        if (error) {
          console.error("❌ Cloudinary upload error:", error);
          return reject(error);
        }
        console.log("✅ Cloudinary upload success:", uploadResult);
        resolve(uploadResult);
      }
    );

    stream.end(buffer); // send buffer to Cloudinary
  });

  return uploadImage;
};
