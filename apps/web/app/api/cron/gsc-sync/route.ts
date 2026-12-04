import { NextResponse } from "next/server";

import { db } from "@rankforge/db";

import { enqueueSearchConsoleSync } from "@/lib/queue";

function isAuthorized(request: Request) {
  const secret = process.env.NEXTAUTH_SECRET;
  const header = request.headers.get("authorization");
  return Boolean(secret?.trim()) && header === `Bearer ${secret}`;
}

export async function POST(request: Request) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const connections = await db.searchConsoleConnection.findMany({
    select: {
      id: true,
      projectId: true
    }
  });

  await Promise.all(
    connections.map((connection) =>
      enqueueSearchConsoleSync({
        connectionId: connection.id,
        projectId: connection.projectId
      })
    )
  );

  return NextResponse.json({ queued: connections.length });
}
