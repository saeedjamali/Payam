import NextAuth from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { prisma } from "../../../../lib/prisma";

const authOptions = {
  providers: [
    CredentialsProvider({
      name: "credentials",
      credentials: {
        username: { label: "نام کاربری", type: "text" },
        password: { label: "رمز عبور", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.username || !credentials?.password) {
          throw new Error("نام کاربری و رمز عبور الزامی است");
        }

        try {
          // جستجوی کاربر بر اساس نام کاربری، ایمیل یا شماره تلفن
          const user = await prisma.user.findFirst({
            where: {
              OR: [
                { username: credentials.username },
                { email: credentials.username },
                { phone: credentials.username },
              ],
              isActive: true,
            },
            include: {
              userRoles: {
                include: {
                  role: {
                    include: {
                      level: true,
                      rolePermissions: {
                        include: {
                          permission: {
                            include: {
                              resource: true,
                            },
                          },
                        },
                      },
                    },
                  },
                  organization: {
                    include: {
                      organization: {
                        include: {
                          level: true,
                          parent: true,
                        },
                      },
                    },
                  },
                },
              },
              primaryOrganization: {
                include: {
                  level: true,
                },
              },
            },
          });

          if (!user) {
            throw new Error("کاربری با این مشخصات یافت نشد");
          }

          // بررسی رمز عبور
          const isPasswordValid = await bcrypt.compare(
            credentials.password,
            user.password
          );

          if (!isPasswordValid) {
            throw new Error("رمز عبور اشتباه است");
          }

          // به‌روزرسانی زمان آخرین ورود
          await prisma.user.update({
            where: { id: user.id },
            data: { lastLoginAt: new Date() },
          });

          // تهیه لیست مجوزها
          const permissions = [];
          user.userRoles.forEach((userRole) => {
            if (userRole.isActive) {
              userRole.role.rolePermissions.forEach((rolePermission) => {
                if (rolePermission.isGranted) {
                  permissions.push({
                    resource: rolePermission.permission.resource.code,
                    action: rolePermission.permission.action,
                    level: userRole.role.level.hierarchy,
                    organization:
                      userRole.organization?.organization?.id || null,
                  });
                }
              });
            }
          });

          return {
            id: user.id,
            username: user.username,
            email: user.email,
            phone: user.phone,
            firstName: user.firstName,
            lastName: user.lastName,
            fullName: `${user.firstName} ${user.lastName}`,
            primaryOrganization: user.primaryOrganization,
            roles: user.userRoles
              .filter((ur) => ur.isActive)
              .map((ur) => ({
                id: ur.role.id,
                name: ur.role.name,
                code: ur.role.code,
                level: ur.role.level,
                organization: ur.organization?.organization || null,
              })),
            permissions: permissions,
          };
        } catch (error) {
          console.error("Auth error:", error);
          throw new Error(error.message || "خطا در احراز هویت");
        }
      },
    }),
  ],

  session: {
    strategy: "jwt",
    maxAge: 24 * 60 * 60, // 24 ساعت
  },

  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.username = user.username;
        token.fullName = user.fullName;
        token.primaryOrganization = user.primaryOrganization;
        token.roles = user.roles;
        token.permissions = user.permissions;
      }
      return token;
    },

    async session({ session, token }) {
      if (token) {
        session.user.id = token.id;
        session.user.username = token.username;
        session.user.fullName = token.fullName;
        session.user.primaryOrganization = token.primaryOrganization;
        session.user.roles = token.roles;
        session.user.permissions = token.permissions;
      }
      return session;
    },
  },

  pages: {
    signIn: "/auth/login",
    error: "/auth/error",
  },

  secret: process.env.NEXTAUTH_SECRET,
};

const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };
