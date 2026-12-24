declare namespace Cloudflare {
  interface Env {
    DB?: D1Database;
    HF_REVIEW_WRITE?: string; REVIEW_ADMIN?: string; REVIEW_INVITE?: string;
    BUCKET?: R2Bucket;
  }
}
