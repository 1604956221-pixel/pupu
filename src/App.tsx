/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import PRDReader from './components/PRDReader';
import ExcelTemplateDownloader from './components/ExcelTemplateDownloader';
import ImportSimulator from './components/ImportSimulator';
import MobileScheduler from './components/MobileScheduler';
import CoSchedulingSimulator from './components/CoSchedulingSimulator';
import PrdHtmlExporter from './components/PrdHtmlExporter';
import { 
  FileText, FileSpreadsheet, Layers, Smartphone, 
  Activity, Shield, MapPin, Sparkles, HelpCircle 
} from 'lucide-react';

export default function App() {
  const [activePortalTab, setActivePortalTab] = useState<'prd' | 'template' | 'importer' | 'mobile' | 'coscheduling'>('prd');

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans antialiased selection:bg-emerald-100 selection:text-emerald-900" id="app-root-container">
      
      {/* Platform Branding Topbar */}
      <header className="bg-white border-b border-slate-100 sticky top-0 z-50 shadow-xs" id="platform-topbar">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          
          <div className="flex items-center gap-3">
            {/* Pupu Brand color logo container */}
            <div className="w-10 h-10 bg-emerald-600 rounded-xl flex items-center justify-center shadow-md shadow-emerald-600/15">
              <span className="text-white font-black text-lg font-sans">P</span>
            </div>
            <div>
              <h1 className="text-sm font-black text-slate-900 tracking-tight flex items-center gap-1.5">
                朴朴超市智能 WFM 系统
                <span className="text-[10px] bg-emerald-50 text-emerald-700 px-1.5 py-0.5 rounded font-bold border border-emerald-200">
                  即时餐饮+零售混合排程
                </span>
              </h1>
              <p className="text-[10px] text-slate-400 font-medium">Pupu Smart Workforce Scheduling Platform v2.0</p>
            </div>
          </div>

          {/* Context Store Quick Indicator */}
          <div className="hidden sm:flex items-center gap-4 text-xs font-medium text-slate-500">
            <div className="flex items-center gap-1.5 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200/50">
              <MapPin className="w-3.5 h-3.5 text-emerald-600" />
              <span>当前选定: 福州鼓楼前置仓站 (#001)</span>
            </div>
            
            <div className="flex items-center gap-1 text-[11px] bg-indigo-50 text-indigo-700 px-2.5 py-1 rounded-md border border-indigo-100">
              <Shield className="w-3.5 h-3.5" />
              <span>WFM AI 督导在线</span>
            </div>
          </div>

        </div>
      </header>

      {/* Hero Intro Band */}
      <section className="bg-gradient-to-r from-emerald-900 via-emerald-850 to-slate-900 text-white py-8 px-4 sm:px-6 lg:px-8 shadow-sm">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="space-y-1.5">
            <h2 className="text-2xl font-black tracking-tight">前置仓劳动力效率与即时履约中控台</h2>
            <p className="text-xs text-emerald-100 leading-normal max-w-2xl">
              结合资深B端产品经理、前端架构师以及大数据排程视角，倾心呈献「朴朴智能劳动力管理PRD及系统交互一体化原型」。
              助推前置仓联营餐饮时限极致3分钟交接与零售30分钟波峰平抑，将人力折能效率最大化！
            </p>
          </div>
          

        </div>
      </section>

      {/* Main navigation Tabs */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6">
        <div className="flex bg-white p-1 rounded-xl border border-slate-150 shadow-xs overflow-x-auto gap-1">
          <button
            id="btn-portal-prd"
            onClick={() => setActivePortalTab('prd')}
            className={`flex items-center gap-2 px-4 py-3 text-xs uppercase tracking-wider font-bold rounded-lg transition-all shrink-0 ${
              activePortalTab === 'prd' 
                ? 'bg-emerald-600 text-white shadow-sm shadow-emerald-600/10' 
                : 'text-slate-650 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <FileText className="w-4 h-4" />
            1. PRD 系统设计说明书
          </button>
          
          <button
            id="btn-portal-template"
            onClick={() => setActivePortalTab('template')}
            className={`flex items-center gap-2 px-4 py-3 text-xs uppercase tracking-wider font-bold rounded-lg transition-all shrink-0 ${
              activePortalTab === 'template' 
                ? 'bg-emerald-600 text-white shadow-sm shadow-emerald-600/10' 
                : 'text-slate-650 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <FileSpreadsheet className="w-4 h-4" />
            2. 标准 Excel 导入模板
          </button>

          <button
            id="btn-portal-importer"
            onClick={() => setActivePortalTab('importer')}
            className={`flex items-center gap-2 px-4 py-3 text-xs uppercase tracking-wider font-bold rounded-lg transition-all shrink-0 ${
              activePortalTab === 'importer' 
                ? 'bg-emerald-600 text-white shadow-sm shadow-emerald-600/10' 
                : 'text-slate-650 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <Layers className="w-4 h-4" />
            3. 一键批量导入中台 (题目1)
          </button>

          <button
            id="btn-portal-mobile"
            onClick={() => setActivePortalTab('mobile')}
            className={`flex items-center gap-2 px-4 py-3 text-xs uppercase tracking-wider font-bold rounded-lg transition-all shrink-0 ${
              activePortalTab === 'mobile' 
                ? 'bg-emerald-600 text-white shadow-sm shadow-emerald-600/10' 
                : 'text-slate-650 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <Smartphone className="w-4 h-4" />
            4. 商家移动排班交互 (题目2)
          </button>

          <button
            id="btn-portal-coscheduling"
            onClick={() => setActivePortalTab('coscheduling')}
            className={`flex items-center gap-2 px-4 py-3 text-xs uppercase tracking-wider font-bold rounded-lg transition-all shrink-0 ${
              activePortalTab === 'coscheduling' 
                ? 'bg-emerald-600 text-white shadow-sm shadow-emerald-600/10' 
                : 'text-slate-650 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <Activity className="w-4 h-4" />
            5. 分拣餐饮零售错峰沙箱 (题目3)
          </button>
        </div>
      </div>

      {/* Render Workspace based on selection */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-20 space-y-6" id="main-workspace-section">
        <PrdHtmlExporter />
        
        <div className="space-y-6">
          {activePortalTab === 'prd' && <PRDReader />}
          {activePortalTab === 'template' && <ExcelTemplateDownloader />}
          {activePortalTab === 'importer' && <ImportSimulator />}
          {activePortalTab === 'mobile' && <MobileScheduler />}
          {activePortalTab === 'coscheduling' && <CoSchedulingSimulator />}
        </div>
      </main>

      {/* Sticky footer */}
      <footer className="bg-white border-t border-slate-150 py-4 text-center text-xs text-slate-400 font-medium">
        <p>© 2026 朴朴前置仓 WFM 工作组 | 智能劳动力管理中台原型体系 | 遵循 Apache-2.0 规范</p>
      </footer>

    </div>
  );
}
