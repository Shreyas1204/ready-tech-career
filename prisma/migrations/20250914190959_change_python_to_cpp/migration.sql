/*
  Warnings:

  - You are about to drop the column `defaultCodePython` on the `Problem` table. All the data in the column will be lost.
  - You are about to drop the column `harnessPython` on the `Problem` table. All the data in the column will be lost.
  - Added the required column `defaultCodeCpp` to the `Problem` table without a default value. This is not possible if the table is not empty.
  - Added the required column `harnessCpp` to the `Problem` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "public"."Problem" DROP COLUMN "defaultCodePython",
DROP COLUMN "harnessPython",
ADD COLUMN     "defaultCodeCpp" TEXT NOT NULL,
ADD COLUMN     "harnessCpp" TEXT NOT NULL;
