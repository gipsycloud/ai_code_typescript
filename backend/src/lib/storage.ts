import { S3Client, GetObjectCommand, PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl} from "@aws-sdk/s3-request-presigner";

const required = ["S3_ENDPOINT", "S3_BUCKET", "S3_ACCESS_KEY_ID", "S3_SECRET_ACCESS_KEY"]
for (const k of required ){
  if(!process.env[k]) throw new Error(`${k} is not set`);
}
const bucket = process.env.S3_BUCKET as string;

const s3 = new S3Client({
  region: process.env.S3_REGION ?? "auto",
  endpoint: process.env.S3_ENDPOINT,
  credentials: {
    accessKeyId: process.env.S3_ACCESS_KEY_ID as string,
    secretAccessKey: process.env.S3_SECRET_ACCESS_KEY as string,
  },
});

// Link that works for 60 seconds and forces a download filename
export async function createDownloadUrl(fileKey: string, downloadName: string) {
  const safeName = downloadName.replace(/[^\w.\- ]/g, "_");
  return getSignedUrl(
    s3,
    new GetObjectCommand({
      Bucket: bucket,
      Key: fileKey,
      ResponseContentDisposition: `attachment; filename="${safeName}"`,
    }),
    { expiresIn: 60 }
  );
}

export async function uploadFile(fileKey: string, body: Buffer, contentType: string) {
  await s3.send(
    new PutObjectCommand({ Bucket: bucket, Key: fileKey, Body: body, ContentType: contentType })
  );
};

export async function uploadFiles(fileKey: string, body: Buffer, contentType: string) {
  await s3.send(
    new PutObjectCommand({ Bucket: bucket, Key: fileKey, Body: body, ContentType: contentType })
  );
};