-- AlterTable
ALTER TABLE "calendar_tasks" ADD COLUMN     "category" TEXT NOT NULL DEFAULT 'General',
ADD COLUMN     "crop" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "reminderEnabled" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "stage" TEXT NOT NULL DEFAULT '';
