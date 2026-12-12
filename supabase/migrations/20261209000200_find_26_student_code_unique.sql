begin;

alter table public.profiles
    add constraint profiles_student_code_unique unique (student_code);

commit;
