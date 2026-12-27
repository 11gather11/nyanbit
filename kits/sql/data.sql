-- 小さな通販の店。作り話のデータです
create table customers (
  id integer primary key,
  name text not null,
  city text not null
);

create table products (
  id integer primary key,
  name text not null,
  price integer not null,
  stock integer not null
);

create table orders (
  id integer primary key,
  customer_id integer not null references customers (id),
  ordered_on date not null,
  status text not null check (status in ('new', 'shipped', 'canceled'))
);

create table order_lines (
  order_id integer not null references orders (id),
  product_id integer not null references products (id),
  count integer not null check (count > 0),
  primary key (order_id, product_id)
);

insert into customers values
  (1, '石井', '札幌'), (2, '森', '仙台'), (3, '原', '札幌'), (4, '大野', '福岡'),
  (5, '白石', '仙台'), (6, '黒田', '福岡');

insert into products values
  (1, 'マグカップ', 1200, 30), (2, '皿', 800, 0), (3, 'はし', 500, 120), (4, '急須', 4800, 3),
  (5, '布巾', 300, 60), (6, '花瓶', 1000, 15), (7, 'ざる', 700, 5);

insert into orders values
  (101, 1, '2027-01-05', 'shipped'), (102, 2, '2027-01-09', 'canceled'),
  (103, 1, '2027-01-20', 'shipped'), (104, 3, '2027-02-02', 'shipped'),
  (105, 4, '2027-02-10', 'new'), (106, 2, '2027-02-11', 'new'),
  (107, 3, '2027-01-01', 'shipped'), (108, 1, '2026-12-31', 'shipped'),
  (109, 4, '2027-02-01', 'canceled'), (110, 2, '2027-01-31', 'shipped');

insert into order_lines values
  (101, 1, 2), (101, 3, 4), (102, 4, 1), (103, 5, 10), (104, 4, 1), (104, 1, 1),
  (105, 3, 2), (106, 1, 3), (106, 2, 2), (106, 7, 7), (107, 2, 2), (108, 6, 3),
  (109, 6, 5), (110, 7, 3);
