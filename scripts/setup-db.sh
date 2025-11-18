#!/bin/bash

# Script tự động setup database (macOS/Linux)

echo "🚀 Setting up database..."
echo ""

# Check if PostgreSQL is installed
if ! command -v psql &> /dev/null; then
    echo "❌ PostgreSQL is not installed!"
    echo ""
    echo "Install PostgreSQL:"
    echo "  macOS: brew install postgresql@16"
    echo "  Ubuntu: sudo apt install postgresql postgresql-contrib"
    exit 1
fi

echo "✅ PostgreSQL is installed"

# Check if PostgreSQL is running
if ! pg_isready &> /dev/null; then
    echo "⚠️  PostgreSQL is not running. Starting..."
    
    # Try to start PostgreSQL
    if [[ "$OSTYPE" == "darwin"* ]]; then
        brew services start postgresql@16
    else
        sudo systemctl start postgresql
    fi
    
    sleep 2
    
    if ! pg_isready &> /dev/null; then
        echo "❌ Failed to start PostgreSQL"
        exit 1
    fi
fi

echo "✅ PostgreSQL is running"

# Create database
echo ""
echo "Creating database 'nhanh_shopify_sync'..."

createdb -U postgres nhanh_shopify_sync 2>/dev/null

if [ $? -eq 0 ]; then
    echo "✅ Database created successfully"
else
    echo "⚠️  Database might already exist (this is OK)"
fi

# Check .env.local
echo ""
if [ ! -f .env.local ]; then
    echo "⚠️  .env.local not found. Creating from template..."
    cp .env .env.local
    echo "✅ Created .env.local"
    echo ""
    echo "⚠️  IMPORTANT: Edit .env.local and fill in your credentials!"
    echo "   Especially change the PostgreSQL password!"
    echo ""
else
    echo "✅ .env.local exists"
fi

# Run Prisma commands
echo ""
echo "Running Prisma setup..."
npm run db:generate
npm run db:push

echo ""
echo "✅ Database setup complete!"
echo ""
echo "Next steps:"
echo "1. Edit .env.local with your API credentials"
echo "2. Run: npm run db:seed (optional - for demo data)"
echo "3. Run: npm run dev"
echo ""
