/* Interface text. Every key exists in both languages.
   Text that belongs to one audit (names, summaries, finding titles) lives in data/audits.js instead.
   {placeholders} are filled in by app.js. */
window.AVE_I18N = {
  en: {
    "meta.title": "Ave.ai Audit Services",
    "meta.description":
      "Smart contract audit reports from Ave.ai Audit Services, published in full in English and Chinese, each with a file hash you can check.",

    "skip": "Skip to the audit list",
    "brand.sub": "Audit Services",
    "nav.label": "Sections",
    "nav.audits": "Audits",
    "nav.verify": "Verify",
    "nav.method": "Method",
    "nav.severity": "Severity",
    "nav.contact": "Contact",
    "lang.label": "Language",

    "hero.title": "Audit reports you can check for yourself.",
    "hero.lede":
      "Ave.ai Audit Services reviews smart contracts at source level and checks each finding against the live deployment. Every report is published here in full, in English and Chinese, with the hash of the file.",

    "audits.title": "Audited projects",
    "audits.intro": "Findings are shown as they stood on the report date.",
    "audits.count.one": "{n} project",
    "audits.count.other": "{n} projects",
    "audits.empty": "No audits have been published yet.",

    "record.date": "Report date",
    "record.findings.one": "{n} finding",
    "record.findings.other": "{n} findings",
    "record.findings.none": "No findings",
    "record.read": "Read the report",
    "record.show": "Show details",
    "record.hide": "Hide details",

    "sev.critical": "Critical",
    "sev.high": "High",
    "sev.medium": "Medium",
    "sev.low": "Low",
    "sev.info": "Informational",

    "details.scope": "Scope",
    "details.basis": "Basis of the audit",
    "details.findings": "Findings",
    "details.files": "Report files",

    "facts.snapshot": "Snapshot block",
    "facts.source": "Source code",
    "facts.source.value": "{files} {language} files, {lines} lines",
    "facts.source.verified": "Verified on {where}",
    "facts.models": "Audit models",
    "facts.reviewed": "Reviewed by",

    "th.id": "ID",
    "th.severity": "Severity",
    "th.finding": "Finding",
    "th.status": "Status",

    "status.open": "Open",
    "status.open-disclosed": "Open (disclosed)",
    "status.acknowledged": "Acknowledged",
    "status.mitigated": "Mitigated",
    "status.fixed": "Fixed",

    "lang.en": "English",
    "lang.zh": "Chinese",
    "file.pages": "{n} pages",
    "file.hash": "SHA-256",
    "file.open": "Open",
    "file.copy": "Copy hash",
    "file.copied": "Copied",

    "verify.title": "Verify a report file",
    "verify.intro":
      "Got a report from a chat group or a project's website? Check that it is the one published here.",
    "verify.choose": "Choose a PDF",
    "verify.drop": "or drop it anywhere on this page",
    "verify.private": "The file is hashed in your browser. Nothing is uploaded.",
    "verify.working": "Computing the SHA-256 hash…",
    "verify.match": "This file matches the published {name} report ({lang}).",
    "verify.nomatch":
      "This file does not match any report published here. It may have been altered, or it may be an earlier version that has since been replaced.",
    "verify.error": "The file could not be read. Try again, or use one of the commands below.",
    "verify.unsupported":
      "This browser cannot compute the hash here. Use one of the commands below.",
    "verify.toobig": "This file is larger than 100 MB, which is more than any report published here.",
    "verify.yourhash": "SHA-256 of your file",
    "verify.view": "View the record",
    "verify.manual":
      "You can also compute the hash yourself and compare it with the value listed under the report.",
    "verify.mac": "macOS, Linux",
    "verify.win": "Windows",
    "verify.origin.before": "This register is served from ",
    "verify.origin.after":
      ". Check the address bar before you trust a page that claims to list Ave.ai audits.",

    "method.title": "How an audit is done",
    "method.intro": "Every audit follows the same sequence.",
    "method.1.t": "Fix the target",
    "method.1.d":
      "The audit is tied to deployed addresses, the verified source for those addresses, and chain state at a stated block. Where a contract can be upgraded, the report says so and names the implementation it covers.",
    "method.2.t": "Review the source",
    "method.2.d":
      "Access control, upgrade paths, accounting and rounding, state transitions, external calls and economic parameters are reviewed at source level. AI models audit the same code independently of each other.",
    "method.3.t": "Test on-chain",
    "method.3.d":
      "Candidate issues are tested against the live deployment: storage and configuration reads, read-only simulations of privileged and user calls, and the event logs of real transactions. Only issues with a source-level cause and evidence from the deployment are reported as findings.",
    "method.4.t": "Human review",
    "method.4.d":
      "The Ave.ai security team reviews the findings and the evidence before a report is issued.",
    "method.5.t": "Publish",
    "method.5.d":
      "The full report is published here in English and Chinese with its file hash. A finding keeps the status it had on the report date until a fix has been reviewed.",

    "severity.title": "Severity scale",
    "severity.intro": "How findings are graded. A taller bar means a more severe finding.",
    "severity.critical.d":
      "Direct theft or permanent loss of user funds by an unprivileged party, with no meaningful preconditions.",
    "severity.high.d":
      "Loss of all or most user funds, or a severe integrity failure, that requires a privileged role to act maliciously or to be compromised; or a realistic loss of funds by an unprivileged party under specific conditions.",
    "severity.medium.d":
      "Partial loss or freezing of funds in narrower conditions, significant availability issues, or materially incorrect behavior.",
    "severity.low.d":
      "Limited risk, including mismatches between disclosure and on-chain settings, and designs that can be gamed with modest impact.",
    "severity.info.d":
      "Design trade-offs, best practices and non-exploitable weaknesses, recorded as observations.",
    "severity.note": "Each report states the definitions it applies.",

    "limits.title": "What an audit does not tell you",
    "limits.intro": "Read this before you rely on a listing.",
    "limits.1.t": "It is not an endorsement.",
    "limits.1.d":
      "A listing here means the code was reviewed. It does not mean the project is safe to use, and it is not investment advice.",
    "limits.2.t": "It describes one moment.",
    "limits.2.d":
      "Conclusions apply to the code and chain state at the snapshot block. An upgradeable contract can be changed afterwards.",
    "limits.3.t": "Open findings stay open.",
    "limits.3.d":
      "Read the findings before you rely on a project, especially any rated High or Critical.",
    "limits.4.t": "It has a scope.",
    "limits.4.d":
      "Front ends, off-chain services, key management and market risk are outside a contract audit unless the report says otherwise.",

    "contact.title": "Request an audit",
    "contact.text":
      "Send the contract addresses, the chain, and a link to the verified source.",

    "footer.main": "Ave.ai main site",
    "footer.updated": "Last updated {date}",
    "footer.rights": "© {year} Ave.ai"
  },

  zh: {
    "meta.title": "Ave.ai 审计服务",
    "meta.description":
      "Ave.ai 审计服务发布的智能合约审计报告，中英文全文公开，每份报告附文件哈希，可自行核验。",

    "skip": "跳到审计对象列表",
    "brand.sub": "审计服务",
    "nav.label": "页面导航",
    "nav.audits": "审计对象",
    "nav.verify": "核验报告",
    "nav.method": "审计方法",
    "nav.severity": "严重程度",
    "nav.contact": "联系",
    "lang.label": "语言",

    "hero.title": "每一份审计报告，都能自己核验。",
    "hero.lede":
      "Ave.ai 审计服务在源码层面审查智能合约，并把每一项发现放到线上部署中验证。每份报告都在这里全文公开，提供中英文两个版本，并附文件哈希。",

    "audits.title": "审计对象",
    "audits.intro": "发现项按报告日期当天的状态列出。",
    "audits.count.one": "共 {n} 个",
    "audits.count.other": "共 {n} 个",
    "audits.empty": "暂无已发布的审计。",

    "record.date": "报告日期",
    "record.findings.one": "{n} 项发现",
    "record.findings.other": "{n} 项发现",
    "record.findings.none": "未发现问题",
    "record.read": "阅读报告",
    "record.show": "展开详情",
    "record.hide": "收起详情",

    "sev.critical": "严重",
    "sev.high": "高",
    "sev.medium": "中",
    "sev.low": "低",
    "sev.info": "提示",

    "details.scope": "审计范围",
    "details.basis": "审计依据",
    "details.findings": "发现项",
    "details.files": "报告文件",

    "facts.snapshot": "快照区块",
    "facts.source": "源码",
    "facts.source.value": "{files} 个 {language} 文件，{lines} 行",
    "facts.source.verified": "已在 {where} 验证",
    "facts.models": "审计模型",
    "facts.reviewed": "审计校对",

    "th.id": "编号",
    "th.severity": "级别",
    "th.finding": "发现项",
    "th.status": "状态",

    "status.open": "未修复",
    "status.open-disclosed": "未修复（已披露）",
    "status.acknowledged": "已确认",
    "status.mitigated": "已缓解",
    "status.fixed": "已修复",

    "lang.en": "英文",
    "lang.zh": "中文",
    "file.pages": "{n} 页",
    "file.hash": "SHA-256",
    "file.open": "打开",
    "file.copy": "复制哈希",
    "file.copied": "已复制",

    "verify.title": "核验报告文件",
    "verify.intro": "报告是从群里或项目方网站拿到的？先确认它和这里发布的是同一份。",
    "verify.choose": "选择 PDF 文件",
    "verify.drop": "或把文件拖到本页任意位置",
    "verify.private": "哈希在你的浏览器里计算，文件不会上传。",
    "verify.working": "正在计算 SHA-256 哈希…",
    "verify.match": "该文件与已发布的 {name} 报告（{lang}版）一致。",
    "verify.nomatch":
      "该文件与这里发布的任何报告都不一致。它可能被改动过，也可能是已被替换的旧版本。",
    "verify.error": "文件读取失败。请重试，或使用下面的命令。",
    "verify.unsupported": "当前浏览器无法在此计算哈希，请使用下面的命令。",
    "verify.toobig": "文件超过 100 MB，这里发布的报告都没有这么大。",
    "verify.yourhash": "你的文件的 SHA-256",
    "verify.view": "查看审计条目",
    "verify.manual": "也可以自己计算哈希，再与报告条目下列出的值对比。",
    "verify.mac": "macOS、Linux",
    "verify.win": "Windows",
    "verify.origin.before": "本页面的正式地址是 ",
    "verify.origin.after": "。看到自称列出 Ave.ai 审计结果的页面时，请先核对地址栏。",

    "method.title": "审计怎么做",
    "method.intro": "每次审计都按同一流程进行。",
    "method.1.t": "锁定审计对象",
    "method.1.d":
      "审计以部署地址、这些地址已验证的源码和指定区块的链上状态为准。合约可以升级的，报告会写明，并列出结论所对应的实现地址。",
    "method.2.t": "审查源码",
    "method.2.d":
      "在源码层面逐项审查权限控制、升级路径、记账与取整、状态转换、外部调用和经济参数。多个 AI 模型对同一份代码各自独立审计。",
    "method.3.t": "链上验证",
    "method.3.d":
      "候选问题要放到线上部署中验证：读取存储和配置，以只读模拟演练特权调用和用户调用，并核对真实交易的事件日志。只有源码层面有明确根因、线上部署中又有证据的问题，才列为正式发现。",
    "method.4.t": "人工复核",
    "method.4.d": "报告出具前，由 Ave.ai 安全团队复核发现项和证据。",
    "method.5.t": "公开发布",
    "method.5.d":
      "报告全文以中英文在这里发布，并附文件哈希。发现项保持报告日期当天的状态，直到修复经过复核。",

    "severity.title": "严重程度",
    "severity.intro": "发现项的分级标准。柱子越高，问题越严重。",
    "severity.critical.d": "无特权的一方无需实质性前提，即可直接盗取用户资金或造成永久损失。",
    "severity.high.d":
      "可导致全部或大部分用户资金损失，或严重破坏系统完整性，但需要特权角色作恶或被攻破；或者，无特权的一方在特定条件下可以造成现实的资金损失。",
    "severity.medium.d": "在较窄条件下造成部分资金损失或冻结、明显的可用性问题，或实质性的错误行为。",
    "severity.low.d": "风险有限，包括披露与链上设置不一致，以及可被利用但影响不大的设计。",
    "severity.info.d": "设计取舍、最佳实践和不可利用的弱点，记为观察项。",
    "severity.note": "每份报告都会写明它采用的定义。",

    "limits.title": "审计不能说明什么",
    "limits.intro": "参考审计结果之前，请先看这几条。",
    "limits.1.t": "审计不是背书。",
    "limits.1.d": "项目出现在这里，只说明它的代码被审查过，不代表可以放心使用，也不构成投资建议。",
    "limits.2.t": "审计只反映一个时点。",
    "limits.2.d": "结论对应快照区块时的代码和链上状态。可升级的合约，之后可能被更换。",
    "limits.3.t": "未修复的问题依然存在。",
    "limits.3.d": "使用项目之前请先读发现项，尤其是高危和严重级别的。",
    "limits.4.t": "审计有范围。",
    "limits.4.d": "前端、链下服务、密钥管理和市场风险不在合约审计之内，除非报告另有说明。",

    "contact.title": "申请审计",
    "contact.text": "请提供合约地址、所在链，以及已验证源码的链接。",

    "footer.main": "Ave.ai 主站",
    "footer.updated": "更新于 {date}",
    "footer.rights": "© {year} Ave.ai"
  }
};
