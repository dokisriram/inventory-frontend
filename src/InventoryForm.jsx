import React, { useState, useEffect } from "react";
import axios from "axios";

const API_URL = "http://localhost:5000/api/inventory";
const PRODUCTS_API = "http://localhost:5000/api/inventory/products";
const COUPON_API = "http://localhost:5000/api/inventory/coupons";

const InventoryForm = () => {
  const [products, setProducts] = useState([]);
  const [coupons, setCoupons] = useState([]);

  const [items, setItems] = useState([
    { productId: "", quantity: "", pricePerUnit: "" }
  ]);

  const [selectedCoupon, setSelectedCoupon] = useState("");
  const [discountPercent, setDiscountPercent] = useState(0);

  useEffect(() => {
    fetchProducts();
    fetchCoupons();
  }, []);

  const fetchProducts = async () => {
    const res = await axios.get(PRODUCTS_API);
    setProducts(res.data.products);
  };

  const fetchCoupons = async () => {
    const res = await axios.get(COUPON_API);
    setCoupons(res.data.coupons);
  };

  const handleProductChange = (index, productId) => {
    const updated = [...items];
    updated[index].productId = productId;

    const selectedProduct = products.find(p => p.id === Number(productId));
    updated[index].pricePerUnit = selectedProduct ? selectedProduct.price : 0;

    setItems(updated);
  };

  const handleQuantityChange = (index, quantity) => {
    const updated = [...items];
    updated[index].quantity = quantity;
    setItems(updated);
  };

  const handleCouponChange = (code) => {
    setSelectedCoupon(code);
    const selected = coupons.find(c => c.code === code);
    setDiscountPercent(selected ? selected.discountPercent : 0);
  };

  const addItem = () => {
    setItems([...items, { productId: "", quantity: "", pricePerUnit: "" }]);
  };

  const removeItem = (index) => {
    const updated = [...items];
    updated.splice(index, 1);
    setItems(updated);
  };

  const total = items.reduce((sum, item) => {
    const qty = Number(item.quantity) || 0;
    const price = Number(item.pricePerUnit) || 0;
    return sum + qty * price;
  }, 0);

  const discountAmount = (total * discountPercent) / 100;
  const priceToPay = total - discountAmount;

  const handleSubmit = async () => {
    const payload = {
      items: items.map(item => ({
        productId: item.productId,
        quantity: Number(item.quantity),
        pricePerUnit: Number(item.pricePerUnit)
      })),
      couponCode: selectedCoupon
    };

    await axios.post(API_URL, payload);
    alert("Saved Successfully!");
  };

  return (
    <div style={{ width: "80%", margin: "auto" }}>
      <h2>Inventory</h2>

      {items.map((item, index) => (
        <div key={index} style={{ display: "flex", gap: "10px", marginBottom: "10px" }}>
          
          <select
            value={item.productId}
            onChange={(e) => handleProductChange(index, e.target.value)}
          >
            <option value="">Select Product</option>
            {products.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} — ₹{p.price}
              </option>
            ))}
          </select>

          <input
            type="number"
            placeholder="Qty"
            value={item.quantity}
            onChange={(e) => handleQuantityChange(index, e.target.value)}
          />

          <input
            type="number"
            disabled
            value={item.pricePerUnit}
          />

          {items.length > 1 && (
            <button onClick={() => removeItem(index)}>🗑️</button>
          )}
        </div>
      ))}

      <button onClick={addItem}>➕ Add Item</button>

      <div style={{ marginTop: "20px" }}>
        <label>Coupon: </label>
        <select
          value={selectedCoupon}
          onChange={(e) => handleCouponChange(e.target.value)}
        >
          <option value="">No Coupon</option>
          {coupons.map((c) => (
            <option key={c.id} value={c.code}>
              {c.code} - {c.discountPercent}% OFF
            </option>
          ))}
        </select>
      </div>

      <div style={{ marginTop: "20px" }}>
        <p><b>Total:</b> ₹{total}</p>
        <p><b>Discount:</b> ₹{discountAmount}</p>
        <p><b>Price to Pay:</b> ₹{priceToPay}</p>
      </div>

      <button
        style={{
          marginTop: "20px",
          background: "green",
          color: "#fff",
          padding: "8px"
        }}
        onClick={handleSubmit}
      >
        Submit
      </button>
    </div>
  );
};

export default InventoryForm;
