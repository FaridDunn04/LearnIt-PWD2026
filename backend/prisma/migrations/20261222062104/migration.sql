-- CreateEnum
CREATE TYPE "PackageVisibility" AS ENUM ('public', 'private');

-- AlterEnum
ALTER TYPE "Role" ADD VALUE 'dosen';

-- AlterTable
ALTER TABLE "packages" ADD COLUMN     "class_id" BIGINT,
ADD COLUMN     "end_time" TIMESTAMP,
ADD COLUMN     "max_attempts" INTEGER,
ADD COLUMN     "show_discussion" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "start_time" TIMESTAMP,
ADD COLUMN     "visibility" "PackageVisibility" NOT NULL DEFAULT 'public';

-- CreateTable
CREATE TABLE "classes" (
    "id" BIGSERIAL NOT NULL,
    "nama_kelas" VARCHAR(150) NOT NULL,
    "deskripsi" TEXT,
    "kode_gabung" VARCHAR(20) NOT NULL,
    "created_by" BIGINT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "classes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "class_members" (
    "id" BIGSERIAL NOT NULL,
    "class_id" BIGINT NOT NULL,
    "user_id" BIGINT NOT NULL,
    "joined_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "class_members_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "classes_kode_gabung_key" ON "classes"("kode_gabung");

-- CreateIndex
CREATE INDEX "class_members_class_id_idx" ON "class_members"("class_id");

-- CreateIndex
CREATE INDEX "class_members_user_id_idx" ON "class_members"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "class_members_class_id_user_id_key" ON "class_members"("class_id", "user_id");

-- CreateIndex
CREATE INDEX "packages_visibility_idx" ON "packages"("visibility");

-- CreateIndex
CREATE INDEX "packages_class_id_idx" ON "packages"("class_id");

-- AddForeignKey
ALTER TABLE "classes" ADD CONSTRAINT "classes_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "class_members" ADD CONSTRAINT "class_members_class_id_fkey" FOREIGN KEY ("class_id") REFERENCES "classes"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "class_members" ADD CONSTRAINT "class_members_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "packages" ADD CONSTRAINT "packages_class_id_fkey" FOREIGN KEY ("class_id") REFERENCES "classes"("id") ON DELETE CASCADE ON UPDATE CASCADE;
