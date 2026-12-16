BEGIN;

-- مجوز خواندن اطلاعات مشتریان را با شناسهٔ مرجع ثابت ثبت می‌کند.
INSERT INTO "permissions" ("id", "code", "created_at", "updated_at")
VALUES ('00000000-0000-4000-8000-000000000009', 'customer.read', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
ON CONFLICT ("code") DO NOTHING;

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM permissions
        WHERE id = '00000000-0000-4000-8000-000000000009'
          AND code = 'customer.read'
    ) OR (SELECT count(*) FROM permissions WHERE code = 'customer.read') <> 1 THEN
        RAISE EXCEPTION 'customer.read permission reference conflict';
    END IF;

    IF (SELECT count(*) FROM roles WHERE code = 'ADMIN') <> 1
       OR (SELECT count(*) FROM roles WHERE code = 'SUPER_ADMIN') <> 1 THEN
        RAISE EXCEPTION 'customer.read role reference is missing or duplicated';
    END IF;
END;
$$;

-- مجوز PII مشتریان را فقط به دو نقش تأییدشدهٔ مالک متصل می‌کند.
INSERT INTO "role_permissions" ("role_id", "permission_id", "granted_at")
SELECT r.id, p.id, CURRENT_TIMESTAMP
FROM "roles" r
CROSS JOIN "permissions" p
WHERE r.code IN ('ADMIN', 'SUPER_ADMIN')
  AND p.code = 'customer.read'
ON CONFLICT ("role_id", "permission_id") DO NOTHING;

DO $$
BEGIN
    IF (
        SELECT count(*)
        FROM role_permissions rp
        JOIN roles r ON r.id = rp.role_id
        JOIN permissions p ON p.id = rp.permission_id
        WHERE r.code IN ('ADMIN', 'SUPER_ADMIN')
          AND p.code = 'customer.read'
    ) <> 2 OR EXISTS (
        SELECT 1
        FROM role_permissions rp
        JOIN roles r ON r.id = rp.role_id
        JOIN permissions p ON p.id = rp.permission_id
        WHERE r.code NOT IN ('ADMIN', 'SUPER_ADMIN')
          AND p.code = 'customer.read'
    ) THEN
        RAISE EXCEPTION 'customer.read grant boundary is invalid';
    END IF;
END;
$$;

COMMIT;
