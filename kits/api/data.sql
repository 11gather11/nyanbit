create table members (
  id integer primary key,
  name text not null,
  role text not null check (role in ('member', 'staff'))
);

create table items (
  id integer primary key,
  name text not null,
  price integer not null,
  borrowed_by integer references members (id),
  due date,
  check ((borrowed_by is null) = (due is null))
);

insert into members (id, name, role) values
  (1, '青木', 'member'),
  (2, '馬場', 'member'),
  (3, '千葉', 'staff');

insert into items (id, name, price, borrowed_by, due) values
  (1, 'プロジェクター', 80000, null, null),
  (2, '延長コード 5m', 1500, null, null),
  (3, '台車', 12000, 2, '2027-04-05'),
  (4, '延長コード 10m', 2300, null, null);
