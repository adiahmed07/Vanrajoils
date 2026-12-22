# 📊 Product Management Guide - Vanraj Oil Mill

> ⚠️ **SECURITY NOTICE — DO NOT DEPLOY THIS SERVER TO PRODUCTION**
>
> `server.js` is a **local development tool only**. It has NO authentication — anyone
> who can reach it can overwrite all product data, read customer enquiry submissions,
> and manipulate orders. The live static site (`vanraj-oil-mill/`) does **not** need
> this server; it reads product data directly from `../data/products.js`.
>
> To update products for the live site, edit `../data/products.js` directly and
> redeploy the static files. Do not run this Node server on any public-facing host.

## How to Update Products Daily

Your product data is now stored in **`products.json`**. This allows you to:
- ✅ Update prices instantly
- ✅ Change stock quantities
- ✅ Add/edit products
- ✅ Manage discounts
- ✅ No server restart needed (just reload the webpage)

---

## 📁 File Location

```
c:\Users\adiah\OneDrive\Desktop\vanraj website\vanraj-oil-mill\backend\products.json
```

---

## 🔄 Two Ways to Update Products

### **Method 1: Edit JSON File Directly (Easiest) ⭐**

1. **Open the file** in VS Code
2. **Find the product** you want to update
3. **Change the values** you need:

```json
{
  "id": 1,
  "name": "Premium Groundnut Oil",
  "price": 180,              // ← Change price here
  "originalPrice": 200,      // ← Change original price
  "stock": 50,              // ← Change stock quantity
  "discount": 10,           // ← Change discount %
  "rating": 4.8,
  "reviews": 245,
  ...
}
```

4. **Save the file** (Ctrl+S)
5. **Refresh your website** in the browser - changes appear instantly!

---

### **Method 2: Use API Endpoint (For Programmers)**

Update a product using an API call:

```bash
# Example: Update price of product ID 1
curl -X PUT http://localhost:3000/api/products/1 \
  -H "Content-Type: application/json" \
  -d '{"price": 199, "discount": 15}'
```

---

## 📝 Product Fields Explained

| Field | Description | Example |
|-------|-------------|---------|
| `id` | Unique product ID | `1` |
| `name` | Product name | `"Premium Groundnut Oil"` |
| `price` | Current selling price (₹) | `180` |
| `originalPrice` | Original price before discount | `200` |
| `discount` | Discount percentage | `10` |
| `stock` | Available quantity | `50` |
| `rating` | Customer rating (0-5) | `4.8` |
| `reviews` | Number of reviews | `245` |
| `description` | Product description | `"Pure, healthy groundnut oil..."` |
| `category` | Product category | `"cooking-oil"` or `"specialty-oil"` |
| `featured` | Show on homepage? | `true` or `false` |
| `image` | Image filename | `"groundnut-oil.jpg"` |

---

## 💡 Common Updates

### **1. Change Price Only**
```json
{
  "id": 1,
  "price": 199,      // New price
  "originalPrice": 220  // Optional: update original price too
}
```

### **2. Add a Discount**
```json
{
  "id": 2,
  "discount": 20     // 20% off
}
```

### **3. Update Stock**
```json
{
  "id": 3,
  "stock": 100       // New stock quantity
}
```

### **4. Mark as Featured**
```json
{
  "id": 4,
  "featured": true   // Show on homepage
}
```

---

## 🎯 Daily Update Workflow

### **Morning Routine (Update Prices)**
1. Open [products.json](./products.json)
2. Update prices/stock for the day
3. Save (Ctrl+S)
4. Refresh website → Changes live! ✅

### **Add New Product**
1. Copy an existing product in JSON
2. Change `id` to the next number
3. Update all fields
4. Save and refresh

### **Remove a Product**
1. Delete the entire product object
2. Save the file
3. Refresh website - product gone!

---

## 📋 Product JSON Template (Copy-Paste to Add New)

```json
{
  "id": 7,
  "name": "New Oil Name",
  "price": 250,
  "originalPrice": 300,
  "rating": 4.5,
  "reviews": 0,
  "image": "new-oil.jpg",
  "category": "cooking-oil",
  "description": "Description of your product here.",
  "stock": 50,
  "featured": false,
  "discount": 15
}
```

**Add this to the array in products.json (remember the comma!)**

---

## ⚠️ Important Notes

1. **Keep proper JSON format** - Use commas between objects, match brackets
2. **No server restart needed** - Changes appear on refresh
3. **Backup your file** - Make a copy before bulk changes
4. **Use numbers for prices** - `180` not `"180"`
5. **Use true/false for booleans** - `true` not `"true"`

---

## 🔧 Example: Complete Daily Update

Let's say you want to:
- ✅ Change Groundnut Oil price from 180 to 195
- ✅ Add 20% discount
- ✅ Update stock to 75 units

**Before:**
```json
{
  "id": 1,
  "name": "Premium Groundnut Oil",
  "price": 180,
  "discount": 10,
  "stock": 50
}
```

**After:**
```json
{
  "id": 1,
  "name": "Premium Groundnut Oil",
  "price": 195,
  "discount": 20,
  "stock": 75
}
```

**Result:** Save → Refresh browser → Price and discount updated instantly! 🚀

---

## 📞 Need Help?

Check these files in VS Code:
- [products.json](./products.json) - All product data
- [server.js](./server.js) - Backend code
- [../js/app.js](../js/app.js) - Frontend JavaScript

---

**Happy selling! 🎉 Your e-commerce store is ready for daily updates.**
