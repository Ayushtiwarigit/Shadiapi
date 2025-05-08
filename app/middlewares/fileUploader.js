
const multer = require('multer');
const sharp = require('sharp');
const path = require('path');
const fs = require('fs');

// Set base path for uploads
const BASE_PATH = path.join(__dirname, '../uploads');
if (!fs.existsSync(BASE_PATH)) {
  fs.mkdirSync(BASE_PATH, { recursive: true });
}

const imageConversionMiddlewareMultiple = function (req, res, next) {
  const storage = multer.diskStorage({
    destination: function (req, file, cb) {
      cb(null, BASE_PATH);
    },
    filename: function (req, file, cb) {
      const fileNameWithoutExt = path.parse(file.originalname).name;
      cb(null, fileNameWithoutExt + '-' + Date.now() + path.extname(file.originalname));
    },
  });

  const fileFilter = function (req, file, cb) {
    cb(null, true); // Accept all files for now
  };

  const upload = multer({
    storage: storage,
    limits: { fileSize: 1024 * 1024 * 5 }, // 5MB limit
    fileFilter: fileFilter,
  }).fields([
    { name: 'profilePhoto', maxCount: 10 },
    { name: 'images', maxCount: 10 }
  ]); // maxCount set to 10 for multiple images

  upload(req, res, function (err) {
    if (err instanceof multer.MulterError) {
      return res.status(400).send({ message: 'Multer error occurred during file upload.', error: err.message });
    } else if (err) {
      return res.status(500).send({ message: 'Unknown error occurred during file upload.', error: err.message });
    }

    if (!req.files) {
      return res.status(400).send({ message: 'No files were uploaded.' });
    }

    const fileKeys = Object.keys(req.files);
    let convertedFiles = {};

    const convertImages = async function () {
      for (const key of fileKeys) {
        const files = req.files[key];
        const convertedFilePaths = [];

        for (const file of files) {
          const uploadedFilePath = path.join(BASE_PATH, file.filename);
          const webpFileName = Date.now() + "-" + path.parse(file.originalname).name + ".webp";
          const webpFilePath = path.join(BASE_PATH, webpFileName);

          try {
            // Convert image to webp
            await sharp(uploadedFilePath)
              .webp({ quality: 80 })
              .toFile(webpFilePath);

            // Delete original file after conversion
            fs.unlinkSync(uploadedFilePath);

            const convertedFileUrl = `http://192.168.0.210:3000/media/${webpFileName}`;
            convertedFilePaths.push(convertedFileUrl);
          } catch (error) {
            console.error("Error converting image to webp:", error);
            return res.status(500).send({ message: "Failed to convert images." });
          }
        }
        convertedFiles[key] = convertedFilePaths;
      }

      req.convertedFiles = convertedFiles;
      next();
    };

    convertImages();
  });
};

module.exports = { imageConversionMiddlewareMultiple };
