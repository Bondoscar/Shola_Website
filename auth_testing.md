# NexaCore Auth Testing

Admin credentials are in /app/memory/test_credentials.md.

## Quick test
```
curl -c cookies.txt -X POST $REACT_APP_BACKEND_URL/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@nexacore.com","password":"Admin@2026!"}'

curl -b cookies.txt $REACT_APP_BACKEND_URL/api/auth/me
```

## Checks
- Login returns access_token + sets `access_token` httpOnly cookie
- /api/auth/me returns user (id, email, name, role=admin)
- 5 wrong logins → 429 lockout for 15 min
- All `/api/admin/*` endpoints require valid token (401 without, 403 if non-admin)
