import { db } from "@/config/db";
import { usersTable } from "@/config/schema";
import { currentUser } from "@clerk/nextjs/server";
import { eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  const user = await currentUser();
  if (!user)
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

  // if user already exist?
  const userResult = await db
    .select()
    .from(usersTable)
    //@ts-ignore
    .where(eq(usersTable.email, user?.primaryEmailAddress?.emailAddress));

  // if not then insert user in db

  if (userResult.length === 0) {
    const data = {
      name: user?.fullName ?? "NA",
      email: user?.primaryEmailAddress?.emailAddress ?? "",
      credits: 2,
    };
    const result = await db.insert(usersTable).values({
      ...data,
    });
    return NextResponse.json({ user: userResult[0] });
  }
  return NextResponse.json({ user: userResult[0] });
}
