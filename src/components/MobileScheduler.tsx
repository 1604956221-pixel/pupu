/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  MOBILE_MOCK_STAFF, MOCK_WEATHER_FACTORS, MOCK_STALL_STATUS 
} from '../data/prd_data';
import { StaffShift, WeatherFactor, StallInfo } from '../types';
import { 
  Phone, Users, Calendar, CloudSun, Send, CheckCircle2,
  AlertTriangle, RefreshCw, Smartphone, Layers, ShieldAlert, Sliders, BellRing, Sparkles, Smile
} from 'lucide-react';

export default function MobileScheduler() {
  const [rolePerspective, setRolePerspective] = useState<'stall' | 'owner'>('stall');
  
  // Stall Head States
  const [activeStallId, setActiveStallId] = useState('s-02'); // Tea Stall
  const [activeDayIdx, setActiveDayIdx] = useState(2); // Wednesday (和大促、暴雨重合)
  const [staffList, setStaffList] = useState<StaffShift[]>(MOBILE_MOCK_STAFF);
  const [stalls, setStalls] = useState<StallInfo[]>(MOCK_STALL_STATUS);

  // Notification overlays
  const [sentUrgeMsg, setSentUrgeMsg] = useState<string | null>(null);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const activeWeather: WeatherFactor = MOCK_WEATHER_FACTORS[activeDayIdx];

  const handleUrge = (stallName: string, supervisor: string) => {
    setSentUrgeMsg(`🔔 【已发送催办飞书+短信通知】\n已向「${stallName}」负责人 [${supervisor}] 发送排班催办指令：\n“系统检测到您的档口下周工时缺缺，请于今日前完成排期以防断货客诉！”`);
    setTimeout(() => {
      setSentUrgeMsg(null);
    }, 4500);

    // Turn stall from overdue to completed or warning
    setStalls(prev => prev.map(s => {
      if (s.name === stallName && s.status === 'overdue') {
        return { ...s, status: 'pending' };
      }
      return s;
    }));
  };

  const handleToggleShiftSelection = (staffId: string, slotIndex: number, action: 'add' | 'remove') => {
    setStaffList(prev => prev.map(staff => {
      if (staff.id === staffId) {
        let updatedTimeSlots = [...staff.timeSlots];
        if (action === 'remove') {
          updatedTimeSlots.splice(slotIndex, 1);
        } else {
          // Add a standard dinner peak hour shift
          updatedTimeSlots.push({ startTime: "17:30", endTime: "20:30" });
        }
        
        // Calculate new hours and satisfaction score
        const totalDuration = updatedTimeSlots.reduce((acc, current) => {
          const [sh, sm] = current.startTime.split(':').map(Number);
          const [eh, em] = current.endTime.split(':').map(Number);
          return acc + ((eh + em/60) - (sh + sm/60));
        }, 0);

        let satisfScore = 90;
        let conflict = false;
        let reason = "";

        if (totalDuration > 8 && staff.employeeType === '兼职') {
          satisfScore = 40;
          conflict = true;
          reason = "【超规】兼职工单日禁止安排超过 8 小时。";
        } else if (totalDuration === 0) {
          satisfScore = 50;
        }

        return {
          ...staff,
          timeSlots: updatedTimeSlots,
          satisfaction: satisfScore,
          isConflict: conflict,
          conflictReason: reason
        };
      }
      return staff;
    }));

    // Update scheduled hours dynamically for active stall
    setStalls(prev => prev.map(s => {
      if (s.id === activeStallId) {
        const addedHours = action === 'add' ? 3 : -3;
        return {
          ...s,
          scheduledHours: Math.max(0, s.scheduledHours + addedHours),
          status: s.scheduledHours + addedHours >= s.requiredHours ? 'completed' : 'pending'
        };
      }
      return s;
    }));
  };

  const handleSaveDraft = () => {
    setSaveSuccess(true);
    setTimeout(() => {
      setSaveSuccess(false);
    }, 3000);
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl space-y-6" id="mobile-emulator-wrapper">
      {/* Container header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div>
          <span className="text-xs font-semibold px-2.5 py-1 bg-amber-950 text-amber-400 border border-amber-900 rounded-md">题目2：双视角移动应用原型</span>
          <h2 className="text-xl font-bold text-white mt-1.5 flex items-center gap-2">
            <Smartphone className="w-5 h-5 text-emerald-400" />
            联营餐饮 H5 掌上终端极速排程器
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            专为前置仓联营外卖档口、煮妇、冲茶师傅定制，支持移动触控、气象降雨预警决策、跨主管秒级催办。
          </p>
        </div>

        {/* Perspective Toggle */}
        <div className="flex bg-slate-800 p-1 rounded-lg border border-slate-700 font-medium text-xs">
          <button
            id="btn-role-stall"
            onClick={() => { setRolePerspective('stall'); setActiveStallId('s-02'); }}
            className={`px-3 py-1.5 rounded-md transition-all ${
              rolePerspective === 'stall' ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            👨‍🍳 档口负责人视角
          </button>
          <button
            id="btn-role-owner"
            onClick={() => setRolePerspective('owner')}
            className={`px-3 py-1.5 rounded-md transition-all ${
              rolePerspective === 'owner' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            🛡️ 门店主管(店长)监督视角
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left Side: Instruction Panel (4 cols) */}
        <div className="lg:col-span-4 space-y-4 text-xs text-slate-300">
          <div className="bg-slate-850 p-4 rounded-xl border border-slate-800/80 space-y-3">
            <h4 className="text-sm font-semibold text-emerald-400 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-amber-400" />
              交互逻辑与业务规则指引
            </h4>

            {rolePerspective === 'stall' ? (
              <div className="space-y-2 text-slate-350 leading-relaxed text-[11px]" id="info-stall-role">
                <p>1. <strong>日历天气锚</strong>：顶部周一至周日选择器。切换到「周三」可触发大雨+半价双重警报，可观测系统如何建议调度弹性工时。</p>
                <p>2. <strong>时数对齐系数</strong>：当前选中 <strong>「茶饮轻食档口」</strong>。要求工时 12 小时。点按厨师大师下方的 <strong className="text-emerald-400">「+ 增排餐期」</strong> 或「移除」调整班次，观察右侧手机内工时进度自动扣减。</p>
                <p>3. <strong>兼职工防断机制</strong>：若给兼职工(如林茶饮)过多餐期导致时长超 8 小时，将亮起红色警报，限制审批发布。</p>
              </div>
            ) : (
              <div className="space-y-2 text-slate-350 leading-relaxed text-[11px]" id="info-owner-role">
                <p>1. <strong>全仓进度监控板</strong>：汇总店内三大档口（炒菜、奶茶、日料）。其中「寿司日料档口」 scheduled 小时数还是 0（未排班超期）。</p>
                <p>2. <strong>一键跨主管催办</strong>：点击寿司档口对应的 <strong className="text-indigo-400">「催办此档」</strong>，观察底层智能中台如何通过呼叫总线向其发送通知、并将履约指标重新预热。</p>
              </div>
            )}
            
            <div className="border-t border-slate-800 pt-3 flex items-center gap-2 text-[10px] text-amber-400/80 leading-normal">
              <ShieldAlert className="w-4 h-4 shrink-0 text-amber-500" />
              <span>联营商家由于共享统一前置仓，其入仓、考勤和排班必须严格绑定到朴朴的主 WFM 考勤基线中。</span>
            </div>
          </div>
        </div>

        {/* Right Side: High Fidelity H5 Mobile Emulator (8 cols, narrow layout) */}
        <div className="lg:col-span-8 flex justify-center">
          
          {/* H5 Phone Body Frame */}
          <div className="w-[365px] h-[720px] bg-slate-950 border-[8px] border-slate-800 rounded-[36px] shadow-2xl relative overflow-hidden flex flex-col font-sans" id="h5-phone-shell">
            
            {/* Phone Notch & Top Status */}
            <div className="absolute top-0 inset-x-0 h-6 bg-slate-950 flex justify-between items-center px-6 text-[10px] text-slate-400 z-50">
              <span className="font-mono font-semibold">09:41</span>
              <div className="w-16 h-3 bg-slate-900 border border-slate-800/80 rounded-full mx-auto flex items-center justify-center text-[8px] tracking-wider text-slate-400">PUPU WFM</div>
              <div className="flex items-center gap-1.5 font-mono">
                <span>5G</span>
                <span className="w-3.5 h-2 border border-slate-500 rounded-xs bg-slate-400"></span>
              </div>
            </div>

            {/* Application Inner Screen */}
            <div className="flex-1 mt-6 flex flex-col bg-slate-900 text-slate-100 overflow-y-auto no-scrollbar pb-16">
              
              {/* App Bar */}
              <div className="bg-slate-850 p-4 border-b border-slate-800 flex items-center justify-between sticky top-0 z-40">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-emerald-950 flex items-center justify-center border border-emerald-800 text-sm">
                    {rolePerspective === 'stall' ? '👨‍🍳' : '🛡️'}
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-white leading-tight">
                      {rolePerspective === 'stall' ? '朴朴联营排班微应用' : '门店主管超级中枢'}
                    </h3>
                    <p className="text-[9px] text-slate-400">鼓楼前置仓2号站</p>
                  </div>
                </div>

                <span className="text-[9px] px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-400 font-mono">H5 内嵌版</span>
              </div>

              {/* PERSPECTIVE : STALL SUPERVISOR (👨‍🍳) */}
              {rolePerspective === 'stall' && (
                <div className="p-3 space-y-4">
                  
                  {/* Select Stall Info Header */}
                  <div className="bg-slate-850 p-3 rounded-xl border border-slate-800 flex items-center justify-between">
                    <div>
                      <div className="text-[10px] text-slate-500 uppercase tracking-wider font-bold">正在编排档口</div>
                      <div className="text-xs font-bold text-white">茶饮轻食档口 (刘茶茶罐)</div>
                    </div>
                    <div className="text-right">
                      {/* Live calculation of metrics */}
                      <span className="text-[10px] text-slate-400">工时合规比: </span>
                      <div className="text-xs font-bold font-mono text-emerald-400">
                        {stalls[1].scheduledHours} / {stalls[1].requiredHours} 小时
                      </div>
                    </div>
                  </div>

                  {/* Week Calendar Picker */}
                  <div className="bg-slate-850 p-2 rounded-xl border border-slate-800/80 space-y-2">
                    <div className="flex justify-between items-center px-1">
                      <span className="text-[10px] text-slate-400 font-semibold flex items-center gap-1">
                        <Calendar className="w-3 h-3 text-emerald-400" />
                        选择目标排班周期 (11:00-21:00)
                      </span>
                      <span className="text-[9px] font-mono text-slate-500">2026/06/22~06/28</span>
                    </div>

                    <div className="grid grid-cols-7 gap-1">
                      {MOCK_WEATHER_FACTORS.map((weather, di) => (
                        <button
                          key={di}
                          id={`btn-day-slot-${di}`}
                          onClick={() => setActiveDayIdx(di)}
                          className={`p-1.5 rounded-lg flex flex-col items-center justify-center transition-all ${
                            activeDayIdx === di 
                              ? 'bg-emerald-600 text-white shadow-md border border-emerald-500' 
                              : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-white'
                          }`}
                        >
                          <span className="text-[8px] font-bold">{weather.date.slice(1, 3)}</span>
                          <span className="text-[10px] font-semibold mt-0.5">{weather.type === '大雨' ? '⛈️' : weather.type === '雨' ? '🌧️' : '☀️'}</span>
                          {weather.promotionName && (
                            <span className="w-1.5 h-1.5 rounded-full bg-rose-500 mt-1"></span>
                          )}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Weather impact decision alert panel */}
                  <div className={`p-3 rounded-xl border leading-relaxed ${activeWeather.capacityMultiplier > 1.3 ? 'bg-amber-950/40 border-amber-800/70' : 'bg-slate-850 border-slate-800'}`}>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-[10px] font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1">
                        <CloudSun className="w-3.5 h-3.5" />
                        外部影响因子动态预报
                      </span>
                      <span className="text-[10px] font-mono font-bold bg-amber-500/20 text-amber-400 px-1 rounded">
                        系数: x{activeWeather.capacityMultiplier}
                      </span>
                    </div>
                    {activeWeather.promotionName && (
                      <span className="inline-block text-[8px] font-bold uppercase tracking-wider bg-red-600 text-white px-1 py-0.2 rounded mb-1 animate-pulse">大促覆盖: {activeWeather.promotionName}</span>
                    )}
                    <p className="text-[10.5px] text-slate-350">{activeWeather.impactText}</p>
                    {activeWeather.capacityMultiplier > 1.3 && (
                      <div className="mt-2 text-[9px] font-bold text-emerald-400 bg-emerald-950/20 border border-emerald-900/40 p-1.5 rounded flex items-center gap-1">
                        <Smile className="w-3 h-3 text-emerald-500 shrink-0" />
                        <span>建议加排 [下午茶-17:30餐点段拼合班]，防患档口断仓！</span>
                      </div>
                    )}
                  </div>

                  {/* Cooking Cooks Shift scheduling rows */}
                  <div className="space-y-2.5">
                    <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider px-1">本档口大师师傅名录 (Staff Schedule)</h4>
                    
                    {staffList.filter(s => s.jobType === '奶茶' || s.jobType === '洗菜').map((staff) => (
                      <div key={staff.id} className="bg-slate-850 p-3 rounded-xl border border-slate-800 space-y-2" id={`staff-row-${staff.id}`}>
                        <div className="flex justify-between items-center">
                          <div>
                            <div className="flex items-center gap-1.5 text-xs font-bold text-white">
                              {staff.employeeName}
                              <span className="text-[8px] font-normal bg-slate-800 text-slate-400 px-1 py-0.2 rounded">{staff.employeeType}</span>
                              <span className="text-[8.5px] font-mono font-bold text-sky-400 px-1 bg-sky-950/40 rounded">{staff.jobType}档</span>
                            </div>
                            <p className="text-[9px] text-slate-500 mt-0.5">工时满意度: {staff.satisfaction}%</p>
                          </div>
                          
                          <button
                            id={`btn-add-shift-${staff.id}`}
                            onClick={() => handleToggleShiftSelection(staff.id, 0, 'add')}
                            className="bg-emerald-600 hover:bg-emerald-700 text-white text-[9px] px-2 py-1 rounded font-bold transition-all shrink-0 active:scale-95"
                          >
                            + 增排餐期
                          </button>
                        </div>

                        {/* Display list of current day's schedule segment */}
                        <div className="space-y-1.5 pt-1 border-t border-slate-800/40">
                          {staff.timeSlots.length === 0 ? (
                            <div className="text-[10px] text-slate-500 italic py-1">本日暂休未排班</div>
                          ) : (
                            <div className="flex flex-wrap gap-1.5">
                              {staff.timeSlots.map((slot, sIdx) => {
                                return (
                                  <div key={sIdx} className="bg-slate-900 border border-slate-800 p-1 px-2 rounded flex items-center justify-between gap-2 text-[10px] font-mono text-slate-300">
                                    <span>{slot.startTime} ~ {slot.endTime}</span>
                                    <button 
                                      id={`btn-remove-shift-slot-${staff.id}-${sIdx}`}
                                      onClick={() => handleToggleShiftSelection(staff.id, sIdx, 'remove')}
                                      className="text-rose-500 hover:text-rose-400 font-bold ml-1 cursor-pointer"
                                    >
                                      ×
                                    </button>
                                  </div>
                                );
                              })}
                            </div>
                          )}

                          {staff.isConflict && (
                            <div className="text-[9.5px] text-rose-500 font-mono bg-rose-950/20 border border-rose-900 p-1 rounded">
                              🚨 {staff.conflictReason}
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Save Draft buttons */}
                  <div className="pt-3 border-t border-slate-800 flex gap-2">
                    <button
                      id="btn-save-stall-draft"
                      onClick={handleSaveDraft}
                      className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs py-2 rounded-lg transition-all text-center"
                    >
                      提交并正式发布
                    </button>
                  </div>

                </div>
              )}

              {/* PERSPECTIVE: STORE MANAGER SUPERVISION (🛡️) */}
              {rolePerspective === 'owner' && (
                <div className="p-3 space-y-4">
                  
                  <div className="bg-slate-850 p-4 rounded-xl border border-slate-800 text-xs">
                    <h4 className="font-bold text-white mb-1 flex items-center gap-1.5">
                      <Sliders className="w-4 h-4 text-indigo-400" />
                      全仓联营商户排班进度一览
                    </h4>
                    <p className="text-[10px] text-slate-400 leading-relaxed">
                      监管门店全量档口，系统于每周三自动催办。若档口在周四 18:00 前未完成下一周排班，系统亮黄/红色警报。
                    </p>
                  </div>

                  <div className="space-y-3">
                    {stalls.map((stall) => {
                      const completedRate = Math.min(100, Math.floor((stall.scheduledHours / stall.requiredHours) * 100));
                      return (
                        <div key={stall.id} className="bg-slate-850 p-3.5 rounded-xl border border-slate-800 space-y-2.5">
                          <div className="flex justify-between items-baseline">
                            <div>
                              <h5 className="text-xs font-bold text-white flex items-center gap-1.5">
                                {stall.name}
                                {completedRate === 100 && (
                                  <span className="text-[8px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-1 rounded">已完成率</span>
                                )}
                              </h5>
                              <p className="text-[9px] text-slate-500">负责人: {stall.supervisor} | 编制人数: {stall.staffCount}人</p>
                            </div>
                            
                            <div className="text-right">
                              <span className="text-xs font-bold font-mono text-white">{stall.scheduledHours}</span>
                              <span className="text-[10px] text-slate-500 font-mono"> / {stall.requiredHours}小时</span>
                            </div>
                          </div>

                          {/* Progress bar */}
                          <div className="space-y-1">
                            <div className="w-full h-1.5 bg-slate-900 rounded-full overflow-hidden">
                              <div 
                                className={`h-full rounded-full transition-all duration-300 ${
                                  completedRate === 100 
                                    ? 'bg-emerald-500' 
                                    : completedRate > 30 
                                    ? 'bg-amber-500 animate-pulse' 
                                    : 'bg-rose-500'
                                }`}
                                style={{ width: `${completedRate}%` }}
                              ></div>
                            </div>
                            
                            <div className="flex justify-between items-center text-[9px]">
                              <span className="text-slate-400">核对工时完配率 {completedRate}%</span>
                              <span className="font-mono text-slate-400">
                                {stall.status === 'completed' && <span className="text-emerald-400">正常合格</span>}
                                {stall.status === 'pending' && <span className="text-amber-400">时间不充</span>}
                                {stall.status === 'overdue' && <span className="text-rose-500 font-bold">迟延报警</span>}
                              </span>
                            </div>
                          </div>

                          {/* Call actions */}
                          {stall.status !== 'completed' && (
                            <div className="pt-2 border-t border-slate-800/40 flex justify-end">
                              <button
                                id={`btn-urge-${stall.id}`}
                                onClick={() => handleUrge(stall.name, stall.supervisor)}
                                className="flex items-center gap-1 bg-indigo-950 hover:bg-indigo-900 text-indigo-300 border border-indigo-900 text-[10px] px-2.5 py-1 rounded font-semibold transition-all active:scale-95"
                              >
                                <BellRing className="w-3 h-3 text-indigo-400" />
                                催办此档口
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>

                </div>
              )}

              {/* Status Alert Overlay if simulated actions are triggered */}
              {sentUrgeMsg && (
                <div className="absolute inset-x-4 bottom-16 bg-slate-950 p-3.5 rounded-xl border border-indigo-800 text-indigo-300 text-[10px] space-y-1 shadow-2xl z-50 animate-bounce">
                  <div className="font-bold flex items-center gap-1.5 text-indigo-200">
                    <Send className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                    <span>微应用智能网关出栈成功</span>
                  </div>
                  <p className="whitespace-pre-line leading-relaxed text-slate-300">{sentUrgeMsg}</p>
                </div>
              )}

              {saveSuccess && (
                <div className="absolute inset-x-4 bottom-16 bg-emerald-950 p-3 rounded-xl border border-emerald-800 text-emerald-400 text-[10px] flex items-center gap-2 shadow-2xl z-50">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>本档最新班表同步成功！已抄报门店系统同步上线发布。</span>
                </div>
              )}

            </div>

            {/* Simulated Phone Home Indicator Bar */}
            <div className="absolute bottom-1 inset-x-0 h-5 bg-slate-950 flex items-center justify-center pointer-events-none">
              <div className="w-32 h-1 bg-slate-700 rounded-full"></div>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
}
