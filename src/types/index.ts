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
}

export interface Ticket {
  id: string;
  ticket_number: string;
  reporter_id: string;
  assigned_to?: string;
  title: string;
  category: IncidentCategory;
  description: string;
  incident_time: string;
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
