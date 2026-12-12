-- Direct database inserts must not be able to duplicate a student code.
DO $$
DECLARE
    v_first uuid := gen_random_uuid();
    v_second uuid := gen_random_uuid();
    v_code text := lpad((floor(random() * 1000000000))::bigint::text, 9, '0');
BEGIN
    INSERT INTO auth.users (id, email, raw_user_meta_data, created_at)
    VALUES
        (v_first, v_first::text || '@alumnos.findit.test', '{}'::jsonb, now()),
        (v_second, v_second::text || '@alumnos.findit.test', '{}'::jsonb, now());

    INSERT INTO public.profiles (id, full_name, student_code)
    VALUES (v_first, 'FIND-26 uniqueness probe one', v_code);

    BEGIN
        INSERT INTO public.profiles (id, full_name, student_code)
        VALUES (v_second, 'FIND-26 uniqueness probe two', v_code);
    EXCEPTION WHEN unique_violation THEN
        DELETE FROM public.profiles WHERE id IN (v_first, v_second);
        DELETE FROM auth.users WHERE id IN (v_first, v_second);
        RETURN;
    END;

    RAISE EXCEPTION 'Student code uniqueness was not enforced by the database';
END;
$$;
