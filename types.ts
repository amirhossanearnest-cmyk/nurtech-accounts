
export type Role = 'ADMIN' | 'EDITOR' | 'VIEWER' | 'BAZAR_VIEWER' | 'EMPLOYEE';
export type Language = 'bn' | 'en';

export interface BrandSettings {
  companyName: string;
  companyLogoType: 'TEXT' | 'ICON';
  themeColor: string;
}

export interface User {
  id: string;
  username: string;
  name: string;
  password?: string;
  role: Role;
  createdAt: string;
}

export type TransactionType = 'SALES' | 'EXPENSE';

export interface Transaction {
  id: string;
  date: string;
  description: string;
  amount: number;
  type: TransactionType;
}

export interface MarketCost {
  id: string;
  date: string;
  item: string;
  amount: number;
}

export interface FamilyContribution {
  id: string;
  date: string;
  name: string;
  amount: number;
  note: string;
}

export interface Loan {
  id: string;
  date: string;
  personName: string;
  takenAmount: number;
  repaymentAmount: number;
  note: string;
}

export interface Salary {
  id: string;
  employeeName: string;
  month: string;
  year: number;
  amount: number;
  status: 'Paid' | 'Pending';
}

export interface Savings {
  id: string;
  date: string;
  amount: number;
  type: 'DEPOSIT' | 'WITHDRAW';
  note: string;
}

export interface Attendance {
  id: string;
  userId: string;
  userName: string;
  date: string;
  punchInTime?: string;
  punchOutTime?: string;
  punchInLocation?: string;
  punchOutLocation?: string;
  status: 'PRESENT' | 'OUT';
}

export interface DeletionRequest {
  id: string;
  requestedBy: string;
  personName: string;
  timestamp: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
}

export interface Notification {
  id: string;
  type: 'LOAN' | 'SAVINGS' | 'GENERAL' | 'DELETION_APPROVAL';
  level: 'INFO' | 'WARNING' | 'ALERT' | 'REQUEST';
  messageBn: string;
  messageEn: string;
  timestamp: string;
  data?: any;
}

export type AppView = 'DASHBOARD' | 'SALES_EXPENSE' | 'MARKET' | 'LOAN' | 'SALARY' | 'SAVINGS' | 'ADMIN_PANEL' | 'PROFILE' | 'REPORTS' | 'ATTENDANCE';
