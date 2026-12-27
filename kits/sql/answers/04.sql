-- 4. 町ごとのお客さんの人数。列は city と people。町の名前の順
select city, count(*) as people from customers group by city order by city;
