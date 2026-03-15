import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const badges = [
  { name: "初学者", description: "完成第一个挑战", icon: "🐾", rarity: "COMMON" },
  { name: "配置大师", description: "完成所有配置挑战", icon: "⚙️", rarity: "RARE" },
  { name: "连胜王", description: "连续7天完成挑战", icon: "🔥", rarity: "EPIC" },
  { name: "传说爪士", description: "达到等级10", icon: "👑", rarity: "LEGENDARY" },
  { name: "插件达人", description: "完成插件系列挑战", icon: "🔌", rarity: "RARE" },
  { name: "键盘侠", description: "完成所有快捷键挑战", icon: "⌨️", rarity: "RARE" },
  { name: "主题猎手", description: "探索3个以上主题", icon: "🎨", rarity: "COMMON" },
  { name: "速通者", description: "在限时挑战中取得满分", icon: "⚡", rarity: "EPIC" },
];

const challenges = [
  {
    title: "Hello, OpenClaw!",
    description: "完成 OpenClaw 的初始配置，迈出你的第一步。安装并运行你的第一个 OpenClaw 实例。",
    type: "CONFIG",
    difficulty: "NORMAL",
    xpReward: 100,
    pointsReward: 50,
    category: "入门",
    steps: JSON.stringify([
      "下载并安装 OpenClaw",
      "运行初始化命令 `claw init`",
      "验证安装：执行 `claw --version`",
      "查看欢迎界面并记录你的配置ID",
    ]),
  },
  {
    title: "配置你的工作区",
    description: "自定义 OpenClaw 工作区设置，包括主题、字体和布局偏好。",
    type: "CONFIG",
    difficulty: "NORMAL",
    xpReward: 150,
    pointsReward: 75,
    category: "配置",
    steps: JSON.stringify([
      "打开设置面板 `claw config open`",
      "选择并应用一个主题",
      "调整字体大小和字体族",
      "配置侧边栏布局",
      "保存配置文件",
    ]),
  },
  {
    title: "第一个插件",
    description: "安装并配置你的第一个 OpenClaw 插件，扩展你的工作流。",
    type: "CONFIG",
    difficulty: "NORMAL",
    xpReward: 200,
    pointsReward: 100,
    category: "插件",
    steps: JSON.stringify([
      "打开插件市场 `claw plugin search`",
      "选择一个你感兴趣的插件",
      "执行安装 `claw plugin install <name>`",
      "按照插件文档完成初始配置",
      "验证插件正常运行",
    ]),
  },
  {
    title: "快捷键大师",
    description: "掌握 OpenClaw 的核心快捷键，提升你的操作效率。",
    type: "QUIZ",
    difficulty: "NORMAL",
    xpReward: 120,
    pointsReward: 60,
    category: "快捷键",
    questions: JSON.stringify([
      {
        q: "OpenClaw 中打开命令面板的快捷键是？",
        options: ["Ctrl+P", "Ctrl+Shift+P", "F1", "Alt+P"],
        answer: 1,
      },
      {
        q: "如何快速切换标签页？",
        options: ["Alt+数字", "Ctrl+Tab", "Ctrl+数字", "F2"],
        answer: 0,
      },
      {
        q: "保存所有文件的快捷键是？",
        options: ["Ctrl+S", "Ctrl+Alt+S", "Ctrl+Shift+S", "F5"],
        answer: 2,
      },
      {
        q: "分割编辑器的快捷键是？",
        options: ["Ctrl+\\", "Ctrl+|", "Ctrl+/", "Ctrl+Shift+E"],
        answer: 0,
      },
    ]),
  },
  {
    title: "连续修炼·七日",
    description: "连续7天完成至少一个挑战，证明你的持续学习能力。",
    type: "STREAK",
    difficulty: "ELITE",
    xpReward: 500,
    pointsReward: 300,
    category: "连续挑战",
    streakDays: 7,
  },
  {
    title: "极速配置",
    description: "在5分钟内完成 OpenClaw 基础配置三项设置，考验你的熟练度！",
    type: "TIMED",
    difficulty: "ELITE",
    xpReward: 350,
    pointsReward: 200,
    category: "配置",
    timeLimit: 5,
    steps: JSON.stringify([
      "配置自动保存（Auto Save）",
      "设置代码格式化（Format on Save）",
      "启用行号显示（Line Numbers）",
    ]),
  },
  {
    title: "插件生态探索者",
    description: "安装并体验5个不同类别的插件，构建你的专属工具链。",
    type: "CONFIG",
    difficulty: "ELITE",
    xpReward: 400,
    pointsReward: 250,
    category: "插件",
    steps: JSON.stringify([
      "安装一个代码美化插件",
      "安装一个Git相关插件",
      "安装一个主题插件",
      "安装一个效率工具插件",
      "安装一个语言支持插件",
      "在配置文件中记录所有插件的用途",
    ]),
  },
  {
    title: "高级配置知识测验",
    description: "测试你对 OpenClaw 高级配置的理解程度。",
    type: "QUIZ",
    difficulty: "ELITE",
    xpReward: 300,
    pointsReward: 180,
    category: "配置",
    questions: JSON.stringify([
      {
        q: "工作区设置（Workspace Settings）和用户设置（User Settings）的主要区别是？",
        options: [
          "没有区别",
          "工作区设置只对当前项目生效",
          "用户设置优先级更高",
          "工作区设置存储在云端",
        ],
        answer: 1,
      },
      {
        q: "如何在 settings.json 中配置多个语言的默认格式化程序？",
        options: [
          "在 [language] 块中设置",
          "使用 editor.language.formatter",
          "在 formatters 数组中列举",
          "无法配置多语言",
        ],
        answer: 0,
      },
      {
        q: "OpenClaw 的插件数据存储在哪里？",
        options: [
          "~/.openclaw/plugins",
          "项目根目录",
          "系统临时目录",
          "取决于插件类型",
        ],
        answer: 0,
      },
    ]),
  },
  {
    title: "传说：OpenClaw 精通",
    description: "终极挑战！完成所有入门和进阶挑战，并通过最终测验，成为真正的 OpenClaw 大师。",
    type: "QUIZ",
    difficulty: "LEGENDARY",
    xpReward: 1000,
    pointsReward: 800,
    category: "传说",
    questions: JSON.stringify([
      {
        q: "如何创建自定义的 OpenClaw 主题扩展？",
        options: [
          "直接修改内置主题文件",
          "使用 claw theme create 命令生成模板",
          "复制粘贴其他主题",
          "OpenClaw 不支持自定义主题",
        ],
        answer: 1,
      },
      {
        q: "什么是 OpenClaw 的 Extension API？",
        options: [
          "用于网络请求的API",
          "插件开发者用来与编辑器交互的接口集合",
          "用户设置界面",
          "性能监控工具",
        ],
        answer: 1,
      },
      {
        q: "如何配置 OpenClaw 在不同项目间切换时自动加载对应的插件配置？",
        options: [
          "这不可能实现",
          "使用 Profile 功能",
          "每次手动重新加载",
          "修改全局配置文件",
        ],
        answer: 1,
      },
    ]),
  },
  {
    title: "连续修炼·三十日",
    description: "连续30天完成挑战，成为 OpenClaw 学习界的传说！",
    type: "STREAK",
    difficulty: "LEGENDARY",
    xpReward: 2000,
    pointsReward: 1500,
    category: "连续挑战",
    streakDays: 30,
  },
];

const demoUsers = [
  {
    name: "爪皇天降",
    email: "top@leagueofclaw.dev",
    password: "demo123",
    points: 8500,
    level: 6,
    xp: 8500,
    streak: 42,
    bio: "OpenClaw 配置专家，插件开发者",
  },
  {
    name: "银爪战士",
    email: "silver@leagueofclaw.dev",
    password: "demo123",
    points: 4200,
    level: 4,
    xp: 4200,
    streak: 15,
    bio: "每天学一点，积累成大神",
  },
  {
    name: "新手学徒",
    email: "newbie@leagueofclaw.dev",
    password: "demo123",
    points: 350,
    level: 2,
    xp: 350,
    streak: 3,
    bio: "刚开始学习 OpenClaw，加油！",
  },
  {
    name: "玩家一号",
    email: "player1@leagueofclaw.dev",
    password: "demo123",
    points: 6100,
    level: 5,
    xp: 6100,
    streak: 28,
    bio: "从零到传说，只需坚持",
  },
  {
    name: "极客探索者",
    email: "geek@leagueofclaw.dev",
    password: "demo123",
    points: 2800,
    level: 3,
    xp: 2800,
    streak: 8,
    bio: "喜欢折腾各种插件配置",
  },
];

async function main() {
  console.log("🌱 开始播种数据...");

  // Create badges
  const createdBadges = await Promise.all(
    badges.map((b) => prisma.badge.create({ data: b }))
  );
  console.log(`✅ 创建了 ${createdBadges.length} 个徽章`);

  // Create challenges
  const createdChallenges = await Promise.all(
    challenges.map((c) => prisma.challenge.create({ data: c }))
  );
  console.log(`✅ 创建了 ${createdChallenges.length} 个挑战`);

  // Create demo users with hashed passwords
  const createdUsers = await Promise.all(
    demoUsers.map(async (u) => {
      const hashedPassword = await bcrypt.hash(u.password, 10);
      return prisma.user.create({
        data: {
          name: u.name,
          email: u.email,
          password: hashedPassword,
          points: u.points,
          level: u.level,
          xp: u.xp,
          streak: u.streak,
          bio: u.bio,
        },
      });
    })
  );
  console.log(`✅ 创建了 ${createdUsers.length} 个演示用户`);

  // Give top player some completed challenges and badges
  const topUser = createdUsers[0];
  await prisma.userChallenge.createMany({
    data: createdChallenges.slice(0, 6).map((c) => ({
      userId: topUser.id,
      challengeId: c.id,
      status: "COMPLETED",
      progress: 100,
      startedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 30),
      completedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 7),
    })),
  });

  await prisma.userBadge.createMany({
    data: createdBadges.slice(0, 4).map((b) => ({
      userId: topUser.id,
      badgeId: b.id,
    })),
  });

  // Give second player some challenges
  const player2 = createdUsers[3];
  await prisma.userChallenge.createMany({
    data: createdChallenges.slice(0, 4).map((c) => ({
      userId: player2.id,
      challengeId: c.id,
      status: "COMPLETED",
      progress: 100,
      startedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 20),
      completedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5),
    })),
  });

  await prisma.userBadge.createMany({
    data: createdBadges.slice(0, 2).map((b) => ({
      userId: player2.id,
      badgeId: b.id,
    })),
  });

  console.log("🎉 种子数据播种完成！");
  console.log("\n演示账户：");
  demoUsers.forEach((u) => {
    console.log(`  📧 ${u.email} / 密码: ${u.password}`);
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
