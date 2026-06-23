/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface ExcelRow {
  index: number;
  storeCode: string;
  storeName: string;
  bizSupervisor: string;
  employeeName: string;
  employeeType: '全职' | '稳定兼职' | '兼职';
  jobType: string; // e.g. "分拣-零售", "分拣-餐饮", "配送", "炒菜", "奶茶"
  date: string; // YYYY-MM-DD
  startTime: string; // HH:MM
  endTime: string; // HH:MM
  validationStatus?: 'pass' | 'warning' | 'error';
  errorMessage?: string;
}

export interface ImportTask {
  id: string;
  fileName: string;
  fileSize: string;
  uploadedAt: string;
  status: 'parsing' | 'validating' | 'completed' | 'failed' | 'partially_completed';
  totalRows: number;
  successRows: number;
  failedRows: number;
  rows: ExcelRow[];
}

export interface JobMetric {
  title: string;
  value: string | number;
  description: string;
  type: 'neutral' | 'success' | 'warning' | 'error';
}

export interface StaffShift {
  id: string;
  employeeName: string;
  employeeType: '全职' | '稳定兼职' | '兼职';
  jobType: string;
  timeSlots: { startTime: string; endTime: string }[];
  isConflict?: boolean;
  conflictReason?: string;
  satisfaction?: number; // 0-100%
}

export interface WeatherFactor {
  date: string;
  type: '晴' | '雨' | '大雨' | '热';
  promotionName?: string; // 比如 "朴朴周伟大促"
  isHoliday?: boolean; // 是否节假日
  impactText: string;
  capacityMultiplier: number; // 产能乘数, 比如大雨时配送需求大增, 分拣人效可能下降/需要更多储备
}

export interface StallInfo {
  id: string;
  name: string; // 炒菜档口, 奶茶档口, 寿司档口, etc.
  supervisor: string;
  staffCount: number;
  scheduledHours: number;
  requiredHours: number;
  status: 'completed' | 'pending' | 'overdue';
}
