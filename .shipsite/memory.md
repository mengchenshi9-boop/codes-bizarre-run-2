# Site memory

<!-- site-memory/1 -->

What this site's agents (the engineer, its repairs, the designer and the maker) decided and learned, so a mistake fixed once stays fixed.
Every build, repair and design run reads it first. It is your file: edit, add or delete any line, and add sections of your own.
One line per entry: `- date · what — why: reason (from where)`.
An owner decision that relays your words reads `- date · intent — owner's words: "…" — examples, not rules: … — why: …`: your words kept verbatim, the intent in one sentence, and what you named only as an example.

## Owner decisions
_(none yet)_

## Never do
_(none yet)_

## Product decisions
- 2026-12-10 · Analytics loads only via components/AnalyticsTags.tsx (production build only, reads lib/site-config.json → analyticsTags per key; ids never hardcoded); vendor hosts are allowlisted in scripts/csp-script-hosts.mjs. — why: 2026-12 repair: Shipsite found GA4 missing from the live production page; tags must stay config-driven so a later id change needs no code. (from run_bca578ce-c05)

## Open issues
- 2026-12-09 · render_draft 首页首屏第三次因 owner Cloudflare 浏览器每日额度耗尽（owner_browser_unavailable:daily_allowance_spent）未出图；首页草稿已存档且 self_check 前置校验全绿，QA 阶段直接对存档草稿补渲染即可。 — why: 2026-12-09 设计轮再次命中同一配额阻塞；契约 check_design 已通过（components 与 tool_specs 断言已按门要求改写：断言须用 contains/not-contains 等，given 不得含 action 键；组件规范需在 prose 里带英文术语 primary button/secondary button/text input/slider 才被识别）。 [seen 2×] (from run_731514e8-4a2-design)
- 2026-12-09 · 首页首屏渲染连续两轮因 owner_browser_unavailable:daily_allowance_spent 无法出图；设计契约与首页 HTML 草稿均已存档通过（唯一遗留为已记录的 tool-spec jtbd 240 字符死锁，属 build 阶段 lib/site-config.json 修复）。 — why: 2026-12-09 设计轮 render_draft 再次返回 daily_allowance_spent；QA 阶段需补渲染首页首屏（直接对已存档草稿重发即可，无需重写）。 (from run_9f64f1cc-22c)
- 2026-12-09 · 首页首屏草稿已存档且通过 render 前置校验（h1 必须含主关键词 "Codes Bizarre Run"，现句为 "Codes Bizarre Run: every code checked daily"）；owner 浏览器当日额度再次耗尽未出图，QA 前需补渲染。设计契约 check_design 仅剩 tool-spec-promise-overlong 一项（已记录的死锁）。 — why: 2026-12-09 设计轮：render_draft 返回 owner_browser_unavailable:daily_allowance_spent；其余契约项全部通过 check_design。 (from run_39769182-320)
- 2026-12-09 · 设计契约 tool-spec jtbd 死锁仍开放：toolPromises[0] 与 tool_specs.jtbd 必须是同一条 ≤240 句子（建议短句："The visitor filters, sorts and reads the site's A Bizarre Run code dataset (rows: code string, reward, status, per-source verdicts with dat — why: check_design 两个方向互斥，唯一解在 build 阶段字段；设计契约其余全部通过。 (from run_30a59ec9-2a4)
- 2026-12-09 · tool jtbd 死锁：PRD toolPromises[0] 逐字 262 字符，jtbd 门限 240。逐字 → tool-spec-promise-overlong；改写 ≤240 → tool-spec-promise-uncovered。门的修复指令：把 lib/site-config.json 的 toolPromises[0] 与 tool_specs.jtbd 改写成同一条 ≤240 句子（建议译文已在 run_ab5 — why: 2026-12 轮实测：短句版 check 得 promise-uncovered，逐字版得 promise-overlong；非设计阶段字段，需 build 前在 lib/site-config.json 同步改写。 (from run_7369634c-4e2)
- 2026-12-09 · 本站渲染配额当日耗尽：owner Cloudflare 浏览器每日额度 spent，render_draft 无法出图；首页首屏草稿已存档（自检级），QA 前需补一次渲染。 — why: render_draft 于 2026-12 轮次返回 owner_browser_unavailable:daily_allowance_spent；设计契约与草稿均已通过 check_design 存档。 (from run_ab5186b7-049)

## Lessons
- 2026-12-11 · Native pages (components/native/*, via components/site/SiteChrome.tsx) must mount <SiteEvents /> themselves — Layout.tsx is not used on them, so analytics page_view/export events silently vanish from D1 shipsite_events i — why: 2026-12 repair: QA's real-visit check found no page_view/export rows because only the unused Layout.tsx mounted the reporter; fixed by rendering SiteEvents inside SiteHeader in SiteChrome.tsx. (from run_a98e6c45-ff1)
- 2026-12-10 · record_fix only accepts A1–A26 ids: B-numbered findings' verification evidence lives in the transcript/task list, record the matching A advisory (e.g. instrument-panel-control = A6) instead of spending calls on B ids. — why: 2026-12-10 repair run_394e1746: five record_fix calls with B ids were rejected before A6 was used. (from run_394e1746-90b)
- 2026-12-09 · Stale-deploy traps: overflow and missing-anchor findings that do not reproduce must be re-measured on the freshly built and redeployed dev Worker before editing code (the earlier privacy-anchor and 69px table-scroll find — why: Two open "defects" cost debugging turns that were already fixed in the deployed build; probing stale state wastes rounds. (from run_55dac981-d61)
- 2026-12-09 · WebKit cannot grant clipboard-read reliably: navigator.clipboard.readText() returns "" while the copy button's visible COPIED feedback works. checks/verify-live.mjs is browser-conditional — chromium asserts clipboard tex — why: verify_live failed webkit twice on "clipboard holds code" with detail "" while the feature worked in both browsers. (from run_55dac981-d61)
