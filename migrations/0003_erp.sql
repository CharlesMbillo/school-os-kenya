create table if not exists subjects (
  id text primary key,
  user_id text not null,
  code text not null,
  name text not null,
  grade_band text not null,
  unique (user_id, code)
);

create table if not exists assessments (
  id text primary key,
  user_id text not null,
  learner_id text not null,
  subject_id text not null,
  term text not null,
  strand text not null,
  level text not null,
  note text not null default '',
  unique (user_id, learner_id, subject_id, term, strand)
);

create table if not exists staff (
  id text primary key,
  user_id text not null,
  staff_no text not null,
  full_name text not null,
  role_title text not null,
  department text not null,
  phone text not null,
  status text not null default 'ACTIVE',
  unique (user_id, staff_no)
);

create table if not exists timetable_slots (
  id text primary key,
  user_id text not null,
  day text not null,
  period text not null,
  grade text not null,
  stream text not null,
  subject text not null,
  teacher text not null,
  room text not null
);

create table if not exists notices (
  id text primary key,
  user_id text not null,
  audience text not null,
  title text not null,
  body text not null,
  channel text not null,
  status text not null,
  created_at timestamptz not null default now()
);

create table if not exists stock_items (
  id text primary key,
  user_id text not null,
  sku text not null,
  name text not null,
  category text not null,
  qty integer not null,
  reorder_at integer not null,
  unit_price numeric(18,2) not null,
  unique (user_id, sku)
);

create table if not exists stock_moves (
  id text primary key,
  user_id text not null,
  item_id text not null,
  qty integer not null,
  reason text not null,
  created_at timestamptz not null default now()
);

create table if not exists calendar_events (
  id text primary key,
  user_id text not null,
  event_date date not null,
  title text not null,
  kind text not null
);

create table if not exists processing_activities (
  id text primary key,
  user_id text not null,
  activity text not null,
  data_classes text not null,
  lawful_basis text not null,
  retention text not null,
  processor text not null
);

create table if not exists fee_items (
  id text primary key,
  user_id text not null,
  grade text not null,
  name text not null,
  amount numeric(18,2) not null,
  term text not null
);
