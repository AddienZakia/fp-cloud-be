import {
  GetObjectCommand,
  HeadObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import crypto from "crypto";
import fs from "fs/promises";
import path from "path";
import { config } from "../config/config";
import {
  FileDownloadResponseDTO,
  FileUploadResponseDTO,
} from "../dto/response/files/file.response.dto";
import { ApiError } from "../utils/error-handler";
import { successResponse } from "../utils/success-response";
import { FileDownloadRequestDTO } from "../validations/files.schema";

const CROCKFORD_BASE32 = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
const LOCAL_UPLOAD_DIR = path.join(process.cwd(), "public", "files");
const PRESIGNED_EXPIRES_SECONDS = 30 * 60;

const MIME_EXT_MAP: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/jpg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "application/pdf": ".pdf",
};

const generateUlid = (nowMs = Date.now()): string => {
  let time = nowMs;
  const timeChars = new Array<string>(10);
  for (let i = 9; i >= 0; i--) {
    timeChars[i] = CROCKFORD_BASE32[time % 32];
    time = Math.floor(time / 32);
  }

  const randomBytes = crypto.randomBytes(10);
  let randChars = "";
  let buffer = 0;
  let bits = 0;
  for (const byte of randomBytes) {
    buffer = (buffer << 8) | byte;
    bits += 8;
    while (bits >= 5) {
      bits -= 5;
      randChars += CROCKFORD_BASE32[(buffer >> bits) & 31];
    }
  }

  return timeChars.join("") + randChars.slice(0, 16);
};

const isS3Configured = (): boolean =>
  Boolean(
    config.S3.BUCKET_NAME &&
      config.S3.ACCESS_KEY_ID &&
      config.S3.SECRET_ACCESS_KEY,
  );

const createS3Client = (): S3Client =>
  new S3Client({
    region: config.S3.REGION,
    ...(config.S3.ENDPOINT ? { endpoint: config.S3.ENDPOINT } : {}),
    forcePathStyle: config.S3.FORCE_PATH_STYLE,
    credentials: {
      accessKeyId: config.S3.ACCESS_KEY_ID,
      secretAccessKey: config.S3.SECRET_ACCESS_KEY,
    },
  });

const resolveFileExtension = (file: Express.Multer.File): string => {
  const ext = path.extname(file.originalname).toLowerCase();
  if (ext && ext.length <= 10) {
    return ext;
  }
  return MIME_EXT_MAP[file.mimetype] || "";
};

export const uploadFileService = async (
  file: Express.Multer.File | undefined,
): Promise<FileUploadResponseDTO> => {
  if (!file) {
    throw new ApiError(400, "File is required");
  }

  const ext = resolveFileExtension(file);
  const key = `${generateUlid()}${ext}`;

  if (isS3Configured()) {
    const s3 = createS3Client();
    await s3.send(
      new PutObjectCommand({
        Bucket: config.S3.BUCKET_NAME,
        Key: key,
        Body: file.buffer,
        ContentType: file.mimetype,
      }),
    );
  } else {
    await fs.mkdir(LOCAL_UPLOAD_DIR, { recursive: true });
    await fs.writeFile(path.join(LOCAL_UPLOAD_DIR, key), file.buffer);
  }

  return successResponse(201, "File uploaded successfully", { key });
};

export const downloadFileService = async (
  payload: FileDownloadRequestDTO,
): Promise<FileDownloadResponseDTO> => {
  const { key } = payload;

  if (key.includes("/") || key.includes("\\") || key.includes("..")) {
    throw new ApiError(400, "Invalid file key");
  }

  if (isS3Configured()) {
    const s3 = createS3Client();
    try {
      await s3.send(
        new HeadObjectCommand({
          Bucket: config.S3.BUCKET_NAME,
          Key: key,
        }),
      );
    } catch {
      throw new ApiError(404, "File not found");
    }

    const presignedUrl = await getSignedUrl(
      s3,
      new GetObjectCommand({
        Bucket: config.S3.BUCKET_NAME,
        Key: key,
      }),
      { expiresIn: PRESIGNED_EXPIRES_SECONDS },
    );

    return successResponse(200, "File download URL generated successfully", {
      presigned_url: presignedUrl,
    });
  }

  const localPath = path.join(LOCAL_UPLOAD_DIR, key);
  try {
    await fs.access(localPath);
  } catch {
    throw new ApiError(404, "File not found");
  }

  return successResponse(200, "File download URL generated successfully", {
    presigned_url: `${config.BASE_URL}/public/files/${key}`,
  });
};
