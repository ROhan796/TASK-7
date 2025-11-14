-- CreateTable
CREATE TABLE "Event" (
    "id" TEXT NOT NULL,
    "site_id" TEXT NOT NULL,
    "event_type" TEXT NOT NULL,
    "path" TEXT,
    "user_id" TEXT,
    "timestamp" TIMESTAMP(3) NOT NULL,
    "ingested_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Event_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DailyAggregate" (
    "site_id" TEXT NOT NULL,
    "date" DATE NOT NULL,
    "total_views" INTEGER NOT NULL DEFAULT 0,
    "unique_users" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "DailyAggregate_pkey" PRIMARY KEY ("site_id","date")
);

-- CreateTable
CREATE TABLE "PathView" (
    "site_id" TEXT NOT NULL,
    "date" DATE NOT NULL,
    "path" TEXT NOT NULL,
    "views" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "PathView_pkey" PRIMARY KEY ("site_id","date","path")
);