-- CreateTable
CREATE TABLE "bed_comments" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "bedId" UUID NOT NULL,
    "authorId" UUID NOT NULL,
    "body" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "bed_comments_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "bed_comments_bedId_createdAt_idx" ON "bed_comments"("bedId", "createdAt");

-- AddForeignKey
ALTER TABLE "bed_comments" ADD CONSTRAINT "bed_comments_bedId_fkey" FOREIGN KEY ("bedId") REFERENCES "beds"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "bed_comments" ADD CONSTRAINT "bed_comments_authorId_fkey" FOREIGN KEY ("authorId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
