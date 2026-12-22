/*
  Warnings:

  - You are about to drop the `REdge` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `RNode` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `Roadmap` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `UserProgress` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "public"."REdge" DROP CONSTRAINT "REdge_roadmapId_fkey";

-- DropForeignKey
ALTER TABLE "public"."RNode" DROP CONSTRAINT "RNode_roadmapId_fkey";

-- DropForeignKey
ALTER TABLE "public"."UserProgress" DROP CONSTRAINT "UserProgress_nodeId_fkey";

-- DropTable
DROP TABLE "public"."REdge";

-- DropTable
DROP TABLE "public"."RNode";

-- DropTable
DROP TABLE "public"."Roadmap";

-- DropTable
DROP TABLE "public"."UserProgress";
