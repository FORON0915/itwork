import type { APPLICATION_STATUS_LABEL, CATEGORY_LABEL, CONTRACT_STATUS_LABEL, PROJECT_STATUS_LABEL, ROLE_LABEL } from "@/lib/constants";

export type Role = keyof typeof ROLE_LABEL;
export type ApplicationStatus = keyof typeof APPLICATION_STATUS_LABEL;
export type ContractStatus = keyof typeof CONTRACT_STATUS_LABEL;

export type Me = { id: string; role: Role };

export type Project = {
  id: string;
  client_id: string;
  title: string;
  category: keyof typeof CATEGORY_LABEL;
  event_start_at: string;
  event_end_at: string;
  region_sido: string;
  region_sigungu: string;
  venue_name: string | null;
  budget: number;
  status: keyof typeof PROJECT_STATUS_LABEL;
};

export type Application = {
  id: string;
  project_id: string;
  freelancer_id: string;
  message: string;
  proposed_pay: number;
  status: ApplicationStatus;
  created_at: string;
};

export type Contract = {
  id: string;
  project_id: string;
  application_id: string;
  client_id: string;
  freelancer_id: string;
  amount: number;
  status: ContractStatus;
  created_at: string;
};
