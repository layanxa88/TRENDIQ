INSERT INTO "User" (id, name, email, "passwordHash", role, "createdAt", "updatedAt")
VALUES ('test-user-001', 'Test User', 'test@trend.app', 'hashed_pw', 'USER', NOW(), NOW())
ON CONFLICT (id) DO NOTHING;
