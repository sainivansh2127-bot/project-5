```javascript
// Product data
const products = [
    { id: 1, name: "Wireless Headphones", price: 1299, category: "Electronics", image: "🎧" },
    { id: 2, name: "Smart Watch", price: 2499, category: "Electronics", image: "⌚" },
    { id: 3, name: "Running Shoes", price: 1899, category: "Fashion", image: "👟" },
    { id: 4, name: "Backpack", price: 899, category: "Accessories", image: "🎒" },
    { id: 5, name: "Coffee Mug", price: 299, category: "Home", image: "☕" },
    { id: 6, name: "Sunglasses", price: 599, category: "Fashion", image: "🕶️" },
    { id: 7, name: "Keyboard", price: 1499, category: "Electronics", image: "⌨️" },
    { id: 8, name: "Water Bottle", price: 399, category: "Home", image: "🧴" }
];

// Currency formatter
const money = amount =>
    amount.toLocaleString("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0
    });

// Load saved cart
let cart = {};

try {
    cart = JSON.parse(localStorage.getItem("cart")) || {};
} catch (error) {
    cart = {};
}

// Display products
function renderProducts() {
    const productList = document.getElementById("product-list");

    productList.innerHTML = products.map(product => `
        <div class="product-card">
            <div class="product-image">${product.image}</div>
            <h3>${product.name}</h3>
            <p class="category">${product.category}</p>
            <p class="price">${money(product.price)}</p>
            <button class="add-btn" data-id="${product.id}">
                Add to Cart
            </button>
        </div>
    `).join("");
}

// Add product to cart
function addToCart(id) {
    cart[id] = (cart[id] || 0) + 1;
    saveCart();
}

// Change product quantity
function changeQuantity(id, delta) {
    cart[id] = (cart[id] || 0) + delta;

    if (cart[id] <= 0) {
        delete cart[id];
    }

    saveCart();
}

// Remove product
function removeItem(id) {
    delete cart[id];
    saveCart();
}

// Calculate totals
function totals() {
    const subtotal = Object.keys(cart).reduce((sum, id) => {
        const product = products.find(p => p.id === Number(id));

        if (!product) return sum;

        return sum + product.price * cart[id];
    }, 0);

    const delivery = subtotal > 0 && subtotal < 500 ? 40 : 0;

    return {
        subtotal,
        delivery,
        total: subtotal + delivery
    };
}

// Save cart in LocalStorage
function saveCart() {
    localStorage.setItem("cart", JSON.stringify(cart));
    renderCart();
}

// Display cart
function renderCart() {
    const cartItems = document.getElementById("cart-items");
    const count = Object.values(cart).reduce((sum, qty) => sum + qty, 0);

    document.getElementById("cart-count").textContent = count;

    const ids = Object.keys(cart).filter(id =>
        products.some(p => p.id === Number(id)) && cart[id] > 0
    );

    if (ids.length === 0) {
        cartItems.innerHTML = `
            <div class="empty-cart">
                <h3>Your cart is empty!</h3>
                <p>Add some products to get started.</p>
            </div>
        `;
    } else {
        cartItems.innerHTML = `
            <table class="cart-table">
                <thead>
                    <tr>
                        <th>Product</th>
                        <th>Price</th>
                        <th>Quantity</th>
                        <th>Total</th>
                        <th>Action</th>
                    </tr>
                </thead>
                <tbody>
                    ${ids.map(id => {
                        const product = products.find(
                            p => p.id === Number(id)
                        );

                        const quantity = cart[id];

                        return `
                            <tr>
                                <td>${product.name}</td>
                                <td>${money(product.price)}</td>
                                <td>
                                    <button class="quantity-btn"
                                        data-action="decrease"
                                        data-id="${id}">−</button>

                                    ${quantity}

                                    <button class="quantity-btn"
                                        data-action="increase"
                                        data-id="${id}">+</button>
                                </td>
                                <td>${money(product.price * quantity)}</td>
                                <td>
                                    <button class="remove-btn"
                                        data-id="${id}">Remove</button>
                                </td>
                            </tr>
                        `;
                    }).join("")}
                </tbody>
            </table>
        `;
    }

    const result = totals();

    document.getElementById("subtotal").textContent =
        money(result.subtotal);

    document.getElementById("delivery").textContent =
        money(result.delivery);

    document.getElementById("total").textContent =
        money(result.total);

    document.getElementById("checkout-btn").disabled =
        ids.length === 0;
}

// Handle product buttons
document.getElementById("product-list").addEventListener("click", event => {
    const button = event.target.closest(".add-btn");

    if (button) {
        addToCart(Number(button.dataset.id));
    }
});

// Handle cart buttons
document.getElementById("cart-items").addEventListener("click", event => {
    const button = event.target.closest("button");

    if (!button) return;

    const id = Number(button.dataset.id);

    if (button.classList.contains("remove-btn")) {
        removeItem(id);
    }

    if (button.dataset.action === "increase") {
        changeQuantity(id, 1);
    }

    if (button.dataset.action === "decrease") {
        changeQuantity(id, -1);
    }
});

// Checkout preview
const modal = document.getElementById("checkout-modal");

document.getElementById("checkout-btn").addEventListener("click", () => {
    const result = totals();

    const summary = Object.keys(cart).map(id => {
        const product = products.find(p => p.id === Number(id));

        if (!product) return "";

        return `<p>${product.name} × ${cart[id]} =
            ${money(product.price * cart[id])}</p>`;
    }).join("");

    document.getElementById("order-summary").innerHTML = summary;

    document.getElementById("modal-total").textContent =
        money(result.total);

    modal.showModal();
});

// Close checkout
document.getElementById("close-btn").addEventListener("click", () => {
    modal.close();
});

// Confirm demonstration order
document.getElementById("confirm-btn").addEventListener("click", () => {
    alert("Demo order confirmed! No payment has been taken.");

    cart = {};
    saveCart();
    modal.close();
});

// Start application
renderProducts();
renderCart();
```