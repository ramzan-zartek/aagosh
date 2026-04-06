# Zartek — Django REST Framework Standards

> Company-wide coding standards for all Django REST projects. Place this file at the project root.

## Tech Stack
- Python 3.14+, Django 5.2+, Django REST Framework 3.16+
- PostgreSQL (psycopg2-binary)
- JWT auth (djangorestframework-simplejwt + dj-rest-auth + django-allauth)
- AWS S3 (django-storages + boto3) for media/static in production
- Social auth: Google, Apple (via allauth)
- Env config: python-decouple (.env file)
- Scheduling: django-crontab or celery + redis

## Documentation Lookup (Context7)
Always use Context7 for up-to-date library docs:
- Add `use context7` to prompts when referencing any library
- For specific libs: `use library /django/django`, `use library /encode/django-rest-framework`
- Setup: `claude mcp add context7 -- npx -y @upstash/context7-mcp@latest`
- Prevents hallucinated APIs and ensures version-correct code

## Project Structure
```
config/              # Django project config (settings, urls, wsgi, permissions, storage_backends)
app_one/             # Each app = one domain/feature area
app_two/             # Keep apps small and focused
```

### Per-App File Layout (standard for all apps)
```
app_name/
├── models.py         # Data models (one model per concept)
├── serializers.py    # DRF serializers (separate list/detail/create)
├── views.py          # ViewSets (registered with DefaultRouter)
├── services.py       # Business logic (keep views thin)
├── signals.py        # Django signals (post_save, pre_save, etc.)
├── filters.py        # django-filter FilterSets
├── utils.py          # Helper/utility functions
├── admin.py          # Django admin config
├── urls.py           # Only if app has custom URL patterns outside router
└── management/commands/  # Custom management commands
```

## Architecture Rules

### Models
- Custom User model with email as USERNAME_FIELD (no username field)
- Dynamic role-based permissions via a UserType model (ForeignKey from User)
- `auto_now_add` for created_at, `auto_now` for updated_at
- Prefer `is_active` soft-delete over hard deletes
- Use `unique_together` / `UniqueConstraint` for composite keys
- Use Django choices for all status/type fields
- JSONField for flexible structured data (e.g., accepted methods, config)

### Serializers
- One `serializers.py` per app with multiple serializer classes
- Separate serializers: `ListSerializer` (minimal), `DetailSerializer` (full), `CreateSerializer`
- Serializers handle validation and data transformation ONLY — not business logic
- Cross-field validation in `validate()` method
- Use `read_only_fields` for computed/related data
- Never do heavy DB queries inside serializers

### ViewSets & Routing
- All ViewSets registered via DRF `DefaultRouter` at `/api/`
- Use `ModelViewSet` as default; `ReadOnlyModelViewSet` for read-only resources
- Custom endpoints via `@action(detail=True/False)` decorator
- Keep views thin — delegate business logic to `services.py`
- Use `perform_create()` / `perform_update()` to inject logic on save
- Override `get_queryset()` for filtering, not `list()`

### Services Layer
- Complex business logic lives in `services.py` — NOT in views or serializers
- Multi-step workflows (create user + send email + assign role) go here
- Database queries beyond simple CRUD go in services
- Services are plain Python functions or classes — no DRF dependency

### Permissions
- Centralized permission classes in `config/permissions.py`
- Object-level permissions for resource ownership checks
- Dynamic sub-admin permissions via UserType boolean fields
- Default: `IsAuthenticated` globally, then role-specific per ViewSet
- Helpers: `get_user_type_code()`, `is_admin_type()`, `is_sub_admin_type()`

### Authentication
- JWT via simplejwt with token rotation enabled and blacklist on logout
- Social: Google + Apple OAuth via django-allauth
- Password reset via token-based email flow
- Custom TokenRefreshView in `config/views.py`

## API Conventions
- URL format: `/api/{resource}/` (plural, kebab-case)
- DateTime format: `%Y-%m-%d %H:%M:%S`
- Pagination: PageNumberPagination, PAGE_SIZE=20
- Filtering: SearchFilter, OrderingFilter, django-filter
- File uploads: max 100MB (DATA_UPLOAD_MAX_MEMORY_SIZE)
- Response: JSON, standard HTTP status codes (201, 400, 401, 403, 404)

## Standard URL Patterns (all projects)
```
/api/                         — DefaultRouter (all ViewSets)
/api/auth/                    — dj-rest-auth (login, logout, password reset)
/api/auth/registration/       — User registration
/api/auth/google/             — Google OAuth
/api/auth/apple/              — Apple OAuth
/api/auth/token/refresh/      — JWT refresh (with rotation)
/api/auth/token/verify/       — JWT verify
/admin/                       — Django admin
```

## Common Commands
```bash
source venv/bin/activate                    # Activate virtualenv
python manage.py runserver                  # Dev server
python manage.py makemigrations             # Generate migrations
python manage.py migrate                    # Apply migrations
python manage.py createsuperuser            # Create admin user
python manage.py collectstatic              # Collect static (production)
python manage.py test                       # Run all tests
python manage.py show_urls                  # List all URLs (django-extensions)
```

## Environment Variables
Configured via `.env` using python-decouple. **NEVER commit `.env` files.**
```
SECRET_KEY, DEBUG, ALLOWED_HOSTS
DB_NAME, DB_USER, DB_PASSWORD, DB_HOST, DB_PORT
CORS_ALLOWED_ORIGINS, CSRF_TRUSTED_ORIGINS
EMAIL_HOST, EMAIL_PORT, EMAIL_HOST_USER, EMAIL_HOST_PASSWORD, DEFAULT_FROM_EMAIL
GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET
APPLE_CLIENT_ID, APPLE_CLIENT_SECRET, APPLE_KEY_ID, APPLE_PRIVATE_KEY
USE_S3, AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY, AWS_STORAGE_BUCKET_NAME, AWS_S3_REGION_NAME
FRONTEND_URL
```
Always provide a `.env.example` with all keys (no values) in every project.

## Security Rules
- NEVER hardcode secrets — always use env vars via python-decouple
- DEBUG=False in production (always verify before deploy)
- Production: SECURE_SSL_REDIRECT=True, SESSION_COOKIE_SECURE=True, CSRF_COOKIE_SECURE=True, SECURE_HSTS_SECONDS=31536000
- Validate all input at serializer level — never trust raw request data
- Use Django ORM only — never raw SQL with string formatting
- Sanitize file uploads (validate type, size, extension before saving)
- CORS: whitelist specific origins only, never ALLOW_ALL_ORIGINS in production
- Keep dependencies updated — run `pip list --outdated` regularly
- Pin all dependency versions in requirements.txt

## Storage (AWS S3)
- Toggle via `USE_S3` env var (FileSystemStorage in dev, S3 in production)
- Custom backends in `config/storage_backends.py`:
  - `StaticStorage`: location='static', no ACLs, no file overwrite
  - `PublicMediaStorage`: location='media', no ACLs, no auth querystring
- All projects must support both local and S3 storage seamlessly

## Query Optimization
- Always use `select_related()` for ForeignKey fields in `get_queryset()`
- Use `prefetch_related()` for ManyToMany and reverse FK relations
- Annotate computed fields at DB level when possible
- Avoid N+1 queries — verify with django-debug-toolbar in dev
- Use `.only()` / `.defer()` for large models when only few fields needed

## Git Workflow
- `main`: production
- `development`: active development
- Feature: `feature/[description]`
- Bugfix: `bugfix/[description]`
- PRs against `main`
- Always verify migrations before merging
- Never commit .env, media uploads, or sqlite databases

## Code Style
- PEP 8 for all Python code
- Type hints for function signatures in services and utils
- Docstrings only for complex business logic
- No comments for obvious code — explain "why", not "what"
- Import order: stdlib → django → third-party → local apps
- No unused imports, no unused variables

## Testing Guidelines
- Use DRF's `APITestCase` and `APIClient` for all API tests
- Test all permission combinations (admin, owner, customer, unauthenticated)
- Test serializer validation (valid + invalid data)
- Test custom `@action` endpoints and edge cases
- Use `factory_boy` + `faker` for test data, not fixtures
- Run `coverage run manage.py test && coverage report` for coverage

## Recommended Tools
- `django-debug-toolbar` — query inspection and profiling in dev
- `django-extensions` — shell_plus, show_urls, graph_models
- `django-filter` — declarative queryset filtering for APIs
- `drf-spectacular` — OpenAPI 3.0 / Swagger docs generation
- `django-silk` — request/response profiling and SQL monitoring
- `celery` + `redis` — async task queue (for heavy background jobs)
- `factory-boy` + `faker` — test data generation
- `coverage` — test coverage reporting
- `pre-commit` — git hooks for linting and formatting
- `black` + `isort` + `flake8` — code formatting and linting
