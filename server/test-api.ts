#!/usr/bin/env node

/**
 * Comprehensive API Testing Script
 * Tests all backend endpoints automatically with detailed output
 * Run: npm run test:api or npx ts-node test-api.ts
 */

interface TestResult {
  name: string;
  status: 'PASS' | 'FAIL';
  duration: number;
  error?: string;
}

class APITester {
  private baseUrl = 'http://localhost:3000';
  private results: TestResult[] = [];
  private adminToken: string = '';
  private testUserId: string = '';
  private testUsername: string = `testuser_${Date.now()}`;

  private async request(
    method: string,
    endpoint: string,
    body?: any,
    headers: any = {}
  ): Promise<any> {
    const url = `${this.baseUrl}${endpoint}`;

    const options: RequestInit = {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...headers,
      },
    };

    if (body && method !== 'GET' && method !== 'HEAD') {
      options.body = JSON.stringify(body);
    }

    try {
      const response = await fetch(url, options);
      const data = await response.json().catch(() => ({}));

      return {
        status: response.status,
        data,
      };
    } catch (error) {
      throw error;
    }
  }

  private async test(
    name: string,
    testFn: () => Promise<boolean>
  ): Promise<void> {
    const startTime = Date.now();
    try {
      const passed = await testFn();
      const duration = Date.now() - startTime;

      this.results.push({
        name,
        status: passed ? 'PASS' : 'FAIL',
        duration,
      });

      console.log(`${passed ? '✅' : '❌'} ${name} (${duration}ms)`);
    } catch (error) {
      const duration = Date.now() - startTime;
      const errorMsg = error instanceof Error ? error.message : String(error);
      this.results.push({
        name,
        status: 'FAIL',
        duration,
        error: errorMsg,
      });
      console.log(`❌ ${name} - ${errorMsg}`);
    }
  }

  async runTests(): Promise<void> {
    console.log('\n🧪 شروع اختبار الـ API الشاملة');
    console.log('═'.repeat(60));

    // Authentication Tests
    console.log('\n📝 اختبارات المصادقة (Authentication)');
    console.log('─'.repeat(60));

    await this.test('تسجيل الدخول كمسؤول', () => this.testAdminLogin());
    await this.test('محاولة تسجيل دخول بكلمة مرور خاطئة', () =>
      this.testInvalidLogin()
    );

    // User Management Tests
    console.log('\n👤 اختبارات إدارة المستخدمين');
    console.log('─'.repeat(60));

    await this.test('إنشاء مستخدم جديد', () => this.testCreateUser());
    await this.test('إنشاء مستخدم مكرر (يجب أن يفشل)', () =>
      this.testCreateDuplicateUser()
    );
    await this.test('جلب بيانات المستخدم', () => this.testGetUserById());
    await this.test('جلب جميع المستخدمين', () => this.testGetAllUsers());
    await this.test('البحث عن المستخدمين', () => this.testSearchUsers());
    await this.test('تحديث بيانات المستخدم', () => this.testUpdateUser());
    await this.test('تعديل دور المستخدم', () => this.testChangeUserRole());
    await this.test('تعليق المستخدم (Suspend)', () =>
      this.testSuspendUser()
    );
    await this.test('تفعيل المستخدم (Activate)', () =>
      this.testActivateUser()
    );

    // Permissions Tests
    console.log('\n🔐 اختبارات الصلاحيات');
    console.log('─'.repeat(60));

    await this.test('جلب صلاحيات المستخدم', () =>
      this.testGetUserPermissions()
    );
    await this.test('تحديث صلاحيات المستخدم', () =>
      this.testUpdatePermissions()
    );

    // Cleanup Tests
    console.log('\n🗑️  اختبارات التنظيف');
    console.log('─'.repeat(60));

    await this.test('حذف المستخدم', () => this.testDeleteUser());

    // Health Check
    console.log('\n💚 فحص الصحة');
    console.log('─'.repeat(60));

    await this.test('فحص صحة الخادم', () => this.testHealthCheck());

    // Print Summary
    this.printSummary();
  }

  // ============ Authentication Tests ============

  private async testAdminLogin(): Promise<boolean> {
    const response = await this.request('POST', '/auth/login', {
      username: 'admin',
      password: 'Admin@123',
    });

    const success =
      response.status === 200 &&
      response.data.success &&
      response.data.data?.tokens?.accessToken;

    if (success) {
      this.adminToken = response.data.data.tokens.accessToken;
    }

    return success;
  }

  private async testInvalidLogin(): Promise<boolean> {
    const response = await this.request('POST', '/auth/login', {
      username: 'admin',
      password: 'WrongPassword',
    });

    return response.status === 401 || !response.data.success;
  }

  // ============ User Management Tests ============

  private async testCreateUser(): Promise<boolean> {
    if (!this.adminToken) return false;

    const response = await this.request(
      'POST',
      '/users',
      {
        username: this.testUsername,
        password: 'TestPass@123',
        fullName: 'مستخدم الاختبار',
        email: `${this.testUsername}@test.com`,
        phone: '0123456789',
        role: 'WORKER',
      },
      {
        Authorization: `Bearer ${this.adminToken}`,
      }
    );

    const success = response.status === 201 && response.data.success;

    if (success) {
      this.testUserId = response.data.data?.id;
    }

    return success;
  }

  private async testCreateDuplicateUser(): Promise<boolean> {
    if (!this.adminToken) return false;

    const response = await this.request(
      'POST',
      '/users',
      {
        username: this.testUsername,
        password: 'DifferentPass@123',
        fullName: 'مستخدم اختبار آخر',
        role: 'WORKER',
      },
      {
        Authorization: `Bearer ${this.adminToken}`,
      }
    );

    return response.status === 409 || !response.data.success;
  }

  private async testGetUserById(): Promise<boolean> {
    if (!this.adminToken || !this.testUserId) return false;

    const response = await this.request('GET', `/users/${this.testUserId}`, null, {
      Authorization: `Bearer ${this.adminToken}`,
    });

    return (
      response.status === 200 &&
      response.data.success &&
      response.data.data?.id === this.testUserId
    );
  }

  private async testGetAllUsers(): Promise<boolean> {
    if (!this.adminToken) return false;

    const response = await this.request('GET', '/users?page=1&limit=10', null, {
      Authorization: `Bearer ${this.adminToken}`,
    });

    return (
      response.status === 200 &&
      response.data.success &&
      Array.isArray(response.data.data?.users)
    );
  }

  private async testSearchUsers(): Promise<boolean> {
    if (!this.adminToken) return false;

    const response = await this.request(
      'GET',
      `/users?search=admin&limit=10`,
      null,
      {
        Authorization: `Bearer ${this.adminToken}`,
      }
    );

    return (
      response.status === 200 &&
      response.data.success &&
      Array.isArray(response.data.data?.users)
    );
  }

  private async testUpdateUser(): Promise<boolean> {
    if (!this.adminToken || !this.testUserId) return false;

    const response = await this.request(
      'PUT',
      `/users/${this.testUserId}`,
      {
        fullName: 'مستخدم الاختبار المحدث',
        email: `${this.testUsername}_updated@test.com`,
      },
      {
        Authorization: `Bearer ${this.adminToken}`,
      }
    );

    return response.status === 200 && response.data.success;
  }

  private async testChangeUserRole(): Promise<boolean> {
    if (!this.adminToken || !this.testUserId) return false;

    const response = await this.request(
      'PUT',
      `/users/${this.testUserId}`,
      {
        role: 'DELIVERY_SUPERVISOR',
      },
      {
        Authorization: `Bearer ${this.adminToken}`,
      }
    );

    return response.status === 200 && response.data.success;
  }

  private async testSuspendUser(): Promise<boolean> {
    if (!this.adminToken || !this.testUserId) return false;

    const response = await this.request(
      'POST',
      `/users/${this.testUserId}/suspend`,
      {},
      {
        Authorization: `Bearer ${this.adminToken}`,
      }
    );

    return response.status === 200 || response.status === 204;
  }

  private async testActivateUser(): Promise<boolean> {
    if (!this.adminToken || !this.testUserId) return false;

    const response = await this.request(
      'POST',
      `/users/${this.testUserId}/activate`,
      {},
      {
        Authorization: `Bearer ${this.adminToken}`,
      }
    );

    return response.status === 200 || response.status === 204;
  }

  // ============ Permissions Tests ============

  private async testGetUserPermissions(): Promise<boolean> {
    if (!this.adminToken || !this.testUserId) return false;

    const response = await this.request(
      'GET',
      `/users/${this.testUserId}/permissions`,
      null,
      {
        Authorization: `Bearer ${this.adminToken}`,
      }
    );

    return (
      response.status === 200 &&
      response.data.success &&
      Array.isArray(response.data.data)
    );
  }

  private async testUpdatePermissions(): Promise<boolean> {
    if (!this.adminToken || !this.testUserId) return false;

    const response = await this.request(
      'PUT',
      `/users/${this.testUserId}/permissions`,
      {
        permissions: [
          {
            feature: 'INVENTORY',
            canView: true,
            canCreate: false,
            canEdit: false,
            canDelete: false,
          },
          {
            feature: 'CUSTOMERS',
            canView: true,
            canCreate: true,
            canEdit: true,
            canDelete: false,
          },
        ],
      },
      {
        Authorization: `Bearer ${this.adminToken}`,
      }
    );

    return response.status === 200 || response.status === 201;
  }

  // ============ Cleanup Tests ============

  private async testDeleteUser(): Promise<boolean> {
    if (!this.adminToken || !this.testUserId) return false;

    const response = await this.request(
      'DELETE',
      `/users/${this.testUserId}`,
      null,
      {
        Authorization: `Bearer ${this.adminToken}`,
      }
    );

    return response.status === 204 || response.status === 200;
  }

  // ============ Health Check ============

  private async testHealthCheck(): Promise<boolean> {
    const response = await this.request('GET', '/health');
    return response.status === 200;
  }

  // ============ Summary ============

  private printSummary(): void {
    console.log('\n' + '═'.repeat(60));
    console.log('📊 ملخص النتائج');
    console.log('═'.repeat(60));

    const passed = this.results.filter((r) => r.status === 'PASS').length;
    const failed = this.results.filter((r) => r.status === 'FAIL').length;
    const total = this.results.length;
    const totalTime = this.results.reduce((sum, r) => sum + r.duration, 0);

    console.log(`\n✅ نجح: ${passed}/${total}`);
    console.log(`❌ فشل: ${failed}/${total}`);
    console.log(`⏱️  الوقت الكلي: ${totalTime}ms`);
    console.log(`📊 متوسط الوقت: ${(totalTime / total).toFixed(2)}ms`);

    if (failed > 0) {
      console.log('\n❌ الاختبارات الفاشلة:');
      this.results
        .filter((r) => r.status === 'FAIL')
        .forEach((r) => {
          console.log(`   - ${r.name}${r.error ? ` (${r.error})` : ''}`);
        });
    }

    console.log('\n' + '═'.repeat(60));

    const passPercentage = ((passed / total) * 100).toFixed(1);
    const emoji = passed === total ? '🎉' : passed >= total * 0.8 ? '👍' : '⚠️ ';
    console.log(`${emoji} النتيجة النهائية: ${passPercentage}%\n`);
    console.log('═'.repeat(60) + '\n');

    process.exit(failed > 0 ? 1 : 0);
  }
}

// Run tests
async function main() {
  try {
    const tester = new APITester();
    await tester.runTests();
  } catch (error) {
    console.error('❌ خطأ في تشغيل الاختبارات:', error);
    process.exit(1);
  }
}

main();
