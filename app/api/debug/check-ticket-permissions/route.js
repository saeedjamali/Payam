import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { getToken } from "next-auth/jwt";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

export async function GET(request) {
  let session = await getServerSession(authOptions);

  // Get complete session data like ensurePermission does
  if (!session?.user?.roles) {
    const token = await getToken({
      req: request,
      secret: process.env.NEXTAUTH_SECRET,
    });
    if (token) {
      session = {
        user: {
          id: token.id,
          username: token.username,
          email: token.email,
          roles: token.roles,
          permissions: token.permissions,
        },
      };
    }
  }

  const isAdmin = session?.user?.roles?.some((r) => r.code === "system_admin");

  // Check ticket permissions
  const ticketPerms =
    session?.user?.permissions?.filter(
      (p) => p.resource === "tickets" || p.resource === "ticket_management"
    ) || [];

  return NextResponse.json({
    user: {
      id: session?.user?.id,
      username: session?.user?.username,
      email: session?.user?.email,
    },
    isAdmin,
    roles:
      session?.user?.roles?.map((r) => ({ name: r.name, code: r.code })) || [],
    ticketPermissions: ticketPerms,
    allPermissions: session?.user?.permissions?.length || 0,
  });
}
