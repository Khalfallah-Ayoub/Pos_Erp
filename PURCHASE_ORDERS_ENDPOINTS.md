# Purchase Orders Module - API Endpoints Documentation

## Overview
The Purchase Orders module provides a complete system for managing purchase orders from suppliers, including order creation, payment tracking, item management, and inventory receiving.

## Base URL
```
/api/purchases
```

## Endpoints

### 1. **CREATE PURCHASE ORDER**
- **Endpoint:** `POST /api/purchases`
- **Authentication:** Required
- **Description:** Create a new purchase order from a supplier
- **Request Body:**
```json
{
  "orderNumber": "PO-20260325-001",
  "supplierId": "uuid",
  "items": [
    {
      "productId": "uuid",
      "quantity": 10,
      "unitCost": 100,
      "expiryDate": "2027-12-31"
    }
  ],
  "discountAmount": 50,
  "taxAmount": 50,
  "expectedAt": "2026-04-01",
  "notes": "Order from main supplier"
}
```
- **Response (201):**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "orderNumber": "PO-20260325-001",
    "status": "DRAFT",
    "total": 1000,
    "...": "..."
  }
}
```
- **Error Cases:**
  - 400: Invalid data
  - 409: Duplicate order number
  - 404: Supplier/Product not found

---

### 2. **GET ALL PURCHASE ORDERS**
- **Endpoint:** `GET /api/purchases?page=1&limit=10&sortBy=orderedAt&sortOrder=desc`
- **Authentication:** Required
- **Description:** Get paginated list of all purchase orders
- **Query Parameters:**
  - `page` (optional): Page number (default: 1)
  - `limit` (optional): Items per page (default: 10)
  - `sortBy` (optional): Field to sort by
  - `sortOrder` (optional): asc or desc
- **Response (200):**
```json
{
  "success": true,
  "data": {
    "data": [...],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 50,
      "totalPages": 5
    }
  }
}
```

---

### 3. **GET PURCHASE ORDER BY ID**
- **Endpoint:** `GET /api/purchases/:id`
- **Authentication:** Required
- **Description:** Get detailed purchase order with all items and payments
- **Response (200):**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "orderNumber": "PO-20260325-001",
    "status": "DRAFT",
    "supplier": { "id": "uuid", "name": "Supplier Name" },
    "items": [...],
    "payments": [...],
    "total": 1000,
    "paidAmount": 500,
    "remainingAmount": 500
  }
}
```
- **Error Cases:**
  - 404: Purchase order not found

---

### 4. **UPDATE PURCHASE ORDER**
- **Endpoint:** `PUT /api/purchases/:id`
- **Authentication:** Required
- **Description:** Update purchase order (only for DRAFT status)
- **Request Body:**
```json
{
  "discountAmount": 100,
  "taxAmount": 75,
  "expectedAt": "2026-04-15",
  "notes": "Updated notes"
}
```
- **Response (200):**
```json
{
  "success": true,
  "data": { "...": "..." },
  "message": "Purchase order updated successfully"
}
```
- **Error Cases:**
  - 400: Invalid data
  - 404: PO not found
  - 422: Cannot update non-DRAFT status

---

### 5. **DELETE PURCHASE ORDER**
- **Endpoint:** `DELETE /api/purchases/:id`
- **Authentication:** Required
- **Description:** Soft delete purchase order (only for DRAFT status)
- **Response (200):**
```json
{
  "success": true,
  "data": null,
  "message": "Purchase order deleted successfully"
}
```
- **Error Cases:**
  - 404: PO not found
  - 422: Cannot delete non-DRAFT status

---

### 6. **RESTORE PURCHASE ORDER**
- **Endpoint:** `POST /api/purchases/:id/restore`
- **Authentication:** Required
- **Description:** Restore a soft-deleted purchase order
- **Response (200):**
```json
{
  "success": true,
  "data": { "...": "..." },
  "message": "Purchase order restored successfully"
}
```

---

### 7. **APPROVE PURCHASE ORDER**
- **Endpoint:** `POST /api/purchases/:id/approve`
- **Authentication:** Required
- **Description:** Approve a DRAFT purchase order
- **Request Body:**
```json
{
  "approvedById": "user-uuid"
}
```
- **Response (200):**
```json
{
  "success": true,
  "data": { "status": "ORDERED", "...": "..." },
  "message": "Purchase order approved successfully"
}
```
- **Error Cases:**
  - 404: PO or User not found
  - 422: Cannot approve non-DRAFT status

---

### 8. **ORDER PURCHASE ORDER**
- **Endpoint:** `POST /api/purchases/:id/order`
- **Authentication:** Required
- **Description:** Change purchase order status to ORDERED
- **Response (200):**
```json
{
  "success": true,
  "data": { "status": "ORDERED" },
  "message": "Purchase order ordered successfully"
}
```

---

### 9. **RECEIVE PURCHASE ORDER**
- **Endpoint:** `POST /api/purchases/:id/receive`
- **Authentication:** Required
- **Description:** Mark purchase order as RECEIVED
- **Response (200):**
```json
{
  "success": true,
  "data": { "status": "RECEIVED", "receivedAt": "2026-03-25T10:30:00Z" },
  "message": "Purchase order received successfully"
}
```

---

### 10. **CANCEL PURCHASE ORDER**
- **Endpoint:** `POST /api/purchases/:id/cancel`
- **Authentication:** Required
- **Description:** Cancel purchase order
- **Response (200):**
```json
{
  "success": true,
  "data": { "status": "CANCELLED" },
  "message": "Purchase order cancelled successfully"
}
```

---

## Items Management

### 11. **GET PURCHASE ORDER ITEMS**
- **Endpoint:** `GET /api/purchases/:id/items`
- **Authentication:** Required
- **Description:** Get all items in a purchase order
- **Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "productId": "uuid",
      "product": { "id": "uuid", "name": "Product Name", "code": "P001" },
      "quantity": 10,
      "receivedQuantity": 0,
      "unitCost": 100,
      "total": 1000
    }
  ]
}
```

---

### 12. **ADD ITEM TO PURCHASE ORDER**
- **Endpoint:** `POST /api/purchases/:id/items`
- **Authentication:** Required
- **Description:** Add a new item to purchase order (only for DRAFT)
- **Request Body:**
```json
{
  "productId": "uuid",
  "quantity": 20,
  "unitCost": 150,
  "expiryDate": "2027-12-31"
}
```
- **Response (201):**
```json
{
  "success": true,
  "data": { "id": "uuid", "quantity": 20, "...": "..." },
  "message": "Item added successfully"
}
```

---

### 13. **UPDATE PURCHASE ORDER ITEM**
- **Endpoint:** `PUT /api/purchases/:id/items/:itemId`
- **Authentication:** Required
- **Description:** Update an item (only for DRAFT PO)
- **Request Body:**
```json
{
  "quantity": 25,
  "unitCost": 150,
  "expiryDate": "2027-12-31"
}
```
- **Response (200):**
```json
{
  "success": true,
  "data": { "quantity": 25, "...": "..." },
  "message": "Item updated successfully"
}
```

---

### 14. **RECEIVE ITEM QUANTITY**
- **Endpoint:** `POST /api/purchases/:id/items/:itemId/receive`
- **Authentication:** Required
- **Description:** Mark item as partially/fully received
- **Request Body:**
```json
{
  "receivedQuantity": 10
}
```
- **Response (200):**
```json
{
  "success": true,
  "data": { "receivedQuantity": 10, "...": "..." },
  "message": "Item received successfully"
}
```

---

### 15. **DELETE PURCHASE ORDER ITEM**
- **Endpoint:** `DELETE /api/purchases/:id/items/:itemId`
- **Authentication:** Required
- **Description:** Remove item from purchase order (only for DRAFT)
- **Response (200):**
```json
{
  "success": true,
  "data": null,
  "message": "Item removed successfully"
}
```

---

## Payments Management

### 16. **GET PURCHASE ORDER PAYMENTS**
- **Endpoint:** `GET /api/purchases/:id/payments`
- **Authentication:** Required
- **Description:** Get all payments for a purchase order
- **Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "purchaseOrderId": "uuid",
      "amount": 500,
      "method": "CASH",
      "reference": "CHQ-001",
      "paidAt": "2026-03-25",
      "receivedBy": { "id": "uuid", "fullName": "User Name" }
    }
  ]
}
```

---

### 17. **RECORD PAYMENT**
- **Endpoint:** `POST /api/purchases/:id/payments`
- **Authentication:** Required
- **Description:** Record a payment for purchase order
- **Request Body:**
```json
{
  "amount": 500,
  "method": "CASH",
  "reference": "CHQ-001",
  "notes": "First payment",
  "receivedById": "user-uuid"
}
```
- **Response (201):**
```json
{
  "success": true,
  "data": { "id": "uuid", "amount": 500, "...": "..." },
  "message": "Payment recorded successfully"
}
```
- **Error Cases:**
  - 400: Invalid payment method
  - 404: PO or User not found
  - 409: Payment exceeds remaining amount

---

## Query & Filtering

### 18. **GET BY SUPPLIER**
- **Endpoint:** `GET /api/purchases/supplier/:supplierId?page=1&limit=10`
- **Authentication:** Required
- **Description:** Get all purchase orders from specific supplier
- **Response (200):**
```json
{
  "success": true,
  "data": {
    "data": [...],
    "pagination": { "...": "..." }
  }
}
```

---

### 19. **GET BY STATUS**
- **Endpoint:** `GET /api/purchases/status/:status?page=1&limit=10`
- **Authentication:** Required
- **Description:** Get purchase orders by status
- **Status Values:** DRAFT, ORDERED, PARTIALLY_RECEIVED, RECEIVED, CANCELLED
- **Response (200):**
```json
{
  "success": true,
  "data": {
    "data": [...],
    "pagination": { "...": "..." }
  }
}
```

---

### 20. **SEARCH PURCHASE ORDERS**
- **Endpoint:** `GET /api/purchases/search?q=search_term&page=1&limit=10`
- **Authentication:** Required
- **Description:** Search by order number, supplier name, or notes
- **Response (200):**
```json
{
  "success": true,
  "data": {
    "data": [...],
    "pagination": { "...": "..." }
  }
}
```

---

### 21. **GET ANALYTICS**
- **Endpoint:** `GET /api/purchases/analytics?startDate=2026-01-01&endDate=2026-12-31`
- **Authentication:** Required
- **Description:** Get purchase order analytics and statistics
- **Response (200):**
```json
{
  "success": true,
  "data": {
    "totalPurchaseOrders": 50,
    "byStatus": {
      "draft": 5,
      "ordered": 10,
      "received": 30,
      "cancelled": 5
    },
    "totalSpent": 50000,
    "averagePerOrder": 1000
  }
}
```

---

## Status Codes

| Code | Description |
|------|-------------|
| 200 | Success |
| 201 | Created |
| 400 | Bad Request (validation error) |
| 401 | Unauthorized |
| 404 | Not Found |
| 409 | Conflict (duplicate or invalid state) |
| 422 | Unprocessable Entity (business logic error) |
| 500 | Internal Server Error |

---

## Data Models

### Purchase Order Status Flow
```
DRAFT → ORDERED → PARTIALLY_RECEIVED → RECEIVED
                    ↓
                 CANCELLED (from any state)
```

### Payment Status
- UNPAID: No payment received
- PARTIALLY_PAID: Some payment received
- PAID: Full payment received

### Purchase Order Status Values
- **DRAFT**: Initial state, editable
- **ORDERED**: Approved and sent to supplier
- **PARTIALLY_RECEIVED**: Some items received
- **RECEIVED**: All items received
- **CANCELLED**: Order cancelled

---

## Error Responses

### Validation Error (400)
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "بيانات غير صالحة",
    "details": [
      {
        "field": "orderNumber",
        "message": "Order number is required"
      }
    ]
  }
}
```

### Not Found (404)
```json
{
  "success": false,
  "error": {
    "code": "NOT_FOUND_ERROR",
    "message": "Purchase order with ID xyz not found"
  }
}
```

### Conflict (409)
```json
{
  "success": false,
  "error": {
    "code": "CONFLICT_ERROR",
    "message": "Purchase order with number PO-001 already exists"
  }
}
```

### Unprocessable Entity (422)
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Can only update purchase orders in DRAFT status"
  }
}
```

---

## Examples

### Complete Workflow

1. **Create PO**
```bash
curl -X POST http://localhost:3000/api/purchases \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer TOKEN" \
  -d '{"orderNumber":"PO-001","supplierId":"...","items":[...]}'
```

2. **Approve PO**
```bash
curl -X POST http://localhost:3000/api/purchases/:id/approve \
  -H "Authorization: Bearer TOKEN" \
  -d '{"approvedById":"..."}'
```

3. **Record Payment**
```bash
curl -X POST http://localhost:3000/api/purchases/:id/payments \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer TOKEN" \
  -d '{"amount":500,"method":"CASH"}'
```

4. **Mark as Received**
```bash
curl -X POST http://localhost:3000/api/purchases/:id/receive \
  -H "Authorization: Bearer TOKEN"
```

---

## Validation Rules

- **Order Number**: Required, unique, max 50 chars
- **Supplier ID**: Required, must be valid UUID and exist
- **Items**: At least 1 item required, quantities must be positive
- **Unit Cost**: Must be positive number
- **Discount/Tax**: Must be non-negative
- **Quantity**: Must be positive integer
- **Payment Amount**: Cannot exceed remaining balance

---

## Performance Considerations

- Pagination recommended for large result sets (default: 10 per page)
- Use filters/search for specific queries
- Consider date range for analytics
- Soft deletes maintain data integrity

---

**Last Updated:** 2026-03-25
**Version:** 1.0
