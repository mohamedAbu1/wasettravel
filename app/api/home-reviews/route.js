import { NextResponse } from "next/server";
import { v4 as uuidv4 } from "uuid";
import { connectDB } from "@/lib/db";
import { notifyAdmins } from "@/lib/notifications";
import { requireUser } from "@/lib/auth/admin";

let homepageReviewsTable;

const ensureHomepageReviewsTable = async (db) => {
  if (!homepageReviewsTable) {
    homepageReviewsTable = db.query(`
      CREATE TABLE IF NOT EXISTS homepage_reviews (
        id VARCHAR(36) NOT NULL,
        user_id VARCHAR(191) NOT NULL,
        rating TINYINT UNSIGNED NOT NULL,
        comment VARCHAR(2000) NOT NULL,
        name VARCHAR(120) NOT NULL,
        avatar_url VARCHAR(500) NULL,
        time VARCHAR(32) NULL,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (id),
        INDEX idx_homepage_reviews_created_at (created_at),
        INDEX idx_homepage_reviews_user_id (user_id)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `).then(() => true).catch((error) => {
      homepageReviewsTable = null;
      throw error;
    });
  }

  return homepageReviewsTable;
};

export async function GET() {
  try {
    const db = await connectDB();
    await ensureHomepageReviewsTable(db);
    const [rows] = await db.query(`
      SELECT id, user_id, rating, comment, name, avatar_url, time, created_at
      FROM homepage_reviews
      ORDER BY created_at DESC
      LIMIT 24
    `);

    return NextResponse.json({ success: true, reviews: rows }, { status: 200 });
  } catch (error) {
    console.error("Unable to load homepage reviews:", error.message);
    return NextResponse.json({ success: false, reviews: [], error: "Unable to load homepage reviews right now" }, { status: 503 });
  }
}

export async function POST(req) {
  const auth = requireUser(req);
  if (auth.response) return auth.response;

  try {
    const body = await req.json();
    const comment = String(body?.comment || "").trim();
    const rating = Number(body?.rating);

    if (!comment) {
      return NextResponse.json({ success: false, error: "Comment is required" }, { status: 400 });
    }
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return NextResponse.json({ success: false, error: "Rating must be between 1 and 5" }, { status: 400 });
    }
    if (comment.length > 2000) {
      return NextResponse.json({ success: false, error: "Comment is too long" }, { status: 400 });
    }

    const db = await connectDB();
    await ensureHomepageReviewsTable(db);

    const id = uuidv4();
    const name = String(auth.user.name || auth.user.email || "Traveler").trim().slice(0, 120);
    const avatarUrl = String(auth.user.avatar_url || auth.user.image || "/default-avatar.png").trim().slice(0, 500);
    const time = new Date().toLocaleTimeString();
    await db.query(`
      INSERT INTO homepage_reviews (id, user_id, rating, comment, name, avatar_url, time, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, NOW())
    `, [id, String(auth.user.id), rating, comment, name, avatarUrl, time]);

    await notifyAdmins(db, {
      eventType: "homepage_review",
      message: `${name} shared a homepage comment`,
      userId: auth.user.id,
      userName: name,
      userImage: avatarUrl,
    });

    return NextResponse.json({
      success: true,
      review: { id, user_id: auth.user.id, rating, comment, name, avatar_url: avatarUrl, time, created_at: new Date().toISOString() },
    }, { status: 201 });
  } catch (error) {
    console.error("Unable to create homepage review:", error.message);
    return NextResponse.json({ success: false, error: "Unable to publish your comment right now" }, { status: 500 });
  }
}
