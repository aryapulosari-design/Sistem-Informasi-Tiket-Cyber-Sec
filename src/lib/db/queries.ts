// Database queries for UIN-CSIRT Ticketing System.
// Mode is explicit: real by default, in-memory only for APP_MODE=demo.
// Real queries use a request-scoped cookie client. Legacy mutations below are
// being migrated to validated RPCs in phases 04–08; direct writes are denied by grants.

import { getServerSupabase, isDemoMode } from '../supabase/client';
import * as demo from '../demo/store';
import type { Profile, Ticket, TicketLog } from '../../types';

export async function getProfileByUserId(userId: string): Promise<Profile | null> {
  if (isDemoMode) return demo.findProfileById(userId);

  const { data, error } = await (await getServerSupabase())
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single();
  return error ? null : (data as Profile);
}

export async function getTimItMembers(): Promise<Profile[]> {
  if (isDemoMode) return demo.listTimItMembers();

  const { data, error } = await (await getServerSupabase()).from('profiles').select('*').eq('role', 'tim_it');
  return error ? [] : (data as Profile[]);
}

export async function createTicket(data: demo.DemoNewTicket): Promise<Ticket> {
  if (isDemoMode) return demo.insertTicket(data);

  const { data: ticket, error } = await (await getServerSupabase())
    .from('tickets')
    .insert([data])
    .select()
    .single();
  if (error) throw error;
  return ticket as Ticket;
}

export async function getTicketById(ticketId: string): Promise<Ticket | null> {
  if (isDemoMode) return demo.findTicketById(ticketId);

  const { data, error } = await (await getServerSupabase())
    .from('tickets')
    .select(
      `
      *,
      reporter:reporter_id (*),
      assignee:assigned_to (*)`
    )
    .eq('id', ticketId)
    .single();
  return error ? null : (data as Ticket);
}

export async function getTicketsByReporter(
  reporterId: string,
  limit: number = 10
): Promise<{ tickets: Ticket[]; total: number }> {
  if (isDemoMode) {
    const tickets = demo.listTicketsByReporter(reporterId, limit);
    return { tickets, total: tickets.length };
  }

  const { data, error } = await (await getServerSupabase())
    .from('tickets')
    .select('*, reporter:reporter_id (*)')
    .eq('reporter_id', reporterId)
    .order('created_at', { ascending: false })
    .limit(limit);
  if (error) return { tickets: [], total: 0 };
  return { tickets: data as Ticket[], total: data.length };
}

export async function getAllTickets(filter?: {
  status?: string;
  search?: string;
}): Promise<{ tickets: Ticket[]; total: number }> {
  if (isDemoMode) {
    const tickets = demo.listAllTickets(filter);
    return { tickets, total: tickets.length };
  }

  let query = (await getServerSupabase())
    .from('tickets')
    .select(
      `
      *,
      reporter:reporter_id (*),
      assignee:assigned_to (*)`
    );

  if (filter?.status) query = query.eq('status', filter.status);
  if (filter?.search) {
    query = query.or(`title.ilike.%${filter.search}%,ticket_number.ilike.%${filter.search}%`);
  }

  query = query.order('created_at', { ascending: false });

  const { data, error } = await query;
  if (error) return { tickets: [], total: 0 };
  return { tickets: data as Ticket[], total: data.length || 0 };
}

export async function updateTicket(ticketId: string, updates: Partial<Ticket>): Promise<Ticket> {
  if (isDemoMode) {
    const updated = demo.patchTicket(ticketId, updates);
    if (!updated) throw new Error('Tiket tidak ditemukan');
    return updated;
  }

  const { data, error } = await (await getServerSupabase())
    .from('tickets')
    .update(updates)
    .eq('id', ticketId)
    .select()
    .single();
  if (error) throw error;
  return data as Ticket;
}

export async function createTicketLog(data: demo.DemoNewLog): Promise<TicketLog> {
  if (isDemoMode) return demo.insertLog(data);

  const { data: log, error } = await (await getServerSupabase())
    .from('ticket_logs')
    .insert([data])
    .select('*, changed_by_profile:changed_by (*)')
    .single();
  if (error) throw error;
  return log as TicketLog;
}

export async function getTicketLogs(ticketId: string): Promise<TicketLog[]> {
  if (isDemoMode) return demo.listLogs(ticketId);

  const { data, error } = await (await getServerSupabase())
    .from('ticket_logs')
    .select('*, changed_by_profile:changed_by (*)')
    .eq('ticket_id', ticketId)
    .order('created_at', { ascending: true });
  return error ? [] : (data as TicketLog[]);
}

export async function getUnreadNotificationCount(userId: string): Promise<number> {
  if (isDemoMode) return demo.countUnreadNotifications(userId);

  const { count, error } = await (await getServerSupabase())
    .from('notifications')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', userId)
    .eq('is_read', false);
  return error ? 0 : count || 0;
}

export async function getDashboardStats(): Promise<{
  total: number;
  waiting: number;
  processing: number;
  critical: number;
}> {
  if (isDemoMode) return demo.computeStats();

  const { count: total } = await (await getServerSupabase())
    .from('tickets')
    .select('*', { count: 'exact', head: true });

  const { count: waiting } = await (await getServerSupabase())
    .from('tickets')
    .select('*', { count: 'exact', head: true })
    .eq('status', 'Diterima');

  const { count: processing } = await (await getServerSupabase())
    .from('tickets')
    .select('*', { count: 'exact', head: true })
    .eq('status', 'Diproses');

  const { count: critical } = await (await getServerSupabase())
    .from('tickets')
    .select('*', { count: 'exact', head: true })
    .eq('urgency', 'Kritis')
    .not('status', 'eq', 'Selesai');

  return {
    total: total || 0,
    waiting: waiting || 0,
    processing: processing || 0,
    critical: critical || 0,
  };
}
