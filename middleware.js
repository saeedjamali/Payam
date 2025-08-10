import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

export default withAuth(
  function middleware(req) {
    const token = req.nextauth.token;
    const pathname = req.nextUrl.pathname;

    // صفحات عمومی که نیاز به احراز هویت ندارند
    const publicPaths = [
      "/",
      "/auth/login",
      "/auth/register",
      "/auth/forgot-password",
    ];

    if (publicPaths.includes(pathname)) {
      return NextResponse.next();
    }

    // اگر کاربر احراز هویت نشده، به صفحه لاگین هدایت شود
    if (!token) {
      return NextResponse.redirect(new URL("/auth/login", req.url));
    }

    // بررسی دسترسی به پنل مدیریت
    if (pathname.startsWith("/admin")) {
      const hasSystemAdminRole = token.roles?.some(
        (role) => role.code === "system_admin"
      );

      if (!hasSystemAdminRole) {
        return NextResponse.redirect(new URL("/dashboard", req.url));
      }
    }

    // بررسی دسترسی به صفحات خاص بر اساس مجوزها
    const protectedRoutes = {
      "/users": "user_management",
      "/settings": "system_settings",
      "/reports": "reports",
    };

    for (const [route, requiredPermission] of Object.entries(protectedRoutes)) {
      if (pathname.startsWith(route)) {
        const hasPermission = token.permissions?.some(
          (p) => p.resource === requiredPermission
        );

        if (!hasPermission) {
          return NextResponse.redirect(new URL("/dashboard", req.url));
        }
      }
    }

    return NextResponse.next();
  },
  {
    callbacks: {
      authorized: ({ token, req }) => {
        const pathname = req.nextUrl.pathname;

        // صفحات عمومی
        const publicPaths = [
          "/",
          "/auth/login",
          "/auth/register",
          "/auth/forgot-password",
        ];
        if (publicPaths.includes(pathname)) {
          return true;
        }

        // سایر صفحات نیاز به احراز هویت دارند
        return !!token;
      },
    },
  }
);

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    "/((?!api|_next/static|_next/image|favicon.ico).*)",
  ],
};
