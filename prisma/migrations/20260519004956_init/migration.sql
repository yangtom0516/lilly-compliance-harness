-- CreateTable
CREATE TABLE "Rule" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "operation" TEXT NOT NULL,
    "promptTemplate" TEXT NOT NULL DEFAULT '',
    "wordBankPath" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "DetectionRun" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "inputText" TEXT NOT NULL,
    "pptOcr" TEXT,
    "modelUsed" TEXT NOT NULL DEFAULT 'doubao',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "DetectionResult" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "original" TEXT NOT NULL,
    "riskType" TEXT NOT NULL,
    "operation" TEXT NOT NULL,
    "suggestion" TEXT,
    "explanation" TEXT NOT NULL,
    "ruleId" TEXT NOT NULL,
    "runId" TEXT NOT NULL,
    CONSTRAINT "DetectionResult_ruleId_fkey" FOREIGN KEY ("ruleId") REFERENCES "Rule" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "DetectionResult_runId_fkey" FOREIGN KEY ("runId") REFERENCES "DetectionRun" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "TestCase" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "inputText" TEXT NOT NULL,
    "pptOcr" TEXT,
    "ruleCode" TEXT NOT NULL,
    "expectedJson" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateIndex
CREATE UNIQUE INDEX "Rule_code_key" ON "Rule"("code");
