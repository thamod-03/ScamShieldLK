-- F-09: retain private source reports only while linked to an active published summary.
-- Once the summary is withdrawn, expired source reports are removed by the next cleanup.
select cron.unschedule(jobid)
from cron.job
where jobname = 'scamshield-delete-expired-reports';

select cron.schedule(
  'scamshield-delete-expired-reports',
  '17 2 * * *',
  $job$
    delete from public.reports r
    where r.delete_at <= now()
      and not exists (
        select 1
        from public.alert_reports ar
        join public.alerts a on a.id = ar.alert_id
        where ar.report_id = r.id
          and a.status = 'published'
      );
  $job$
);

comment on column public.reports.delete_at is
  '90-day private report expiry; cleanup defers deletion while the report backs a published anonymized alert.';
