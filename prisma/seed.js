const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

const prisma = new PrismaClient();

async function main() {
  console.log("شروع seed کردن دیتابیس...");

  // 1. ایجاد سطوح (Levels)
  const levels = [
    { name: "شخص", code: "person", hierarchy: 1, description: "سطح شخصی" },
    { name: "مدرسه", code: "school", hierarchy: 2, description: "سطح مدرسه" },
    {
      name: "منطقه",
      code: "region",
      hierarchy: 3,
      description: "سطح منطقه آموزشی",
    },
    { name: "استان", code: "province", hierarchy: 4, description: "سطح استان" },
    { name: "وزارت", code: "ministry", hierarchy: 5, description: "سطح وزارت" },
    { name: "شرکت", code: "company", hierarchy: 6, description: "سطح شرکت" },
    {
      name: "مدیر سیستم",
      code: "admin",
      hierarchy: 7,
      description: "سطح مدیر سیستم",
    },
  ];

  for (const level of levels) {
    await prisma.level.upsert({
      where: { code: level.code },
      update: {},
      create: level,
    });
  }

  // 2. ایجاد منابع (Resources)
  const resources = [
    {
      name: "لیست پرسنل",
      code: "staff_list",
      module: "HR",
      description: "مدیریت لیست پرسنل",
    },
    {
      name: "لیست مسابقات",
      code: "competitions_list",
      module: "Education",
      description: "مدیریت مسابقات",
    },
    {
      name: "برنامه‌های فرهنگی",
      code: "cultural_programs",
      module: "Culture",
      description: "مدیریت برنامه‌های فرهنگی",
    },
    {
      name: "گزارشات",
      code: "reports",
      module: "Reports",
      description: "مشاهده و تولید گزارشات",
    },
    {
      name: "تنظیمات سیستم",
      code: "system_settings",
      module: "System",
      description: "تنظیمات سیستم",
    },
    {
      name: "مدیریت کاربران",
      code: "user_management",
      module: "System",
      description: "مدیریت کاربران",
    },
    {
      name: "مدیریت تیکت‌ها",
      code: "ticket_management",
      module: "Ticketing",
      description: "مدیریت سیستم تیکت‌ها و دسته‌بندی‌ها",
    },
    {
      name: "پایگاه دانش",
      code: "knowledge_base",
      module: "Ticketing",
      description: "مدیریت پایگاه دانش و پاسخ‌های استاندارد",
    },
    {
      name: "گزارش تیکت",
      code: "ticket_report",
      module: "Ticketing",
      description: "مشاهده و گزارش‌گیری از تیکت‌های سازمان و سطوح پایین‌تر",
    },
  ];

  for (const resource of resources) {
    await prisma.resource.upsert({
      where: { code: resource.code },
      update: {},
      create: resource,
    });
  }

  // 3. ایجاد مجوزها (Permissions)
  const actions = ["read", "write", "edit", "delete"];

  for (const resource of resources) {
    const createdResource = await prisma.resource.findUnique({
      where: { code: resource.code },
    });

    for (const action of actions) {
      const permissionName = `${
        action === "read"
          ? "خواندن"
          : action === "write"
          ? "نوشتن"
          : action === "edit"
          ? "ویرایش"
          : "حذف"
      } ${resource.name}`;

      await prisma.permission.upsert({
        where: {
          resourceId_action: {
            resourceId: createdResource.id,
            action: action,
          },
        },
        update: {},
        create: {
          resourceId: createdResource.id,
          action: action,
          name: permissionName,
          description: `مجوز ${permissionName}`,
        },
      });
    }
  }

  // 4. ایجاد نقش‌ها (Roles)
  const roles = [
    // نقش‌های سطح مدرسه
    {
      name: "کارشناس فناوری",
      code: "tech_expert_school",
      levelCode: "school",
      description: "کارشناس فناوری اطلاعات در سطح مدرسه",
    },
    {
      name: "کارشناس امور اداری",
      code: "admin_expert_school",
      levelCode: "school",
      description: "کارشناس امور اداری در سطح مدرسه",
    },
    {
      name: "کارشناس فرهنگی هنری",
      code: "cultural_expert_school",
      levelCode: "school",
      description: "کارشناس فرهنگی هنری در سطح مدرسه",
    },
    {
      name: "کارشناس قرآن",
      code: "quran_expert_school",
      levelCode: "school",
      description: "کارشناس قرآن در سطح مدرسه",
    },

    // نقش‌های سطح منطقه
    {
      name: "کارشناس فناوری",
      code: "tech_expert_region",
      levelCode: "region",
      description: "کارشناس فناوری اطلاعات در سطح منطقه",
    },
    {
      name: "کارشناس امور اداری",
      code: "admin_expert_region",
      levelCode: "region",
      description: "کارشناس امور اداری در سطح منطقه",
    },
    {
      name: "کارشناس فرهنگی هنری",
      code: "cultural_expert_region",
      levelCode: "region",
      description: "کارشناس فرهنگی هنری در سطح منطقه",
    },

    // نقش‌های سطح استان
    {
      name: "کارشناس فناوری",
      code: "tech_expert_province",
      levelCode: "province",
      description: "کارشناس فناوری اطلاعات در سطح استان",
    },
    {
      name: "مدیر امور اداری",
      code: "admin_manager_province",
      levelCode: "province",
      description: "مدیر امور اداری در سطح استان",
    },

    // نقش مدیر سیستم
    {
      name: "مدیر سیستم",
      code: "system_admin",
      levelCode: "admin",
      description: "مدیر کل سیستم",
    },

    // نقش‌های گزارش‌گیری تیکت
    {
      name: "کارشناس تیکت",
      code: "ticket_report",
      levelCode: "region",
      description: "کارشناس گزارش‌گیری تیکت در سطح منطقه",
    },
    {
      name: "کارشناس تیکت استان",
      code: "ticket_report_province",
      levelCode: "province",
      description: "کارشناس گزارش‌گیری تیکت در سطح استان",
    },
  ];

  for (const role of roles) {
    const level = await prisma.level.findUnique({
      where: { code: role.levelCode },
    });

    await prisma.role.upsert({
      where: { code: role.code },
      update: {},
      create: {
        name: role.name,
        code: role.code,
        levelId: level.id,
        description: role.description,
      },
    });
  }

  // 5. تخصیص مجوزها به نقش‌ها

  // کارشناس امور اداری - دسترسی کامل به لیست پرسنل
  const adminExpertSchool = await prisma.role.findUnique({
    where: { code: "admin_expert_school" },
  });
  const staffResource = await prisma.resource.findUnique({
    where: { code: "staff_list" },
  });
  const staffPermissions = await prisma.permission.findMany({
    where: { resourceId: staffResource.id },
  });

  for (const permission of staffPermissions) {
    await prisma.rolePermission.upsert({
      where: {
        roleId_permissionId: {
          roleId: adminExpertSchool.id,
          permissionId: permission.id,
        },
      },
      update: {},
      create: {
        roleId: adminExpertSchool.id,
        permissionId: permission.id,
        isGranted: true,
      },
    });
  }

  // کارشناس فرهنگی هنری - دسترسی خواندن و نوشتن به مسابقات و برنامه‌ها
  const culturalExpertSchool = await prisma.role.findUnique({
    where: { code: "cultural_expert_school" },
  });
  const competitionsResource = await prisma.resource.findUnique({
    where: { code: "competitions_list" },
  });
  const culturalResource = await prisma.resource.findUnique({
    where: { code: "cultural_programs" },
  });

  const competitionsReadWrite = await prisma.permission.findMany({
    where: {
      resourceId: competitionsResource.id,
      action: { in: ["read", "write"] },
    },
  });

  const culturalReadWrite = await prisma.permission.findMany({
    where: {
      resourceId: culturalResource.id,
      action: { in: ["read", "write"] },
    },
  });

  for (const permission of [...competitionsReadWrite, ...culturalReadWrite]) {
    await prisma.rolePermission.upsert({
      where: {
        roleId_permissionId: {
          roleId: culturalExpertSchool.id,
          permissionId: permission.id,
        },
      },
      update: {},
      create: {
        roleId: culturalExpertSchool.id,
        permissionId: permission.id,
        isGranted: true,
      },
    });
  }

  // کارشناس قرآن - فقط خواندن مسابقات و برنامه‌ها
  const quranExpertSchool = await prisma.role.findUnique({
    where: { code: "quran_expert_school" },
  });

  const competitionsRead = await prisma.permission.findMany({
    where: {
      resourceId: competitionsResource.id,
      action: "read",
    },
  });

  const culturalRead = await prisma.permission.findMany({
    where: {
      resourceId: culturalResource.id,
      action: "read",
    },
  });

  for (const permission of [...competitionsRead, ...culturalRead]) {
    await prisma.rolePermission.upsert({
      where: {
        roleId_permissionId: {
          roleId: quranExpertSchool.id,
          permissionId: permission.id,
        },
      },
      update: {},
      create: {
        roleId: quranExpertSchool.id,
        permissionId: permission.id,
        isGranted: true,
      },
    });
  }

  // کارشناس تیکت - دسترسی خواندن تیکت‌ها و گزارش‌گیری
  const ticketReportRole = await prisma.role.findUnique({
    where: { code: "ticket_report" },
  });
  const ticketReportProvinceRole = await prisma.role.findUnique({
    where: { code: "ticket_report_province" },
  });
  const ticketReportResource = await prisma.resource.findUnique({
    where: { code: "ticket_report" },
  });

  if (ticketReportRole && ticketReportResource) {
    const ticketReportPermissions = await prisma.permission.findMany({
      where: {
        resourceId: ticketReportResource.id,
        action: "read",
      },
    });

    for (const permission of ticketReportPermissions) {
      await prisma.rolePermission.upsert({
        where: {
          roleId_permissionId: {
            roleId: ticketReportRole.id,
            permissionId: permission.id,
          },
        },
        update: {},
        create: {
          roleId: ticketReportRole.id,
          permissionId: permission.id,
          isGranted: true,
        },
      });
    }
  }

  if (ticketReportProvinceRole && ticketReportResource) {
    const ticketReportPermissions = await prisma.permission.findMany({
      where: {
        resourceId: ticketReportResource.id,
        action: "read",
      },
    });

    for (const permission of ticketReportPermissions) {
      await prisma.rolePermission.upsert({
        where: {
          roleId_permissionId: {
            roleId: ticketReportProvinceRole.id,
            permissionId: permission.id,
          },
        },
        update: {},
        create: {
          roleId: ticketReportProvinceRole.id,
          permissionId: permission.id,
          isGranted: true,
        },
      });
    }
  }

  // اضافه کردن دسترسی پایگاه دانش به نقش‌های ticket_report
  const knowledgeBaseResource = await prisma.resource.findUnique({
    where: { code: "knowledge_base" },
  });

  if (ticketReportRole && knowledgeBaseResource) {
    const knowledgeBasePermissions = await prisma.permission.findMany({
      where: {
        resourceId: knowledgeBaseResource.id,
        action: { in: ["read", "write"] },
      },
    });

    for (const permission of knowledgeBasePermissions) {
      await prisma.rolePermission.upsert({
        where: {
          roleId_permissionId: {
            roleId: ticketReportRole.id,
            permissionId: permission.id,
          },
        },
        update: {},
        create: {
          roleId: ticketReportRole.id,
          permissionId: permission.id,
          isGranted: true,
        },
      });
    }
  }

  if (ticketReportProvinceRole && knowledgeBaseResource) {
    const knowledgeBasePermissions = await prisma.permission.findMany({
      where: {
        resourceId: knowledgeBaseResource.id,
        action: { in: ["read", "write"] },
      },
    });

    for (const permission of knowledgeBasePermissions) {
      await prisma.rolePermission.upsert({
        where: {
          roleId_permissionId: {
            roleId: ticketReportProvinceRole.id,
            permissionId: permission.id,
          },
        },
        update: {},
        create: {
          roleId: ticketReportProvinceRole.id,
          permissionId: permission.id,
          isGranted: true,
        },
      });
    }
  }

  // 6. ایجاد سازمان‌های نمونه
  const ministryLevel = await prisma.level.findUnique({
    where: { code: "ministry" },
  });
  const provinceLevel = await prisma.level.findUnique({
    where: { code: "province" },
  });
  const regionLevel = await prisma.level.findUnique({
    where: { code: "region" },
  });
  const schoolLevel = await prisma.level.findUnique({
    where: { code: "school" },
  });

  // وزارت آموزش و پرورش
  const ministry = await prisma.organization.upsert({
    where: { code: "ministry_education" },
    update: {},
    create: {
      name: "وزارت آموزش و پرورش",
      code: "ministry_education",
      levelId: ministryLevel.id,
      description: "وزارت آموزش و پرورش جمهوری اسلامی ایران",
    },
  });

  // اداره کل آموزش و پرورش تهران
  const tehranProvince = await prisma.organization.upsert({
    where: { code: "province_tehran" },
    update: {},
    create: {
      name: "اداره کل آموزش و پرورش تهران",
      code: "province_tehran",
      levelId: provinceLevel.id,
      parentId: ministry.id,
      description: "اداره کل آموزش و پرورش استان تهران",
    },
  });

  // اداره کل آموزش و پرورش خراسان رضوی
  const khorasanProvince = await prisma.organization.upsert({
    where: { code: "16" },
    update: {},
    create: {
      name: "اداره کل آموزش و پرورش خراسان رضوی",
      code: "16",
      levelId: provinceLevel.id,
      parentId: ministry.id,
      description: "اداره کل آموزش و پرورش استان خراسان رضوی",
    },
  });

  // آموزش و پرورش منطقه 1 تهران
  const region1 = await prisma.organization.upsert({
    where: { code: "region_tehran_1" },
    update: {},
    create: {
      name: "آموزش و پرورش منطقه 1 تهران",
      code: "region_tehran_1",
      levelId: regionLevel.id,
      parentId: tehranProvince.id,
      description: "آموزش و پرورش منطقه 1 تهران",
    },
  });

  // آموزش و پرورش منطقه 1 خراسان رضوی
  const khorasanRegion1 = await prisma.organization.upsert({
    where: { code: "region_khorasan_1" },
    update: {},
    create: {
      name: "آموزش و پرورش منطقه 1 خراسان رضوی",
      code: "region_khorasan_1",
      levelId: regionLevel.id,
      parentId: khorasanProvince.id,
      description: "آموزش و پرورش منطقه 1 خراسان رضوی",
    },
  });

  // مدرسه نمونه
  const sampleSchool = await prisma.organization.upsert({
    where: { code: "school_sample_1" },
    update: {},
    create: {
      name: "دبیرستان نمونه دولتی",
      code: "school_sample_1",
      levelId: schoolLevel.id,
      parentId: region1.id,
      description: "دبیرستان نمونه دولتی منطقه 1",
      address: "تهران، منطقه 1",
      phone: "021-12345678",
    },
  });

  // مدرسه خراسان رضوی
  const khorasanSchool = await prisma.organization.upsert({
    where: { code: "school_khorasan_1" },
    update: {},
    create: {
      name: "دبیرستان شهید بهشتی",
      code: "school_khorasan_1",
      levelId: schoolLevel.id,
      parentId: khorasanRegion1.id,
      description: "دبیرستان شهید بهشتی منطقه 1 خراسان رضوی",
      address: "مشهد، منطقه 1",
      phone: "051-12345678",
    },
  });

  // 7. ایجاد کاربر مدیر سیستم
  const hashedPassword = await bcrypt.hash("123456", 10);
  const systemAdminRole = await prisma.role.findUnique({
    where: { code: "system_admin" },
  });

  const adminUser = await prisma.user.upsert({
    where: { username: "admin" },
    update: {},
    create: {
      username: "admin",
      email: "admin@payam.ir",
      password: hashedPassword,
      firstName: "مدیر",
      lastName: "سیستم",
      isActive: true,
      emailVerified: new Date(),
    },
  });

  // تخصیص نقش مدیر سیستم (بدون سازمان)
  const existingAdminRole = await prisma.userRole.findFirst({
    where: {
      userId: adminUser.id,
      roleId: systemAdminRole.id,
      organizationId: null,
    },
  });
  if (!existingAdminRole) {
    await prisma.userRole.create({
      data: {
        userId: adminUser.id,
        roleId: systemAdminRole.id,
        isActive: true,
      },
    });
  }

  // اعطای همه مجوزها به نقش مدیر سیستم
  const allPermissions = await prisma.permission.findMany();
  for (const permission of allPermissions) {
    await prisma.rolePermission.upsert({
      where: {
        roleId_permissionId: {
          roleId: systemAdminRole.id,
          permissionId: permission.id,
        },
      },
      update: { isGranted: true },
      create: {
        roleId: systemAdminRole.id,
        permissionId: permission.id,
        isGranted: true,
      },
    });
  }

  // 8. ایجاد کاربر تست با نقش ticket_report
  const ticketReportUser = await prisma.user.upsert({
    where: { username: "ticket_report_user" },
    update: {},
    create: {
      username: "ticket_report_user",
      email: "ticket_report@payam.ir",
      password: hashedPassword,
      firstName: "کاربر",
      lastName: "گزارش تیکت خراسان",
      isActive: true,
      emailVerified: new Date(),
      primaryOrganizationId: khorasanProvince.id, // اداره کل خراسان رضوی
    },
  });

  // تخصیص به سازمان اداره کل خراسان رضوی
  await prisma.userOrganization.upsert({
    where: {
      userId_organizationId: {
        userId: ticketReportUser.id,
        organizationId: khorasanProvince.id,
      },
    },
    update: {},
    create: {
      userId: ticketReportUser.id,
      organizationId: khorasanProvince.id,
      isActive: true,
    },
  });

  // تخصیص نقش ticket_report
  const reportRole = await prisma.role.findUnique({
    where: { code: "ticket_report" },
  });

  if (reportRole) {
    // First get the UserOrganization ID
    const userOrg = await prisma.userOrganization.findFirst({
      where: {
        userId: ticketReportUser.id,
        organizationId: khorasanProvince.id,
      },
    });

    if (userOrg) {
      await prisma.userRole.upsert({
        where: {
          userId_roleId_organizationId: {
            userId: ticketReportUser.id,
            roleId: reportRole.id,
            organizationId: userOrg.id,
          },
        },
        update: {},
        create: {
          userId: ticketReportUser.id,
          roleId: reportRole.id,
          organizationId: userOrg.id,
          isActive: true,
        },
      });
    }
  }

  // 9. ایجاد کاربر معلم در مدرسه خراسان رضوی برای تست
  const teacherUser = await prisma.user.upsert({
    where: { username: "teacher_khorasan" },
    update: {},
    create: {
      username: "teacher_khorasan",
      email: "teacher@khorasan.ir",
      password: hashedPassword,
      firstName: "معلم",
      lastName: "خراسان رضوی",
      isActive: true,
      emailVerified: new Date(),
      primaryOrganizationId: khorasanSchool.id, // مدرسه خراسان رضوی
    },
  });

  // تخصیص به مدرسه خراسان رضوی
  await prisma.userOrganization.upsert({
    where: {
      userId_organizationId: {
        userId: teacherUser.id,
        organizationId: khorasanSchool.id,
      },
    },
    update: {},
    create: {
      userId: teacherUser.id,
      organizationId: khorasanSchool.id,
      isActive: true,
    },
  });

  console.log("✅ seed کردن دیتابیس با موفقیت انجام شد!");
  console.log("🔑 کاربر مدیر سیستم:");
  console.log("   نام کاربری: admin");
  console.log("   رمز عبور: 123456");
  console.log("🎫 کاربر گزارش تیکت (خراسان رضوی):");
  console.log("   نام کاربری: ticket_report_user");
  console.log("   رمز عبور: 123456");
  console.log("👨‍🏫 کاربر معلم (مدرسه خراسان رضوی):");
  console.log("   نام کاربری: teacher_khorasan");
  console.log("   رمز عبور: 123456");
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error("❌ خطا در seed کردن دیتابیس:", e);
    await prisma.$disconnect();
    process.exit(1);
  });
