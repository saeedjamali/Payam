import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { getToken } from "next-auth/jwt";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { prisma } from "@/lib/prisma";
import { ensurePermission } from "@/lib/auth";

// دریافت لیست پایگاه دانش با پیشنهادات
export async function GET(request) {
  const guard = await ensurePermission(["knowledge_base"], ["read"], request);
  if (guard) return guard;

  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page")) || 1;
    const limit = parseInt(searchParams.get("limit")) || 10;
    const titleSearch = searchParams.get("titleSearch") || "";
    const contentSearch = searchParams.get("contentSearch") || "";
    const tagsSearch = searchParams.get("tagsSearch") || "";
    const categoryId = searchParams.get("categoryId");
    const authorId = searchParams.get("authorId");
    const onlyApproved = searchParams.get("approved") === "true";
    const forSuggestion = searchParams.get("suggestion") === "true";

    const skip = (page - 1) * limit;

    // شرایط جستجو پیشرفته
    const searchConditions = [];

    if (titleSearch) {
      searchConditions.push({
        title: { contains: titleSearch, mode: "insensitive" },
      });
    }

    if (contentSearch) {
      searchConditions.push({
        content: { contains: contentSearch, mode: "insensitive" },
      });
    }

    if (tagsSearch) {
      searchConditions.push({
        tags: { hasSome: tagsSearch.split(",").map((tag) => tag.trim()) },
      });
    }

    const where = {
      isActive: true,
      ...(onlyApproved && { isApproved: true }),
      ...(categoryId && { categoryId }),
      ...(authorId && { authorId }),
      ...(searchConditions.length > 0 && { AND: searchConditions }),
    };

    // برای پیشنهادات در ایجاد تیکت
    if (forSuggestion && categoryId) {
      const entries = await prisma.knowledgeBaseEntry.findMany({
        where: {
          ...where,
          isApproved: true,
        },
        include: {
          author: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              username: true,
            },
          },
          category: {
            select: {
              id: true,
              name: true,
              code: true,
            },
          },
          _count: {
            select: {
              ratings: true,
            },
          },
        },
        orderBy: [
          { helpfulCount: "desc" },
          { viewCount: "desc" },
          { createdAt: "desc" },
        ],
        take: 5, // فقط 5 پیشنهاد برتر
      });

      return NextResponse.json({ entries });
    }

    // دریافت کامل برای مدیریت
    const [entries, total] = await Promise.all([
      prisma.knowledgeBaseEntry.findMany({
        where,
        include: {
          author: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              username: true,
            },
          },
          category: {
            select: {
              id: true,
              name: true,
              code: true,
            },
          },
          sourceTicket: {
            select: {
              id: true,
              title: true,
            },
          },
          _count: {
            select: {
              ratings: true,
            },
          },
        },
        orderBy: [{ helpfulCount: "desc" }, { createdAt: "desc" }],
        skip,
        take: limit,
      }),
      prisma.knowledgeBaseEntry.count({ where }),
    ]);

    return NextResponse.json({
      entries,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Knowledge base fetch error:", error);
    return NextResponse.json(
      { error: "خطا در دریافت پایگاه دانش" },
      { status: 500 }
    );
  }
}

// ایجاد ورودی جدید در پایگاه دانش
export async function POST(request) {
  const guard = await ensurePermission(["knowledge_base"], ["write"], request);
  if (guard) return guard;

  try {
    const token = await getToken({
      req: request,
      secret: process.env.NEXTAUTH_SECRET,
    });
    const session = await getServerSession(authOptions);

    if (!token || !session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = token; // token has complete user info
    const {
      title,
      content,
      categoryId,
      tags = [],
      sourceTicketId,
      sourceMessageId,
    } = await request.json();

    if (!title || !content) {
      return NextResponse.json(
        { error: "عنوان و محتوا الزامی هستند" },
        { status: 400 }
      );
    }

    const entry = await prisma.knowledgeBaseEntry.create({
      data: {
        title,
        content,
        categoryId,
        authorId: user.id,
        tags,
        sourceTicketId,
        sourceMessageId,
        isApproved: false, // نیاز به تایید مدیر
      },
      include: {
        author: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            username: true,
          },
        },
        category: {
          select: {
            id: true,
            name: true,
            code: true,
          },
        },
        sourceTicket: {
          select: {
            id: true,
            title: true,
          },
        },
      },
    });

    return NextResponse.json({
      success: true,
      entry,
      message: "ورودی پایگاه دانش ایجاد شد و در انتظار تایید است",
    });
  } catch (error) {
    console.error("Knowledge base create error:", error);
    return NextResponse.json(
      { error: "خطا در ایجاد ورودی پایگاه دانش" },
      { status: 500 }
    );
  }
}
