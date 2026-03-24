#!/bin/bash
# Howchat Database Setup Script
# Script to quickly setup the complete Howchat database

echo "╔════════════════════════════════════════════════════════════════╗"
echo "║         Howchat Database Setup - سكريبت إعداد قاعدة البيانات    ║"
echo "╚════════════════════════════════════════════════════════════════╝"
echo ""

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Check if PostgreSQL is installed
echo -e "${BLUE}[1/4]${NC} التحقق من تثبيت PostgreSQL..."
if ! command -v psql &> /dev/null; then
    echo -e "${RED}❌ PostgreSQL غير مثبت${NC}"
    echo "يرجى تثبيت PostgreSQL أولاً"
    exit 1
fi
echo -e "${GREEN}✅ PostgreSQL مثبت${NC}"
echo ""

# Prompt for database name
echo -e "${BLUE}[2/4]${NC} إعدادات الاتصال:"
read -p "اسم المستخدم (username) [postgres]: " DB_USER
DB_USER=${DB_USER:-postgres}

read -p "اسم قاعدة البيانات [howchat]: " DB_NAME
DB_NAME=${DB_NAME:-howchat}

read -p "هوست قاعدة البيانات [localhost]: " DB_HOST
DB_HOST=${DB_HOST:-localhost}

read -sp "كلمة المرور: " DB_PASSWORD
echo ""
echo ""

# Check if database exists
echo -e "${BLUE}[3/4]${NC} التحقق من وجود قاعدة البيانات..."
if PGPASSWORD=$DB_PASSWORD psql -h $DB_HOST -U $DB_USER -l 2>/dev/null | grep -q "$DB_NAME"; then
    echo -e "${YELLOW}⚠️  قاعدة البيانات '$DB_NAME' موجودة بالفعل${NC}"
    read -p "هل تريد حذفها وإنشاء قاعدة جديدة؟ (y/n): " CONFIRM
    if [ "$CONFIRM" = "y" ]; then
        echo "جاري حذف القاعدة..."
        PGPASSWORD=$DB_PASSWORD dropdb -h $DB_HOST -U $DB_USER $DB_NAME 2>/dev/null
        if [ $? -eq 0 ]; then
            echo -e "${GREEN}✅ تم حذف القاعدة${NC}"
        fi
    else
        echo -e "${YELLOW}تم الإلغاء${NC}"
        exit 0
    fi
fi

# Create database
echo "جاري إنشاء قاعدة البيانات '$DB_NAME'..."
PGPASSWORD=$DB_PASSWORD createdb -h $DB_HOST -U $DB_USER $DB_NAME
if [ $? -eq 0 ]; then
    echo -e "${GREEN}✅ تم إنشاء قاعدة البيانات${NC}"
else
    echo -e "${RED}❌ فشل إنشاء قاعدة البيانات${NC}"
    exit 1
fi
echo ""

# Run schema file
echo -e "${BLUE}[4/4]${NC} جاري تحميل الـ Schema..."
SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"
SCHEMA_FILE="$SCRIPT_DIR/complete_schema.sql"

if [ ! -f "$SCHEMA_FILE" ]; then
    echo -e "${RED}❌ ملف الـ Schema غير موجود: $SCHEMA_FILE${NC}"
    exit 1
fi

PGPASSWORD=$DB_PASSWORD psql -h $DB_HOST -U $DB_USER -d $DB_NAME -f "$SCHEMA_FILE"

if [ $? -eq 0 ]; then
    echo -e "${GREEN}✅ تم تحميل الـ Schema بنجاح${NC}"
    echo ""
    echo "╔════════════════════════════════════════════════════════════════╗"
    echo "║              ✅ تم إعداد قاعدة البيانات بنجاح!                ║"
    echo "╚════════════════════════════════════════════════════════════════╝"
    echo ""
    echo -e "${YELLOW}📝 معلومات الاتصال:${NC}"
    echo "  Host: $DB_HOST"
    echo "  Database: $DB_NAME"
    echo "  User: $DB_USER"
    echo ""
    echo -e "${YELLOW}🔐 بيانات المسؤول الافتراضية:${NC}"
    echo "  Username: admin"
    echo "  Password: admin123"
    echo ""
    echo -e "${RED}⚠️  تحذير: يجب تغيير كلمة المرور في الإنتاج!${NC}"
    echo ""
    echo -e "${BLUE}📊 إحصائيات القاعدة:${NC}"
    PGPASSWORD=$DB_PASSWORD psql -h $DB_HOST -U $DB_USER -d $DB_NAME -c "
    SELECT 
        (SELECT count(*) FROM information_schema.tables WHERE table_schema = 'public' AND table_type = 'BASE TABLE') as \"عدد الجداول\",
        (SELECT count(*) FROM information_schema.views WHERE table_schema = 'public') as \"عدد المشاهد\",
        (SELECT count(*) FROM information_schema.indexes WHERE schemaname = 'public') as \"عدد الفهارس\";
    " 2>/dev/null
else
    echo -e "${RED}❌ فشل تحميل الـ Schema${NC}"
    echo "يرجى مراجعة رسالة الخطأ أعلاه"
    exit 1
fi
