const state = {
  products: [],
  cart: {},
  category: "Todos",
  query: "",
  auth: {
    isAuthenticated: false,
    token: null,
    username: null
  }
};

const money = value => value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const $ = selector => document.querySelector(selector);

async function init() {
  // Check if already authenticated
  const savedToken = localStorage.getItem('ams-auth-token');
  const savedUsername = localStorage.getItem('ams-auth-username');

  if (savedToken && savedUsername) {
    state.auth.isAuthenticated = true;
    state.auth.token = savedToken;
    state.auth.username = savedUsername;
  }

  // Load products from API
  await loadProducts();

  // Initialize cart from localStorage on page load
  loadCartFromLocalStorage();

  renderProducts();
  renderCart();
  bindEvents();

  // Update auth status in navigation
  updateAuthStatus();
}

function saveCartToLocalStorage() {
  localStorage.setItem('ams-cart', JSON.stringify(state.cart));
}

function loadCartFromLocalStorage() {
  const saved = localStorage.getItem('ams-cart');
  if (saved) {
    state.cart = JSON.parse(saved);
    renderCart();
  }
}

// Initialize cart from localStorage on page load
loadCartFromLocalStorage();

function renderProducts() {
  const filtered = state.products.filter(product => {
    const categoryMatches = state.category === "Todos" || product.category === state.category;
    const queryMatches = product.name.toLocaleLowerCase("pt-BR").includes(state.query.toLocaleLowerCase("pt-BR"));
    return categoryMatches && queryMatches;
  });

  $("#product-grid").innerHTML = filtered.map(product => `
    <article class="product-card">
      <div class="product-visual"><span class="product-emoji" aria-hidden="true">${product.emoji}</span></div>
      <div class="product-category">${product.category}</div>
      <h3 class="product-name">${escapeHtml(product.name)}</h3>
      <div class="product-bottom">
        <div class="price">${money(product.price)} <small>/ ${escapeHtml(product.unit)}</small></div>
        <button class="add-button" data-add="${product.id}" aria-label="Adicionar ${escapeHtml(product.name)} ao pedido">+</button>
      </div>
    </article>`).join("");
  $("#empty-state").hidden = filtered.length !== 0;
}

function renderCart() {
  const entries = Object.entries(state.cart).filter(([, quantity]) => quantity > 0);
  const count = entries.reduce((sum, [, quantity]) => sum + quantity, 0);
  const total = entries.reduce((sum, [id, quantity]) => {
    const product = state.products.find(item => item.id === id);
    return sum + product.price * quantity;
  }, 0);

  $("#cart-count").textContent = count;
  $("#cart-empty").hidden = count > 0;
  $("#drawer-bottom").hidden = count === 0;
  $("#cart-items").innerHTML = entries.map(([id, quantity]) => {
    const product = state.products.find(item => item.id === id);
    return `<div class="cart-row">
      <div class="cart-row-emoji">${product.emoji}</div>
      <div><b>${escapeHtml(product.name)}</b><small>${money(product.price)} / ${escapeHtml(product.unit)}</small>
        <div class="quantity"><button data-qty="${id}" data-change="-1" aria-label="Diminuir">−</button><span>${quantity}</span><button data-qty="${id}" data-change="1" aria-label="Aumentar">+</button></div>
      </div><div class="cart-row-price">${money(product.price * quantity)}</div>
    </div>`;
  }).join("");
  $("#cart-total").textContent = money(total);
}

function addToCart(id, change = 1) {
  state.cart[id] = Math.max(0, (state.cart[id] || 0) + change);
  if (!state.cart[id]) delete state.cart[id];
  renderCart();
  saveCartToLocalStorage();
}

function openCart() {
  $("#cart-drawer").classList.add("open");
  $("#cart-drawer").setAttribute("aria-hidden", "false");
  $("#drawer-backdrop").hidden = false;
  document.body.classList.add("drawer-open");
}

function closeCart() {
  $("#cart-drawer").classList.remove("open");
  $("#cart-drawer").setAttribute("aria-hidden", "true");
  $("#drawer-backdrop").hidden = true;
  document.body.classList.remove("drawer-open");
}

function sendOrder() {
  const entries = Object.entries(state.cart).filter(([, quantity]) => quantity > 0);
  if (!entries.length) return;
  const customer = $("#customer-name").value.trim();
  const lines = entries.map(([id, quantity]) => {
    const p = state.products.find(item => item.id === id);
    return `• ${p.name}: ${quantity} ${p.unit} — ${money(p.price * quantity)}`;
  });
  const total = entries.reduce((sum, [id, quantity]) => sum + state.products.find(p => p.id === id).price * quantity, 0);
  const message = [
    "Olá! Gostaria de fazer este pedido na AMS Granjeiro Hortifruti.",
    customer ? `Nome: ${customer}` : "",
    "",
    ...lines,
    "",
    `Subtotal estimado: ${money(total)}`,
    "",
    "Por favor, confirme a disponibilidade e o valor final. Obrigado!"
  ].filter(Boolean).join("\n");
  window.open(`https://wa.me/5591982326092?text=${encodeURIComponent(message)}`, "_blank", "noopener,noreferrer");
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, char => ({ "&":"&", "<":"<", ">":">", '"":""", "'":"'" }[char]));
}

function bindEvents() {
  $("#search").addEventListener("input", event => { state.query = event.target.value; renderProducts(); });
  $("#filters").addEventListener("click", event => {
    const button = event.target.closest("[data-category]");
    if (!button) return;
    state.category = button.dataset.category;
    document.querySelectorAll(".filter").forEach(item => item.classList.toggle("active", item === button));
    renderProducts();
  });
  $("#product-grid").addEventListener("click", event => {
    const button = event.target.closest("[data-add]");
    if (button) { addToCart(button.dataset.add); button.textContent = "✓"; setTimeout(() => { if (button.isConnected) button.textContent = "+"; }, 650); }
  });
  $("#cart-items").addEventListener("click", event => {
    const button = event.target.closest("[data-qty]");
    if (button) addToCart(button.dataset.qty, Number(button.dataset.change));
  });
  $("#open-cart").addEventListener("click", openCart);
  $("#close-cart").addEventListener("click", closeCart);
  $("#drawer-backdrop").addEventListener("click", closeCart);
  $("#continue-shopping").addEventListener("click", closeCart);
  $("#checkout").addEventListener("click", sendOrder);
  document.addEventListener("keydown", event => { if (event.key === "Escape") closeCart(); });
  document.addEventListener("keydown", event => {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
      event.preventDefault(); $("#search").focus();
    }
  });
}

// Update auth status in navigation
function updateAuthStatus() {
  const authStatus = document.getElementById("auth-status");
  if (state.auth.isAuthenticated) {
    authStatus.textContent = `Olá, ${state.auth.username}`;
    authStatus.style.cursor = "pointer";
    authStatus.addEventListener("click", logout);
  } else {
    authStatus.textContent = "Entrar";
    authStatus.style.cursor = "pointer";
    authStatus.addEventListener("click", showLoginForm);
  }
}

// New functions for authentication
function showLoginForm() {
  // Show login form instead of product grid
  $("#product-grid").parent().append(`
    <div class="login-container" id="login-container">
      <div class="login-card">
        <div class="login-header">
          <h1>Login Administrativo</h1>
          <p>Para gerenciar o catálogo e as configurações da loja</p>
        </div>

        <form id="login-form">
          <div class="form-group">
            <label for="admin-username">Usuário</label>
            <input type="text" id="admin-username" placeholder="admin" required>
          </div>

          <div class="form-group">
            <label for="admin-password">Senha</label>
            <input type="password" id="admin-password" placeholder="password123" required>
          </div>

          <button type="submit" class="primary-button">Entrar</button>
        </form>

        <div class="login-footer">
          <p>Não tem conta? <a href="#">Crie uma</a></p>
        </div>
      </div>
    </div>
  `);

  // Add event listener to login form
  $("#login-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    const username = document.getElementById("admin-username").value;
    const password = document.getElementById("admin-password").value;

    // Call login API
    const response = await fetch('/api/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ username, password })
    });

    const result = await response.json();

    if (response.ok) {
      // Save credentials
      state.auth.isAuthenticated = true;
      state.auth.token = result.token;
      state.auth.username = username;

      // Save to localStorage
      localStorage.setItem('ams-auth-token', state.auth.token);
      localStorage.setItem('ams-auth-username', state.auth.username);

      // Show admin interface
      showAdminInterface();

      // Remove login form
      $("#login-container").remove();
    } else {
      // Show error message if login fails
      const errorDiv = document.createElement("div");
      errorDiv.className = "error-message";
      errorDiv.textContent = result.error || "Usuário ou senha inválidos";
      document.getElementById("login-form").appendChild(errorDiv);
    }
  });
}

function showAdminInterface() {
  // Show admin interface with CRUD functionality
  $("#product-grid").parent().append(`
    <div class="admin-controls" id="admin-controls">
      <button class="admin-button" id="admin-add-product">Adicionar Produto</button>
      <button class="admin-button" id="admin-edit-product">Editar Produto</button>
      <button class="admin-button" id="admin-delete-product">Excluir Produto</button>
      <button class="admin-button" id="admin-logout">Sair</button>
    </div>
  `);

  // Add event listeners for admin actions
  $("#admin-add-product").addEventListener("click", openAdminAddProduct);
  $("#admin-edit-product").addEventListener("click", openAdminEditProduct);
  $("#admin-delete-product").addEventListener("click", openAdminDeleteProduct);
  $("#admin-logout").addEventListener("click", logoutAdmin);

  // Show admin interface
  $("#product-grid").closest(".section-wrap").prepend(`
    <div class="admin-header">
      <h2>Admin - Gerenciamento de Produtos</h2>
    </div>
  `);

  // Show logout button in cart drawer
  const cartDrawer = document.getElementById("cart-drawer");
  const drawerHeader = cartDrawer.querySelector(".drawer-head");
  drawerHeader.insertAdjacentHTML("afterbegin", `
    <div class="logout-section">
      <button class="logout-button" id="admin-logout">Sair</button>
    </div>
  `);
}

function openAdminAddProduct() {
  // Show form to add new product
  const formContent = `
    <div class="product-form-container">
      <h2>Adicionar Novo Produto</h2>
      <form id="admin-product-form">
        <div class="form-group">
          <label for="admin-name">Nome</label>
          <input type="text" id="admin-name" required>
        </div>
        <div class="form-group">
          <label for="admin-unit">Unidade</label>
          <input type="text" id="admin-unit" required>
        </div>
        <div class="form-group">
          <label for="admin-price">Preço</label>
          <input type="number" id="admin-price" required>
        </div>
        <div class="form-group">
          <label for="admin-category">Categoria</label>
          <select id="admin-category">
            <option value="Frutas">Frutas</option>
            <option value="Legumes e verduras">Legumes e verduras</option>
            <option value="Mercearia e outros">Mercearia e outros</option>
          </select>
        </div>
        <button type="submit" class="primary-button">Adicionar</button>
        <button type="button" class="secondary-button" id="cancel-product-form">Cancelar</button>
      </form>
    </div>
  `;

  // Show the form
  $("#product-grid").parent().append(formContent);

  // Add event listener to form
  document.getElementById("admin-product-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    const name = document.getElementById("admin-name").value;
    const unit = document.getElementById("admin-unit").value;
    const price = parseFloat(document.getElementById("admin-price").value);
    const category = document.getElementById("admin-category").value;

    // Call API to create product
    const response = await fetch('/api/products', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${state.auth.token}`
      },
      body: JSON.stringify({
        name: name,
        unit: unit,
        price: price,
        category: category
      })
    });

    const result = await response.json();

    if (response.ok) {
      // Refresh product grid
      renderProducts();
      // Close form
      document.querySelector(".product-form-container")?.remove();
    } else {
      alert(result.error || "Erro ao adicionar produto");
    }
  });

  // Add cancel button
  document.getElementById("cancel-product-form").addEventListener("click", () => {
    document.querySelector(".product-form-container")?.remove();
  });
}

function openAdminEditProduct() {
  // Show form to edit existing product
  const formContent = `
    <div class="product-form-container">
      <h2>Editar Produto</h2>
      <form id="admin-product-form">
        <div class="form-group">
          <label for="admin-name">Nome</label>
          <input type="text" id="admin-name" required>
        </div>
        <div class="form-group">
          <label for="admin-unit">Unidade</label>
          <input type="text" id="admin-unit" required>
        </div>
        <div class="form-group">
          <label for="admin-price">Preço</label>
          <input type="number" id="admin-price" required>
        </div>
        <div class="form-group">
          <label for="admin-category">Categoria</label>
          <select id="admin-category">
            <option value="Frutas">Frutas</option>
            <option value="Legumes e verduras">Legumes e verduras</option>
            <option value="Mercearia e outros">Mercearia e outros</option>
          </select>
        </div>
        <button type="submit" class="primary-button">Salvar</button>
        <button type="button" class="secondary-button" id="cancel-product-form">Cancelar</button>
      </form>
    </div>
  `;

  // Show the form
  $("#product-grid").parent().append(formContent);

  // Get product ID from data attribute (we'll set this when opening the form)
  let currentProductId = null;

  // Add event listener to form
  document.getElementById("admin-product-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!currentProductId) {
      alert("Selecione um produto para editar");
      return;
    }

    const name = document.getElementById("admin-name").value;
    const unit = document.getElementById("admin-unit").value;
    const price = parseFloat(document.getElementById("admin-price").value);
    const category = document.getElementById("admin-category").value;

    // Call API to update product
    const response = await fetch(`/api/products/${currentProductId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${state.auth.token}`
      },
      body: JSON.stringify({
        name: name,
        unit: unit,
        price: price,
        category: category
      })
    });

    const result = await response.json();

    if (response.ok) {
      // Refresh product grid
      renderProducts();
      // Close form
      document.querySelector(".product-form-container")?.remove();
    } else {
      alert(result.error || "Erro ao editar produto");
    }
  });

  // Add event listener to select product
  document.querySelectorAll(".product-card").forEach(card => {
    card.addEventListener("click", () => {
      currentProductId = card.dataset.id;

      // Populate form fields
      const product = state.products.find(p => p.id === currentProductId);
      if (product) {
        document.getElementById("admin-name").value = product.name;
        document.getElementById("admin-unit").value = product.unit;
        document.getElementById("admin-price").value = product.price;
        document.getElementById("admin-category").value = product.category;
      }

      // Show the form
      document.querySelector(".product-form-container").innerHTML = formContent;
    });
  });
}

function openAdminDeleteProduct() {
  // Show confirmation dialog to delete product
  const confirmContent = `
    <div class="confirm-dialog">
      <h2>Excluir Produto</h2>
      <p>Tem certeza que deseja excluir este produto?</p>
      <div class="product-info">
        <p><strong>Nome:</strong> <span id="confirm-product-name"></span></p>
        <p><strong>Categoria:</strong> <span id="confirm-product-category"></span></p>
      </div>
      <button class="confirm-yes" id="confirm-delete">Sim, excluir</button>
      <button class="confirm-no" id="cancel-delete">Cancelar</button>
    </div>
  `;

  // Show the dialog
  $("#product-grid").parent().append(confirmContent);

  // Get product ID from data attribute (we'll set this when opening the dialog)
  let currentProductId = null;

  // Populate confirmation dialog
  document.querySelectorAll(".product-card").forEach(card => {
    card.addEventListener("click", () => {
      currentProductId = card.dataset.id;
      const product = state.products.find(p => p.id === currentProductId);
      if (product) {
        document.getElementById("confirm-product-name").textContent = product.name;
        document.getElementById("confirm-product-category").textContent = product.category;
      }
    });
  });

  // Add event listeners to buttons
  document.getElementById("confirm-delete").addEventListener("click", async () => {
    // Call API to delete product
    const response = await fetch(`/api/products/${currentProductId}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${state.auth.token}`
      }
    });

    const result = await response.json();

    if (response.ok) {
      // Remove product from state
      const productIndex = state.products.findIndex(p => p.id === currentProductId);
      if (productIndex !== -1) {
        state.products.splice(productIndex, 1);
      }

      // Save to localStorage
      saveCartToLocalStorage();

      // Refresh product grid
      renderProducts();

      // Close dialog
      document.querySelector(".confirm-dialog")?.remove();
    } else {
      alert(result.error || "Erro ao excluir produto");
    }
  });

  document.getElementById("cancel-delete").addEventListener("click", () => {
    document.querySelector(".confirm-dialog")?.remove();
  });
}

function logoutAdmin() {
  // Clear authentication state
  state.auth.isAuthenticated = false;
  state.auth.token = null;
  state.auth.username = null;

  // Clear localStorage
  localStorage.removeItem('ams-auth-token');
  localStorage.removeItem('ams-auth-username');

  // Show login form
  showLoginForm();
}

function logout() {
  state.auth.isAuthenticated = false;
  state.auth.token = null;
  state.auth.username = null;
  localStorage.removeItem('ams-auth-token');
  localStorage.removeItem('ams-auth-username');
  showLoginForm();
}

// Initialize app
init().catch(error => {
  console.error(error);
  $("#product-grid").innerHTML = '<p>Não foi possível carregar os produtos. Atualize a página.</p>';
});

// Update auth status in navigation
function updateAuthStatus() {
  const authStatus = document.getElementById("auth-status");
  if (state.auth.isAuthenticated) {
    authStatus.textContent = `Olá, ${state.auth.username}`;
    authStatus.style.cursor = "pointer";
    authStatus.addEventListener("click", logout);
  } else {
    authStatus.textContent = "Entrar";
    authStatus.style.cursor = "pointer";
    authStatus.addEventListener("click", showLoginForm);
  }
}

// Initialize app
init().catch(error => {
  console.error(error);
  $("#product-grid").innerHTML = '<p>Não foi possível carregar os produtos. Atualize a página.</p>';
});