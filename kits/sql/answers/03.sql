-- 3. 2027年1月の注文。列は id と ordered_on。日付の順
select id, ordered_on from orders
where ordered_on >= '2027-01-01' and ordered_on < '2027-02-01'
order by ordered_on;
