-- TradeCoach AI - Supabase Schema

-- Trades
create table trades (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users,
  date date not null,
  time time,
  symbol varchar(20) not null,
  market varchar(20),
  side varchar(5) not null,
  entry_price decimal not null,
  exit_price decimal not null,
  quantity decimal not null,
  pnl decimal not null,
  fees decimal default 0,
  duration_min integer,
  setup_type varchar(50),
  emotion varchar(20),
  confidence smallint check (confidence between 1 and 5),
  notes text,
  screenshot_url text,
  created_at timestamptz default now()
);

-- AI Insights
create table insights (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users,
  type varchar(30),
  title text,
  body text,
  severity varchar(10),
  trade_ids uuid[],
  created_at timestamptz default now(),
  read boolean default false
);

-- Chat messages
create table coach_messages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users,
  role varchar(10),
  content text,
  created_at timestamptz default now()
);

-- Indexes
create index idx_trades_user_date on trades(user_id, date desc);
create index idx_insights_user on insights(user_id, created_at desc);
create index idx_coach_messages_user on coach_messages(user_id, created_at);
