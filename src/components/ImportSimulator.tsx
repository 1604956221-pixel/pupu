/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import { PRESET_IMPORT_TEMPLATES } from '../data/prd_data';
import { ExcelRow, ImportTask } from '../types';
import { 
  Upload, FileWarning, PlayCircle, Library, CheckCircle2, 
  XSquare, RefreshCw, AlertTriangle, HelpCircle, ArrowRight,
  Database, Info, Terminal, Search, Sparkles
} from 'lucide-react';

export default function ImportSimulator() {
  const [activePreset, setActivePreset] = useState<number | null>(null);
  const [importState, setImportState] = useState<'idle' | 'parsing' | 'validating' | 'done'>('idle');
  const [currentTask, setCurrentTask] = useState<ImportTask | null>(null);
  
  // Custom troubleshooting & query state
  const [searchEmployee, setSearchEmployee] = useState('');
  const [aiAuditing, setAiAuditing] = useState(false);
  const [aiAnalysisResult, setAiAnalysisResult] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const startProcessing = (presetIdx: number) => {
    setActivePreset(presetIdx);
    setImportState('parsing');
    setAiAnalysisResult(null);
    
    // Simulate Parsing Phase
    setTimeout(() => {
      setImportState('validating');
      
      // Simulate Validation Phase
      setTimeout(() => {
        const selected = PRESET_IMPORT_TEMPLATES[presetIdx];
        const rowsCount = selected.rows.length;
        const failedCount = selected.rows.filter(r => r.validationStatus === 'error').length;
        const successCount = rowsCount - failedCount;
        
        let finalStatus: ImportTask['status'] = 'completed';
        if (failedCount === rowsCount) {
          finalStatus = 'failed';
        } else if (failedCount > 0) {
          finalStatus = 'partially_completed';
        }

        setCurrentTask({
          id: `TASK-${Math.floor(Math.random() * 900000 + 100000)}`,
          fileName: `${selected.name.split(' - ')[0]}.xlsx`,
          fileSize: `${Math.floor(Math.random() * 20 + 5)} KB`,
          uploadedAt: new Date().toLocaleTimeString(),
          status: finalStatus,
          totalRows: rowsCount,
          successRows: successCount,
          failedRows: failedCount,
          rows: JSON.parse(JSON.stringify(selected.rows)) // deep clone
        });
        setImportState('done');
      }, 1000);
    }, 800);
  };

  const handleCustomFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    const file = e.target.files[0];
    setImportState('parsing');
    setAiAnalysisResult(null);

    setTimeout(() => {
      setImportState('validating');
      setTimeout(() => {
        // Convert to dynamic simulated rows
        const customRows: ExcelRow[] = [
          { index: 1, storeCode: "PUPU-FZN-001", storeName: "福州鼓楼前置仓", bizSupervisor: "张建国 (分拣主管)", employeeName: "欧阳飞", employeeType: "全职", jobType: "分拣-零售", date: "2026-06-22", startTime: "08:00", endTime: "12:00", validationStatus: 'pass' },
          { index: 2, storeCode: "PUPU-FZN-001", storeName: "福州鼓楼前置仓", bizSupervisor: "张建国 (分拣主管)", employeeName: "欧阳飞", employeeType: "全职", jobType: "分拣-零售", date: "2026-06-22", startTime: "13:00", endTime: "17:00", validationStatus: 'pass' },
          { index: 3, storeCode: "PUPU-FZN-001", storeName: "福州鼓楼前置仓", bizSupervisor: "李梅梅 (餐饮主管)", employeeName: "慕容晓晓", employeeType: "兼职", jobType: "分拣-餐饮", date: "2026-06-22", startTime: "11:00", endTime: "09:30", validationStatus: 'error', errorMessage: "【班次时间逆序异常】下班时间 (09:30) 以前早于开始时间 (11:00)，请重审逻辑。" }
        ];

        setCurrentTask({
          id: `TASK-CUSTOM-${Math.floor(Math.random() * 90000 + 10000)}`,
          fileName: file.name,
          fileSize: `${(file.size / 1024).toFixed(1)} KB`,
          uploadedAt: new Date().toLocaleTimeString(),
          status: 'partially_completed',
          totalRows: 3,
          successRows: 2,
          failedRows: 1,
          rows: customRows
        });
        setImportState('done');
      }, 1000);
    }, 800);
  };

  const executeAiAudit = () => {
    if (!currentTask) return;
    setAiAuditing(true);
    
    // Simulate smart backend auditing analysis
    setTimeout(() => {
      const errorRows = currentTask.rows.filter(r => r.validationStatus === 'error');
      let analysisText = "";
      
      if (errorRows.length === 0) {
        analysisText = `💡 经过「双通道WFM智慧规核」，该批次班表整体合规，结论如下：
1. 共有 ${currentTask.totalRows} 张细分排班指令，时间段分布在 07:00 ~ 20:30。
2. 完美避开了「物理碰撞」与「双重段限额冲突」。符合劳动法规及朴朴前置仓分拣、配送综合时效预算。
3. ✅ 建议：即刻批准并正式发布同步，考勤系统将在今夜自动锁定此周度新日程。`;
      } else {
        analysisText = `🚨 异常检测深度剖析（共捕获 ${errorRows.length} 处排班偏轨）：
\n` + errorRows.map((row, idx) => {
          return `${idx + 1}. **第 ${row.index} 行 [${row.employeeName}] - ${row.jobType}**:
   - 报错表现：${row.errorMessage}
   - 手动修复方案：${
     row.errorMessage?.includes("物理重叠") 
       ? "建议将第二段班开始时间推迟至 12:00 以后，或削减首段时长。" 
       : row.errorMessage?.includes("限额超标")
       ? "该名员工为【兼职】，单日工作时长必须强制阻断在 8.0 小时，建议切分给其他分拣工。"
       : row.errorMessage?.includes("异地门店")
       ? "跨仓排班将造成该员于本仓打卡失效。请让相应厦门仓主管在自立终端单独导入，当前将其驳回过滤。"
       : "调整上下班时间前后对应值，使其符合单向时间轴走向。"
   }`;
        }).join('\n\n') + `\n\n🎯 **系统优化综述**：本次多属于“手工编排疏忽”所致。你可以选择下方「剔除异常/并一键导入其余 ${currentTask.successRows} 条合规行」以最快速度完成部分流控！`;
      }
      
      setAiAnalysisResult(analysisText);
      setAiAuditing(false);
    }, 1200);
  };

  const handleApplyPartialImport = () => {
    if (!currentTask) return;
    // Simulate updating task status to fully completed after filtering errors
    setCurrentTask(prev => {
      if (!prev) return null;
      return {
        ...prev,
        status: 'completed',
        successRows: prev.totalRows,
        failedRows: 0,
        rows: prev.rows.map(r => ({ ...r, validationStatus: 'pass', errorMessage: undefined }))
      };
    });
  };

  return (
    <div className="bg-slate-50 border border-slate-100 rounded-2xl p-6 space-y-6" id="import-simulator-root">
      {/* Title */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-semibold px-2.5 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-md">核心模块模拟</span>
          <h2 className="text-xl font-bold text-slate-800 mt-2">📊 班表一键批量导入与三段式校验工作台</h2>
          <p className="text-xs text-slate-500 mt-0.5">支持断点自纠错、多段班碰撞校验，可一键处理脏数据或导入已合规班次。</p>
        </div>

        {/* Custom Upload Button */}
        <div>
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleCustomFileUpload} 
            className="hidden" 
            accept=".csv,.xlsx" 
          />
          <button
            id="btn-upload-custom-file"
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-2 px-3.5 py-2 border border-slate-300 hover:border-slate-400 bg-white hover:bg-slate-100 text-slate-700 text-xs font-semibold rounded-lg transition-all active:scale-98 cursor-pointer"
          >
            <Upload className="w-4 h-4 text-slate-500" />
            上传本地自定义班表 (.xlsx / .csv)
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left column: Pick Presets */}
        <div className="space-y-4 lg:col-span-1">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
            <Library className="w-3.5 h-3.5 text-slate-400" />
            选择测试样本进行模拟校验 (Presets)
          </h3>
          
          <div className="space-y-3">
            {PRESET_IMPORT_TEMPLATES.map((tpl, tIdx) => (
              <button
                key={tIdx}
                id={`btn-preset-tpl-${tIdx}`}
                onClick={() => startProcessing(tIdx)}
                className={`w-full text-left p-4 rounded-xl border transition-all duration-150 active:scale-99 block ${
                  activePreset === tIdx 
                    ? 'bg-emerald-50/70 border-emerald-300 text-emerald-950 font-medium' 
                    : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-bold truncate pr-2">{tpl.name}</span>
                  {tpl.type === 'success' && (
                    <span className="px-1.5 py-0.5 bg-emerald-100 text-emerald-800 text-[9px] font-bold rounded-sm shrink-0">免检合规</span>
                  )}
                  {tpl.type === 'warn' && (
                    <span className="px-1.5 py-0.5 bg-amber-100 text-amber-800 text-[9px] font-bold rounded-sm shrink-0">混有脏项</span>
                  )}
                  {tpl.type === 'error' && (
                    <span className="px-1.5 py-0.5 bg-rose-100 text-rose-800 text-[9px] font-bold rounded-sm shrink-0 font-mono">严重错碰</span>
                  )}
                </div>
                <p className="text-[11px] text-slate-500 leading-normal">{tpl.desc}</p>
                
                <div className="mt-2.5 pt-2 border-t border-slate-100/60 flex items-center gap-1 text-[10px] text-slate-400 font-mono">
                  <span>共 {tpl.rows.length} 班次行</span>
                  <span>•</span>
                  <span>模拟导入校验流程</span>
                </div>
              </button>
            ))}
          </div>

          {/* Core Parser Loading state */}
          {importState !== 'idle' && (
            <div className="bg-slate-900 text-slate-100 p-4 rounded-xl border border-slate-800 space-y-2">
              <div className="flex justify-between items-center text-[11px] font-mono border-b border-slate-800 pb-2 mb-2">
                <span className="flex items-center gap-1.5 text-sky-400 animate-pulse">
                  <Terminal className="w-3.5 h-3.5" />
                  WFM Parsing Thread ID: #{Math.floor(Math.random() * 900 + 100)}
                </span>
                <span className="text-slate-500">SYSTEM STACK</span>
              </div>
              
              <div className="space-y-1.5 font-mono text-[10px]">
                {importState === 'parsing' && (
                  <>
                    <p className="text-slate-400">&gt; Loading raw multi-part binary excel stream...</p>
                    <p className="text-sky-300">&gt; File matched structure: [Pupu_WFM_V2_Standard]</p>
                    <p className="text-slate-400">&gt; Standardizing and creating logical matrices...</p>
                    <div className="flex items-center gap-1 text-slate-500">
                      <RefreshCw className="w-3 animate-spin text-sky-500" />
                      <span>正在解码单元格和数据行类型...</span>
                    </div>
                  </>
                )}

                {importState === 'validating' && (
                  <>
                    <p className="text-emerald-400">&gt; Excel parse finished. Initiating three-stage verification...</p>
                    <p className="text-slate-400">&gt; VAL-001 [Store ID]: Checked.</p>
                    <p className="text-slate-400">&gt; VAL-002 [Roles Validation]: Verified slots.</p>
                    <p className="text-amber-400 animate-pulse">&gt; VAL-003 [Physical Overlap Check]: Resolving cross timeline...</p>
                    <div className="flex items-center gap-1 text-slate-500">
                      <RefreshCw className="w-3 animate-spin text-amber-500" />
                      <span>正在进行多层次行物理排查纠正...</span>
                    </div>
                  </>
                )}

                {importState === 'done' && (
                  <p className="text-emerald-400">&gt; Pipeline check finished. Task schema generated.</p>
                )}
              </div>
            </div>
          )}

          {/* Quick Troubleshooting Tools */}
          {currentTask && (
            <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-3" id="quick-trouble-find">
              <h4 className="text-xs font-bold text-slate-800 flex items-center gap-1">
                <Search className="w-3.5 h-3.5 text-slate-500" />
                班表在职员工一键快查
              </h4>
              <div className="relative">
                <input
                  type="text"
                  placeholder="输入员工姓名查询报错定位..."
                  value={searchEmployee}
                  onChange={(e) => setSearchEmployee(e.target.value)}
                  className="w-full text-xs px-3 py-2 bg-slate-50 border border-slate-250 rounded-lg text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              {searchEmployee && (
                <div className="space-y-1.5 max-h-32 overflow-y-auto pt-1">
                  {currentTask.rows
                    .filter(r => r.employeeName.includes(searchEmployee))
                    .map((r, ri) => (
                      <div key={ri} className="text-[10px] p-2 bg-slate-50 rounded border border-slate-200 flex justify-between items-center">
                        <span className="font-medium text-slate-700">{r.employeeName} ({r.jobType})</span>
                        {r.validationStatus === 'error' ? (
                          <span className="text-rose-600 font-bold">⚠️ 行{r.index}有错</span>
                        ) : (
                          <span className="text-emerald-600">✅ 正常通过</span>
                        )}
                      </div>
                    ))}
                  {currentTask.rows.filter(r => r.employeeName.includes(searchEmployee)).length === 0 && (
                    <div className="text-[10px] text-slate-400 text-center py-2">没有搜寻到具有该名字的排班人员</div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right column: Parse Results View */}
        <div className="lg:col-span-2 space-y-4">
          {!currentTask ? (
            <div className="bg-white rounded-2xl border-2 border-dashed border-slate-200 p-12 text-center space-y-3" id="uploader-placeholder">
              <div className="mx-auto w-12 h-12 rounded-full bg-slate-50 border border-slate-200 flex items-center justify-center">
                <Upload className="w-6 h-6 text-slate-400 animate-bounce" />
              </div>
              <h4 className="text-sm font-semibold text-slate-700">暂无正在校核的班表流数据</h4>
              <p className="text-xs text-slate-400 max-w-sm mx-auto leading-relaxed">
                请先在左侧选择测试数据集（或自主上传外部文件），我们将自动映射成符合朴朴前置仓逻辑的班次验证格式。
              </p>
            </div>
          ) : (
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 space-y-4" id="upload-results-viewer">
              
              {/* Task Stat Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-400 font-mono uppercase bg-slate-100 px-2 py-0.5 rounded text-[10px] font-bold">{currentTask.id}</span>
                    <span className="text-xs text-slate-400">•</span>
                    <span className="text-xs text-slate-600 font-medium truncate">{currentTask.fileName} ({currentTask.fileSize})</span>
                  </div>
                  <h4 className="text-sm font-bold text-slate-800">
                    批次导入结果：
                    {currentTask.status === 'completed' && <span className="text-emerald-600 font-bold">全部合规 (Pass)</span>}
                    {currentTask.status === 'partially_completed' && <span className="text-amber-600 font-bold">部分合规待核 (Partially Pass)</span>}
                    {currentTask.status === 'failed' && <span className="text-rose-600 font-bold">物理严重冲突 (Failed)</span>}
                  </h4>
                </div>
                
                <div className="flex items-center gap-2">
                  <button
                    id="btn-ai-audit-run"
                    onClick={executeAiAudit}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 text-xs font-semibold rounded-lg transition-all"
                  >
                    <Sparkles className="w-3.5 h-3.5 animate-pulse" />
                    AI WFM 智能诊断
                  </button>

                  {currentTask.status === 'partially_completed' && (
                    <button
                      id="btn-apply-partial"
                      onClick={handleApplyPartialImport}
                      className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg transition-all"
                    >
                      剔除错误一键导入余项
                    </button>
                  )}
                </div>
              </div>

              {/* Counts metrics */}
              <div className="grid grid-cols-3 gap-3">
                <div className="bg-slate-50 p-3 rounded-lg border border-slate-100/80 text-center">
                  <div className="text-[10px] uppercase font-bold text-slate-400">总计读取</div>
                  <div className="text-base font-bold text-slate-700">{currentTask.totalRows} 条班次</div>
                </div>
                <div className="bg-emerald-50/50 p-3 rounded-lg border border-emerald-100/85 text-center">
                  <div className="text-[10px] uppercase font-bold text-emerald-800">合规无阻</div>
                  <div className="text-base font-bold text-emerald-700">{currentTask.successRows} 条</div>
                </div>
                <div className={`p-3 rounded-lg border text-center ${currentTask.failedRows > 0 ? 'bg-rose-50 border-rose-100' : 'bg-slate-50 border-slate-100'}`}>
                  <div className={`text-[10px] uppercase font-bold ${currentTask.failedRows > 0 ? 'text-rose-800' : 'text-slate-400'}`}>存在冲突</div>
                  <div className={`text-base font-bold ${currentTask.failedRows > 0 ? 'text-rose-700' : 'text-slate-700'}`}>{currentTask.failedRows} 条</div>
                </div>
              </div>

              {/* Excel Table Visual of Import List */}
              <div className="border border-slate-150 rounded-xl overflow-hidden max-h-80 overflow-y-auto" id="results-table-scroller">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50 text-slate-500 border-b border-slate-150">
                      <th className="p-2.5 font-semibold text-center w-8">行</th>
                      <th className="p-2.5 font-semibold">门店 & 主管</th>
                      <th className="p-2.5 font-semibold">排班员工</th>
                      <th className="p-2.5 font-semibold">分工/日期</th>
                      <th className="p-2.5 font-semibold">排班时长 (整折)</th>
                      <th className="p-2.5 font-semibold">排班自审核状态</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-600">
                    {currentTask.rows.map((row, rIdx) => (
                      <React.Fragment key={rIdx}>
                        <tr className={`hover:bg-slate-50/80 transition-all ${row.validationStatus === 'error' ? 'bg-rose-50/30' : ''}`}>
                          <td className="p-2.5 font-mono text-slate-400 text-center font-bold">{row.index}</td>
                          <td className="p-2.5">
                            <div className="font-semibold text-slate-850">{row.storeName}</div>
                            <div className="text-[10px] text-slate-400">{row.bizSupervisor}</div>
                          </td>
                          <td className="p-2.5">
                            <div className="font-semibold text-slate-800 flex items-center gap-1">
                              {row.employeeName}
                              <span className="text-[9px] px-1 bg-slate-100 text-slate-500 rounded">{row.employeeType}</span>
                            </div>
                          </td>
                          <td className="p-2.5">
                            <div className="text-[11px] font-mono font-semibold text-indigo-700">{row.jobType}</div>
                            <div className="text-[10px] text-slate-400">{row.date}</div>
                          </td>
                          <td className="p-2.5 font-mono">
                            <span className="text-slate-800 font-bold">{row.startTime} ~ {row.endTime}</span>
                          </td>
                          <td className="p-2.5">
                            {row.validationStatus === 'pass' ? (
                              <span className="inline-flex items-center gap-1 text-[10px] bg-emerald-50 text-emerald-800 px-2 py-0.5 rounded-full border border-emerald-200">
                                <CheckCircle2 className="w-3 h-3 text-emerald-500" />
                                正常
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-[10px] bg-rose-50 text-rose-800 px-2 py-0.5 rounded-full border border-rose-200 font-semibold animate-pulse">
                                <AlertTriangle className="w-3 h-3 text-rose-500" />
                                拒绝导入
                              </span>
                            )}
                          </td>
                        </tr>
                        {row.validationStatus === 'error' && (
                          <tr key={`err-${rIdx}`} className="bg-rose-50/40">
                            <td colSpan={6} className="p-3 pl-12 border-t-0 text-[11px] text-rose-800 leading-relaxed font-mono">
                              <span className="font-bold">🚨 物理拦截：</span>
                              {row.errorMessage}
                            </td>
                          </tr>
                        )}
                      </React.Fragment>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* AI Analysis Result Board */}
              {aiAnalysisResult && (
                <div className="bg-indigo-50/50 p-4 rounded-xl border border-indigo-100 text-xs text-indigo-950 space-y-2 mt-4 transition-all" id="ai-auditing-result-container">
                  <h5 className="font-bold text-indigo-900 flex items-center gap-1.5 text-sm">
                    <Sparkles className="w-4 h-4 text-indigo-600 animate-spin" />
                    WFM 专家级智能排程核查日志 (Simulated Gemini AI WFM Log)
                  </h5>
                  <div className="whitespace-pre-line text-[11px] leading-relaxed font-sans mt-2 text-slate-705">
                    {aiAnalysisResult}
                  </div>
                </div>
              )}

              {aiAuditing && (
                <div className="p-5 text-center bg-slate-50 border border-slate-100 rounded-xl flex flex-col items-center justify-center space-y-2">
                  <RefreshCw className="w-6 h-6 animate-spin text-indigo-600" />
                  <span className="text-xs font-semibold text-slate-600">正在调用 Gemini / WFM AI专家级模型深度溯源时段和碰撞矩阵...</span>
                </div>
              )}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
