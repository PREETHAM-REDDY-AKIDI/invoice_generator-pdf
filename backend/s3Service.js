import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const UPLOADS_DIR = path.join(__dirname, 'uploads');

// Ensure local uploads directory exists
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

const isS3Configured = () => {
  return (
    process.env.AWS_ACCESS_KEY_ID &&
    process.env.AWS_SECRET_ACCESS_KEY &&
    process.env.AWS_BUCKET_NAME
  );
};

let s3Client = null;
if (isS3Configured()) {
  s3Client = new S3Client({
    region: process.env.AWS_REGION || 'us-east-1',
    credentials: {
      accessKeyId: process.env.AWS_ACCESS_KEY_ID,
      secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
    },
  });
}

export const s3Service = {
  uploadPdf: async (filename, buffer) => {
    if (isS3Configured()) {
      try {
        console.log(`[S3] Uploading ${filename} to bucket ${process.env.AWS_BUCKET_NAME}...`);
        const command = new PutObjectCommand({
          Bucket: process.env.AWS_BUCKET_NAME,
          Key: filename,
          Body: buffer,
          ContentType: 'application/pdf',
          ACL: 'public-read', // assuming bucket allows public reading
        });
        
        await s3Client.send(command);
        const region = process.env.AWS_REGION || 'us-east-1';
        const url = `https://${process.env.AWS_BUCKET_NAME}.s3.${region}.amazonaws.com/${filename}`;
        console.log(`[S3] Upload successful: ${url}`);
        return url;
      } catch (err) {
        console.error('[S3] Upload failed. Falling back to local filesystem.', err);
        // fall back to local disk
      }
    }

    // Local file fallback
    console.log(`[Local Storage] Saving ${filename} locally...`);
    const filePath = path.join(UPLOADS_DIR, filename);
    fs.writeFileSync(filePath, buffer);
    const localUrl = `/api/uploads/${filename}`;
    console.log(`[Local Storage] Saved successfully: ${localUrl}`);
    return localUrl;
  },
};
