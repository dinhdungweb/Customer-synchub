@echo off
REM Script tự động setup database (Windows)

echo 🚀 Setting up database...
echo.

REM Check if PostgreSQL is installed
where psql >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo ❌ PostgreSQL is not installed!
    echo.
    echo Download from: https://www.postgresql.org/download/windows/
    exit /b 1
)

echo ✅ PostgreSQL is installed

REM Check if PostgreSQL is running
pg_isready >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo ⚠️  PostgreSQL is not running
    echo Please start PostgreSQL service from Services or pgAdmin
    exit /b 1
)

echo ✅ PostgreSQL is running

REM Create database
echo.
echo Creating database 'nhanh_shopify_sync'...

createdb -U postgres nhanh_shopify_sync 2>nul

if %ERRORLEVEL% EQU 0 (
    echo ✅ Database created successfully
) else (
    echo ⚠️  Database might already exist (this is OK)
)

REM Check .env.local
echo.
if not exist .env.local (
    echo ⚠️  .env.local not found. Creating from template...
    copy .env .env.local >nul
    echo ✅ Created .env.local
    echo.
    echo ⚠️  IMPORTANT: Edit .env.local and fill in your credentials!
    echo    Especially change the PostgreSQL password!
    echo.
) else (
    echo ✅ .env.local exists
)

REM Run Prisma commands
echo.
echo Running Prisma setup...
call npm run db:generate
call npm run db:push

echo.
echo ✅ Database setup complete!
echo.
echo Next steps:
echo 1. Edit .env.local with your API credentials
echo 2. Run: npm run db:seed (optional - for demo data)
echo 3. Run: npm run dev
echo.

pause
