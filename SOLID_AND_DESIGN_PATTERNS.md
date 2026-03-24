# 🎯 SOLID Principles و Design Patterns شرح مفصل

---

## 1️⃣ SOLID Principles

### **S - Single Responsibility Principle (SRP)**

**التعريف**: كل فئة/دالة يجب أن تكون مسؤولة عن شيء واحد فقط.

#### ❌ مثال خاطئ:
```typescript
class SupplierManager {
  // مسؤولية 1: إدارة البيانات
  create(supplier: Supplier) {
    // INSERT into database
  }
  
  // مسؤولية 2: التحقق من الصحة
  validate(supplier: Supplier) {
    // Check if valid
  }
  
  // مسؤولية 3: الحفظ في قاعدة البيانات
  save(supplier: Supplier) {
    // Save to DB
  }
  
  // مسؤولية 4: إرسال البريد الإلكتروني
  sendWelcomeEmail(supplier: Supplier) {
    // Send email
  }
  
  // مسؤولية 5: تسجيل السجلات
  log(message: string) {
    // Log message
  }
}
```

#### ✅ مثال صحيح:
```typescript
// فئة واحدة = مسؤولية واحدة

// 1. مسؤول عن التحقق فقط
class SupplierValidator implements IValidator {
  validate(supplier: Supplier): ValidationError[] {
    // Validation logic
  }
}

// 2. مسؤول عن البيانات فقط
class SupplierRepository implements IRepository {
  create(supplier: Supplier): Promise<Supplier> {
    // Database insert
  }
}

// 3. مسؤول عن منطق العمل فقط
class SupplierService implements ISupplierService {
  constructor(
    private repository: IRepository,
    private validator: IValidator
  ) {}
  
  create(dto: CreateSupplierDto): Promise<Supplier> {
    const errors = this.validator.validate(dto);
    if (errors.length > 0) throw new ValidationException(errors);
    return this.repository.create(dto);
  }
}

// 4. مسؤول عن الـ HTTP فقط
class SupplierController {
  constructor(private service: ISupplierService) {}
  
  async create(req: Request, res: Response) {
    const result = await this.service.create(req.body);
    res.json(result);
  }
}

// 5. مسؤول عن البريد فقط
class EmailService {
  sendWelcome(supplier: Supplier): Promise<void> {
    // Send email
  }
}

// 6. مسؤول عن الـ Logging فقط
class Logger {
  info(message: string): void {
    // Log
  }
}
```

**الفوائد:**
✅ كود أسهل للفهم  
✅ سهل الاختبار (يمكن test كل فئة بمنفردها)  
✅ سهل التعديل والصيانة  
✅ قابل لإعادة الاستخدام  

---

### **O - Open/Closed Principle (OCP)**

**التعريف**: الفئة يجب أن تكون مفتوحة للتوسع، مغلقة للتعديل.

#### ❌ مثال خاطئ:
```typescript
// يجب تعديل الفئة في كل مرة نضيف payment method جديد
class PaymentProcessor {
  process(supplier: Supplier, method: string, amount: number) {
    if (method === 'CASH') {
      // Process cash payment
    } else if (method === 'TRANSFER') {
      // Process transfer payment
    } else if (method === 'CHEQUE') {
      // Process cheque payment
    }
    // إذا أضفنا method جديد، يجب تعديل الفئة!
  }
}
```

#### ✅ مثال صحيح:
```typescript
// واجهة للـ payment methods
interface IPaymentMethod {
  process(amount: number): Promise<void>;
}

// تطبيق لكل payment method
class CashPayment implements IPaymentMethod {
  process(amount: number): Promise<void> {
    // Cash logic
  }
}

class TransferPayment implements IPaymentMethod {
  process(amount: number): Promise<void> {
    // Transfer logic
  }
}

class ChequePayment implements IPaymentMethod {
  process(amount: number): Promise<void> {
    // Cheque logic
  }
}

// الـ Processor مفتوح للتوسع، مغلق للتعديل
class PaymentProcessor {
  process(supplier: Supplier, payment: IPaymentMethod, amount: number) {
    return payment.process(amount);
    // لا حاجة للتعديل عند إضافة payment method جديد!
    // فقط نضيف class جديد ينفذ الواجهة
  }
}

// إضافة payment method جديد:
class CryptoCurrencyPayment implements IPaymentMethod {
  process(amount: number): Promise<void> {
    // Crypto logic
  }
}
// لا حاجة لتعديل PaymentProcessor!
```

**الفوائد:**
✅ سهل الإضافة والتوسع  
✅ عدم التأثير على الكود القديم  
✅ أقل bugs عند الإضافة  

---

### **L - Liskov Substitution Principle (LSP)**

**التعريف**: يمكن استبدال أي object بـ sub-object بدون تكسير البرنامج.

#### ❌ مثال خاطئ:
```typescript
// Square لا يجب يكون Square من Rectangle!
class Rectangle {
  width: number;
  height: number;
  
  setWidth(w: number) { this.width = w; }
  setHeight(h: number) { this.height = h; }
  getArea() { return this.width * this.height; }
}

class Square extends Rectangle {
  // مشكلة: Square لديه الخاصية نفسها لـ width و height
  // لكن Rectangle يفترض أنهما مختلفة
  setWidth(w: number) {
    this.width = w;
    this.height = w; // ✗ هذا يكسر التوقعات
  }
}

// استخدام:
let rect: Rectangle = new Square();
rect.setWidth(5);
rect.setHeight(4);
console.log(rect.getArea()); // يتوقع 20، لكن يحصل على 16!
```

#### ✅ مثال صحيح:
```typescript
// كل نوع له السلوك الخاص به
interface IShape {
  getArea(): number;
}

class Rectangle implements IShape {
  constructor(private width: number, private height: number) {}
  
  getArea(): number {
    return this.width * this.height;
  }
}

class Square implements IShape {
  constructor(private side: number) {}
  
  getArea(): number {
    return this.side * this.side;
  }
}

// الاستخدام:
function printArea(shape: IShape) {
  console.log(shape.getArea());
}

printArea(new Rectangle(5, 4));  // ✓ 20
printArea(new Square(5));        // ✓ 25
```

**الفائدة:**
✅ البرنامج يعمل بشكل متوقع  
✅ لا مفاجآت غير سارة  

---

### **I - Interface Segregation Principle (ISP)**

**التعريف**: الواجهات يجب أن تكون صغيرة ومحددة، لا واجهات كبيرة وشاملة.

#### ❌ مثال خاطئ:
```typescript
// واجهة كبيرة جداً
interface IRepository {
  // CRUD
  create(item: any): Promise<any>;
  findAll(): Promise<any[]>;
  findById(id: string): Promise<any>;
  update(item: any): Promise<any>;
  delete(id: string): Promise<void>;
  
  // Search
  search(query: string): Promise<any[]>;
  
  // Reporting
  getStatistics(): Promise<any>;
  getReport(): Promise<any>;
  
  // Caching
  clearCache(): Promise<void>;
  
  // Exports
  exportToCSV(): Promise<string>;
  exportToJSON(): Promise<string>;
}

// المشكلة: بعض الـ repositories لا تحتاج كل هذه الأشياء!
class ReadOnlyRepository implements IRepository {
  // اضطر لتنفيذ delete و update رغم أنني قراءة فقط!
  delete(): Promise<void> {
    throw new Error('Not supported');
  }
}
```

#### ✅ مثال صحيح:
```typescript
// واجهات صغيرة ومحددة
interface IReadRepository {
  findAll(): Promise<any[]>;
  findById(id: string): Promise<any>;
}

interface IWriteRepository {
  create(item: any): Promise<any>;
  update(item: any): Promise<any>;
  delete(id: string): Promise<void>;
}

interface ISearchRepository {
  search(query: string): Promise<any[]>;
}

interface IReportRepository {
  getStatistics(): Promise<any>;
  getReport(): Promise<any>;
}

// الآن يمكن اختيار الواجهات التي نحتاجها
class SupplierRepository implements IReadRepository, IWriteRepository {
  // فقط ما نحتاجه
}

class ReportRepository implements IReadRepository, IReportRepository {
  // فقط ما نحتاجه
}

class ReadOnlyRepository implements IReadRepository {
  // فقط القراءة، لا غير
}
```

**الفوائد:**
✅ كل class ينفذ فقط ما يحتاج  
✅ واضح ما الذي يفعله كل class  
✅ سهل الفهم والصيانة  

---

### **D - Dependency Inversion Principle (DIP)**

**التعريف**: الفئات العليا لا يجب أن تعتمد على الفئات الدنيا، اعتمد على الواجهات.

#### ❌ مثال خاطئ:
```typescript
// Hard dependency on concrete classes
class SupplierService {
  private db = new PostgreSQLDatabase();
  private emailSender = new GmailEmailSender();
  private logger = new ConsoleLogger();
  
  create(supplier: Supplier) {
    this.db.insert(supplier);  // مرتبط مباشرة
    this.emailSender.send(...); // مرتبط مباشرة
    this.logger.log(...);        // مرتبط مباشرة
  }
}

// المشاكل:
// 1. إذا أردنا تغيير قاعدة البيانات، يجب تعديل SupplierService
// 2. الاختبار صعب جداً (لا يمكن عمل mock)
// 3. الكود مرتبط ببعضه بشكل وثيق
```

#### ✅ مثال صحيح:
```typescript
// Depend on abstractions (interfaces)
interface IDatabase {
  insert(item: any): Promise<void>;
}

interface IEmailSender {
  send(email: string, message: string): Promise<void>;
}

interface ILogger {
  log(message: string): void;
}

class SupplierService {
  constructor(
    private db: IDatabase,           // Inject the interface
    private emailSender: IEmailSender, // Inject the interface
    private logger: ILogger           // Inject the interface
  ) {}
  
  create(supplier: Supplier) {
    this.db.insert(supplier);
    this.emailSender.send(...);
    this.logger.log(...);
  }
}

// الآن يمكن استخدام أي تطبيق للواجهات:
const postgresDB = new PostgreSQLDatabase();
const gmailSender = new GmailEmailSender();
const consoleLogger = new ConsoleLogger();

const service = new SupplierService(postgresDB, gmailSender, consoleLogger);

// للاختبار:
const mockDB = new MockDatabase();
const mockEmailSender = new MockEmailSender();
const mockLogger = new MockLogger();

const testService = new SupplierService(mockDB, mockEmailSender, mockLogger);
```

**الفوائد:**
✅ سهل تغيير التطبيقات  
✅ سهل الاختبار (mock objects)  
✅ مرن جداً  

---

## 2️⃣ Design Patterns المهمة

### **Repository Pattern**

**الهدف**: فصل منطق الوصول للبيانات عن منطق العمل.

```typescript
// واجهة
interface ISupplierRepository {
  create(supplier: Supplier): Promise<Supplier>;
  findAll(): Promise<Supplier[]>;
  findById(id: string): Promise<Supplier>;
  update(id: string, supplier: Supplier): Promise<Supplier>;
  delete(id: string): Promise<void>;
}

// التطبيق
class SupplierRepository implements ISupplierRepository {
  constructor(private db: Database) {}
  
  async create(supplier: Supplier): Promise<Supplier> {
    const result = await this.db.query(
      'INSERT INTO suppliers (name, phone) VALUES ($1, $2) RETURNING *',
      [supplier.name, supplier.phone]
    );
    return result.rows[0];
  }
  
  // ... باقي الدوال
}

// الاستخدام في Service
class SupplierService {
  constructor(private repository: ISupplierRepository) {}
  
  async create(dto: CreateSupplierDto): Promise<Supplier> {
    // Business logic
    return this.repository.create(new Supplier(dto));
  }
}
```

---

### **Service Pattern**

**الهدف**: تركيز منطق العمل في طبقة واحدة.

```typescript
interface ISupplierService {
  create(dto: CreateSupplierDto): Promise<Supplier>;
  getAll(): Promise<Supplier[]>;
  getById(id: string): Promise<Supplier>;
  update(id: string, dto: UpdateSupplierDto): Promise<Supplier>;
  delete(id: string): Promise<void>;
}

class SupplierService implements ISupplierService {
  constructor(
    private repository: ISupplierRepository,
    private validator: IValidator
  ) {}
  
  async create(dto: CreateSupplierDto): Promise<Supplier> {
    // التحقق
    const errors = this.validator.validate(dto);
    if (errors.length > 0) {
      throw new ValidationException(errors);
    }
    
    // منطق العمل
    const existingSupplier = await this.repository.findByName(dto.name);
    if (existingSupplier) {
      throw new ConflictException('Supplier already exists');
    }
    
    // الحفظ
    return this.repository.create(new Supplier(dto));
  }
}
```

---

### **DTO Pattern**

**الهدف**: نقل البيانات بين الطبقات بشكل آمن.

```typescript
// DTO للإدخال
export class CreateSupplierDto {
  name!: string;
  contact_person?: string;
  phone?: string;
  email?: string;
  address?: string;
  city?: string;
  payment_terms?: string;
}

// DTO للإخراج
export class SupplierResponseDto {
  id!: string;
  name!: string;
  contact_person?: string;
  phone?: string;
  email?: string;
  address?: string;
  city?: string;
  total_debt!: number;
  is_active!: boolean;
  created_at!: Date;
  updated_at!: Date;
}

// التحويل
class SupplierService {
  async getById(id: string): Promise<SupplierResponseDto> {
    const supplier = await this.repository.findById(id);
    return this.mapToDto(supplier);
  }
  
  private mapToDto(supplier: Supplier): SupplierResponseDto {
    const dto = new SupplierResponseDto();
    dto.id = supplier.id;
    dto.name = supplier.name;
    // ... باقي الحقول
    return dto;
  }
}
```

---

### **Factory Pattern**

**الهدف**: إنشاء الكائنات بطريقة مركزية.

```typescript
interface IPaymentMethodFactory {
  createPaymentMethod(type: string): IPaymentMethod;
}

class PaymentMethodFactory implements IPaymentMethodFactory {
  createPaymentMethod(type: string): IPaymentMethod {
    switch (type) {
      case 'CASH':
        return new CashPayment();
      case 'TRANSFER':
        return new TransferPayment();
      case 'CHEQUE':
        return new ChequePayment();
      default:
        throw new Error(`Unknown payment method: ${type}`);
    }
  }
}

// الاستخدام
class PaymentService {
  constructor(private factory: IPaymentMethodFactory) {}
  
  async process(amount: number, methodType: string) {
    const paymentMethod = this.factory.createPaymentMethod(methodType);
    return paymentMethod.process(amount);
  }
}
```

---

### **Dependency Injection Pattern**

**الهدف**: حقن التبعيات بدلاً من إنشاؤها مباشرة.

```typescript
// ❌ بدون DI
class SupplierService {
  private repository = new SupplierRepository();
  create(supplier: Supplier) {
    // ...
  }
}

// ✅ مع DI
class SupplierService {
  constructor(private repository: ISupplierRepository) {}
  create(supplier: Supplier) {
    // ...
  }
}

// في التطبيق الرئيسي
const db = new Database();
const repository = new SupplierRepository(db);
const service = new SupplierService(repository);
const controller = new SupplierController(service);

app.post('/suppliers', (req, res) => controller.create(req, res));
```

---

### **Observer Pattern**

**الهدف**: نظام event-driven للإشعارات والتنبيهات.

```typescript
interface IObserver {
  update(event: Event): void;
}

interface ISubject {
  attach(observer: IObserver): void;
  detach(observer: IObserver): void;
  notify(event: Event): void;
}

class SupplierService implements ISubject {
  private observers: IObserver[] = [];
  
  attach(observer: IObserver): void {
    this.observers.push(observer);
  }
  
  notify(event: Event): void {
    this.observers.forEach(o => o.update(event));
  }
  
  async create(supplier: Supplier) {
    const result = await this.repository.create(supplier);
    this.notify(new SupplierCreatedEvent(result));
    return result;
  }
}

class EmailNotifier implements IObserver {
  update(event: Event): void {
    if (event instanceof SupplierCreatedEvent) {
      // Send email
    }
  }
}

class LogNotifier implements IObserver {
  update(event: Event): void {
    console.log(`Event occurred: ${event.constructor.name}`);
  }
}

// الاستخدام
const service = new SupplierService(repository);
service.attach(new EmailNotifier());
service.attach(new LogNotifier());

await service.create(supplier); // سيتم إرسال notifications تلقائياً
```

---

## 📋 خلاصة: متى نستخدم كل Pattern

| Pattern | الاستخدام | المثال |
|---------|-----------|--------|
| **Repository** | فصل DB عن Logic | SupplierRepository |
| **Service** | تركيز Business Logic | SupplierService |
| **DTO** | نقل البيانات الآمن | SupplierResponseDto |
| **Factory** | إنشاء Objects | PaymentMethodFactory |
| **Dependency Injection** | حقن التبعيات | Constructor injection |
| **Observer** | Event-driven | Notifications |
| **Strategy** | اختيار الخوارزمية | Different validation rules |

---

## 🎯 الملخص

**SOLID Principles:**
- ✅ اكتب كود نظيف وسهل الصيانة
- ✅ طبق واحد = مسؤولية واحدة
- ✅ اعتمد على الواجهات لا التطبيقات

**Design Patterns:**
- ✅ حل مشاكل مشهورة بطرق مثبتة
- ✅ اجعل الكود قابل لإعادة الاستخدام
- ✅ سهل التطوير والاختبار والصيانة

---

**التاريخ**: 2024  
**الحالة**: ✅ جاهز للاستخدام
