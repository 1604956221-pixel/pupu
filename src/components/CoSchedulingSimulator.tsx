/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { PEAK_HOURS_DATA } from '../data/prd_data';
import { 
  TrendingUp, Users, Activity, HelpCircle, ArrowRight,
  TrendingDown, CheckCircle2, AlertTriangle, Sparkles, RefreshCw, BarChart2, Info
} from 'lucide-react';

interface Sorter {
  id: string;
  name: string;
  type: '全职' | '稳定兼职' | '兼职';
  retailUph: number; // 零售分拣件数/小时
  cateringUph: number; // 餐饮分拣件数/小时
  preferred: 'retail' | 'catering' | 'omni';
  currentAssignment: 'retail' | 'catering' | 'standby';
}

const DEFAULT_SORTERS: Sorter[] = [
  { id: "e-01", name: "张全能", type: "全职", retailUph: 65, cateringUph: 60, preferred: 'omni', currentAssignment: 'retail' },
  { id: "e-02", name: "李双轨", type: "稳定兼职", retailUph: 55, cateringUph: 50, preferred: 'omni', currentAssignment: 'retail' },
  { id: "e-03", name: "王电商", type: "全职", retailUph: 75, cateringUph: 20, preferred: 'retail', currentAssignment: 'retail' },
  { id: "e-04", name: "熟食刘", type: "兼职", retailUph: 30, cateringUph: 70, preferred: 'catering', currentAssignment: 'catering' },
  { id: "e-05", name: "赵小时", type: "兼职", retailUph: 45, cateringUph: 35, preferred: 'retail', currentAssignment: 'standby' }
];

export default function CoSchedulingSimulator() {
  const [sorters, setSorters] = useState<Sorter[]>(DEFAULT_SORTERS);
  const [activeHourIndex, setActiveHourIndex] = useState(6); // 11:00 Meal Peak
  const [solving, setSolving] = useState(false);
  const [isOptimized, setIsOptimized] = useState(false);

  // Dynamic calculations based on sorter assignments
  const activeHourInfo = PEAK_HOURS_DATA[activeHourIndex];
  
  // Calculate resources currently assigned
  const cateringWorkers = sorters.filter(s => s.currentAssignment === 'catering');
  const retailWorkers = sorters.filter(s => s.currentAssignment === 'retail');
  const standbyWorkers = sorters.filter(s => s.currentAssignment === 'standby');

  // Multipliers & capacities
  const totalCateringCapacity = cateringWorkers.reduce((acc, s) => acc + s.cateringUph, 0);
  const totalRetailCapacity = retailWorkers.reduce((acc, s) => acc + s.retailUph, 0);

  // Target demands
  // Let's normalize activeHourInfo (scale values for calculations)
  const retailDemand = Math.floor(activeHourInfo.retail * 1.5);
  const cateringDemand = Math.floor(activeHourInfo.catering * 1.2);

  // Metrics
  // SLA = cateringDemand / totalCateringCapacity (target: < 180s)
  let fbSla = 0;
  if (cateringDemand === 0) {
    fbSla = 45; // baseline packaging delay
  } else if (totalCateringCapacity === 0) {
    fbSla = 999;
  } else {
    fbSla = Math.floor((cateringDemand / totalCateringCapacity) * 320);
  }

  // Retail backlog = max(0, retailDemand - totalRetailCapacity) / retailDemand
  let retailBacklogRate = 0;
  if (retailDemand > 0) {
    retailBacklogRate = Math.max(0, Math.floor(((retailDemand - totalRetailCapacity) / retailDemand) * 100));
  }

  let laborUtilization = 0;
  const activeForce = sorters.filter(s => s.currentAssignment !== 'standby').length;
  if (activeForce > 0) {
    const totalPotential = sorters.reduce((acc, s) => acc + Math.max(s.retailUph, s.cateringUph), 0);
    const totalCurrentOutput = totalCateringCapacity + totalRetailCapacity;
    laborUtilization = Math.min(100, Math.floor((totalCurrentOutput / totalPotential) * 100));
  }

  const handleToggleWorkerAssignment = (sorterId: string, nextJob: 'retail' | 'catering' | 'standby') => {
    setIsOptimized(false);
    setSorters(prev => prev.map(s => {
      if (s.id === sorterId) {
        return { ...s, currentAssignment: nextJob };
      }
      return s;
    }));
  };

  const handleRunOptimizer = () => {
    setSolving(true);
    setIsOptimized(false);
    
    setTimeout(() => {
      // Optimizing algorithm logic:
      // Allocate catering experts first to satisfy cateringPeaks, then fill remainder to retail.
      // Sorter D (F&B Specialist) -> catering
      // Sorter A, B (Omni-capable) -> catering during peak, else retail
      // Sorter C (Retail specialist) -> retail
      // Sorter E (Part-timer) -> retail/catering to fill gap
      setSorters(prev => {
        return prev.map(s => {
          if (activeHourInfo.hour === "11:00" || activeHourInfo.hour === "12:00" || activeHourInfo.hour === "17:00" || activeHourInfo.hour === "18:00" || activeHourInfo.hour === "19:00") {
            // Meal time peak
            if (s.id === "e-04" || s.id === "e-01" || s.id === "e-02") {
              return { ...s, currentAssignment: 'catering' };
            }
            return { ...s, currentAssignment: 'retail' };
          } else {
            // Normal retail peaks
            if (s.id === "e-04") {
              return { ...s, currentAssignment: 'catering' };
            }
            return { ...s, currentAssignment: 'retail' };
          }
        });
      });
      setSolving(false);
      setIsOptimized(true);
    }, 1200);
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 space-y-6" id="co-scheduling-simulator-root">
      
      {/* Description */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-5">
        <div>
          <span className="text-xs font-semibold px-2.5 py-1 bg-indigo-50 text-indigo-700 border border-indigo-200 rounded-md">算法与沙盒模拟器</span>
          <h2 className="text-xl font-bold text-slate-800 mt-2">🧠 餐饮与零售分拣‘共池调度’人效沙盒</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            朴朴一池双线策略：零售30分钟集件与熟食极限制3分钟派件错峰互补，实现劳动力费用最大利用效率。
          </p>
        </div>

        <button
          id="btn-run-optimizer"
          onClick={handleRunOptimizer}
          disabled={solving}
          className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg transition-all shadow-sm shrink-0 disabled:opacity-50 active:scale-98"
        >
          {solving ? (
            <>
              <RefreshCw className="w-4 h-4 animate-spin" />
              智能配平算法求解中...
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4 text-amber-300" />
              一键执行 WFM 交叉优化配置
            </>
          )}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* SVG Curve Chart (7 cols) */}
        <div className="lg:col-span-7 bg-slate-950 p-5 rounded-2xl border border-slate-850 space-y-4">
          <div className="flex justify-between items-center border-b border-slate-850 pb-2">
            <h4 className="text-xs font-mono text-slate-400 font-bold uppercase tracking-wider">
              鼓楼仓餐饮熟食 (F&B) 与零售订单 24h 峰值曲线对照
            </h4>
            <span className="text-[10px] bg-slate-800 text-indigo-300 text-center font-mono px-2 py-0.5 rounded">波峰错配率 42%</span>
          </div>

          {/* SVG canvas graph */}
          <div className="relative h-64 w-full" id="svg-chart-container">
            <svg viewBox="0 0 600 240" className="w-full h-full text-slate-600 leading-none">
              {/* Grid lines */}
              <line x1="40" y1="20" x2="580" y2="20" stroke="#1e293b" strokeDasharray="3,3" />
              <line x1="40" y1="70" x2="580" y2="70" stroke="#1e293b" strokeDasharray="3,3" />
              <line x1="40" y1="120" x2="580" y2="120" stroke="#1e293b" strokeDasharray="3,3" />
              <line x1="40" y1="170" x2="580" y2="170" stroke="#1e293b" strokeDasharray="3,3" />
              <line x1="40" y1="210" x2="580" y2="210" stroke="#334155" />

              {/* Y Axis labels */}
              <text x="30" y="24" className="text-[8px] font-mono fill-slate-500 text-right">100%</text>
              <text x="30" y="124" className="text-[8px] font-mono fill-slate-500 text-right">50%</text>
              <text x="30" y="214" className="text-[8px] font-mono fill-slate-500 text-right">0%</text>

              {/* Render lines */}
              {/* Retail curve (Emerald) */}
              <path
                d={PEAK_HOURS_DATA.reduce((acc, d, idx) => {
                  const x = 40 + idx * 31.8;
                  const y = 210 - (d.retail / 100) * 180;
                  return acc + `${idx === 0 ? 'M' : 'L'} ${x} ${y}`;
                }, "")}
                fill="none"
                stroke="#10b981"
                strokeWidth="2.5"
                className="transition-all duration-300"
              />

              {/* Catering curve (Orange/Indigo) */}
              <path
                d={PEAK_HOURS_DATA.reduce((acc, d, idx) => {
                  const x = 40 + idx * 31.8;
                  const y = 210 - (d.catering / 100) * 180;
                  return acc + `${idx === 0 ? 'M' : 'L'} ${x} ${y}`;
                }, "")}
                fill="none"
                stroke="#6366f1"
                strokeWidth="2.5"
                className="transition-all duration-300"
              />

              {/* Interactive nodes */}
              {PEAK_HOURS_DATA.map((d, idx) => {
                const x = 40 + idx * 31.8;
                const retailY = 210 - (d.retail / 100) * 180;
                const cateringY = 210 - (d.catering / 100) * 180;
                const isSelected = activeHourIndex === idx;

                return (
                  <g key={idx} className="cursor-pointer group" onClick={() => setActiveHourIndex(idx)}>
                    <line x1={x} y1="20" x2={x} y2="210" stroke={isSelected ? "#4f46e5" : "transparent"} strokeWidth={isSelected ? "1.5" : "1"} className="group-hover:stroke-slate-800" />
                    
                    <circle cx={x} cy={retailY} r={isSelected ? "5" : "3"} fill="#10b981" className="transition-all" />
                    <circle cx={x} cy={cateringY} r={isSelected ? "5" : "3"} fill="#6366f1" className="transition-all" />
                    
                    {/* Time labels below */}
                    {idx % 2 === 0 && (
                      <text x={x} y="228" className={`text-[8.5px] font-mono text-center fill-slate-400 ${isSelected ? 'fill-white font-bold' : ''}`} textAnchor="middle">
                        {d.hour.slice(0, 5)}
                      </text>
                    )}
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Legend and Active Selected point detail */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 pt-3 border-t border-slate-900/60 text-xs">
            
            <div className="md:col-span-5 flex flex-wrap gap-4 items-center">
              <span className="flex items-center gap-1.5 text-emerald-400">
                <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full"></span>
                零售集单分拣波 (30分钟级)
              </span>
              <span className="flex items-center gap-1.5 text-indigo-400">
                <span className="w-2.5 h-2.5 bg-indigo-550 rounded-full"></span>
                餐饮极时分拣波 (3分钟级)
              </span>
            </div>

            <div className="md:col-span-7 bg-slate-900 p-2.5 rounded-lg border border-slate-800 flex justify-between items-center text-[10.5px]">
              <div>
                <span className="text-slate-450">当前选中时点:</span>
                <span className="text-white font-bold font-mono ml-1.5 text-xs">{activeHourInfo.hour}</span>
                <span className="text-[9px] bg-slate-800 text-indigo-300 px-1 rounded ml-2">{activeHourInfo.desc}</span>
              </div>
              <div className="flex gap-2">
                <span className="text-emerald-400 font-mono">零售指指: {activeHourInfo.retail}%</span>
                <span className="text-indigo-400 font-mono">餐饮指指: {activeHourInfo.catering}%</span>
              </div>
            </div>

          </div>

        </div>

        {/* Dynamic Sandbox Simulator (5 cols) */}
        <div className="lg:col-span-5 bg-slate-50 border border-slate-150 rounded-2xl p-5 space-y-4">
          <div className="border-b border-slate-200 pb-3">
            <h4 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
              <Activity className="w-4 h-4 text-indigo-600" />
              分拣人员实时调配沙箱
            </h4>
            <p className="text-[11px] text-slate-500 mt-0.5">请切换分拣员去处，系统会在下方实时重算餐饮SLA与积压率：</p>
          </div>

          {/* Sorter Sandbox Cards */}
          <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
            {sorters.map((s) => (
              <div key={s.id} className="bg-white p-2.5 rounded-xl border border-slate-200 flex justify-between items-center text-xs shadow-xs hover:border-slate-300 transition-all">
                <div>
                  <div className="font-bold text-slate-800 flex items-center gap-1">
                    {s.name}
                    <span className="text-[8px] bg-slate-100 text-slate-550 px-1 rounded">{s.type}</span>
                  </div>
                  <div className="text-[10px] text-slate-400 mt-0.5 flex gap-2">
                    <span className="text-emerald-600">零售 UPH: {s.retailUph}</span>
                    <span className="text-indigo-600">餐饮 UPH: {s.cateringUph}</span>
                  </div>
                </div>

                {/* Assignment Controls */}
                <div className="flex items-center bg-slate-100 p-0.5 rounded-lg border border-slate-150 text-[10px]">
                  <button
                    id={`btn-asg-retail-${s.id}`}
                    onClick={() => handleToggleWorkerAssignment(s.id, 'retail')}
                    className={`px-1.5 py-1 rounded-md transition-all font-semibold ${
                      s.currentAssignment === 'retail' 
                        ? 'bg-emerald-600 text-white shadow-xs' 
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    零售仓
                  </button>
                  <button
                    id={`btn-asg-catering-${s.id}`}
                    onClick={() => handleToggleWorkerAssignment(s.id, 'catering')}
                    className={`px-1.5 py-1 rounded-md transition-all font-semibold ${
                      s.currentAssignment === 'catering' 
                        ? 'bg-indigo-600 text-white shadow-xs' 
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    餐饮线
                  </button>
                  <button
                    id={`btn-asg-standby-${s.id}`}
                    onClick={() => handleToggleWorkerAssignment(s.id, 'standby')}
                    className={`px-1.5 py-1 rounded-md transition-all font-semibold ${
                      s.currentAssignment === 'standby' 
                        ? 'bg-slate-700 text-white shadow-xs' 
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    放空
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Compute outcomes metrics */}
          <div className="bg-slate-900 text-slate-100 p-4 rounded-xl border border-slate-800 space-y-4">
            
            <div className="flex justify-between items-baseline">
              <span className="text-xs text-slate-400 uppercase tracking-wider font-bold">排程时效及妥投模拟结果</span>
              {isOptimized && (
                <span className="text-[9px] bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded font-bold animate-bounce flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                  已达WFM黄金配比
                </span>
              )}
            </div>

            <div className="grid grid-cols-3 gap-2">
              
              <div className="bg-slate-850 p-2.5 rounded-lg border border-slate-800 text-center space-y-0.5">
                <div className="text-[9px] text-slate-500 font-bold uppercase">餐饮交接 SLA</div>
                <div className={`text-sm font-bold font-mono ${fbSla <= 180 ? 'text-emerald-400' : 'text-rose-500'}`}>
                  {fbSla === 999 ? '🔴 超时崩盘' : `${fbSla} 秒`}
                </div>
                <div className="text-[8px] text-slate-400 leading-none">
                  {fbSla <= 180 ? '超速妥投' : '熟食发冷 complaint风险'}
                </div>
              </div>

              <div className="bg-slate-850 p-2.5 rounded-lg border border-slate-800 text-center space-y-0.5">
                <div className="text-[9px] text-slate-500 font-bold uppercase">零售积压率</div>
                <div className={`text-sm font-bold font-mono ${retailBacklogRate <= 5 ? 'text-emerald-400' : 'text-amber-400'}`}>
                  {retailBacklogRate}%
                </div>
                <div className="text-[8px] text-slate-400 leading-none">
                  {retailBacklogRate <= 5 ? '波澜无阻' : '订单集单爆仓延误'}
                </div>
              </div>

              <div className="bg-slate-850 p-2.5 rounded-lg border border-slate-800 text-center space-y-0.5">
                <div className="text-[9px] text-slate-500 font-bold uppercase">算力溢价率</div>
                <div className="text-xs font-bold font-mono text-indigo-400">
                  {laborUtilization}%
                </div>
                <div className="text-[8px] text-slate-400 leading-none">
                  闲置漏损指数
                </div>
              </div>

            </div>

            <div className="text-[10px] text-slate-400 bg-slate-850 p-2.5 rounded border border-slate-800/80 leading-relaxed">
              <Info className="w-3.5 h-3.5 text-sky-400 inline shrink-0 mr-1.5 align-middle" />
              <span>
                {fbSla > 180 && '⚠️ 当前餐饮件分拣人手过少、导致熟食热菜无法在 3 分钟内提取完成！'}
                {retailBacklogRate > 10 && '⚠️ 零售池极度超载负荷！请从餐饮抽调一些多能工，否则常规包裹将大面积延期。'}
                {fbSla <= 180 && retailBacklogRate <= 5 && '✅ 当前配比堪称完美！完美解决了前置仓在餐期时刻的餐饮闪电发货与零售有续清单冲突！'}
              </span>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
}
