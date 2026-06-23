/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ExcelRow, StaffShift, WeatherFactor, StallInfo } from '../types';

export const COMPREHENSIVE_PRD = {
  version: "V1.5.0-PROD_ENTERPRISE",
  author: "资深WFM首席产品总监 & AI及数字化架构研发团队",
  pupuContext: {
    brand: "朴朴超市 (Pupu WFM Systems)",
    description: "朴朴超市作为“前置仓即时零售 (30分钟即时达)”的领跑者，履约交付率、拣配时效及每单履约工时成本是盈利大关。在开启“即时餐饮一体化”新业态试水后，熟食加工因生命周期短 (3分钟出餐口感红线)、食品工艺复杂 (炒、煮、摇、洗、配)，对传统静态分拣排班提出颠覆式挑战。本平台是实现“餐饮/零售柔弹性共池分拣、一键批量班表导入校核、档口掌上秒级微控制、跨业务结算审计”的全生命周期智能WFM原型解决方案。"
  },
  
  topic1: {
    title: "题目1：逻辑需求设计 - 智能多级联动班表批量导入引擎 (B端后台)",
    background: "原线下或B端单场景录入难以适配混合工序和高度碎化的多段多岗位合并排班。各店长常在Excel内花数小时制定班表，再录入系统，操作极度冗长、易出错碰撞。本设计聚焦“班表一键导入与物理/WFM双通道强约束过滤”，提供对兼职劳力单周红线及单日跨岗时间重叠加塞的微秒级无偏拦截，确保组织编制与法定合规100%双保障。",
    
    // SEQUENCE DIAGRAM STEPS
    sequenceSteps: [
      { step: 1, from: "门店业务主管 / 店长", to: "WFM 前端工作台", action: "① 点击「下载标准模板」，WFM系统异步拉取HRM数据库，将本仓在职白名单、在训岗位标签注入Excel隐藏控制页，阻断异地/离职录入。" },
      { step: 2, from: "WFM 网关防重服务", to: "Redis 会话缓存器", action: "② 申请文件上传排队锁 (File Trace Lock)，确保同一店仓多人导入不引发写覆盖，并发阻断高并发脏写入。" },
      { step: 3, from: "店长/主管", to: "Excel 离线编写层", action: "③ 主管根据本周天气及单量，使用离线Excel编写员工班段 (支持切片式多重班段编排，如07:00-11:00与17:00-21:00)。" },
      { step: 4, from: "WFM 前端工作台", to: "解析校验微服务 (Batch Parse)", action: "④ 用户上传 Excel。后台解析引擎使用 RabbitMQ 队列缓冲，防单时刻千店高载宕机。按 `MD5` 匹配表头完整度。" },
      { step: 5, from: "后端 Drools/WFM 规则层", to: "合规校验时序引擎", action: "⑤ 执行三层防御式拦截校验，首层格式白名单，次层异地店属，终层生理工时限制 & 多段班次物理时间交叉碰撞 ($$A \\cap B = \\emptyset$$)。" },
      { step: 6, from: "校验引擎", to: "异常隔离数据库 (Draft Table)", action: "⑥ 校验完成后，合规行打上 `SUCCESS` 状态，异常行贴挂 `SUSPEND/FAILED`，连带精准错误提示写入草稿隔离表，返回前端。" },
      { step: 7, from: "WFM 工作台界面", to: "店长/主管可视化修正", action: "⑦ 界面红色渲染报警行 (如兼职小时物理超限、时间倒置)。提供「一键AI修正」或「剔除待修脏数据，其余先行入库」等柔性处置链路。" },
      { step: 8, from: "WFM 主数据库", to: "考勤与员工App端", action: "⑧ 终审通过后，正式全量落库 `wfm_schedule_active`，同步推送到手持终端打卡校验及配送集包调度网。" }
    ],

    // STATE TRANSITIONS
    stateTransitions: [
      { state: "1. 待上传 (Pending Upload)", desc: "店长初次进入本周班历页面，目标排班库为空，Excel 动态模板处于“已下载未提交”状态。" },
      { state: "2. 并发防锁排队 (Concurrency Lock)", desc: "解析微服务对该 [Store_ID + Week_Num] 声明写入保护，高并发上传在此排队，防止脏覆盖。" },
      { state: "3. 字节流语法解析 (Binary Stream Parse)", desc: "RabbitMQ 读取字节。校验模板 MD5 与物理字段非空、时间合法性，异常直阻并置为 `FAILED` 状态。" },
      { state: "4. 白名单属域判别 (Domain & Domain Validation)", desc: "对每一行员工工号匹配 HRM 最新在职状态。若属异地派遣、已离职、岗位未获得餐饮/零售双认证，拦截移入隔离区置为 `SUSPEND`。" },
      { state: "5. 生理合规计算 check (WFM Formula Check)", desc: "后台 Drools 引擎对多段排班求交集并测试法定限制：①兼职单周累计 $$T \\le 40h$$；②单日多段班重叠面积为零；③两日生理间隔 $$H \\ge 11h$$，异常行高亮隔离。" },
      { state: "6. 在线微调纠错草稿箱 (Remediation Sandbox)", desc: "不合规行处于隔离状态，支持主管在线一键剔除或AI调整（推迟次日早班以确保生理间隔），或手动重改。" },
      { state: "7. 正式发布落库同步 (Published DB & Sync)", desc: "通过校验和店家强制纠错后的表写入 PostgreSQL OLTP，作为考勤、计算打卡和派单拦截的唯一合法事实。" }
    ],

    // VALIDATION LOGIC RUN
    validationRules: [
      { code: "VAL-001", name: "门店属区白名单物理隔离检验 (Store White List)", rule: "强制校验上传行中 `Store_ID`。在 HRM 数据包中比对，本账号仅有权排本部在职、被调拨白名单员。异仓或离职人员数据 100% 物理死锁阻断，防跨店盗排。" },
      { code: "VAL-002", name: "单人单日多班段物理叠加交集校验 ($$[t_i, t_j] \\cap [t_k, t_l] = \\emptyset$$)", rule: "支持分拣工排弹性碎班 (如晨峰 07:00-11:00、晚峰 17:00-21:00)。系统对单人一日内全部班段按物理积分计算。若出现时间重合（哪怕重叠 1 分钟），系统识别重合并标记行报警。" },
      { code: "VAL-003", name: "兼职工单周法定工时限制极限防护 ($$T_{parttime} \\le 40\\text{小时}/\\text{周}$$)", rule: "比对兼职工 Monday 至 Sunday 的总逻辑时。根据劳动法，兼职周排班超过 40 小时将构成全日制事实，产生法务纠纷。当周度累计超 40.0h 时强拦截，移入草稿挂悬，除人工调减外不可入库。" },
      { code: "VAL-004", name: "早晚班人体健康生理时间物理间隔防护 ($$H_{rest} \\ge 11\\text{小时}$$)", rule: "自动查询每一名全员在前一日 (Day d-1) 的签出点与次日 (Day d) 的签入点物理间隙。如果深夜班 23:30 下班，昨日紧接 06:00 早班（仅 6.5 小时休眠），置为 SUSPEND 警告。AI 辅助一键重推迟早班规避劳动纠纷。" },
      { code: "VAL-005", name: "工序作业与技能评级对应校验 (Skill Mapping)", rule: "检验该行岗位指派与 wfm_employee_skill 相比对结果。例如指派了‘餐饮分拣-A级炒菜’，而该员工仅有‘日常配送’资质标签，则触发技能不适配预警，在导入控制面板予以高亮标悬，防止误工。" }
    ],

    troubleshooting: {
      intro: "当前置仓在周五班表锁定、面对千店多并发高频导入发生数据阻断或链路偶发卡顿故障时，运维与店长可循如下三层全息链进行精密自助查错诊断：",
      steps: [
        { level: "PL-01: 浏览器/控制前端 (Web Layer Check)", query: "【前端校验与缓存锁判定】浏览器加载时控制台无 Trace-ID 打印？排查用户上传的物理体量（限单批次 <= 1000 行）。清除浏览器本地 mock 上传锁，强制刷新会话重读模板。" },
        { level: "PL-02: WFM 网关与防刷排队 (Nginx & Gateway Lock)", query: "【异步消费与网络熔断状态】网关发生 Nginx 504 报超时？查看 MQ 消息是否发生积压或 DB SERIALIZABLE 锁堵。WFM 后台对于大文件导入采取 1.2 秒/100行分片缓冲，检查 RabbitMQ「wfm_excel_queue」消费心跳检测。" },
        { level: "PL-03: 复杂规则碰撞 Drools 业务日志 (Engine Trace Log)", query: "【核心碰撞引擎诊断详情】日志过滤 `WfmImportCollisionError` 包。该包会精确定位冲突员工 id (例如: PP-00922 发生 VAL-002 重合时段)。可从日志查看物理时间切片求交集算法输出的精确交叉交占比，判定是否由漏掉就餐时长引发。" }
      ]
    },

    // PHYSICAL DATABASE SCHEMAS DEFINED IN PRD
    schemas: [
      {
        tableName: "wfm_employee_skill (员工技能字典与标签表)",
        desc: "记录每名前置仓多能工的专业业务认证（含餐饮、零售等二级属性）",
        fields: [
          { name: "id", type: "BIGSERIAL PRIMARY KEY", rules: "主键自增" },
          { name: "employee_id", type: "VARCHAR(50) NOT NULL", rules: "HRM员工全局工号，建立组织映射。具有 UNIQUE INDEX" },
          { name: "skill_code", type: "VARCHAR(30) NOT NULL", rules: "技能标签代码：GS_PICK (餐饮分拣), RT_PICK (零售分拣), COOK (炒菜), CRAFT_TEA (奶茶)" },
          { name: "skill_level", type: "CHAR(1) DEFAULT 'B'", rules: "技能熟练度评级 (A: 高手/速配, B: 熟练, C: 新手)" },
          { name: "certified_at", type: "TIMESTAMP NOT NULL", rules: "多能工认证考核通过及签发日期" },
          { name: "is_active", type: "BOOLEAN DEFAULT TRUE", rules: "生效标识。建立条件索引：idx_skill_lookup在skill_code且active时使用" }
        ]
      },
      {
        tableName: "wfm_store_shift (门店班次规则主档配置表)",
        desc: "规范个门仓定义好的合法运作班次库（前置仓常规配送班、餐饮高峰保障等）",
        fields: [
          { name: "shift_id", type: "BIGSERIAL PRIMARY KEY", rules: "班次主键" },
          { name: "store_id", type: "VARCHAR(50) NOT NULL", rules: "门店前置仓仓号（联结 Store_Config 物理表）" },
          { name: "shift_code", type: "VARCHAR(30) NOT NULL", rules: "班班段编号（如 ZC-001, CB-002）" },
          { name: "shift_name", type: "VARCHAR(100) NOT NULL", rules: "文字标签（例：餐饮午间保供突击班）" },
          { name: "start_time", type: "TIME NOT NULL", rules: "班段起始物理点（如：07:00:00）" },
          { name: "end_time", type: "TIME NOT NULL", rules: "班段封顶下班点（如：12:00:00）" },
          { name: "meal_duration", type: "INT DEFAULT 0", rules: "自动和扣除的就餐休息额度（分钟），不算做计算合规工时" }
        ]
      },
      {
        tableName: "wfm_schedule_draft (隔离开位草稿班次临时表)",
        desc: "店仓校验失败后的垃圾、冲突、挂账数据缓存段，防对正式表产生逻辑侵染",
        fields: [
          { name: "draft_id", type: "BIGSERIAL PRIMARY KEY", rules: "隔离草稿主标识" },
          { name: "batch_task_id", type: "VARCHAR(100) NOT NULL", rules: "导入批次 Task-ID，一键回滚/覆盖微调的主线索索引" },
          { name: "employee_id", type: "VARCHAR(50) NOT NULL", rules: "员工号" },
          { name: "schedule_date", type: "DATE NOT NULL", rules: "排班关联日期" },
          { name: "shift_id", type: "BIGINT REFERENCES wfm_store_shift", rules: "匹配外键" },
          { name: "check_status", type: "VARCHAR(20) DEFAULT 'PENDING'", rules: "诊断后评判结果：SUCCESS, SUSPEND (可人工微调), FAILED (物理损坏)" },
          { name: "diagnostic_msg", type: "TEXT", rules: "JSON 格式多级报错详情：存放 VAL 码及在 Excel 中的行号及排班交叉时间切片" }
        ]
      },
      {
        tableName: "wfm_schedule_active (正式排班主事实表)",
        desc: "最高生产等级的排班数据，直接对接最终打卡考勤与多岗分钟切割结算",
        fields: [
          { name: "active_id", type: "BIGSERIAL PRIMARY KEY", rules: "正式班表自增主键" },
          { name: "employee_id", type: "VARCHAR(50) NOT NULL", rules: "全局员工工号" },
          { name: "store_id", type: "VARCHAR(50) NOT NULL", rules: "店仓号" },
          { name: "schedule_date", type: "DATE NOT NULL", rules: "考勤排班工作日" },
          { name: "shift_id", type: "BIGINT REFERENCES wfm_store_shift", rules: "有效班次" },
          { name: "cost_center", type: "VARCHAR(50) NOT NULL", rules: "财务成本中心，跨岗共享时用于切割前段核算的切片财务点 (如：RETAIL-01)" }
        ]
      },
      {
        tableName: "wfm_labor_sharing_log (跨域弹性调配执行和审计日志)",
        desc: "记录餐饮和零售在分拣物理分割下，员工到岗扫餐盒码拉起的分钟级共享数据",
        fields: [
          { name: "sharing_id", type: "BIGSERIAL PRIMARY KEY", rules: "审计唯一主键" },
          { name: "employee_id", type: "VARCHAR(50) NOT NULL", rules: "被共享的多能工账户工号" },
          { name: "store_id", type: "VARCHAR(50) NOT NULL", rules: "执行门店" },
          { name: "sharing_date", type: "DATE NOT NULL", rules: "借调发生日" },
          { name: "from_cost_center", type: "VARCHAR(50) NOT NULL", rules: "转出单位成本中心（如：零售常规分拣）" },
          { name: "to_cost_center", type: "VARCHAR(50) NOT NULL", rules: "挂接餐饮结算中心（如：餐饮熟食配餐档口）" },
          { name: "start_at", type: "TIMESTAMP NOT NULL", rules: "在餐饮档口扫完第一个餐盒条码启动时计" },
          { name: "end_at", type: "TIMESTAMP NOT NULL", rules: "最后打卡释放并回到零售分拣流的物理时" },
          { name: "duration_minutes", type: "INT NOT NULL", rules: "精确物理分摊折抵时长（餐饮组从零售组切割划拨时长，如120分钟）" },
          { name: "billing_status", type: "VARCHAR(20) DEFAULT 'UNSETTLED'", rules: "结算审批结果：UNSETTLED (未结), SETTLED (已结算分拆入账)" }
        ]
      }
    ],

    // RBAC MATRIX
    rbacMatrix: [
      { role: "门店店长 (仓最高店总)", view: "👁 可全仓跨业务级纵览、支持对零售餐饮进行强制覆写与跨域改派，掌控总调度工分分配", import: "⚙ 具备完整的周导入、月度大批量历史数据强审导入，具备强行解锁和全退回权", settle: "⚙ 独权。具有调配跨岗财务核算系数、1.25x加班及雨雪大保供紧急人头费结算配置", mobile: "👁 可监控全仓餐饮联营体排班，具备周五18:00红线前一键飞书告警和未完成商家强制代催办权" },
      { role: "零售分拣主管 (分拣域代表)", view: "👁 对零售分拣白名单拥完整读写权；餐饮分拣显示共享借调时段，其余不可见", import: "⚙ 仅可导入属于本分拣二组人员的班表。若导入包含餐饮员工会触发系统警告", settle: "❌ 无权限 (仅能查看组内分摊切割总时长)", mobile: "❌ 无权限" },
      { role: "餐饮档口负责人 (商家联营大厨)", view: "👁 对自属餐饮档口师傅 (含炒菜/茶饮/切配) 具备 100% 独立的排班读写与抢单发布权限", import: "⚙ 仅可使用移动H5小工具或导入自属单档口5-8名大厨的精简周班表", settle: "❌ 无权限", mobile: "⚙ 核心职责。提前一周配妥下周人头工时目标。手机一键扫码审批" },
      { role: "员工手持作业终端 / 骑手/多能工", view: "👁 仅能查看与自账绑定的周考勤、餐饮零售多能工秒级派工支援单。扫码开始、打卡签到", import: "❌ 无权限", settle: "❌ 无权限", mobile: "👁 极简抢单面板。可以查看店大中大促推荐班段并接受交叉借调工单" }
    ]
  },

  topic2: {
    title: "题目2：原型&交互设计 - 联营商家移动端极速排班系统 (内嵌 H5 交互)",
    background: "入驻朴朴前置仓的餐饮商户师傅具有高频流动、作业繁乱特性。结合无PC作业环境的商家痛点，特开发内嵌至朴朴作业App中的移动端排班管理微应用。让档口负责人通过单指点触，完成下一自然周的日度/周度班表配齐，极速响应促销因子。系统通过轻量卡片和精美交互提供卓越的移动用工体验。",
    
    businessMeta: {
      roles: [
        "档口负责人 (Stall Head)：掌握自管档口 (如寿司店、面条摊) 盈亏。负责周五前将师傅班段排满 100% 负荷点，实时收到系统气象建议。",
        "商家师傅成员 (Shop Masters)：专业大厨与操作工，含炒菜、摇茶、煮粥。移动端接收班表，并在营业点通过扫码绑定履约。",
        "门店店长主管 (Store Manager)：掌控前置仓大局。对进度迟缓、餐饮缺岗商家发出飞书催办；在单均人效出现黑洞时启动兜底共享计划。"
      ],
      factors: [
        { name: "🌧 气象大雨大雪环境突变乘数", desc: "遇到大暴雨气象，因外出点餐不便，前置仓热食订单爆发式增长 35%~50%。移动端提示店长/餐饮主管：「未来周三大雨，WFM已针对茶饮/寿司配额自动上调 1.45 倍建议，已自动追加 12h 热备人人工时缺口，请拉人保供！」" },
        { name: "🛍 朴朴周三超级半价日 / 立秋第一杯奶茶大促", desc: "朴朴周期性电商大促。奶茶单量高达平日常态数倍，分拣与摇茶师傅出现重大积压。WFM系统提前在排班表上置入“高负荷”标签，推荐启用兼职工林茶饮全天顶班。" },
        { name: "🧧 法定黄金周 / 节日聚会就餐系数", desc: "节日高毛利美食集单密集。系统自动根据国家假日法案设定全职工 3.0x 工薪预警，并推荐优先调派兼职工以最优化小时总体劳动力折抵账套。" }
      ]
    }
  },

  topic3: {
    title: "题目3：产品方案设计 - 前置仓餐饮/零售‘全劳力共池分拣’排班跨岗适配方案",
    background: "零售物流集单拥有 30 分钟履约波段，而熟食加工则有“出锅 3 分钟内打包配送”的极限 SLA 限制，两类分拣在货架和温区上完全剥夺隔离。在共池模式下，分拣工兼任餐饮与零售双核分拣员，需要进行高频动态切换。如何在一池人员大局下，进行错峰互补排班，在不扩充编制、杜绝人头费黑洞的前提下获得极高履约成功率，本方案打通全盘逻辑，设计了一套极低边界损耗的复合交叉适配产品体系。",
    
    roi: {
      quantitative: [
        { label: "前置仓分拣综合人效 (UPH)", value: "提升 15.5%", desc: "打破“零售闲、餐饮忙”或“零售忙、餐饮闲”的部门墙。闲时零售回填，忙时餐饮突击，综合人效从 45 件/小时上升至 52 件/小时。" },
        { label: "餐饮3分钟口感 SLA 妥投率", value: "98.9% 稳定达标", desc: "由于餐饮波峰时配餐台多能工饱和到位，热食在最佳熟化度内无缝转交骑手，客诉变凉损耗和丢单退单削减 80% 以上。" },
        { label: "劳动力总预算资金损耗 (降本)", value: "缩减 18.2% 现金/周", desc: "门店无需额外花高薪在午高峰（2小时）去市场高价雇佣日结工，全赖前置仓共池内部在零售低谷期的分钟级穿梭来回，榨取多余工时。" }
      ],
      management: [
        { label: "跨域财务分担及结算透明度", value: "分钟级精确切割", desc: "以前跨组劳力借用属于糊涂账。系统通过在备餐台扫第一个码和返回零售点打卡，生成精确到分钟级的劳动分割日志，实现前后台业务单元完美财务分摊。" },
        { label: "精细化多能工激励提升", value: "绩效乘数激发主观主动", desc: "员工获得“复合技能徽章”，在处理高提成、高工艺的餐饮特快单时，享受 1.25 倍单独绩点奖励，大幅降低前置仓一线多能工的流动率和招聘成本。" }
      ]
    },

    userPersonas: [
      { role: "餐饮档口主管 (GS-Manager)", goal: "优先保障午晚高峰熟食 3 分钟分拣出库。保持操作人员对食品工艺 100% 的精准实操。", pain: "餐饮单具有瞬间爆单（Flash Order）属性，极易导致配货集包卡脖，造成极高退款纠纷。" },
      { role: "分拣班长 (Retail Sorting Head)", goal: "保证零售货区全部 30 分钟商品妥投，控制本仓人员总工时耗损不要超过周度预提预算线。", pain: "餐饮单随机插单，频繁抽调其核心分拣骨干去支援奶茶、打包热面，打散了原本合理的零售波次分拣（Batch Picking）大盘，造成零售妥投延迟。" },
      { role: "复合型多能工 (Omni-Sorter)", goal: "期望单量稳当。利用高技能在餐饮特快配送单中挣得更多绩点津贴，不漏打、不错配。", pain: "在物理距离 50 米的前置仓两端无脑奔波极易疲软。不知道系统此时此刻哪个任务更应当绝对优先处理。" }
    ],

    stakeholders: [
      { name: "店总/前置仓主舵店长", power: "最高控制权 (High Power)", focus: "店仓全周期件均履约成本、总体生鲜损耗率、多能工人头编制控制与周留存率。必须确保两端效率不脱钩。" },
      { name: "餐饮联营商家代表", power: "强执行合规者 (High Interest)", focus: "确保自己的面食出锅后能在 180 秒黄金期被送上快提架，如果排班跟不上导致销量下降，将引发联营商退租纠纷。" },
      { name: "总部 WFM 算法工程师组", power: "策略供应层 (Medium Interest)", focus: "预测订单和实际耗用人效数据的重合度偏差，修正大促及常态下的劳动工时最优匹配规划求解器规则模型参数。" }
    ],

    breakdownLogic: [
      {
        step: "1. 30分钟双轨迹预测对齐 (Dual-Track Forecast Matching)",
        desc: "打破传统纯订单预测。AI 引擎生成“零售包裹分拣工作量”与“餐饮档口热食分拣装盒量”的双曲线，以 30 分钟为切片标识。零售波峰（07:00-09:00、17:00-19:00），餐饮波峰（11:30-13:00、17:30-19:00）形成对射和局部重叠，勾勒交叉人力供给策略。"
      },
      {
        step: "2. 物理与技能双合规资格认证 (Dynamic Skill Tagging)",
        desc: "非全部员工皆能去餐饮档口支援。建立 `wfm_employee_skill` 表并配置前置卡控：支援餐饮包装或制作的员工，必须获得餐饮扫码规范 + 食品卫生认证双标签（标记为 GS_PICK_A 等），才能在排班中拉起为餐饮保供志愿人选。"
      },
      {
        step: "3. 混合式背景波涛调度算法 (Cross-Wave Scheduling Algorithm)",
        desc: "以零售常规分拣周班表为“背景流”。一旦中午 11:30 触发餐饮缺口限额阀，算法激活 WFM cross-solving 匹配：自动识别零售负荷低于 65% 且带有餐饮熟练标签的多能工王五，在其朴朴手持端向其推送「餐饮特快保供，支持 120 分钟并获 1.2x 奖励」的精确定向指令。多能工扫备餐盒标签实现物理切割，极低磨损。"
      },
      {
        step: "4. 精密跨岗位异动成本结算机制 (Minute-Level Accounting Split)",
        desc: "员工在 11:30 扫完餐饮配餐码、并在 13:30 完成最后一餐扫码并切换回零售段期间，一共精确停留 120 分钟。系统自动记录此 120 分钟并推送到 wfm_labor_sharing_log 中。这 2 小时的常规及增值基本工资和绩效将从零售中心账套移去餐饮成本中心，作为餐饮店租/绩效的真实折算开销依据，店长在月度看板一目了然。"
      }
    ]
  }
};

export const PRESET_IMPORT_TEMPLATES: {
  name: string;
  desc: string;
  type: 'success' | 'warn' | 'error';
  rows: ExcelRow[];
}[] = [
  {
    name: "标准模板 V2.5 - 一键合规导入样例 (100% 全数写入)",
    desc: "包含4位已经获得双技能认证的前置仓精锐多能工，属域、岗位、工期排法精密，无两段重叠阻断器报警。",
    type: "success",
    rows: [
      { index: 1, storeCode: "PUPU-FZN-001", storeName: "福州鼓楼前置仓", bizSupervisor: "张建国 (分拣主管)", employeeName: "陈全能", employeeType: "全职", jobType: "分拣-零售", date: "2026-06-22", startTime: "07:00", endTime: "12:00", validationStatus: 'pass' },
      { index: 2, storeCode: "PUPU-FZN-001", storeName: "福州鼓楼前置仓", bizSupervisor: "张建国 (分拣主管)", employeeName: "陈全能", employeeType: "全职", jobType: "分拣-零售", date: "2026-06-22", startTime: "14:00", endTime: "18:00", validationStatus: 'pass' },
      { index: 3, storeCode: "PUPU-FZN-001", storeName: "福州鼓楼前置仓", bizSupervisor: "李梅梅 (餐饮主管)", employeeName: "王双轨", employeeType: "稳定兼职", jobType: "分拣-餐饮", date: "2026-06-22", startTime: "10:30", endTime: "13:30", validationStatus: 'pass' },
      { index: 4, storeCode: "PUPU-FZN-001", storeName: "福州鼓楼前置仓", bizSupervisor: "李梅梅 (餐饮主管)", employeeName: "赵复合", employeeType: "兼职", jobType: "分拣-餐饮", date: "2026-06-22", startTime: "17:30", endTime: "20:30", validationStatus: 'pass' },
      { index: 5, storeCode: "PUPU-FZN-001", storeName: "福州鼓楼前置仓", bizSupervisor: "张建国 (分拣主管)", employeeName: "秦快跑", employeeType: "全职", jobType: "配送", date: "2026-06-22", startTime: "08:00", endTime: "12:00", validationStatus: 'pass' }
    ]
  },
  {
    name: "冲突模板 - 劳动法严重超标与时间交叉碰撞 (触发 SUSPEND 拦截)",
    desc: "含多段排班物理时间对穿、兼职工当日严重超限工作时长、以及异仓错放人员档案问题。WFM草稿箱高亮拒发。",
    type: "error",
    rows: [
      { index: 1, storeCode: "PUPU-FZN-001", storeName: "福州鼓楼前置仓", bizSupervisor: "张建国 (分拣主管)", employeeName: "陈全能", employeeType: "全职", jobType: "分拣-零售", date: "2026-06-22", startTime: "07:00", endTime: "12:00", validationStatus: 'pass' },
      { index: 2, storeCode: "PUPU-FZN-001", storeName: "福州鼓楼前置仓", bizSupervisor: "张建国 (分拣主管)", employeeName: "陈全能", employeeType: "全职", jobType: "分拣-零售", date: "2026-06-22", startTime: "10:30", endTime: "15:00", validationStatus: 'error', errorMessage: "【VAL-002 物理班段重叠对穿】陈全能同物理排定上段 (07:00-12:00) 与下段 (10:30-15:00) 存在交集交叉，重叠面积达 90 分钟！请在线微调剔除！" },
      { index: 3, storeCode: "PUPU-FZN-001", storeName: "福州鼓楼前置仓", bizSupervisor: "李梅梅 (餐饮主管)", employeeName: "赵复合", employeeType: "兼职", jobType: "分拣-餐饮", date: "2026-06-22", startTime: "08:00", endTime: "20:00", validationStatus: 'error', errorMessage: "【VAL-003 兼职工单日限额超标】非全日制兼职劳动力赵复合当日累计排班 12.0h，超出非全日制单日最高 8 小时红线约束，不可落库！" },
      { index: 4, storeCode: "PUPU-FZN-002", storeName: "厦门湖里前置仓", bizSupervisor: "李梅梅 (餐饮主管)", employeeName: "错编大厨", employeeType: "稳定兼职", jobType: "分拣-餐饮", date: "2026-06-22", startTime: "11:00", endTime: "14:00", validationStatus: 'error', errorMessage: "【VAL-001 异地仓白名单越权】福州鼓楼仓无权排入 HRM 指向归属为‘厦门湖里仓’的在岗人员错编大厨。" }
    ]
  },
  {
    name: "混合脏数据样例 - 部分通过 + 部分警告 (提示微调或在线一键剔除)",
    desc: "系统执行分流：对合规的前三行自动标记 `SUCCESS`，对后两行格式及班次下班颠倒的异常打入草稿隔离区悬挂。",
    type: "warn",
    rows: [
      { index: 1, storeCode: "PUPU-FZN-001", storeName: "福州鼓楼前置仓", bizSupervisor: "张建国 (分拣主管)", employeeName: "陈全能", employeeType: "全职", jobType: "分拣-零售", date: "2026-06-22", startTime: "07:00", endTime: "12:00", validationStatus: 'pass' },
      { index: 2, storeCode: "PUPU-FZN-001", storeName: "福州鼓楼前置仓", bizSupervisor: "张建国 (分拣主管)", employeeName: "陈全能", employeeType: "全职", jobType: "分拣-零售", date: "2026-06-22", startTime: "14:00", endTime: "18:00", validationStatus: 'pass' },
      { index: 3, storeCode: "PUPU-FZN-001", storeName: "福州鼓楼前置仓", bizSupervisor: "李梅梅 (餐饮主管)", employeeName: "牛魔王", employeeType: "兼职", jobType: "分拣-餐饮", date: "2026-06-22", startTime: "09:00", endTime: "10:00", validationStatus: 'pass' },
      { index: 4, storeCode: "PUPU-FZN-001", storeName: "福州鼓楼前置仓", bizSupervisor: "李梅梅 (餐饮主管)", employeeName: "马温", employeeType: "兼职", jobType: "分拣-餐饮", date: "2026-06-22", startTime: "12:00", endTime: "11:30", validationStatus: 'error', errorMessage: "【严重错误：班次起止逆序】下班点 (11:30) 物理上早于上班点 (12:00)，请在线排错置换！" },
      { index: 5, storeCode: "PUPU-FZN-001", storeName: "福州鼓楼前置仓", bizSupervisor: "张建国 (分拣主管)", employeeName: "无认证工", employeeType: "兼职", jobType: "未知非法岗位", date: "2026-06-22", startTime: "08:00", endTime: "12:00", validationStatus: 'error', errorMessage: "【VAL-005 非法准入指派】员工无认证工在 HRM 中未通过 GS/RT 任何分拣技能认证标签。无权排该未知岗位！" }
    ]
  }
];

// TOPIC 2: H5 MOBILE SCHEDULING SEED DATA
export const MOBILE_MOCK_STAFF: StaffShift[] = [
  {
    id: "fb-01",
    employeeName: "庄铁板 (主厨)",
    employeeType: "全职",
    jobType: "炒菜",
    timeSlots: [{ startTime: "09:30", endTime: "13:30" }, { startTime: "16:30", endTime: "20:30" }],
    satisfaction: 95
  },
  {
    id: "fb-02",
    employeeName: "刘茶饮 (调饮师傅)",
    employeeType: "稳定兼职",
    jobType: "奶茶",
    timeSlots: [{ startTime: "11:00", endTime: "14:00" }, { startTime: "17:00", endTime: "21:00" }],
    satisfaction: 88
  },
  {
    id: "fb-03",
    employeeName: "王大勺 (掌炉大厨)",
    employeeType: "全职",
    jobType: "炒菜",
    timeSlots: [{ startTime: "10:00", endTime: "14:00" }],
    satisfaction: 92
  },
  {
    id: "fb-04",
    employeeName: "林拼调 (复合手)",
    employeeType: "兼职",
    jobType: "奶茶",
    timeSlots: [{ startTime: "17:30", endTime: "21:30" }],
    satisfaction: 70
  },
  {
    id: "fb-05",
    employeeName: "林茶饮 (兼职)",
    employeeType: "兼职",
    jobType: "洗菜",
    timeSlots: [], // 待排
    satisfaction: 85
  }
];

export const MOCK_STALL_STATUS: StallInfo[] = [
  { id: "s-01", name: "中式铁板炒菜档口", supervisor: "老庄主管", staffCount: 3, scheduledHours: 16, requiredHours: 16, status: "completed" },
  { id: "s-02", name: "茶饮波气冷食档口", supervisor: "林茶茶", staffCount: 2, scheduledHours: 7, requiredHours: 12, status: "pending" },
  { id: "s-03", name: "极上大容寿司档口", supervisor: "吉野馆长", staffCount: 1, scheduledHours: 0, requiredHours: 8, status: "overdue" },
];

export const MOCK_WEATHER_FACTORS: WeatherFactor[] = [
  { date: "周一 (06/22)", type: "晴", impactText: "炎热气象，下午茶冰激凌及冷饮点单负荷预估拉升 25%。", capacityMultiplier: 1.15 },
  { date: "周二 (06/23)", type: "雨", impactText: "大范围降水雨具，全店线上餐饮总履配量拉至 1.25x。档口负责人注意追加小时数！", capacityMultiplier: 1.25 },
  { date: "周三 (06/24)", type: "大雨", promotionName: "周三半价囤货日", isHoliday: false, impactText: "特大暴雨 ⛈ + 朴朴每周三超级立折叠加！餐饮熟食狂欢单暴涨 55%。餐饮分拣手必须满编出战！", capacityMultiplier: 1.55 },
  { date: "周四 (06/25)", type: "晴", impactText: "常规多云气象。档口排班遵循 1.0 的标准工时分配套路即可。", capacityMultiplier: 1.0 },
  { date: "周五 (06/26)", type: "晴", promotionName: "周末前夜狂欢节", impactText: "周末首轮需求爆发期。熟食晚餐外包订单飙升。推荐将庄师傅排班线后延半个钟点。", capacityMultiplier: 1.3 },
  { date: "周六 (06/27)", type: "晴", isHoliday: true, impactText: "周末度假热潮。奶茶及轻食大负荷周期。正午及晚间双峰不绝，餐组全备战 1.4x 推荐工时。", capacityMultiplier: 1.4 },
  { date: "周日 (06/28)", type: "晴", isHoliday: true, impactText: "前置仓大融合大决战日。双峰（零售及饭点餐饮）出现物理碰撞合并。分拣支援人手极度吃紧。", capacityMultiplier: 1.45 }
];

// CURVE DATA FOR RETAIL vs F&B
export const PEAK_HOURS_DATA = [
  { hour: "06:00", retail: 10, catering: 0, desc: "仓门开启准备" },
  { hour: "07:00", retail: 45, catering: 0, desc: "零售晨间购菜小高潮" },
  { hour: "08:00", retail: 75, catering: 5, desc: "零售晨间高峰" },
  { hour: "09:00", retail: 60, catering: 15, desc: "零售渐缓，餐饮早餐备餐" },
  { hour: "10:00", retail: 40, catering: 35, desc: "餐饮熟食订单开启" },
  { hour: "11:00", retail: 35, catering: 85, desc: "【餐饮午餐极限制爆发】" },
  { hour: "12:00", retail: 30, catering: 95, desc: "餐饮午餐配送极限，熟食爆单" },
  { hour: "13:00", retail: 25, catering: 55, desc: "午餐余波" },
  { hour: "14:00", retail: 30, catering: 25, desc: "下午低谷期" },
  { hour: "15:00", retail: 45, catering: 45, desc: "零售下午补单 + 奶茶下午茶波峰" },
  { hour: "16:00", retail: 55, catering: 60, desc: "奶茶茶饮余热" },
  { hour: "17:00", retail: 85, catering: 75, desc: "【零售晚高峰 + 餐饮晚饭双峰交汇准备】" },
  { hour: "18:00", retail: 95, catering: 90, desc: "【全前置仓大决战：餐饮与零售超级爆单重叠】" },
  { hour: "19:00", retail: 80, catering: 80, desc: "双高峰延续" },
  { hour: "20:00", retail: 50, catering: 45, desc: "夜间零售补货，餐饮夜宵开启" },
  { hour: "21:00", retail: 35, catering: 30, desc: "夜宵，分拣收尾" },
  { hour: "22:00", retail: 15, catering: 10, desc: "仓尾清点，准备关店" }
];
