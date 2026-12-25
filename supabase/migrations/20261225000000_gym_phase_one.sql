-- Gym workspaces share the existing owner and business slug. All amounts in paise.
begin;
create table public.gym_settings (
  gym uuid primary key references public.businesses(id) on delete cascade,
  version bigint not null default 0,
  upi text not null default '' check(length(upi)<=100),
  qr text not null default '' check(qr='' or (length(qr)<=400100 and qr ~ '^data:image/(png|jpeg);base64,[A-Za-z0-9+/=]+$'))
);
create table public.gym_plans (
  gym uuid references public.gym_settings on delete cascade, id uuid,
  name text not null check(length(trim(name)) between 1 and 40),
  months integer not null check(months between 1 and 60),
  fee integer not null check(fee>0), archived boolean not null default false,
  primary key(gym,id)
);
create unique index gym_plan_name on public.gym_plans(gym,lower(name));
create table public.gym_members (
  gym uuid references public.gym_settings on delete cascade, id uuid,
  number integer not null, name text not null check(length(trim(name)) between 2 and 70),
  phone text not null check(phone ~ '^[6-9][0-9]{9}$'),
  consent boolean not null default false, archived boolean not null default false,
  primary key(gym,id), unique(gym,number), unique(gym,phone)
);
create table public.gym_memberships (
  gym uuid references public.gym_settings on delete cascade, id uuid,
  member uuid not null, plan uuid not null, label text not null,
  fee integer not null check(fee>0), start date not null, "end" date not null,
  renewal boolean not null, check("end">start),
  primary key(gym,id),unique(gym,id,member),unique(gym,member,start),
  foreign key(gym,member) references public.gym_members,
  foreign key(gym,plan) references public.gym_plans
);
create table public.gym_payments (
  gym uuid references public.gym_settings on delete cascade, id uuid,
  member uuid not null, term uuid not null, day date not null,
  amount integer not null check(amount>0), method text not null check(method in ('UPI','Cash')),
  created_at timestamptz not null default clock_timestamp(),
  primary key(gym,id), foreign key(gym,term,member) references public.gym_memberships(gym,id,member)
);
create index gym_payments_by_term on public.gym_payments(gym,term);
create table public.gym_registrations (
  gym uuid references public.gym_settings on delete cascade, id uuid default gen_random_uuid(),
  name text not null check(length(trim(name)) between 2 and 70),
  phone text not null check(phone ~ '^[6-9][0-9]{9}$'),
  start date not null, plan uuid not null, consent boolean not null default false,
  state text not null default 'Pending' check(state in ('Pending','Approved','Declined')),
  created_at timestamptz not null default clock_timestamp(),
  primary key(gym,id), foreign key(gym,plan) references public.gym_plans
);
create unique index gym_one_pending on public.gym_registrations(gym,phone) where state='Pending';
create table public.gym_reminders (
  gym uuid references public.gym_settings on delete cascade, id uuid,
  member uuid not null, day date not null, kind text not null check(length(kind) between 1 and 60),
  primary key(gym,id), foreign key(gym,member) references public.gym_members
);

-- Direct writes are denied. Owner reads below also work with RLS enabled.
do $$
declare tab text;
begin
  foreach tab in array array['gym_settings','gym_plans','gym_members','gym_memberships','gym_payments','gym_registrations','gym_reminders']
  loop
    execute format('alter table public.%I enable row level security',tab);
    execute format('revoke all on public.%I from public,anon,authenticated',tab);
    execute format('grant select on public.%I to authenticated',tab);
    execute format('create policy owner_read on public.%I for select to authenticated using
      (exists (select 1 from public.businesses b where b.id=gym and b.owner_id=(select auth.uid())))',tab);
  end loop;
end $$;

create function public.gym_read(g uuid) returns jsonb
language sql stable security invoker set search_path='' as $$
 select jsonb_build_object(
   'settings',jsonb_build_object('name',b.name,'slug',b.slug,'upi',coalesce(s.upi,''),'qr',coalesce(s.qr,'')),
   'version',coalesce(s.version,0),
   'plans',coalesce((select jsonb_agg(to_jsonb(x)-'gym' order by x.months,x.name) from public.gym_plans x where x.gym=g),'[]'),
   'members',coalesce((select jsonb_agg(to_jsonb(x)-'gym' order by x.number) from public.gym_members x where x.gym=g),'[]'),
   'terms',coalesce((select jsonb_agg(to_jsonb(x)-'gym' order by x.start) from public.gym_memberships x where x.gym=g),'[]'),
   'payments',coalesce((select jsonb_agg(to_jsonb(x)-'gym' order by x.created_at) from public.gym_payments x where x.gym=g),'[]'),
   'requests',coalesce((select jsonb_agg(to_jsonb(x)-'gym' order by x.created_at) from public.gym_registrations x where x.gym=g and x.state='Pending'),'[]'),
   'logs',coalesce((select jsonb_agg(to_jsonb(x)-'gym' order by x.day) from public.gym_reminders x where x.gym=g),'[]')
 ) from public.businesses b left join public.gym_settings s on s.gym=b.id
 where b.id=g and b.owner_id=auth.uid()
$$;

-- One optimistic version per gym serialises member, approval and ledger changes.
create function public.gym_change(g uuid, expected bigint, changes jsonb) returns bigint
language plpgsql security definer set search_path='' as $$
declare v bigint; item jsonb; plan_row public.gym_plans; last_day date; prior_balance bigint;
begin
 if not exists(select 1 from public.businesses where id=g and owner_id=auth.uid()) then
   raise exception 'Gym access denied';
 end if;
 insert into public.gym_settings(gym) values(g) on conflict do nothing;
 update public.gym_settings set version=version+1 where gym=g and version=expected returning version into v;
 if not found then raise exception 'Records changed. Refresh and retry.'; end if;
 if changes ? 'settings' then
   update public.gym_settings set upi=changes#>>'{settings,upi}', qr=changes#>>'{settings,qr}' where gym=g;
 end if;
 insert into public.gym_plans(gym,id,name,months,fee,archived)
 select g,x.id,trim(x.name),x.months,x.fee,x.archived from jsonb_populate_recordset(null::public.gym_plans,changes->'plans') x
 on conflict(gym,id) do update set name=excluded.name,months=excluded.months,fee=excluded.fee,archived=excluded.archived;
 insert into public.gym_members(gym,id,number,name,phone,consent,archived)
 select g,x.id,x.number,trim(x.name),x.phone,x.consent,x.archived from jsonb_populate_recordset(null::public.gym_members,changes->'members') x
 on conflict(gym,id) do update set name=excluded.name,phone=excluded.phone,consent=excluded.consent,archived=excluded.archived;

 for item in select * from jsonb_array_elements(changes->'terms') loop
   select * into strict plan_row from public.gym_plans where gym=g and id=(item->>'plan')::uuid and not archived;
   select max(t."end"),sum(t.fee-coalesce((select sum(p.amount) from public.gym_payments p where p.gym=g and p.term=t.id),0))
     into last_day,prior_balance from public.gym_memberships t where t.gym=g and t.member=(item->>'member')::uuid;
   if (last_day is not null and (last_day>(item->>'start')::date or prior_balance>0))
      or (item->>'end')::date is distinct from ((item->>'start')::date+make_interval(months=>plan_row.months))::date
      or plan_row.fee is distinct from (item->>'fee')::integer
      or (item->>'renewal')::boolean is distinct from (last_day is not null)
   then raise exception 'Check plan dates, previous balance and fee.'; end if;
   insert into public.gym_memberships values(g,(item->>'id')::uuid,(item->>'member')::uuid,plan_row.id,
     plan_row.name,plan_row.fee,(item->>'start')::date,(item->>'end')::date,last_day is not null);
 end loop;
 insert into public.gym_payments(gym,id,member,term,day,amount,method)
 select g,x.id,x.member,x.term,x.day,x.amount,x.method from jsonb_populate_recordset(null::public.gym_payments,changes->'payments') x;
 if exists(select 1 from public.gym_memberships t left join public.gym_payments p on p.gym=t.gym and p.term=t.id
    where t.gym=g group by t.gym,t.id having sum(p.amount)>t.fee or (t.renewal and count(p.id)=0)
      or max(p.day)>(now() at time zone 'Asia/Kolkata')::date)
 then raise exception 'Check payment date and amount.'; end if;
 for item in select * from jsonb_array_elements(changes->'requests') loop
   update public.gym_registrations r set state=item->>'state'
   where r.gym=g and r.id=(item->>'id')::uuid and r.state='Pending'
   and (item->>'state'='Declined' or (item->>'state'='Approved' and exists(
    select 1 from public.gym_members m join public.gym_payments p on p.gym=m.gym and p.member=m.id
    where m.gym=g and m.phone=r.phone and exists(select 1 from jsonb_array_elements(changes->'payments') j where j->>'id'=p.id::text)
   )));
   if not found then raise exception 'Registration unavailable or payment missing.'; end if;
 end loop;
 insert into public.gym_reminders(gym,id,member,day,kind)
 select g,x.id,x.member,x.day,x.kind from jsonb_populate_recordset(null::public.gym_reminders,changes->'logs') x
 join public.gym_members m on m.gym=g and m.id=x.member and m.consent;
 if exists(select 1 from public.gym_members m where m.gym=g and not exists(select 1 from public.gym_memberships t where t.gym=g and t.member=m.id))
 then raise exception 'Membership required.'; end if;
 return v;
end $$;

-- Explicit public projection only. No member, payment or owner data.
create function public.gym_public(handle text) returns jsonb
language sql stable security definer set search_path='' as $$
 select jsonb_build_object('settings',jsonb_build_object('name',b.name),
   'plans',coalesce((select jsonb_agg(jsonb_build_object('id',p.id,'name',p.name,'fee',p.fee,'months',p.months) order by p.months)
    from public.gym_plans p where p.gym=b.id and not p.archived),'[]'))
 from public.businesses b join public.gym_settings s on s.gym=b.id where b.slug=handle
$$;
create function public.gym_request(handle text,info jsonb) returns void
language plpgsql security definer set search_path='' as $$
declare g uuid; d date := (now() at time zone 'Asia/Kolkata')::date;
begin
 select s.gym into strict g from public.gym_settings s join public.businesses b on b.id=s.gym
 where b.slug=handle for update of s;
 if (info->>'start')::date not between d and d+366 or not exists
    (select 1 from public.gym_plans where gym=g and id=(info->>'plan')::uuid and not archived)
 then raise exception 'Invalid plan or date'; end if;
 if (select count(*) from public.gym_registrations where gym=g and created_at>now()-interval '1 minute')>=20
 then raise exception 'Please try again later'; end if;
 insert into public.gym_registrations(gym,name,phone,start,plan,consent)
 values(g,trim(info->>'name'),info->>'phone',(info->>'start')::date,(info->>'plan')::uuid,coalesce((info->>'consent')::boolean,false))
 on conflict do nothing;
 if found then update public.gym_settings set version=version+1 where gym=g; end if;
end $$;
revoke execute on function public.gym_read(uuid),public.gym_change(uuid,bigint,jsonb) from public,anon;
grant execute on function public.gym_read(uuid),public.gym_change(uuid,bigint,jsonb) to authenticated;
revoke execute on function public.gym_public(text),public.gym_request(text,jsonb) from public;
grant execute on function public.gym_public(text),public.gym_request(text,jsonb) to anon,authenticated;
commit;
