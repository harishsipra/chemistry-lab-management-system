const multer = require('multer');
const path = require('path');
const fs = require('fs');
const os = require('os');

const resolveUploadsDir = () => {
  const candidates = process.env.VERCEL
    ? [path.join(os.tmpdir(), '3dchem-uploads')]
    : [path.join(__dirname, '..', 'uploads'), path.join(os.tmpdir(), '3dchem-uploads')];

  for (const dir of candidates) {
    try {
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      fs.accessSync(dir, fs.constants.W_OK);
      return dir;
    } catch (_) {
      // Try next writable fallback directory
    }
  }
  return os.tmpdir();
};

const uploadsDir = resolveUploadsDir();

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadsDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, `${file.fieldname}-${uniqueSuffix}${path.extname(file.originalname)}`);
  }
});

const fileFilter = (req, file, cb) => {
  const allowedExtensions = /jpeg|jpg|png|gif|pdf|webp|mp4|webm/;
  const ext = allowedExtensions.test(path.extname(file.originalname).toLowerCase());
  const mime = allowedExtensions.test(file.mimetype);

  if (ext || mime) {
    return cb(null, true);
  } else {
    cb(new Error('Only images, PDFs, and video/animation files are allowed!'));
  }
};

const upload = multer({
  storage: storage,
  limits: { fileSize: 25 * 1024 * 1024 }, // 25MB limit
  fileFilter: fileFilter
});

upload.uploadsDir = uploadsDir;
module.exports = upload;
