// UIN-CSIRT Ticketing System Type Definitions

export type UserRole = 'pelapor' | 'tim_it' | 'admin';
export type TicketStatus = 'Diterima' | 'Diproses' | 'Selesai';
export type TicketUrgency = 'Belum Ditentukan' | 'Rendah' | 'Sedang' | 'Tinggi' | 'Kritis';
export type IncidentCategory = 
  | 'Phishing / Penipuan'
  | 'Akun Diretas / Akses Ilegal'
  | 'Malware / Virus'
  | 'Website Error / Defaced'
  | 'Kebocoran Data'
  | 'Lainnya';

export interface Profile {
  id: string;
  full_name: string;
  email: string;
  nim_nip?: string;
  role: UserRole;
  created_at: string;
  is_active?: boolean;
}

export interface Ticket {
  id: string;
  ticket_number: string;
  reporter_id: string;
  assigned_to?: string;
  title: string;
  category: IncidentCategory;
  description: string;
  incident_time: string | null;
  incident_time_unknown?: boolean;
  version?: number;
  resolution_type?: 'Ditangani' | 'Duplikat' | 'Tidak Valid' | 'Di Luar Cakupan' | null;
  resolution_summary?: string | null;
  duplicate_of?: string | null;
  first_response_at?: string | null;
  resolved_at?: string | null;
  evidence_url?: string;
  urgency: TicketUrgency;
  status: TicketStatus;
  reporter_additional_notes?: string;
  created_at: string;
  updated_at: string;
  reporter?: Profile;
  assignee?: Profile;
}

export interface TicketLog {
  id: string;
  ticket_id: string;
  changed_by: string;
  action_type: string;
  old_status?: TicketStatus;
  new_status?: TicketStatus;
  old_urgency?: TicketUrgency;
  new_urgency?: TicketUrgency;
  action_note: string;
  created_at: string;
  changed_by_profile?: Profile;
  visibility?: 'public' | 'internal';
  details?: Record<string, unknown>;
}

export interface TicketMessage {
  id: string; ticket_id: string; author_id: string; body: string;
  visibility: 'public' | 'internal'; created_at: string;
}
export interface TicketAttachment {
  id: string; ticket_id: string; message_id: string | null; uploader_id: string;
  storage_path: string; mime_type: string; size_bytes: number;
  state: 'pending' | 'finalized' | 'cleanup'; created_at: string;
}
export interface CampusSettings {
  id: boolean; campus_name: string; app_name: string; timezone: string;
  support_contact: string; service_hours: string; updated_at: string;
}

export interface Notification {
  id: string;
  user_id: string;
  ticket_id: string;
  title: string;
  message: string;
  is_read: boolean;
  created_at: string;
  ticket?: Ticket;
}
