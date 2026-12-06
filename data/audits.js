/* 审计对象数据：新增或修改审计对象，只需要改这一个文件。
   The audit register. To add or change an audit, edit this file only.

   新增审计对象的步骤见 README.md。要点：
   1. 把报告 PDF 放进以项目 id 命名的文件夹（例如 fistgen/）。
   2. 在下面的 audits 数组最前面加一条记录（最新的排在最前）。
   3. 运行 node tools/check.mjs，按提示填入每个 PDF 的 sha256 和 bytes。

   文字字段写成 { en: "...", zh: "..." }；两种语言相同时可以直接写字符串。 */

window.AVE_AUDIT_DATA = {
  /* 网站正式域名（与仓库根目录的 CNAME 一致），显示在“核验报告”一节。 */
  domain: "audit-services.ave.ai",

  /* 页脚的“更新于”日期，改动数据后顺手更新。 */
  updated: "2026-12-06",

  /* “申请审计”的联系方式。href 只接受 mailto: 和 https:// 开头的地址；
     留空（contact: []）时该栏目和导航里的“联系”都不显示。 */
  contact: [
    { label: { en: "Email", zh: "邮箱" }, text: "dev@ave.ai", href: "mailto:dev@ave.ai" },
    { label: "Telegram", text: "@Ly7751", href: "https://t.me/Ly7751" }
  ],

  audits: [
    {
      id: "fistgen", // 用作锚点（/#fistgen）和文件夹名，只用小写字母、数字和连字符
      name: "FIST GEN",
      logo: "fistgen/logo.svg", // 可省略
      website: "https://app.fistgen.fun", // 可省略
      category: { en: "Token launchpad", zh: "代币发射平台" },
      chain: "BNB Smart Chain",
      date: "2026-12-05", // 报告日期，YYYY-MM-DD

      summary: {
        en: "A token launchpad in which every token runs its own bonding curve against FIST and moves all of its liquidity to PancakeSwap V2 when it graduates.",
        zh: "代币发射平台：每枚代币自带以 FIST 计价的联合曲线，毕业时把全部流动性迁移到 PancakeSwap V2。"
      },
      scope: {
        en: "The Standard and Tax token templates, the in-token bonding curve, graduation and migration to PancakeSwap V2, the factory and configuration registry, tax processing and dividends, the router and zap, and the vault and locker contracts.",
        zh: "Standard 与 Tax 两种代币模板、代币内置的联合曲线、毕业及向 PancakeSwap V2 的迁移、工厂与配置注册表、税款处理与分红、路由与 Zap 合约，以及金库和锁仓合约。"
      },

      /* 以下四项都可省略 */
      snapshot: { block: 137585071, time: "2026-12-05T14:14:02Z" },
      source: { files: 30, lines: 4719, language: "Solidity", verifiedOn: "Sourcify" },
      models: ["GPT-6.2 Cyber", "Claude Fable 5.2"],
      reviewedBy: { en: "Ave.ai Security Team", zh: "Ave.ai 安全团队" },

      /* severity: critical | high | medium | low | info
         status:   open | open-disclosed | acknowledged | mitigated | fixed
         顺序与报告一致（最严重的在前）。 */
      findings: [
        {
          id: "F-01",
          severity: "high",
          status: "open-disclosed",
          title: {
            en: "Owner multisig can replace the code of every token and core contract without a timelock",
            zh: "多签不经时间锁即可替换全部代币与核心合约的代码"
          }
        },
        {
          id: "F-02",
          severity: "medium",
          status: "open",
          title: {
            en: "Migrator and PancakeSwap addresses are resolved from the registry at graduation",
            zh: "迁移合约与 PancakeSwap 地址在毕业时才从 Registry 读取"
          }
        },
        {
          id: "F-03",
          severity: "medium",
          status: "open",
          title: {
            en: "Curve trading pause also blocks sells and has no time limit",
            zh: "内盘暂停同时禁止卖出，且没有时限"
          }
        },
        {
          id: "F-04",
          severity: "low",
          status: "open",
          title: {
            en: "Protocol share of DEX tax is at the 10% maximum while disclosed as a default of 0",
            zh: "平台对外盘税款的抽成已设为 10% 上限，披露写的是“默认 0”"
          }
        },
        {
          id: "F-05",
          severity: "low",
          status: "open",
          title: {
            en: "Tax period is 100 years on-chain while documentation states 365 days",
            zh: "链上税期为 100 年，文档写的是 365 天"
          }
        },
        {
          id: "F-06",
          severity: "low",
          status: "open",
          title: {
            en: "Dividend eligibility threshold has no upper bound",
            zh: "分红门槛没有上限"
          }
        },
        {
          id: "F-07",
          severity: "low",
          status: "open",
          title: {
            en: "Creator first-buy cap can be bypassed and the curve has no anti-sniping limit",
            zh: "创建者首买上限可以绕过，内盘没有防狙击限制"
          }
        },
        {
          id: "F-08",
          severity: "low",
          status: "open",
          title: {
            en: "Vault rewards are redirected below the staking minimum and can be diluted by short-term stakes",
            zh: "金库未达门槛时奖励被转给平台指定地址，分配可被短期质押稀释"
          }
        }
      ],

      /* 显示在发现项表格下方的说明，可省略 */
      notes: [
        {
          en: "Status as of the report date. No remediation response has been reviewed.",
          zh: "状态以报告日期为准，尚未复核项目方的修复。"
        },
        {
          en: "The report also records design observations and the limits of the review in Section 9.",
          zh: "报告第 9 节另记录了设计观察项和本次审计的局限。"
        }
      ],

      /* lang: en | zh。sha256 和 bytes 必须与文件一致，用 node tools/check.mjs 核对。 */
      reports: [
        {
          lang: "en",
          file: "fistgen/FIST GEN Security Review Report - Ave.ai.pdf",
          pages: 22,
          bytes: 146829,
          sha256: "4d40af6b3ba04a126002db3d384846f6468a459c7c50fb206971ab15cde8d808"
        },
        {
          lang: "zh",
          file: "fistgen/FIST GEN 安全审计报告 - Ave.ai.pdf",
          pages: 19,
          bytes: 319661,
          sha256: "d96474540d3d9b8e9f2cee47665b4275f0b0c4debce7a0f4c263b6f41902f66c"
        }
      ]
    }
  ]
};
