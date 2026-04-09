-- ── Record counts ───────────────────────────────────────────────
SELECT 'User'        AS table_name, COUNT(*) AS row_count FROM "User"
UNION ALL
SELECT 'Meeting',      COUNT(*) FROM "Meeting"
UNION ALL
SELECT 'Transcript',   COUNT(*) FROM "Transcript"
UNION ALL
SELECT 'Summary',      COUNT(*) FROM "Summary"
UNION ALL
SELECT 'Task',         COUNT(*) FROM "Task"
UNION ALL
SELECT 'MeetingParticipant', COUNT(*) FROM "MeetingParticipant"
UNION ALL
SELECT 'TranscriptSegment',  COUNT(*) FROM "TranscriptSegment"
UNION ALL
SELECT 'IntegrationSettings', COUNT(*) FROM "IntegrationSettings";

-- ── Verify FK: Transcript.meetingId matches Meeting.id ──────────
SELECT 'Transcript FK' AS check_name,
  t.id AS transcript_id, t."meetingId", m.title AS meeting_title
FROM "Transcript" t
JOIN "Meeting" m ON m.id = t."meetingId";

-- ── Verify FK: Summary.meetingId matches Meeting.id ─────────────
SELECT 'Summary FK' AS check_name,
  s.id AS summary_id, s."meetingId", m.title AS meeting_title
FROM "Summary" s
JOIN "Meeting" m ON m.id = s."meetingId";

-- ── Verify Tasks linked to meeting + approved task ───────────────
SELECT t.title, t.priority, t.status, t.approved, t."meetingId"
FROM "Task" t
JOIN "Meeting" m ON m.id = t."meetingId"
WHERE m.title = 'E2E Verification Meeting'
ORDER BY t.priority;

-- ── Verify Meeting status transitioned to IN_PROGRESS ───────────
SELECT id, title, status FROM "Meeting" WHERE title = 'E2E Verification Meeting';

-- ── Orphan check: any Transcript with no matching Meeting? ───────
SELECT COUNT(*) AS orphaned_transcripts
FROM "Transcript" t
WHERE NOT EXISTS (SELECT 1 FROM "Meeting" m WHERE m.id = t."meetingId");

-- ── Orphan check: any Task with no matching Meeting? ────────────
SELECT COUNT(*) AS orphaned_tasks
FROM "Task" t
WHERE NOT EXISTS (SELECT 1 FROM "Meeting" m WHERE m.id = t."meetingId");
