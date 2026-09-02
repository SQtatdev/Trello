-- AlterTable: add board customization columns with safe defaults so existing rows keep working
ALTER TABLE "Board"
  ADD COLUMN "backgroundType"           TEXT    NOT NULL DEFAULT 'gradient',
  ADD COLUMN "backgroundColor"          TEXT    NOT NULL DEFAULT '#0079bf',
  ADD COLUMN "backgroundSecondaryColor" TEXT    NOT NULL DEFAULT '#1d6fa4',
  ADD COLUMN "backgroundGradientAngle"  INTEGER NOT NULL DEFAULT 135,
  ADD COLUMN "backgroundPattern"        TEXT    NOT NULL DEFAULT 'none',
  ADD COLUMN "listColor"                TEXT    NOT NULL DEFAULT '#f1f2f4',
  ADD COLUMN "cardColor"                TEXT    NOT NULL DEFAULT '#ffffff',
  ADD COLUMN "textColor"                TEXT    NOT NULL DEFAULT '#172b4d';
