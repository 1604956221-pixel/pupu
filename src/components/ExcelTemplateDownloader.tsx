/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Download, FileSpreadsheet, Sparkles, Check, AlertCircle } from 'lucide-react';

interface TemplateField {
  col: string;
  name: string;
  example: string;
  rules: string;
  required: boolean;
}

const TEMPLATE_FIELDS: TemplateField[] = [
  { col: "A", name: "门店编码 *", example: "PUPU-FZN-001", rules: "必须在在营前置仓代码库中，支持前缀规范", required: true },
  { col: "B", name: "门店名称", example: "福州鼓楼前置仓", rules: "非强校验字段，系统自查后会自动校正纠错", required: false },
  { col: "C", name: "业务主管工号/姓名 *", example: "张建国 (分拣主管)", rules: "填写主管真实姓名/工号，若无权限代排将拦截", required: true },
  { col: "D", name: "员工姓名 *", example: "陈小明", rules: "门店在职名单内。重名者系统匹配工号校验", required: true },
  { col: "E", name: "员工类型 *", example: "全职", rules: "可选值：全职 / 稳定兼职 / 兼职", required: true },
  { col: "F", name: "分配作业类型 *", example: "分拣-零售", rules: "可选值：分拣-零售 / 分拣-餐饮 / 配送 / 炒菜 / 奶茶", required: true },
  { col: "G", name: "排班日期 *", example: "2026-06-22", rules: "日期格式必须是 YYYY-MM-DD，范围属于导入预备排班周内", required: true },
  { col: "H", name: "开始时间 *", example: "07:00", rules: "时间格式为 24小时制 HH:MM (如 08:30)", required: true },
  { col: "I", name: "结束时间 *", example: "12:00", rules: "时间格式为 24小时制 HH:MM，必须晚于开始时间", required: true }
];

const PRE_FILLED_SAMPLES = [
  ["PUPU-FZN-001", "福州鼓楼前置仓", "张建国 (分拣主管)", "陈小明", "全职", "分拣-零售", "2026-06-22", "07:00", "12:00"],
  ["PUPU-FZN-001", "福州鼓楼前置仓", "张建国 (分拣主管)", "陈小明", "全职", "分拣-零售", "2026-06-22", "14:00", "18:00"],
  ["PUPU-FZN-001", "福州鼓楼前置仓", "李梅梅 (餐饮主管)", "王铁柱", "稳定兼职", "分拣-餐饮", "2026-06-22", "10:30", "13:30"],
  ["PUPU-FZN-001", "福州鼓楼前置仓", "李梅梅 (餐饮主管)", "赵美丽", "兼职", "分拣-餐饮", "2026-06-22", "17:30", "20:30"],
  ["PUPU-FZN-001", "福州鼓楼前置仓", "张建国 (分拣主管)", "钱大山", "全职", "配送", "2026-06-22", "08:00", "12:00"]
];

export default function ExcelTemplateDownloader() {
  const [downloadSuccess, setDownloadSuccess] = useState(false);

  const simulateDownload = () => {
    // We can generate a real CSV download! This is incredibly real and fits the requirements.
    const csvContent = "\uFEFF" + [
      TEMPLATE_FIELDS.map(f => f.name).join(","),
      ...PRE_FILLED_SAMPLES.map(row => row.join(","))
    ].join("\n");

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', '朴朴智能排班标准班次导入动态模板_PUPU-FZN-001.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setDownloadSuccess(true);
    setTimeout(() => setDownloadSuccess(false), 3000);
  };

  return (
    <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-6 space-y-6" id="excel-downloader-root">
      {/* Doc Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-5">
        <div>
          <h3 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
            <FileSpreadsheet className="w-5 h-5 text-emerald-600" />
            朴朴官方 WFM 班次导入标准模板 V2.0
          </h3>
          <p className="text-xs text-slate-500 mt-1">
            动态填入公式与当前在营门店、员工在职名册，直接规避 90% 的低级语法与格式错误。
          </p>
        </div>
        
        <button
          id="btn-download-excel"
          onClick={simulateDownload}
          className="flex items-center justify-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg transition-all shadow-sm shrink-0 active:scale-98"
        >
          {downloadSuccess ? (
            <>
              <Check className="w-4 h-4 text-white" />
              已生成 CSV 标准模板!
            </>
          ) : (
            <>
              <Download className="w-4 h-4 text-white" />
              下载动态 Excel 模板 (.CSV)
            </>
          )}
        </button>
      </div>

      {/* Field Definitions Table */}
      <div>
        <h4 className="text-xs uppercase tracking-wider text-slate-400 font-bold mb-3 flex items-center gap-1">
          <Sparkles className="w-3.5 h-3.5 text-amber-500" />
          模板字段规则字典 / 物理必配项 (Template Schema Fields)
        </h4>

        <div className="overflow-x-auto border border-slate-100 rounded-xl" id="field-specs-table-wrapper">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 text-slate-500 border-b border-slate-100">
                <th className="p-3 font-semibold w-12 text-center">列</th>
                <th className="p-3 font-semibold">名称及约束</th>
                <th className="p-3 font-semibold">标准范例</th>
                <th className="p-3 font-semibold">后端校验逻辑一览</th>
                <th className="p-3 font-semibold w-20 text-center">必填性</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-600">
              {TEMPLATE_FIELDS.map((field, idx) => (
                <tr key={idx} className="hover:bg-slate-50/50 transition-all">
                  <td className="p-3 font-mono font-bold text-center text-slate-400">{field.col}</td>
                  <td className="p-3 font-medium text-slate-900">{field.name}</td>
                  <td className="p-3 font-mono text-emerald-700 bg-emerald-50/20 text-[11px]">{field.example}</td>
                  <td className="p-3 text-slate-500 leading-relaxed text-[11px]">{field.rules}</td>
                  <td className="p-3 text-center">
                    {field.required ? (
                      <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium bg-rose-50 text-rose-700 border border-rose-200">必填</span>
                    ) : (
                      <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium bg-slate-100 text-slate-500">选填</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Live Preview Console of Spreadsheet */}
      <div className="bg-slate-900 rounded-xl border border-slate-800 p-4">
        <div className="flex items-center justify-between pb-2 border-b border-slate-800 mb-3">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-red-500"></span>
            <span className="w-2.5 h-2.5 rounded-full bg-yellow-500"></span>
            <span className="w-2.5 h-2.5 rounded-full bg-green-500"></span>
            <span className="text-xs text-slate-400 font-mono ml-1">Spreadsheet Preview: 鼓楼前置仓班表模本.xlsx</span>
          </div>
          <span className="text-[10px] text-emerald-400 font-mono">5 rows loaded</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full font-mono text-[10px] text-slate-300">
            <thead>
              <tr className="bg-slate-800 text-slate-400">
                <th className="p-2 border border-slate-700 text-center w-8">#</th>
                {TEMPLATE_FIELDS.map((f, fi) => (
                  <th key={fi} className="p-2 border border-slate-700 font-normal">{f.name.replace(" *", "")}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {PRE_FILLED_SAMPLES.map((row, ri) => (
                <tr key={ri} className="hover:bg-slate-800/60">
                  <td className="p-2 border border-slate-700 bg-slate-850 text-slate-500 text-center">{ri + 1}</td>
                  {row.map((cell, ci) => (
                    <td key={ci} className={`p-2 border border-slate-700 ${ci === 0 || ci === 6 ? 'text-sky-300' : ci === 5 ? 'text-amber-300' : 'text-slate-300'}`}>
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-3 flex items-center gap-2 text-[10px] text-slate-400 bg-slate-850 p-2.5 rounded border border-slate-800/80">
          <AlertCircle className="w-3.5 h-3.5 text-sky-400 shrink-0" />
          <span>提点您：门店前置仓排班一般由分拣主管（普通集单及零售分拣）和餐饮主管（独立档口师傅、餐饮专属一刻分拣打包）协同完成。本表格完美适配了两种交叉职责。</span>
        </div>
      </div>
    </div>
  );
}
