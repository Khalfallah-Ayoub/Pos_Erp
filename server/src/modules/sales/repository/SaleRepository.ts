import { PrismaClient, Prisma } from '@prisma/client';
import { Decimal } from '@prisma/client/runtime/library';
import {
  ISale,
  ICreateSaleData,
  IUpdateSaleData,
  ISaleQueryOptions,
  ISaleStatistics,
  IRecordPaymentData,
  ISaleBalance,
  ISaleRepository,
} from '../interfaces';

export class SaleRepository implements ISaleRepository {
  constructor(private readonly prisma: PrismaClient) {}

  /**
   * Generate unique invoice number
   * Format: INV-YYYY-MM-DD-HHmmss-XXXX (where XXXX is random 4-digit)
   */
  private generateInvoiceNumber(): string {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');
    const random = String(Math.floor(Math.random() * 10000)).padStart(4, '0');

    return `INV-${year}-${month}-${day}-${hours}${minutes}${seconds}-${random}`;
  }

  async findById(id: string): Promise<ISale | null> {
    return this.prisma.sale.findUnique({
      where: { id },
      include: {
        customer: true,
        seller: true,
        shift: true,
        items: true,
        debt: true,
        returns: true,
      },
    });
  }

  async findByInvoiceNumber(invoiceNumber: string): Promise<ISale | null> {
    return this.prisma.sale.findUnique({
      where: { invoiceNumber },
      include: {
        customer: true,
        seller: true,
        shift: true,
        items: true,
        debt: true,
        returns: true,
      },
    });
  }

  async create(data: ICreateSaleData): Promise<ISale> {
    // Calculate totals
    let subtotal = new Decimal(0);
    let totalCost = new Decimal(0);

    // Get product details for each item
    const productsMap = new Map();
    for (const item of data.items) {
      const product = await this.prisma.product.findUnique({
        where: { id: item.productId },
      });
      if (product) {
        productsMap.set(item.productId, product);
        const itemTotal = new Decimal(item.quantity).times(new Decimal(item.unitPrice));
        subtotal = subtotal.plus(itemTotal);
        totalCost = totalCost.plus(
          new Decimal(item.quantity).times(new Decimal(product.costPrice))
        );
      }
    }

    const discountAmount = new Decimal(data.discountAmount || 0);
    const taxAmount = new Decimal(data.taxAmount || 0);
    const total = subtotal.minus(discountAmount).plus(taxAmount);
    const paidAmount = new Decimal(data.paidAmount);
    const remainingAmount = total.minus(paidAmount);

    // Create sale with items in a transaction
    const sale = await this.prisma.sale.create({
      data: {
        invoiceNumber: this.generateInvoiceNumber(),
        customerId: data.customerId,
        sellerId: data.sellerId,
        shiftId: data.shiftId,
        subtotal,
        discountAmount,
        discountPercent: data.discountPercent ? new Decimal(data.discountPercent) : null,
        taxAmount,
        total,
        paymentMethod: data.paymentMethod as any,
        paidAmount,
        remainingAmount,
        status: 'COMPLETED',
        notes: data.notes,
        needsDelivery: data.needsDelivery || false,

        items: {
          create: data.items.map(item => {
            const product = productsMap.get(item.productId);
            return {
              productId: item.productId,
              quantity: item.quantity,
              unitPrice: new Decimal(item.unitPrice),
              costPrice: new Decimal(product?.costPrice || 0),
              originalCostPrice: new Decimal(product?.costPrice || 0),
              discount: new Decimal(item.discount || 0),
              total: new Decimal(item.quantity).times(new Decimal(item.unitPrice)),
            };
          }),
        },
      },
      include: {
        customer: true,
        seller: true,
        shift: true,
        items: true,
        debt: true,
        returns: true,
      },
    });

    // Deduct stock for each product
    for (const item of data.items) {
      await this.prisma.product.update({
        where: { id: item.productId },
        data: {
          currentStock: {
            decrement: item.quantity,
          },
        },
      });

      // Create stock movement record
      const product = productsMap.get(item.productId);
      await this.prisma.stockMovement.create({
        data: {
          productId: item.productId,
          type: 'SALE',
          quantity: -item.quantity,
          previousStock: (product?.currentStock || 0) + item.quantity,
          newStock: (product?.currentStock || 0) - item.quantity,
          reference: sale.invoiceNumber,
          notes: `Sale ${sale.invoiceNumber}`,
        },
      });
    }

    // Update customer total purchases if customer exists
    if (data.customerId) {
      await this.prisma.customer.update({
        where: { id: data.customerId },
        data: {
          totalPurchases: {
            increment: Number(total),
          },
        },
      });

      // Create debt if payment method is DEFERRED and there's remaining amount
      if (data.paymentMethod === 'DEFERRED' && remainingAmount.gt(0)) {
        await this.prisma.debt.create({
          data: {
            customerId: data.customerId,
            saleId: sale.id,
            originalAmount: total,
            remainingAmount,
            status: 'PENDING',
            dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days default
          },
        });

        // Update customer total debt
        await this.prisma.customer.update({
          where: { id: data.customerId },
          data: {
            totalDebt: {
              increment: Number(remainingAmount),
            },
          },
        });
      }
    }

    return sale as ISale;
  }

  async update(id: string, data: IUpdateSaleData): Promise<ISale> {
    return this.prisma.sale.update({
      where: { id },
      data: {
        notes: data.notes,
      },
      include: {
        customer: true,
        seller: true,
        shift: true,
        items: true,
        debt: true,
        returns: true,
      },
    }) as Promise<ISale>;
  }

  async cancel(id: string): Promise<void> {
    const sale = await this.findById(id);
    if (!sale) {
      throw new Error('Sale not found');
    }

    // Restore stock for each item
    if (sale.items) {
      for (const item of sale.items) {
        const product = await this.prisma.product.findUnique({
          where: { id: item.productId },
        });

        await this.prisma.product.update({
          where: { id: item.productId },
          data: {
            currentStock: {
              increment: item.quantity,
            },
          },
        });

        // Create stock movement record
        await this.prisma.stockMovement.create({
          data: {
            productId: item.productId,
            type: 'SALE',
            quantity: item.quantity,
            previousStock: (product?.currentStock || 0) - item.quantity,
            newStock: (product?.currentStock || 0),
            reference: sale.invoiceNumber,
            notes: `Sale ${sale.invoiceNumber} cancelled`,
          },
        });
      }
    }

    // Cancel associated debt if exists
    if (sale.debt) {
      await this.prisma.debt.update({
        where: { id: sale.debt.id },
        data: {
          status: 'CANCELLED',
        },
      });

      // Update customer total debt
      if (sale.customerId) {
        await this.prisma.customer.update({
          where: { id: sale.customerId },
          data: {
            totalDebt: {
              decrement: Number(sale.debt.remainingAmount),
            },
          },
        });
      }
    }

    // Update sale status
    await this.prisma.sale.update({
      where: { id },
      data: {
        status: 'CANCELLED',
      },
    });
  }

  async findAll(options?: ISaleQueryOptions): Promise<{ sales: ISale[]; total: number }> {
    const skip = options?.page ? (options.page - 1) * (options.limit || 10) : 0;
    const take = options?.limit || 10;

    const where: Prisma.SaleWhereInput = {
      deletedAt: null,
    };

    if (options?.status) {
      where.status = options.status as any;
    }
    if (options?.paymentMethod) {
      where.paymentMethod = options.paymentMethod as any;
    }
    if (options?.customerId) {
      where.customerId = options.customerId;
    }
    if (options?.sellerId) {
      where.sellerId = options.sellerId;
    }

    const [sales, total] = await Promise.all([
      this.prisma.sale.findMany({
        where,
        skip,
        take,
        orderBy: {
          [options?.sortBy || 'createdAt']: options?.sortOrder || 'desc',
        } as any,
        include: {
          customer: true,
          seller: true,
          shift: true,
          items: true,
          debt: true,
          returns: true,
        },
      }),
      this.prisma.sale.count({ where }),
    ]);

    return { sales: sales as ISale[], total };
  }

  async findByCustomerId(
    customerId: string,
    options?: ISaleQueryOptions
  ): Promise<{ sales: ISale[]; total: number }> {
    const skip = options?.page ? (options.page - 1) * (options.limit || 10) : 0;
    const take = options?.limit || 10;

    const where: Prisma.SaleWhereInput = {
      customerId,
      deletedAt: null,
    };

    if (options?.status) {
      where.status = options.status as any;
    }

    const [sales, total] = await Promise.all([
      this.prisma.sale.findMany({
        where,
        skip,
        take,
        orderBy: {
          [options?.sortBy || 'createdAt']: options?.sortOrder || 'desc',
        } as any,
        include: {
          customer: true,
          seller: true,
          shift: true,
          items: true,
          debt: true,
          returns: true,
        },
      }),
      this.prisma.sale.count({ where }),
    ]);

    return { sales: sales as ISale[], total };
  }

  async findByDateRange(
    startDate: Date,
    endDate: Date,
    options?: ISaleQueryOptions
  ): Promise<{ sales: ISale[]; total: number }> {
    const skip = options?.page ? (options.page - 1) * (options.limit || 10) : 0;
    const take = options?.limit || 10;

    const where: Prisma.SaleWhereInput = {
      createdAt: {
        gte: startDate,
        lte: endDate,
      },
      deletedAt: null,
    };

    if (options?.status) {
      where.status = options.status as any;
    }

    const [sales, total] = await Promise.all([
      this.prisma.sale.findMany({
        where,
        skip,
        take,
        orderBy: {
          [options?.sortBy || 'createdAt']: options?.sortOrder || 'desc',
        } as any,
        include: {
          customer: true,
          seller: true,
          shift: true,
          items: true,
          debt: true,
          returns: true,
        },
      }),
      this.prisma.sale.count({ where }),
    ]);

    return { sales: sales as ISale[], total };
  }

  async findByStatus(
    status: string,
    options?: ISaleQueryOptions
  ): Promise<{ sales: ISale[]; total: number }> {
    const skip = options?.page ? (options.page - 1) * (options.limit || 10) : 0;
    const take = options?.limit || 10;

    const where: Prisma.SaleWhereInput = {
      status: status as any,
      deletedAt: null,
    };

    const [sales, total] = await Promise.all([
      this.prisma.sale.findMany({
        where,
        skip,
        take,
        orderBy: {
          [options?.sortBy || 'createdAt']: options?.sortOrder || 'desc',
        } as any,
        include: {
          customer: true,
          seller: true,
          shift: true,
          items: true,
          debt: true,
          returns: true,
        },
      }),
      this.prisma.sale.count({ where }),
    ]);

    return { sales: sales as ISale[], total };
  }

  async findPendingPayment(options?: ISaleQueryOptions): Promise<{ sales: ISale[]; total: number }> {
    const skip = options?.page ? (options.page - 1) * (options.limit || 10) : 0;
    const take = options?.limit || 10;

    const where: Prisma.SaleWhereInput = {
      remainingAmount: {
        gt: 0,
      },
      deletedAt: null,
    };

    const [sales, total] = await Promise.all([
      this.prisma.sale.findMany({
        where,
        skip,
        take,
        orderBy: {
          [options?.sortBy || 'createdAt']: options?.sortOrder || 'desc',
        } as any,
        include: {
          customer: true,
          seller: true,
          shift: true,
          items: true,
          debt: true,
          returns: true,
        },
      }),
      this.prisma.sale.count({ where }),
    ]);

    return { sales: sales as ISale[], total };
  }

  async search(query: string, limit?: number): Promise<ISale[]> {
    return this.prisma.sale.findMany({
      where: {
        OR: [
          {
            invoiceNumber: {
              contains: query,
              mode: 'insensitive',
            },
          },
          {
            customer: {
              name: {
                contains: query,
                mode: 'insensitive',
              },
            },
          },
        ],
        deletedAt: null,
      },
      take: limit || 10,
      include: {
        customer: true,
        seller: true,
        shift: true,
        items: true,
        debt: true,
        returns: true,
      },
    }) as Promise<ISale[]>;
  }

  async getStatistics(startDate?: Date, endDate?: Date): Promise<ISaleStatistics> {
    const where: Prisma.SaleWhereInput = {
      status: 'COMPLETED',
      deletedAt: null,
    };

    if (startDate && endDate) {
      where.createdAt = {
        gte: startDate,
        lte: endDate,
      };
    }

    const sales = await this.prisma.sale.findMany({
      where,
      include: { items: true, debt: true },
    });

    let totalSales = 0;
    let totalQuantity = 0;
    let totalRevenue = new Decimal(0);
    let totalCost = new Decimal(0);
    let completedSales = 0;
    let deferredSales = 0;
    let cashSales = 0;

    for (const sale of sales) {
      totalSales++;
      completedSales++;
      totalRevenue = totalRevenue.plus(sale.total);

      if (sale.paymentMethod === 'DEFERRED') {
        deferredSales++;
      } else if (sale.paymentMethod === 'CASH') {
        cashSales++;
      }

      if (sale.items) {
        for (const item of sale.items) {
          totalQuantity += item.quantity;
          totalCost = totalCost.plus(new Decimal(item.costPrice).times(item.quantity));
        }
      }
    }

    const totalProfit = totalRevenue.minus(totalCost);
    const averageSaleValue = totalSales > 0 ? totalRevenue.dividedBy(totalSales) : new Decimal(0);

    return {
      totalSales,
      totalQuantity,
      totalRevenue: Number(totalRevenue),
      totalCost: Number(totalCost),
      totalProfit: Number(totalProfit),
      averageSaleValue: Number(averageSaleValue),
      completedSales,
      cancelledSales: 0,
      deferredSales,
      cashSales,
    };
  }

  async recordPayment(saleId: string, data: IRecordPaymentData): Promise<ISale> {
    const sale = await this.findById(saleId);
    if (!sale) {
      throw new Error('Sale not found');
    }

    const paymentAmount = new Decimal(data.amount);
    const newRemainingAmount = new Decimal(sale.remainingAmount).minus(paymentAmount);

    // Update sale
    const updatedSale = await this.prisma.sale.update({
      where: { id: saleId },
      data: {
        paidAmount: {
          increment: Number(paymentAmount),
        },
        remainingAmount: newRemainingAmount.isNegative() ? 0 : newRemainingAmount,
      },
      include: {
        customer: true,
        seller: true,
        shift: true,
        items: true,
        debt: true,
        returns: true,
      },
    });

    // Update associated debt if exists
    if (sale.debt) {
      const debtPayment = await this.prisma.debt.update({
        where: { id: sale.debt.id },
        data: {
          paidAmount: {
            increment: Number(paymentAmount),
          },
          remainingAmount: newRemainingAmount.isNegative() ? 0 : newRemainingAmount,
          status: newRemainingAmount.lte(0) ? 'PAID' : 'PARTIALLY_PAID',
        },
      });

      // Update customer total debt
      if (sale.customerId) {
        await this.prisma.customer.update({
          where: { id: sale.customerId },
          data: {
            totalDebt: {
              decrement: Number(paymentAmount),
            },
          },
        });
      }
    }

    return updatedSale as ISale;
  }

  async getBalance(saleId: string): Promise<ISaleBalance> {
    const sale = await this.findById(saleId);
    if (!sale) {
      throw new Error('Sale not found');
    }

    return {
      totalAmount: Number(sale.total),
      paidAmount: Number(sale.paidAmount),
      remainingAmount: Number(sale.remainingAmount),
      paymentMethod: sale.paymentMethod,
      status: sale.status,
    };
  }

  async updateSaleStatus(id: string, status: string): Promise<void> {
    await this.prisma.sale.update({
      where: { id },
      data: {
        status: status as any,
      },
    });
  }

  async getSaleWithItems(id: string): Promise<ISale | null> {
    return this.prisma.sale.findUnique({
      where: { id },
      include: {
        items: true,
        customer: true,
        seller: true,
      },
    }) as Promise<ISale | null>;
  }
}

export { SaleRepository as default };
