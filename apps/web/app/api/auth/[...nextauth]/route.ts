import NextAuth from "next-auth";

import { authOptions } from "@/lib/auth";
import { isAppAuthConfigured } from "@/lib/env";

const handler = isAppAuthConfigured
  ? NextAuth(authOptions)
  : () => Response.json({ error: "Authentication is unavailable." }, { status: 503 });

export { handler as GET, handler as POST };
