create table if not exists schools (
  id text primary key,
  user_id text not null unique,
  name text not null,
  county text not null,
  currency text not null default 'KES',
  active_role text not null default 'principal',
  created_at timestamptz not null default now()
);

create table if not exists learners (
  id text primary key,
  user_id text not null,
  admission_no text not null,
  legal_name text not null,
  grade text not null,
  stream text not null,
  guardian_name text not null,
  guardian_phone text not null,
  upi text not null,
  status text not null default 'ACTIVE',
  created_at timestamptz not null default now(),
  unique (user_id, admission_no)
);

create table if not exists class_sessions (
  id text primary key,
  user_id text not null,
  grade text not null,
  stream text not null,
  session_date date not null,
  submitted boolean not null default false,
  created_at timestamptz not null default now(),
  unique (user_id, grade, stream, session_date)
);

create table if not exists attendance_events (
  id text primary key,
  user_id text not null,
  session_id text not null,
  learner_id text not null,
  status text not null,
  client_event_id text not null,
  recorded_at timestamptz not null default now(),
  unique (user_id, client_event_id)
);

create table if not exists exceptions (
  id text primary key,
  user_id text not null,
  category text not null,
  title text not null,
  detail text not null,
  status text not null default 'OPEN',
  owner_role text not null,
  created_at timestamptz not null default now()
);

create table if not exists invoices (
  id text primary key,
  user_id text not null,
  learner_id text not null,
  invoice_no text not null,
  description text not null,
  amount numeric(18,2) not null,
  unique (user_id, invoice_no)
);

create table if not exists receipts (
  id text primary key,
  user_id text not null,
  learner_id text,
  receipt_no text not null,
  provider_event_id text not null,
  amount numeric(18,2) not null,
  allocation_status text not null,
  created_at timestamptz not null default now(),
  unique (user_id, provider_event_id),
  unique (user_id, receipt_no)
);

create table if not exists close_runs (
  id text primary key,
  user_id text not null,
  business_date date not null,
  state text not null,
  note text not null default '',
  updated_at timestamptz not null default now(),
  unique (user_id, business_date)
);

create table if not exists queue_tickets (
  id text primary key,
  user_id text not null,
  ticket_no text not null,
  service_point text not null,
  visitor_label text not null,
  status text not null,
  created_at timestamptz not null default now(),
  unique (user_id, ticket_no)
);

create table if not exists incidents (
  id text primary key,
  user_id text not null,
  title text not null,
  severity text not null,
  status text not null,
  created_at timestamptz not null default now()
);
