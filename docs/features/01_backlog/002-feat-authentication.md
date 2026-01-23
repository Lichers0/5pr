# 002-feat-authentication

## 1. Feature Name
002-feat-authentication

## 2. Elevator Pitch
Система аутентификации с тремя методами входа: email + пароль с рекомендуемой 2FA (TOTP), Passkeys для беспарольного входа, и Telegram Login через бота. Email не обязателен — можно зарегистрироваться только через Telegram.

## 3. Problem & Value (User Stories)
- As User, I want to sign up with email/password, so that I have a traditional account
- As User, I want to enable 2FA, so that my account is more secure
- As User, I want to login with Passkey, so that I don't need to remember passwords
- As User, I want to login via Telegram bot, so that I can sign in quickly
- As User, I want to manage my auth methods, so that I can add/remove login options

## 4. Happy Path Scenarios

### Scenario A: Email + Password + 2FA
1. User enters email and password
2. System validates credentials
3. System prompts for TOTP code (if enabled)
4. User enters code from authenticator app
5. User logged in

### Scenario B: Passkey Login
1. User clicks "Login with Passkey"
2. Browser shows available passkeys
3. User confirms with biometrics
4. User logged in (no password, no 2FA)

### Scenario C: Telegram Login
1. User clicks "Login via Telegram"
2. Modal shows QR code + link to bot
3. User opens bot in Telegram, clicks button
4. Site detects confirmation (polling)
5. User logged in

## 5. Non-goals
- OAuth providers (Google, Apple) — later
- SMS-based 2FA
- Magic Link (email code)

## 6. Technical Stack

```
Rails 8 Authentication Generator
├── bcrypt              → passwords
├── rotp + rqrcode      → TOTP 2FA
├── webauthn            → Passkeys
└── telegram-bot-ruby   → Telegram bot (webhook in Rails)

Frontend: React + Inertia + Tailwind + Vite
├── @simplewebauthn/browser → WebAuthn client
```

## 7. Database Schema

### users
| Column | Type | Notes |
|--------|------|-------|
| id | bigint | PK |
| email | string | nullable, unique |
| encrypted_password | string | nullable |
| otp_secret | string | nullable, encrypted |
| otp_enabled | boolean | default: false |
| telegram_id | string | nullable, unique |
| telegram_username | string | nullable |
| created_at | datetime | |
| updated_at | datetime | |

### sessions
| Column | Type | Notes |
|--------|------|-------|
| id | bigint | PK |
| user_id | bigint | FK |
| token | string | unique |
| user_agent | string | nullable |
| ip_address | string | nullable |
| created_at | datetime | |
| updated_at | datetime | |

### passkeys
| Column | Type | Notes |
|--------|------|-------|
| id | bigint | PK |
| user_id | bigint | FK |
| external_id | string | unique, credential ID |
| public_key | text | |
| sign_count | integer | default: 0 |
| label | string | nullable, "MacBook", "iPhone" |
| created_at | datetime | |
| updated_at | datetime | |

### telegram_auth_requests
| Column | Type | Notes |
|--------|------|-------|
| id | bigint | PK |
| token | string | unique |
| telegram_id | string | nullable |
| user_id | bigint | nullable, FK |
| status | string | pending/confirmed/expired |
| expires_at | datetime | |
| created_at | datetime | |
| updated_at | datetime | |

## 8. Routes

```ruby
# Login/Logout
get    "/login",   to: "sessions#new"
post   "/login",   to: "sessions#create"
delete "/logout",  to: "sessions#destroy"

# Registration
get    "/signup",  to: "registrations#new"
post   "/signup",  to: "registrations#create"

# 2FA
post   "/login/2fa",           to: "sessions#verify_otp"
get    "/settings/2fa",        to: "two_factor#show"
post   "/settings/2fa/enable", to: "two_factor#create"
delete "/settings/2fa",        to: "two_factor#destroy"

# Passkey
post   "/login/passkey/options", to: "passkey_sessions#options"
post   "/login/passkey/verify",  to: "passkey_sessions#verify"
get    "/settings/passkeys",     to: "passkeys#index"
post   "/settings/passkeys",     to: "passkeys#create"
delete "/settings/passkeys/:id", to: "passkeys#destroy"

# Telegram
post   "/auth/telegram/init",          to: "telegram_auth#init"
get    "/auth/telegram/status/:token", to: "telegram_auth#status"
post   "/telegram/webhook",            to: "telegram_webhook#handle"
delete "/settings/telegram",           to: "telegram_links#destroy"

# Password Reset
get    "/forgot-password",       to: "passwords#new"
post   "/forgot-password",       to: "passwords#create"
get    "/reset-password/:token", to: "passwords#edit"
patch  "/reset-password/:token", to: "passwords#update"
```

## 9. Pages (Inertia)

```
pages/
├── auth/
│   ├── login.tsx
│   ├── signup.tsx
│   ├── verify-2fa.tsx
│   ├── forgot-password.tsx
│   └── reset-password.tsx
└── settings/
    └── security.tsx   # Password, 2FA, Passkeys, Telegram
```

## 10. Components

```
components/features/auth/
├── login-form.tsx
├── signup-form.tsx
├── passkey-button.tsx
├── telegram-auth-modal.tsx   # QR + link + polling
├── two-factor-setup.tsx
├── two-factor-input.tsx
└── passkey-list.tsx
```

## 11. Telegram Flow

```
1. POST /auth/telegram/init
   → Create TelegramAuthRequest(token, status: pending, expires_at: +5 min)
   → Return { token, bot_url: "t.me/bot?start={token}", qr_data }

2. Frontend shows modal:
   ┌────────────────────────────┐
   │  Login via Telegram        │
   │                            │
   │  [QR]     [Open in TG]     │
   │                            │
   │  Waiting...                │
   └────────────────────────────┘

3. Polling every 2 sec:
   GET /auth/telegram/status/{token}
   → { status: "pending" | "confirmed" }

4. User clicks button in bot:
   → Webhook POST /telegram/webhook
   → Update TelegramAuthRequest(status: confirmed, telegram_id: X)
   → Find/create User by telegram_id
   → Create Session

5. Polling receives confirmed:
   → router.visit('/') — user is authorized
```

## 12. Business Logic

```ruby
class User < ApplicationRecord
  # Cannot remove last auth method
  def can_remove_password?
    has_passkey? || has_telegram?
  end

  def can_remove_passkey?(passkey)
    passkeys.count > 1 || has_password? || has_telegram?
  end

  def can_unlink_telegram?
    has_passkey? || has_password?
  end

  def requires_2fa_prompt?
    has_password? && !otp_enabled? && !has_passkey?
  end
end
```

### Authentication Priority
```
Passkey login     → No 2FA required (already 2 factors)
Telegram login    → No 2FA required (Telegram is 2nd factor)
Password login    → 2FA required if enabled, recommended if not
```

## 13. Security

### Rate Limiting
- Login: 5 attempts per 15 min per IP
- 2FA: 5 attempts per 15 min per user
- Password reset: 3 requests per hour per email

### Session
- Secure, httpOnly cookies
- Expiry: 30 days with activity

### Telegram
- Verify webhook signature
- Token expires in 5 minutes

## 14. Dependencies

### Gemfile
```ruby
gem "bcrypt"            # already in Rails 8
gem "rotp"              # TOTP
gem "rqrcode"           # QR codes
gem "webauthn"          # Passkeys
gem "telegram-bot-ruby" # Telegram bot
```

### package.json
```json
"@simplewebauthn/browser": "^10.0.0"
```

## 15. Implementation Order

| # | Phase | Tasks |
|---|-------|-------|
| 1 | Base | `rails g authentication`, migrations, models |
| 2 | Email + password | Registration, login, password reset |
| 3 | TOTP 2FA | Setup, verification, recovery codes |
| 4 | Passkeys | WebAuthn registration and login |
| 5 | Telegram | Bot, webhook, QR, polling |
| 6 | UI | Login pages, security settings |
| 7 | Security | Rate limiting, validations |

## 16. Risks & Questions
- [ ] Telegram bot token — environment variable
- [ ] WebAuthn relying party ID — domain config
- [ ] Recovery flow if user loses all auth methods

## 17. Related Features
- Blocked by: None
- Blocks: All authenticated features
