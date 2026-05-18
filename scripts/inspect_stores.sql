
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'stores';

SELECT * FROM pg_policies WHERE tablename = 'stores';
