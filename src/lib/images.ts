import { assetSrc } from "@/lib/asset";

export type ImageRef = {
  url?: string | null;
  key?: string | null;
  imageUrl?: string | null;
  imageKey?: string | null;
};

export type ImageVariant = "list" | "detail";

export type ObjectStorageConfig = {
  accountId: string;
  accessKeyId: string;
  secretAccessKey: string;
  bucket: string;
  publicBaseUrl: string;
};

/** R2 is optional. Until it is configured, imported Sellvio image URLs are served directly. */
export function r2Config(): ObjectStorageConfig {
  return {
    accountId: process.env.R2_ACCOUNT_ID || "",
    accessKeyId: process.env.R2_ACCESS_KEY_ID || "",
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY || "",
    bucket: process.env.R2_BUCKET || "",
    publicBaseUrl: process.env.R2_PUBLIC_BASE_URL || "",
  };
}

export function isR2Configured() {
  const config = r2Config();
  return Boolean(config.accountId && config.accessKeyId && config.secretAccessKey && config.bucket && config.publicBaseUrl);
}

export function resolveImage(ref: ImageRef, variant: ImageVariant = "list") {
  const base = r2Config().publicBaseUrl.replace(/\/$/, "");
  const key = ref.key || ref.imageKey;
  if (key && base) {
    return `${base}/${key.replace(/^\//, "")}`;
  }
  const url = ref.url || ref.imageUrl || "";
  if (!url) return assetSrc("/brand/placeholder.svg");
  if (url.startsWith("/")) return assetSrc(url);
  if (variant === "detail") return url.replace("-list_", "-medium_");
  return url;
}
