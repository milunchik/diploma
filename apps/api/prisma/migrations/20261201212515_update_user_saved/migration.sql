/*
  Warnings:

  - You are about to drop the `user_saved` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "user_saved" DROP CONSTRAINT "user_saved_productId_fkey";

-- DropForeignKey
ALTER TABLE "user_saved" DROP CONSTRAINT "user_saved_userId_fkey";

-- DropTable
DROP TABLE "user_saved";
