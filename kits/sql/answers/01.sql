-- 1. 札幌のお客さんの名前を、番号の順に出す。列は name
select name from customers where city = '札幌' order by id;
