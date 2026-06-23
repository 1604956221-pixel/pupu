/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { COMPREHENSIVE_PRD } from '../data/prd_data';
import { 
  FileText, ArrowRight, ShieldCheck, HelpCircle, 
  Layers, Users, TrendingUp, AlertCircle, ShoppingBag, Utensils, CheckCircle2 
} from 'lucide-react';

export default function PRDReader() {
  const [activeTab, setActiveTab] = useState<'topic1' | 'topic2' | 'topic3' | 'context'>('context');

  return (
    <div className="bg-white rounded-xl border border-slate-100 shadow-sm overflow-hidden" id="prd-reader-root">
      {/* Tab Header */}
      <div className="bg-slate-50 border-b border-slate-100 p-2 flex flex-wrap gap-1">
        <button
          id="btn-tab-context"
          onClick={() => setActiveTab('context')}
          className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg transition-all ${
            activeTab === 'context' 
              ? 'bg-emerald-600 text-white shadow-sm' 
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
          }`}
        >
          <Utensils className="w-4 h-4" />
          项目背景观 (Pupu Background)
        </button>
        <button
          id="btn-tab-topic1"
          onClick={() => setActiveTab('topic1')}
          className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg transition-all ${
            activeTab === 'topic1' 
              ? 'bg-emerald-600 text-white shadow-sm' 
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
          }`}
        >
          <Layers className="w-4 h-4" />
          题目1: 班表导入逻辑 PRD
        </button>
        <button
          id="btn-tab-topic2"
          onClick={() => setActiveTab('topic2')}
          className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg transition-all ${
            activeTab === 'topic2' 
              ? 'bg-emerald-600 text-white shadow-sm' 
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
          }`}
        >
          <Users className="w-4 h-4" />
          题目2: 移动端排班原型 PRD
        </button>
        <button
          id="btn-tab-topic3"
          onClick={() => setActiveTab('topic3')}
          className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg transition-all ${
            activeTab === 'topic3' 
              ? 'bg-emerald-600 text-white shadow-sm' 
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
          }`}
        >
          <TrendingUp className="w-4 h-4" />
          题目3: 共池分拣排班 PRD
        </button>
      </div>

      {/* Content Area */}
      <div className="p-6">
        {activeTab === 'context' && (
          <div className="space-y-6">
            <div className="border-l-4 border-emerald-500 pl-4 py-1">
              <h3 className="text-xl font-semibold text-slate-800">朴朴超市即时餐饮+零售智能排班平台</h3>
              <p className="text-sm text-slate-500 mt-0.5">版本号: {COMPREHENSIVE_PRD.version} | 首席架构师 & B端产品经理视角</p>
            </div>
            
            <p className="text-slate-600 leading-relaxed text-sm">
              {COMPREHENSIVE_PRD.pupuContext.description}
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-100" id="card-context-t1">
                <div className="text-emerald-700 font-medium text-sm mb-1 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                  班表一键批量导入 (Topic 1)
                </div>
                <p className="text-xs text-slate-500 leading-relaxed">
                  克服零散碎班次录入繁杂的难题，结合门店、工号及作业工时规则进行三段式强校和物理级去重冲突提示。
                </p>
              </div>

              <div className="bg-slate-50 p-4 rounded-xl border border-slate-100" id="card-context-t2">
                <div className="text-emerald-700 font-medium text-sm mb-1 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                  联营熟食移动排班 (Topic 2)
                </div>
                <p className="text-xs text-slate-500 leading-relaxed">
                  特为档口小商户设计的移动端H5排班器。融合了促销狂欢、天气突变对排班系数的智能化干预和门店店长的秒级催办机制。
                </p>
              </div>

              <div className="bg-slate-50 p-4 rounded-xl border border-slate-100" id="card-context-t3">
                <div className="text-emerald-700 font-medium text-sm mb-1 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                  分拣劳资共池策略 (Topic 3)
                </div>
                <p className="text-xs text-slate-500 leading-relaxed">
                  设计核心餐饮与零售“错峰流换”一池多用数学方案。针对高峰时效差大、绩效差异、岗位变幻等制定高精度排班和调配路径。
                </p>
              </div>
            </div>

            <div className="bg-blue-50/50 p-4 rounded-xl border border-blue-100 text-xs text-slate-600 space-y-2 leading-relaxed" id="pupu-core-standards">
              <h4 className="font-semibold text-slate-800 text-sm flex items-center gap-1">
                <ShieldCheck className="w-4 h-4 text-blue-600" />
                朴朴超市即时履约 WFM 黄金铁律
              </h4>
              <p>1. <strong>时效重于泰山</strong>：零售保障30分钟、餐饮加热食品坚持3分钟快速交接。排班策略必须绝对服从波峰波谷预算。</p>
              <p>2. <strong>合规底线原则</strong>：全职工单日净工时最高11小时、单周最长44小时。兼职工单日最多8小时。多段排班时各段重合必须为0。</p>
            </div>
          </div>
        )}

        {activeTab === 'topic1' && (
          <div className="space-y-6">
            <div className="border-l-4 border-emerald-500 pl-4 py-1">
              <h3 className="text-lg font-semibold text-slate-800">{COMPREHENSIVE_PRD.topic1.title}</h3>
              <p className="text-xs text-slate-500">涵盖导入时序交互流、状态流转机模型以及6合一内置规则校验架构</p>
            </div>

            <p className="text-slate-600 text-sm leading-relaxed">{COMPREHENSIVE_PRD.topic1.background}</p>

            {/* SEQUENCE DIAGRAM VISUAL */}
            <div className="bg-slate-950 p-5 rounded-xl border border-slate-800" id="topic1-sequence-diagram">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
                <span className="text-xs font-mono text-emerald-400"># 班表智能上传校验操作时序链路 (Sequence Flow)</span>
                <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-400">B端纯后端逻辑</span>
              </div>
              <div className="space-y-3.5">
                {COMPREHENSIVE_PRD.topic1.sequenceSteps.map((step) => (
                  <div key={step.step} className="flex gap-4 items-start text-xs text-slate-300">
                    <span className="font-mono text-slate-500 pt-0.5">{`[Step ${step.step}]`}</span>
                    <div className="flex-1">
                      <div className="flex items-center gap-1 font-semibold text-slate-200">
                        <span className="text-sky-300">{step.from}</span>
                        <ArrowRight className="w-3" />
                        <span className="text-emerald-300">{step.to}</span>
                      </div>
                      <p className="text-slate-400 text-[11px] mt-0.5">{step.action}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* STATE MACHINE VISUAL */}
            <div className="bg-slate-50 p-5 rounded-xl border border-slate-100" id="topic1-state-machine">
              <h4 className="text-sm font-semibold text-slate-800 mb-3 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                班表文件全生命周期状态流转图 (File State Machine)
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 relative">
                {COMPREHENSIVE_PRD.topic1.stateTransitions.slice(0, 4).map((state, idx) => (
                  <div key={idx} className="bg-white p-3 rounded-lg border border-slate-200/60 shadow-sm text-xs relative">
                    <span className="absolute -top-2.5 -left-1 text-[10px] bg-slate-100 border border-slate-200 rounded-full w-5 h-5 flex items-center justify-center font-mono text-slate-600">{idx + 1}</span>
                    <div className="font-semibold text-slate-800 mb-1 mt-1">{state.state}</div>
                    <p className="text-slate-500 text-[11px] leading-relaxed">{state.desc}</p>
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
                {COMPREHENSIVE_PRD.topic1.stateTransitions.slice(4).map((state, idx) => (
                  <div key={idx} className="bg-white p-3 rounded-lg border border-slate-200/60 shadow-sm text-xs relative">
                    <span className="absolute -top-2.5 -left-1 text-[10px] bg-slate-100 border border-slate-200 rounded-full w-5 h-5 flex items-center justify-center font-mono text-slate-600">{idx + 5}</span>
                    <div className="font-semibold text-slate-800 mb-1 mt-1">{state.state}</div>
                    <p className="text-slate-500 text-[11px] leading-relaxed">{state.desc}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* CORE VALIDATION FLOWCHART */}
            <div className="border border-slate-100 rounded-xl p-4 bg-white" id="topic1-validation-rules">
              <h4 className="text-sm font-semibold text-slate-800 mb-2">后端多级校验引擎逻辑拆解</h4>
              <div className="space-y-3 mt-3">
                {COMPREHENSIVE_PRD.topic1.validationRules.map((rule) => (
                  <div key={rule.code} className="p-3 bg-slate-50 rounded-lg flex items-start gap-3">
                    <span className="font-mono text-xs font-bold text-emerald-600 px-1.5 py-0.5 bg-emerald-50 rounded border border-emerald-200">{rule.code}</span>
                    <div>
                      <div className="text-xs font-semibold text-slate-800">{rule.name}</div>
                      <p className="text-xs text-slate-500 mt-1 leading-relaxed">{rule.rule}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* DATABASE TABLES */}
            {COMPREHENSIVE_PRD.topic1.schemas && (
              <div className="border border-slate-150 rounded-xl p-4 bg-white space-y-4" id="topic1-db-schemas">
                <div className="border-b pb-2">
                  <h4 className="text-sm font-semibold text-slate-800 flex items-center gap-1.5 text-indigo-700">
                    <Layers className="w-4 h-4" />
                    数据字典与物理表结构设计 (Physical Table Schema DB Engine)
                  </h4>
                  <p className="text-slate-500 text-[11px] mt-0.5">PostgreSQL 关系型 OLTP 核心存储与高瞬时状态隔离设计</p>
                </div>
                <div className="space-y-4">
                  {COMPREHENSIVE_PRD.topic1.schemas.map((table, tIdx) => (
                    <div key={tIdx} className="bg-slate-50 p-3 rounded-xl border border-slate-200/60 text-xs">
                      <div className="font-mono font-bold text-slate-800 border-b border-slate-200 pb-1.5 mb-2 flex items-center gap-1.5 text-[11.5px]">
                        <span className="w-1.5 h-3 bg-indigo-500 rounded-full"></span>
                        {table.tableName}
                        <span className="text-[10px] text-slate-400 font-normal">({table.desc})</span>
                      </div>
                      <div className="overflow-x-auto">
                        <table className="w-full text-left font-mono text-[9.5px] text-slate-600">
                          <thead>
                            <tr className="border-b border-slate-200 text-slate-500 uppercase tracking-widest text-[8.5px] font-bold">
                              <th className="py-1 px-1">字段名称</th>
                              <th className="py-1 px-1 w-32">数据类型</th>
                              <th className="py-1 px-1">商业规则 / 完整约束</th>
                            </tr>
                          </thead>
                          <tbody>
                            {table.fields.map((field, fIdx) => (
                              <tr key={fIdx} className="border-b border-slate-200/40 hover:bg-slate-100/30 transition">
                                <td className="py-1 px-1 font-extrabold text-indigo-800">{field.name}</td>
                                <td className="py-1 px-1 text-slate-500">{field.type}</td>
                                <td className="py-1 px-1 text-slate-500 font-sans">{field.rules}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* RBAC MATRIX */}
            {COMPREHENSIVE_PRD.topic1.rbacMatrix && (
              <div className="border border-slate-150 rounded-xl p-4 bg-white space-y-4" id="topic1-rbac">
                <div className="border-b pb-2">
                  <h4 className="text-sm font-semibold text-slate-800 flex items-center gap-1.5 text-emerald-700">
                    <ShieldCheck className="w-4 h-4" />
                    企业级细粒度权限设计矩阵 (RBAC Control Matrix)
                  </h4>
                  <p className="text-slate-500 text-[11px] mt-0.5">控制跨仓调拨以及零售餐饮主管各自导入审批防穿刺红线</p>
                </div>
                <div className="overflow-x-auto border border-slate-150 rounded-lg">
                  <table className="w-full text-xs text-left border-collapse text-slate-600">
                    <thead className="bg-slate-50 text-[9px] text-slate-500 font-bold border-b border-slate-150 uppercase tracking-wider">
                      <tr>
                        <th className="p-2 border-r border-slate-150 w-28">WFM 系统角色</th>
                        <th className="p-2 border-r border-slate-150">大部班表的纵览/查看</th>
                        <th className="p-2 border-r border-slate-150">批量一键导入权限</th>
                        <th className="p-2 border-r border-slate-150">跨岗位分配核算</th>
                        <th className="p-2">移动微控制决策</th>
                      </tr>
                    </thead>
                    <tbody>
                      {COMPREHENSIVE_PRD.topic1.rbacMatrix.map((rbac, rIdx) => (
                        <tr key={rIdx} className="border-b border-slate-150 hover:bg-slate-50/50 transition">
                          <td className="p-2 text-slate-800 font-extrabold bg-slate-50/50 border-r border-slate-150 font-mono text-[10.5px]">{rbac.role}</td>
                          <td className="p-2 border-r border-slate-150 text-[11px] leading-relaxed">{rbac.view}</td>
                          <td className="p-2 border-r border-slate-150 text-[11px] leading-relaxed">{rbac.import}</td>
                          <td className="p-2 border-r border-slate-150 text-[11px] leading-relaxed">{rbac.settle}</td>
                          <td className="p-2 text-[11px] leading-relaxed">{rbac.mobile}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* TROUBLESHOOTING GUIDE */}
            <div className="bg-amber-50/40 p-4 rounded-xl border border-amber-100 text-xs text-slate-700" id="topic1-troubleshooting">
              <h4 className="font-semibold text-slate-800 text-sm mb-2 flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4 text-amber-600" />
                排班系统全链路断点自助排查路径 (Troubleshooting Console Guide)
              </h4>
              <p className="mb-3 text-slate-600">{COMPREHENSIVE_PRD.topic1.troubleshooting.intro}</p>
              <div className="space-y-2">
                {COMPREHENSIVE_PRD.topic1.troubleshooting.steps.map((step, sIdx) => (
                  <div key={sIdx} className="bg-white p-2 rounded border border-amber-100 flex gap-2">
                    <span className="font-semibold text-amber-800">{step.level}:</span>
                    <span className="text-slate-600">{step.query}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'topic2' && (
          <div className="space-y-6">
            <div className="border-l-4 border-emerald-500 pl-4 py-1">
              <h3 className="text-lg font-semibold text-slate-800">{COMPREHENSIVE_PRD.topic2.title}</h3>
              <p className="text-xs text-slate-500">联营档口现场非PC移动无界排班原型方案</p>
            </div>

            <p className="text-slate-600 text-sm leading-relaxed">{COMPREHENSIVE_PRD.topic2.background}</p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-100" id="topic2-roles-layout">
                <h4 className="text-sm font-semibold text-slate-800 mb-2 flex items-center gap-1">
                  <Users className="w-4 h-4 text-emerald-600" />
                  参与角色职责划分 (Responsibility)
                </h4>
                <ul className="space-y-2 mt-2">
                  {COMPREHENSIVE_PRD.topic2.businessMeta.roles.map((item, idx) => (
                    <li key={idx} className="bg-white p-2.5 rounded border border-slate-200/50 text-xs text-slate-600 list-none flex items-start gap-2">
                      <span className="font-bold text-emerald-600 italic">#{idx+1}</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-slate-50 p-4 rounded-xl border border-slate-100" id="topic2-weights-factors">
                <h4 className="text-sm font-semibold text-slate-800 mb-2 flex items-center gap-1">
                  <TrendingUp className="w-4 h-4 text-emerald-600" />
                  外界动态波动与产能算工标识关系 (Dynamic Factors)
                </h4>
                <ul className="space-y-2 mt-2">
                  {COMPREHENSIVE_PRD.topic2.businessMeta.factors.map((factor, idx) => (
                    <li key={idx} className="bg-white p-2.5 rounded border border-slate-200/50 text-xs list-none">
                      <div className="font-semibold text-emerald-800 mb-0.5">{factor.name}</div>
                      <p className="text-slate-500 text-[11px] leading-relaxed">{factor.desc}</p>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="bg-emerald-50/50 p-4 rounded-xl border border-emerald-100 text-xs text-slate-700" id="mobile-ux-guidelines">
              <h4 className="font-semibold text-emerald-800 text-sm mb-1.5 flex items-center gap-1">
                <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                H5移动排班微应用交互核心准则
              </h4>
              <p className="leading-relaxed">
                1. <strong>一指流排程</strong>：在档口快节奏中排日程必须快捷。全屏采用一键批量复制昨日排班排法、轻点时段即刻调整。
                <br />
                2. <strong>智能预警锚</strong>：一旦档口排定的人负荷不匹配或缺空，右上角红色呼吸灯常亮，不影响保存，但在门店主管视角可见。
                <br />
                3. <strong>考勤多维联动</strong>：档口排出的班表一键审核后直接向在岗厨师/师傅发送微信/飞书推送通知，考勤打卡在到店50米内自动识别绑定。
              </p>
            </div>
          </div>
        )}

        {activeTab === 'topic3' && (
          <div className="space-y-6">
            <div className="border-l-4 border-emerald-500 pl-4 py-1">
              <h3 className="text-lg font-semibold text-slate-800">{COMPREHENSIVE_PRD.topic3.title}</h3>
              <p className="text-xs text-slate-500">攻克同一拨员工跨零售与餐饮双核心分拣线弹性调配的最佳理论方案</p>
            </div>

            <p className="text-slate-600 text-sm leading-relaxed">{COMPREHENSIVE_PRD.topic3.background}</p>

            {/* ROI ANALYSIS PANEL */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4" id="topic3-roi-all">
              <div className="border border-slate-100 rounded-xl p-4 bg-emerald-50/35">
                <h4 className="text-xs uppercase font-bold tracking-widest text-emerald-800 mb-3">量化 ROI 物流价值提升率 (Quantitative)</h4>
                <div className="space-y-3">
                  {COMPREHENSIVE_PRD.topic3.roi.quantitative.map((item, idx) => (
                    <div key={idx} className="bg-white p-3 rounded-lg border border-emerald-100 shadow-xs">
                      <div className="flex justify-between items-baseline">
                        <span className="text-xs font-semibold text-slate-700">{item.label}</span>
                        <span className="text-sm font-bold text-emerald-600">{item.value}</span>
                      </div>
                      <p className="text-[10px] text-slate-500 mt-1">{item.desc}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="border border-slate-100 rounded-xl p-4 bg-slate-50/50">
                <h4 className="text-xs uppercase font-bold tracking-widest text-slate-600 mb-3">组织管理价值与赋能 (Qualitative)</h4>
                <div className="space-y-3">
                  {COMPREHENSIVE_PRD.topic3.roi.management.map((item, idx) => (
                    <div key={idx} className="bg-white p-3 rounded-lg border border-slate-200/50 shadow-xs">
                      <div className="flex justify-between items-baseline">
                        <span className="text-xs font-semibold text-slate-700">{item.label}</span>
                        <span className="text-xs font-bold text-emerald-600 px-2 py-0.5 bg-emerald-50 rounded">{item.value}</span>
                      </div>
                      <p className="text-[10px] text-slate-500 mt-1">{item.desc}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* USER PERSONAS & STAKEHOLDERS */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4" id="topic3-personas-stakeholders">
              <div className="md:col-span-2 border border-slate-100 rounded-xl p-4 bg-white">
                <h4 className="text-xs font-bold text-slate-800 mb-3 flex items-center gap-1">
                  <Users className="w-4 h-4 text-emerald-600" />
                  前置仓排班用户群生态画像 (User Personas)
                </h4>
                <div className="space-y-3">
                  {COMPREHENSIVE_PRD.topic3.userPersonas.map((u, ui) => (
                    <div key={ui} className="p-2.5 bg-slate-50 rounded-lg">
                      <div className="flex justify-between items-center">
                        <span className="text-xs font-bold text-slate-800">{u.role}</span>
                        <span className="text-[9px] bg-slate-200 text-slate-600 px-1.5 py-0.5 rounded-full">目标: {u.goal}</span>
                      </div>
                      <p className="text-[10.5px] text-slate-500 mt-1">痛点: <span className="text-rose-700">{u.pain}</span></p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="border border-slate-100 rounded-xl p-4 bg-white">
                <h4 className="text-xs font-bold text-slate-800 mb-3 flex items-center gap-1">
                  <HelpCircle className="w-4 h-4 text-emerald-600" />
                  项目成败干关系分析架 (Stakeholders)
                </h4>
                <div className="space-y-3">
                  {COMPREHENSIVE_PRD.topic3.stakeholders.map((s, si) => (
                    <div key={si} className="text-xs border-b border-slate-100 pb-2.5 last:border-none last:pb-0">
                      <div className="flex justify-between font-semibold">
                        <span className="text-slate-800">{s.name}</span>
                        <span className="text-emerald-700 font-mono text-[10px]">{s.power}</span>
                      </div>
                      <p className="text-[10.5px] text-slate-500 mt-0.5">焦点: {s.focus}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* DECOMPOSITION LOGIC */}
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-100" id="topic3-breakdown">
              <h4 className="text-sm font-semibold text-slate-800 mb-3">系统底层核心需求拆解（混合交叉分拣调度逻辑）</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {COMPREHENSIVE_PRD.topic3.breakdownLogic.map((logic, li) => (
                  <div key={li} className="bg-white p-3 rounded-lg border border-slate-200/50">
                    <div className="text-xs font-bold text-emerald-700 mb-1">{logic.step}</div>
                    <p className="text-xs text-slate-500 leading-relaxed">{logic.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
