-- Sign-in moves to Cognito. Existing users are linked by email address when they first sign in.
ALTER TABLE "users" ADD COLUMN "cognitoId" TEXT;
ALTER TABLE "users" DROP COLUMN "passwordHash";

-- CreateIndex
CREATE UNIQUE INDEX "users_cognitoId_key" ON "users"("cognitoId");
