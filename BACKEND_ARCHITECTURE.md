# 🏗️ Backend Architecture - البنية المفصلة

## 📐 نظرة عامة على الـ Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                      CLIENT (Frontend)                       │
└────────────────────────────┬────────────────────────────────┘
                             │ HTTP/REST
┌────────────────────────────▼────────────────────────────────┐
│                    PRESENTATION LAYER                        │
│  (Controllers, Routes, HTTP Status Codes)                   │
└────────────────────────────┬────────────────────────────────┘
                             │
┌────────────────────────────▼────────────────────────────────┐
│                    MIDDLEWARE LAYER                          │
│  (Auth, Validation, Error Handling, Logging)               │
└────────────────────────────┬────────────────────────────────┘
                             │
┌────────────────────────────▼────────────────────────────────┐
│                  BUSINESS LOGIC LAYER                        │
│  (Services, Validators, Business Rules)                    │
└────────────────────────────┬────────────────────────────────┘
                             │
┌────────────────────────────▼────────────────────────────────┐
│                   DATA ACCESS LAYER                          │
│  (Repositories, Database Queries)                           │
└────────────────────────────┬────────────────────────────────┘
                             │
┌────────────────────────────▼────────────────────────────────┐
│                    DATABASE LAYER                            │
│  (PostgreSQL, Queries, Transactions)                        │
└─────────────────────────────────────────────────────────────┘
```

---

## 📁 البنية المجلدية المفصلة

```
src/
│
├── main.ts                          # نقطة الدخول الرئيسية
├── app.ts                           # تطبيق Express
│
├── config/                          # الإعدادات
│   ├── database.ts                  # إعدادات قاعدة البيانات
│   ├── env.ts                       # متغيرات البيئة
│   ├── constants.ts                 # الثوابت
│   └── logger.ts                    # إعدادات Logging
│
├── shared/                          # الأكواد المشتركة
│   ├── interfaces/                  # الواجهات
│   │   ├── IEntity.ts              # الواجهة الأساسية للكائنات
│   │   ├── IRepository.ts          # الواجهة الأساسية للـ Repositories
│   │   ├── IService.ts             # الواجهة الأساسية للـ Services
│   │   ├── IController.ts          # الواجهة الأساسية للـ Controllers
│   │   ├── IValidator.ts           # الواجهة الأساسية للـ Validators
│   │   ├── IErrorHandler.ts        # معالج الأخطاء
│   │   └── ILogger.ts              # الـ Logger
│   │
│   ├── middleware/                  # Middlewares
│   │   ├── errorHandler.ts         # معالجة الأخطاء العامة
│   │   ├── authMiddleware.ts       # التحقق من JWT
│   │   ├── roleMiddleware.ts       # التحقق من الأدوار
│   │   ├── validationMiddleware.ts # التحقق من المدخلات
│   │   ├── loggerMiddleware.ts     # تسجيل الطلبات
│   │   ├── corsMiddleware.ts       # CORS
│   │   └── rateLimitMiddleware.ts  # تحديد معدل الطلبات
│   │
│   ├── exceptions/                  # الاستثناءات المخصصة
│   │   ├── AppException.ts         # الاستثناء الأساسي
│   │   ├── ValidationException.ts  # أخطاء التحقق
│   │   ├── NotFoundException.ts     # غير موجود
│   │   ├── UnauthorizedException.ts# غير مصرح
│   │   ├── ForbiddenException.ts   # ممنوع
│   │   ├── ConflictException.ts    # تضارب
│   │   └── InternalServerError.ts  # خطأ داخلي
│   │
│   ├── dto/                         # Data Transfer Objects
│   │   ├── PaginationDto.ts        # Pagination العام
│   │   ├── ResponseDto.ts          # الـ Response العام
│   │   ├── ErrorDto.ts             # معلومات الخطأ
│   │   └── SearchDto.ts            # البحث العام
│   │
│   ├── utils/                       # الأدوات المشتركة
│   │   ├── logger.ts               # Logger
│   │   ├── validator.ts            # دوال التحقق العامة
│   │   ├── pagination.ts           # منطق Pagination
│   │   ├── dateUtils.ts            # التعامل مع التواريخ
│   │   ├── encryption.ts           # التشفير
│   │   └── stringUtils.ts          # أدوات النصوص
│   │
│   ├── constants/                   # الثوابت
│   │   ├── statusCodes.ts          # HTTP Status Codes
│   │   ├── messages.ts             # الرسائل المشتركة
│   │   ├── validation.ts           # قواعد التحقق
│   │   └── roles.ts                # الأدوار والصلاحيات
│   │
│   └── decorators/                  # Decorators (اختياري)
│       ├── Auth.ts                 # للـ Protected Routes
│       ├── Validate.ts             # للتحقق التلقائي
│       └── Cache.ts                # للـ Caching
│
├── modules/                         # الأنظمة/الميزات
│   ├── auth/                       # نظام المصادقة
│   │   ├── interfaces/
│   │   │   ├── IAuth.ts
│   │   │   ├── IAuthRepository.ts
│   │   │   ├── IAuthService.ts
│   │   │   └── ITokenService.ts
│   │   │
│   │   ├── repository/
│   │   │   ├── AuthRepository.ts
│   │   │   └── TokenRepository.ts
│   │   │
│   │   ├── service/
│   │   │   ├── AuthService.ts
│   │   │   ├── TokenService.ts
│   │   │   └── PasswordService.ts
│   │   │
│   │   ├── controller/
│   │   │   └── AuthController.ts
│   │   │
│   │   ├── dto/
│   │   │   ├── LoginDto.ts
│   │   │   ├── RegisterDto.ts
│   │   │   ├── TokenDto.ts
│   │   │   └── UserResponseDto.ts
│   │   │
│   │   ├── validator/
│   │   │   └── AuthValidator.ts
│   │   │
│   │   └── routes/
│   │       └── authRoutes.ts
│   │
│   ├── suppliers/                  # نظام الموردين
│   │   ├── interfaces/
│   │   │   ├── ISupplier.ts
│   │   │   ├── ISupplierRepository.ts
│   │   │   └── ISupplierService.ts
│   │   │
│   │   ├── repository/
│   │   │   └── SupplierRepository.ts
│   │   │
│   │   ├── service/
│   │   │   └── SupplierService.ts
│   │   │
│   │   ├── controller/
│   │   │   └── SupplierController.ts
│   │   │
│   │   ├── dto/
│   │   │   ├── CreateSupplierDto.ts
│   │   │   ├── UpdateSupplierDto.ts
│   │   │   └── SupplierResponseDto.ts
│   │   │
│   │   ├── validator/
│   │   │   └── SupplierValidator.ts
│   │   │
│   │   └── routes/
│   │       └── supplierRoutes.ts
│   │
│   ├── supplierPrices/            # نظام أسعار الموردين
│   │   └── ... (نفس البنية)
│   │
│   ├── purchaseOrders/            # نظام طلبات الشراء
│   │   └── ... (نفس البنية)
│   │
│   ├── customers/                 # نظام العملاء
│   │   └── ... (نفس البنية)
│   │
│   ├── sales/                     # نظام المبيعات
│   │   └── ... (نفس البنية)
│   │
│   ├── returns/                   # نظام الإرجاع
│   │   └── ... (نفس البنية)
│   │
│   ├── products/                  # نظام المنتجات
│   │   └── ... (نفس البنية)
│   │
│   ├── inventory/                 # نظام المخزون
│   │   └── ... (نفس البنية)
│   │
│   ├── tasks/                     # نظام المهام
│   │   └── ... (نفس البنية)
│   │
│   ├── notifications/             # نظام الإشعارات
│   │   └── ... (نفس البنية)
│   │
│   ├── reports/                   # نظام التقارير
│   │   ├── interfaces/
│   │   ├── service/
│   │   ├── controller/
│   │   ├── dto/
│   │   └── routes/
│   │
│   └── users/                     # نظام المستخدمين
│       └── ... (نفس البنية)
│
├── database/
│   ├── connection.ts              # اتصال البيانات
│   ├── migrations/                # الترحيلات (اختياري)
│   └── seeders/                   # البيانات الأولية (اختياري)
│
└── utils/
    ├── helpers.ts
    ├── validators.ts
    └── formatters.ts
```

---

## 🔄 تدفق الطلب (Request Flow)

```
1. CLIENT SENDS REQUEST
   │
   └──→ GET /api/suppliers/123

2. EXPRESS RECEIVES REQUEST
   │
   ├──→ CORS Middleware
   ├──→ Logger Middleware
   ├──→ Auth Middleware (تحقق JWT)
   ├──→ Role Middleware (تحقق الصلاحيات)
   └──→ Validation Middleware (تحقق المدخلات)

3. ROUTING
   │
   └──→ supplierRoutes.ts يجد الـ endpoint المناسب

4. CONTROLLER
   │
   ├──→ SupplierController.getById(id)
   ├──→ تحقق من المدخلات
   └──→ استدعاء Service

5. SERVICE LAYER
   │
   ├──→ SupplierService.getById(id)
   ├──→ Business Logic
   ├──→ Validation
   └──→ استدعاء Repository

6. REPOSITORY LAYER
   │
   ├──→ SupplierRepository.findById(id)
   ├──→ Database Query
   └──→ إرجاع النتيجة

7. SERVICE (continued)
   │
   ├──→ Map Entity إلى DTO
   └──→ إرجاع النتيجة

8. CONTROLLER (continued)
   │
   ├──→ Wrap في ResponseDto
   └──→ Send HTTP Response

9. RESPONSE TO CLIENT
   │
   └──→ HTTP 200 OK + JSON
```

---

## 🎯 مثال عملي: إنشاء مورد جديد

```
POST /api/suppliers
Content-Type: application/json

{
  "name": "شركة الواحة",
  "contact_person": "محمد علي",
  "phone": "0661234567",
  "email": "info@oasis.dz",
  "city": "الجزائر"
}

───────────────────────────────────────

1. Request تصل ل supplierRoutes.ts
   │
2. Controller يستقبل ل createSupplier()
   │
   ├──→ validator.validate(createSupplierDto)
   │    └─ إذا خطأ → throw ValidationException
   │
   └──→ service.create(createSupplierDto)

3. Service
   ├──→ validator.validateSupplierData(dto)
   ├──→ تحقق من عدم تكرار الاسم
   └──→ repository.create(supplier)

4. Repository
   ├──→ INSERT INTO suppliers (...)
   └──→ return createdSupplier

5. Service
   ├──→ map entity إلى DTO
   └──→ return SupplierResponseDto

6. Controller
   ├──→ wrap في ResponseDto
   └──→ res.status(201).json(response)

7. Response:
───────────────────────────────────────

HTTP 201 Created

{
  "success": true,
  "data": {
    "id": "uuid-123",
    "name": "شركة الواحة",
    "contact_person": "محمد علي",
    ...
  },
  "message": "تم إنشاء المورد بنجاح"
}
```

---

## 🛡️ Middleware Stack

```typescript
// ترتيب تطبيق الـ Middlewares مهم!

app.use(corsMiddleware);              // 1. CORS
app.use(loggerMiddleware);            // 2. Logging
app.use(express.json());              // 3. JSON Parser
app.use(rateLimitMiddleware);         // 4. Rate Limiting

app.use('/api', authMiddleware);      // 5. Auth (للـ API فقط)
app.use('/api', roleMiddleware);      // 6. Role Check

app.use(validationMiddleware);        // 7. Validation

app.use(errorHandler);                // 8. Error Handler (آخر واحد!)
```

---

## 🔐 Security Layers

```
Layer 1: HTTPS/TLS
   └─ Encryption in transit

Layer 2: Input Validation
   └─ Prevent injection attacks

Layer 3: Authentication (JWT)
   └─ Verify user identity

Layer 4: Authorization (Roles)
   └─ Verify user permissions

Layer 5: Rate Limiting
   └─ Prevent DDoS attacks

Layer 6: Prepared Statements
   └─ Prevent SQL injection

Layer 7: CORS
   └─ Prevent cross-origin attacks

Layer 8: Logging & Monitoring
   └─ Detect suspicious activity
```

---

## 📊 Database Layer Pattern

```typescript
// Repository Interface
interface IRepository<T> {
  create(item: T): Promise<T>;
  findAll(filter?: Filter, pagination?: Pagination): Promise<T[]>;
  findById(id: string): Promise<T>;
  update(id: string, item: Partial<T>): Promise<T>;
  delete(id: string): Promise<void>;
  count(filter?: Filter): Promise<number>;
}

// Service Interface (يضيف Business Logic)
interface IService<T> {
  create(dto: CreateDto): Promise<T>;
  getAll(filter?: Filter, pagination?: Pagination): Promise<T[]>;
  getById(id: string): Promise<T>;
  update(id: string, dto: UpdateDto): Promise<T>;
  delete(id: string): Promise<void>;
  // + business logic methods
}

// Controller Interface (يتعامل مع HTTP)
interface IController<T> {
  create(req: Request, res: Response): Promise<void>;
  getAll(req: Request, res: Response): Promise<void>;
  getById(req: Request, res: Response): Promise<void>;
  update(req: Request, res: Response): Promise<void>;
  delete(req: Request, res: Response): Promise<void>;
}
```

---

## 🔗 Dependency Injection Pattern

```typescript
// ❌ خطأ: Hard Dependencies
class SupplierService {
  private repository = new SupplierRepository();
  private validator = new SupplierValidator();
}

// ✅ صحيح: Injected Dependencies
class SupplierService implements ISupplierService {
  constructor(
    private repository: ISupplierRepository,
    private validator: ISupplierValidator,
    private logger: ILogger
  ) {}
}

// في التطبيق:
const repository = new SupplierRepository(db);
const validator = new SupplierValidator();
const logger = new Logger();
const service = new SupplierService(repository, validator, logger);
const controller = new SupplierController(service);
```

---

## 📝 Response Format الموحد

```typescript
// Success Response
{
  "success": true,
  "data": { /* البيانات */ },
  "message": "الرسالة",
  "timestamp": "2024-01-01T12:00:00Z"
}

// Paginated Response
{
  "success": true,
  "data": [ /* المصفوفة */ ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 50,
    "totalPages": 5
  },
  "message": "الرسالة",
  "timestamp": "2024-01-01T12:00:00Z"
}

// Error Response
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "البيانات غير صحيحة",
    "details": [
      { "field": "email", "message": "البريد غير صحيح" }
    ]
  },
  "timestamp": "2024-01-01T12:00:00Z"
}
```

---

## 🧪 Testing Strategy

```
Unit Tests
├─ Validator (مع مدخلات مختلفة)
├─ Service (مع mock Repository)
└─ Controller (مع mock Service)

Integration Tests
├─ Repository مع قاعدة البيانات الحقيقية
├─ Service مع Repository الحقيقي
└─ API مع كل الطبقات

End-to-End Tests
└─ Client → API → Database → Client
```

---

## 📈 Performance Considerations

```
1. Database Indexing
   ├─ فهرس للـ IDs
   ├─ فهرس للـ Foreign Keys
   └─ فهرس للحقول المستخدمة في البحث

2. Query Optimization
   ├─ استخدام SELECT محدد
   ├─ استخدام JOIN بحذر
   └─ تجنب N+1 queries

3. Caching
   ├─ Redis للـ cache عام
   ├─ In-memory للبيانات الثابتة
   └─ Client-side caching

4. Pagination
   ├─ Limit الصفوف
   ├─ استخدام Offset/Limit أو Cursor
   └─ Sort بحذر

5. Connection Pooling
   ├─ استخدام Pool بدل connections منفردة
   └─ تعيين حد أقصى للـ connections
```

---

## 🚀 Deployment Considerations

```
Development
└─ Local machine مع قاعدة بيانات محلية

Staging
├─ Test environment
├─ قاعدة بيانات منفصلة
└─ نفس الـ configuration كـ Production

Production
├─ Server/Cloud hosting
├─ Database backup و replication
├─ SSL/TLS certificates
├─ Environment variables آمنة
├─ Monitoring و Logging
└─ Load balancing (إن لزم)
```

---

**هذه البنية تضمن:**
✅ كود نظيف وسهل الصيانة  
✅ Scalability عالية  
✅ Security قوي  
✅ Testing سهل  
✅ Flexibility في التغييرات  
✅ Reusability للأكواد  

---

**التاريخ**: 2024  
**الحالة**: ✅ جاهز للاستخدام
