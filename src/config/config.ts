export const config = {
  PORT: process.env.PORT || 3000,
  BASE_URL: process.env.BASE_URL || "http://localhost:3000",
  JWT_SECRET: process.env.JWT_SECRET || "default_jwt_secret",
  S3: {
    ENDPOINT: process.env.S3_ENDPOINT || "",
    REGION: process.env.S3_REGION || "us-east-1",
    ACCESS_KEY_ID:
      process.env.S3_ACCESS_KEY_ID || process.env.AWS_ACCESS_KEY_ID || "",
    SECRET_ACCESS_KEY:
      process.env.S3_SECRET_ACCESS_KEY ||
      process.env.AWS_SECRET_ACCESS_KEY ||
      "",
    BUCKET_NAME: process.env.S3_BUCKET_NAME || "",
    FORCE_PATH_STYLE: process.env.S3_FORCE_PATH_STYLE !== "false",
  },
  ANNOUNCEMENT: {
    GROUP_SEMI_FINAL:
      process.env.ANNOUNCEMENT_GROUP_SEMI_FINAL ||
      "https://chat.whatsapp.com/dummy-semi-final-group",
    SK_LINKS: {
      SD:
        process.env.ANNOUNCEMENT_SK_SD ||
        "https://drive.google.com/dummy-sk-sd",
      SMP:
        process.env.ANNOUNCEMENT_SK_SMP ||
        "https://drive.google.com/dummy-sk-smp",
      SMA:
        process.env.ANNOUNCEMENT_SK_SMA ||
        "https://drive.google.com/dummy-sk-sma",
      MISSION:
        process.env.ANNOUNCEMENT_SK_MISSION ||
        "https://drive.google.com/dummy-sk-mission",
    } as Record<string, string>,
    SCORE_LINKS: {
      SD:
        process.env.ANNOUNCEMENT_SCORE_SD ||
        "https://drive.google.com/dummy-score-sd",
      SMP:
        process.env.ANNOUNCEMENT_SCORE_SMP ||
        "https://drive.google.com/dummy-score-smp",
      SMA:
        process.env.ANNOUNCEMENT_SCORE_SMA ||
        "https://drive.google.com/dummy-score-sma",
      MISSION:
        process.env.ANNOUNCEMENT_SCORE_MISSION ||
        "https://drive.google.com/dummy-score-mission",
    } as Record<string, string>,
  },
};
