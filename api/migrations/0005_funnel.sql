create table web.funnel (
    day date not null default (now() at time zone 'Europe/Moscow')::date,
    visit uuid not null,
    event text not null,
    source text not null,
    account_id uuid references web.accounts(id) on delete cascade,
    created_at timestamptz not null default now(),
    primary key(day,visit,event)
);
create index funnel_time on web.funnel(created_at);
