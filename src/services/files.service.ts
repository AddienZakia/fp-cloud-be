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

const resolveFileExtension = (file: Express.Multer.File): string => {
  const ext = path.extname(file.originalname).toLowerCase();
  if (ext && ext.length <= 10) {
    return ext;
  }
  return MIME_EXT_MAP[file.mimetype] || "";
};

const extractStringFileKey = (body: unknown): string | null => {
  if (typeof body === "string") {
    const trimmed = body.trim();
    return trimmed.length > 0 ? trimmed : null;
  }
  if (!body || typeof body !== "object") {
    return null;
  }
  const record = body as Record<string, unknown>;
  for (const field of ["file", "key", "url", "image", "student_id_url"]) {
    const value = record[field];
    if (typeof value === "string" && value.trim().length > 0) {
      return value.trim();
    }
  }
  return null;
};

export const uploadFileService = async (
  file: Express.Multer.File | undefined,
  body?: unknown,
): Promise<FileUploadResponseDTO> => {
  if (!file) {
    const stringKey = extractStringFileKey(body);
    if (stringKey) {
      return successResponse(201, "File uploaded successfully", {
        key: stringKey,
      });
    }
    throw new ApiError(400, "File is required");
  }

  const ext = resolveFileExtension(file);
  const key = `${generateUlid()}${ext}`;

  await fs.mkdir(LOCAL_UPLOAD_DIR, { recursive: true });
  await fs.writeFile(path.join(LOCAL_UPLOAD_DIR, key), file.buffer);

  return successResponse(201, "File uploaded successfully", { key });
};

export const downloadFileService = async (
  payload: FileDownloadRequestDTO,
): Promise<FileDownloadResponseDTO> => {
  const { key } = payload;

  if (/^https?:\/\//i.test(key)) {
    return successResponse(200, "File download URL generated successfully", {
      presigned_url: key,
    });
  }

  if (key.includes("/") || key.includes("\\") || key.includes("..")) {
    throw new ApiError(400, "Invalid file key");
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
