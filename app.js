(() => {
  'use strict';

  const categories = ['الكل', 'مشروبات ساخنة', 'مشروبات باردة', 'عصائر فريش', 'حلويات', 'شيشة'];
  const statuses = ['جديد', 'قيد التجهيز', 'جاهز للاستلام', 'خرج للتوصيل', 'تم التسليم'];
  const initialProducts = [
    { id: '1', name: 'Espresso', category: 'مشروبات ساخنة', price: 55, image: 'https://images.unsplash.com/photo-1510707577719-ae7c14805e76?w=700', active: true },
    { id: '2', name: 'Cappuccino', category: 'مشروبات ساخنة', price: 85, image: 'https://images.unsplash.com/photo-1572442388796-11668a67e53d?w=700', active: true },
    { id: '3', name: 'Latte', category: 'مشروبات ساخنة', price: 90, image: 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=700', active: true },
    { id: '4', name: 'Mocha', category: 'مشروبات ساخنة', price: 100, image: 'https://images.unsplash.com/photo-1570968915860-54d5c301fa9f?w=700', active: true },
    { id: '5', name: 'Hot Chocolate', category: 'مشروبات ساخنة', price: 85, image: 'https://images.unsplash.com/photo-1542990253-0b8be3a5e9b5?w=700', active: true },
    { id: '6', name: 'Iced Latte', category: 'مشروبات باردة', price: 100, image: 'https://images.unsplash.com/photo-1517701604599-bb29b565090c?w=700', active: true },
    { id: '7', name: 'Milkshake', category: 'مشروبات باردة', price: 110, image: 'https://images.unsplash.com/photo-1572490122747-3968b75cc699?w=700', active: true },
    { id: '8', name: 'Mango Fresh', category: 'عصائر فريش', price: 90, image: 'https://images.unsplash.com/photo-1600271886742-f049cd451bba?w=700', active: true },
    { id: '9', name: 'Strawberry Fresh', category: 'عصائر فريش', price: 85, image: 'https://images.unsplash.com/photo-1553530666-ba11a7da3888?w=700', active: true },
    { id: '10', name: 'Cheesecake', category: 'حلويات', price: 120, image: 'https://images.unsplash.com/photo-1533134242443-d4fd215305ad?w=700', active: true },
    { id: '11', name: 'Waffle', category: 'حلويات', price: 120, image: 'https://images.unsplash.com/photo-1562376552-0d160a2f238d?w=700', active: true },
    { id: '12', name: 'Molten Cake', category: 'حلويات', price: 130, image: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=700', active: true },
    { id: '13', name: 'شيشة فواكه', category: 'شيشة', price: 150, image: 'https://cafeblanca.com.tr/menu/uploads/products/nargile.jpeg', active: true },
    { id: '14', name: 'شيشة تفاحتين', category: 'شيشة', price: 150, image: 'https://www.el-badia.com/img/cms/IA/d3f0bbc0-ff79-4093-aed7-b377dd72e251_22165155-jpeg.jpg', active: true },
    { id: '15', name: 'شيشة عنب ونعناع', category: 'شيشة', price: 150, image: 'https://funtime.kiev.ua/u/i/gallery/2018/01/stoner-bar-kiev-19-5a5b4d9f002a0.jpg', active: true },
    { id: '16', name: 'شيشة بلوبيري', category: 'شيشة', price: 150, image: 'https://restcafe.ps/uploads/menu-1770829381991-263193835.jpeg', active: true }
  ];

  const state = {
    screen: 'home',
    category: 'الكل',
    search: '',
    products: readStore('sova_products', initialProducts),
    cart: readStore('sova_cart', []),
    orders: readStore('sova_orders', []),
    myOrderNumbers: readStore('sova_my_orders', []),
    customer: '',
    phone: '',
    address: '',
    orderType: 'تيك أواي',
    tableNumber: '',
    method: 'كاش',
    notes: '',
    email: '',
    bellEnabled: readStore('sova_bell_enabled', true),
    bellCount: String(readStore('sova_bell_count', '2')),
    editingId: null,
    productName: '',
    productPrice: '',
    productCategory: 'مشروبات ساخنة',
    productImage: '',
    staff: false,
    busy: false,
    connectionError: '',
    toastTimer: null,
    bellTimer: null,
    channel: null,
    supabase: null
  };

  const app = document.querySelector('#app');
  const toastNode = document.querySelector('#toast');
  const bellNode = document.querySelector('#order-bell');

  function readStore(key, fallback) {
    try {
      const saved = localStorage.getItem(key);
      return saved === null ? fallback : JSON.parse(saved);
    } catch (error) {
      console.warn(`Could not read ${key} from local storage.`, error);
      return fallback;
    }
  }

  function saveStore(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.error(`Could not save ${key} to local storage.`, error);
      toast('تعذر حفظ البيانات على هذا الجهاز.', 'error');
    }
  }

  function escapeHTML(value) {
    return String(value ?? '').replace(/[&<>"']/g, character => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;'
    })[character]);
  }

  function safeImage(value) {
    const url = String(value || '');
    return /^(https?:\/\/|\.\/|\/)/i.test(url) ? escapeHTML(url) : './assets/sova_background.png';
  }

  function money(value) {
    return `${Number(value || 0).toFixed(0)} ج.م`;
  }

  function toast(message, type = '') {
    toastNode.textContent = message;
    toastNode.className = `toast show ${type}`;
    clearTimeout(state.toastTimer);
    state.toastTimer = setTimeout(() => { toastNode.className = 'toast'; }, 3400);
  }

  function connectionBanner() {
    if (state.connectionError) {
      return `<div class="connection-note error">${escapeHTML(state.connectionError)}</div>`;
    }
    return '';
  }

  function pageHeader(title, subtitle = '') {
    return `<h1 class="page-title">${escapeHTML(title)}</h1>${subtitle ? `<p class="page-subtitle">${escapeHTML(subtitle)}</p>` : ''}`;
  }

  function productCard(product) {
    return `<article class="product-card">
      <img class="product-image" src="${safeImage(product.image)}" alt="${escapeHTML(product.name)}" loading="lazy"
        onerror="this.onerror=null;this.src='./assets/sova_background.png'">
      <div class="product-info">
        <span class="product-category">${escapeHTML(product.category || '')}</span>
        <h3 class="product-name">${escapeHTML(product.name)}</h3>
        <div class="product-footer"><strong class="price">${money(product.price)}</strong>
          <button class="gold-button" type="button" data-action="add" data-id="${escapeHTML(product.id)}">أضف للسلة +</button>
        </div>
      </div>
    </article>`;
  }

  function renderHome() {
    const visible = state.products.filter(product =>
      product.active !== false &&
      (state.category === 'الكل' || product.category === state.category) &&
      String(product.name || '').toLowerCase().includes(state.search.toLowerCase())
    );
    return `${connectionBanner()}
      <section class="hero">
        <div class="hero-copy">
          <span class="eyebrow">SOVA CAFE &amp; LOUNGE</span>
          <h1>قهوتك المفضلة،<br>في مكانك المفضل</h1>
          <p>لحظات هادئة، مذاق استثنائي، وتفاصيل صُنعت من أجلك.</p>
          <button class="gold-button" type="button" data-action="scroll-menu">اكتشف قائمتنا <span>↓</span></button>
        </div>
        <span class="hero-brand">YOUR MOMENT. YOUR TASTE.</span>
      </section>
      <section id="menu">
        <div class="section-heading"><h2>قائمة SOVA</h2><p>اختَر ما يليق بلحظتك</p></div>
        <div class="menu-tools">
          <label class="search-box"><input class="input" type="search" data-field="search" value="${escapeHTML(state.search)}" placeholder="ابحث عن مشروبك أو طبقك..."></label>
          <div class="category-list" aria-label="تصنيفات المنتجات">
            ${categories.map(item => `<button class="category-chip ${state.category === item ? 'active' : ''}" type="button" data-action="category" data-value="${escapeHTML(item)}">${escapeHTML(item)}</button>`).join('')}
          </div>
        </div>
        <div id="product-grid" class="product-grid">${visible.map(productCard).join('')}</div>
        <div id="empty-products" class="empty-state ${visible.length ? 'hidden' : ''}">لا توجد منتجات في هذا القسم.</div>
      </section>
      <p class="location-note">منية النصر — بعد كوبري المركز على اليمين</p>`;
  }

  function renderCart() {
    const total = state.cart.reduce((sum, item) => sum + Number(item.price) * Number(item.quantity), 0);
    const items = state.cart.length ? state.cart.map(item => `<div class="cart-item">
      <div class="cart-item-copy"><strong>${escapeHTML(item.name)}</strong><small>${money(item.price)} × ${item.quantity}</small></div>
      <div class="quantity-control">
        <button type="button" aria-label="زيادة الكمية" data-action="quantity" data-id="${escapeHTML(item.id)}" data-delta="1">+</button>
        <strong>${item.quantity}</strong>
        <button type="button" aria-label="تقليل الكمية" data-action="quantity" data-id="${escapeHTML(item.id)}" data-delta="-1">−</button>
      </div>
    </div>`).join('') : '<div class="empty-state">سلتك فارغة حالياً. اختر شيئاً تحبه من القائمة.</div>';

    return `${pageHeader('سلة الطلبات', 'راجع طلبك وأكمل بيانات الاستلام')}
      <div class="page-stack">
        ${connectionBanner()}
        <section class="panel">
          ${items}
          <div class="total-row"><span>الإجمالي</span><span>${money(total)}</span></div>
          <form id="checkout-form">
            <h2 class="form-section-title">بيانات الطلب</h2>
            <div class="field-grid">
              <label class="field">الاسم<input class="input" name="customer" autocomplete="name" required value="${escapeHTML(state.customer)}" placeholder="الاسم بالكامل"></label>
              <label class="field">رقم الهاتف<input class="input" name="phone" type="tel" inputmode="tel" autocomplete="tel" required value="${escapeHTML(state.phone)}" placeholder="01xxxxxxxxx"></label>
            </div>
            <h3 class="form-section-title">نوع الطلب</h3>
            <div class="choice-row">${['داخل الكافيه', 'تيك أواي', 'دليفري'].map(item => `<button type="button" class="choice-chip ${state.orderType === item ? 'selected' : ''}" data-action="order-type" data-value="${item}">${item}</button>`).join('')}</div>
            ${state.orderType === 'داخل الكافيه' ? `<label class="field">رقم الطاولة<input class="input" name="tableNumber" required value="${escapeHTML(state.tableNumber)}" placeholder="رقم الطاولة"></label>` : ''}
            ${state.orderType === 'دليفري' ? `<label class="field">عنوان التوصيل<input class="input" name="address" required value="${escapeHTML(state.address)}" placeholder="المنطقة والشارع ورقم المبنى"></label>` : ''}
            <h3 class="form-section-title">طريقة الدفع</h3>
            <div class="choice-row">${['كاش', 'فيزا'].map(item => `<button type="button" class="choice-chip ${state.method === item ? 'selected' : ''}" data-action="method" data-value="${item}">${item}</button>`).join('')}</div>
            <label class="field">ملاحظات إضافية<textarea class="textarea" name="notes" placeholder="أي تفاصيل تساعدنا في تجهيز طلبك">${escapeHTML(state.notes)}</textarea></label>
            <button class="gold-button" type="submit" ${state.busy ? 'disabled' : ''}>${state.busy ? 'جارٍ إرسال الطلب...' : 'تأكيد وإرسال الطلب'}</button>
          </form>
        </section>
      </div>`;
  }

  function orderCard(order, staff) {
    const id = order.order_number || order.id;
    const lines = (Array.isArray(order.items) ? order.items : []).map(item =>
      `<div class="order-line"><span>${escapeHTML(item.name)} × ${Number(item.quantity || 1)}</span>${staff ? `<span>${money(Number(item.price || 0) * Number(item.quantity || 1))}</span>` : ''}</div>`
    ).join('');
    return `<article class="order-card">
      <div class="order-top"><div><div class="order-number">${escapeHTML(order.order_number || 'SOVA')}</div><div class="order-meta"><span>${escapeHTML(order.customer || '')}</span><span>${escapeHTML(order.phone || '')}</span><span>${escapeHTML(order.order_type || '')}</span>${order.table_number ? `<span>الطاولة ${escapeHTML(order.table_number)}</span>` : ''}</div></div><span class="order-status">${escapeHTML(order.status || 'جديد')}</span></div>
      <div class="order-lines">${lines || '<span>تفاصيل المنتجات غير متاحة</span>'}</div>
      ${order.notes ? `<p class="order-meta">ملاحظات: ${escapeHTML(order.notes)}</p>` : ''}
      <div class="order-bottom"><strong>${money(order.total)}</strong><span class="order-meta">${escapeHTML(order.method || '')}</span></div>
      ${staff ? `<div class="status-actions">${statuses.map(status => `<button type="button" class="soft-button" data-action="status" data-order="${escapeHTML(id)}" data-value="${escapeHTML(status)}">${escapeHTML(status)}</button>`).join('')}</div>
        <div class="order-tools"><button class="outline-button" type="button" data-action="print" data-order="${escapeHTML(id)}" data-print-type="customer">طباعة فاتورة العميل</button><button class="outline-button" type="button" data-action="print" data-order="${escapeHTML(id)}" data-print-type="kitchen">طباعة طلب المطبخ</button></div>` : ''}
    </article>`;
  }

  function renderOrders() {
    const list = state.staff ? state.orders : state.orders.filter(order => state.myOrderNumbers.includes(order.order_number));
    return `${pageHeader(state.staff ? 'كل الطلبات' : 'طلباتي', state.staff ? 'تابع الطلبات الواردة وحالتها' : 'تُحفظ أرقام طلباتك على هذا الجهاز')}
      <div class="page-stack">${connectionBanner()}
      ${list.length ? list.map(order => orderCard(order, state.staff)).join('') : '<div class="empty-state">لا توجد طلبات لعرضها بعد.</div>'}</div>`;
  }

  function renderCashier() {
    if (!state.staff) {
      return `${pageHeader('دخول الكاشير', 'لوحة تحكم آمنة لفريق SOVA')}
        <form id="login-form" class="panel page-stack">
          ${connectionBanner()}
          <label class="field">البريد الإلكتروني<input class="input" name="email" type="email" autocomplete="username" required value="${escapeHTML(state.email)}" placeholder="name@example.com"></label>
          <label class="field">كلمة المرور<input class="input" name="password" type="password" autocomplete="current-password" required placeholder="كلمة المرور"></label>
          <button class="gold-button" type="submit" ${state.busy ? 'disabled' : ''}>${state.busy ? 'جارٍ التحقق...' : 'تسجيل الدخول'}</button>
          <p class="page-subtitle">يجب إنشاء حساب الموظف من لوحة Supabase Auth.</p>
        </form>`;
    }
    return `${pageHeader('لوحة الكاشير', 'إدارة الطلبات والمنيو')}
      <div class="page-stack">
        ${connectionBanner()}
        <section class="setting-card">
          <h3>تنبيه الطلبات الجديدة</h3>
          <div class="setting-line"><span>جرس التنبيه</span><button type="button" class="toggle ${state.bellEnabled ? 'on' : ''}" aria-label="تبديل جرس التنبيه" data-action="toggle-bell"></button></div>
          <label class="field">عدد مرات الرنين (1 إلى 10)<input class="input" type="number" min="1" max="10" data-field="bellCount" value="${escapeHTML(state.bellCount)}"></label>
          <div class="form-actions"><button class="outline-button" type="button" data-action="test-bell">تجربة الجرس</button><button class="soft-button" type="button" data-action="refresh-orders">تحديث الطلبات</button></div>
        </section>
        <section class="panel">
          <div class="form-actions"><button class="gold-button" type="button" data-screen="manage">إدارة المنيو والمنتجات</button><button class="outline-button" type="button" data-screen="orders">عرض الطلبات</button><button class="danger-button" type="button" data-action="logout">تسجيل الخروج</button></div>
        </section>
        <section><div class="section-heading"><h2>آخر الطلبات</h2><p>${state.orders.length} طلب</p></div>
          <div class="page-stack">${state.orders.slice(0, 5).map(order => orderCard(order, false)).join('') || '<div class="empty-state">لا توجد طلبات جديدة.</div>'}</div>
        </section>
      </div>`;
  }

  function renderManage() {
    if (!state.staff) return renderCashier();
    return `${pageHeader('إدارة المنيو', 'أضف المنتجات أو حدّث بياناتها')}
      <div class="page-stack">${connectionBanner()}
        <section class="panel">
          <div class="form-actions"><button class="gold-button" type="button" data-action="new-product">+ إضافة منتج جديد</button><button class="outline-button" type="button" data-screen="cashier">رجوع للكاشير</button></div>
          ${state.products.map(product => `<div class="manage-row"><div><strong>${escapeHTML(product.name)}</strong><small>${escapeHTML(product.category)} · ${money(product.price)}</small></div><button class="soft-button" type="button" data-action="edit-product" data-id="${escapeHTML(product.id)}">تعديل</button><button class="danger-button" type="button" data-action="delete-product" data-id="${escapeHTML(product.id)}">إخفاء</button></div>`).join('') || '<div class="empty-state">لا توجد منتجات. أضف أول منتج الآن.</div>'}
        </section>
      </div>`;
  }

  function renderProductForm() {
    if (!state.staff) return renderCashier();
    return `${pageHeader(state.editingId ? 'تعديل المنتج' : 'إضافة منتج')}
      <form id="product-form" class="panel page-stack">
        ${connectionBanner()}
        <label class="field">اسم المنتج<input class="input" name="productName" required value="${escapeHTML(state.productName)}" placeholder="اسم المنتج"></label>
        <div class="field-grid">
          <label class="field">السعر بالجنيه<input class="input" name="productPrice" type="number" min="0.01" step="0.01" required value="${escapeHTML(state.productPrice)}" placeholder="0"></label>
          <label class="field">القسم<select class="select" name="productCategory">${categories.filter(item => item !== 'الكل').map(item => `<option ${state.productCategory === item ? 'selected' : ''}>${item}</option>`).join('')}</select></label>
        </div>
        <label class="field">رابط صورة المنتج<input class="input" name="productImage" type="url" value="${escapeHTML(state.productImage)}" placeholder="https://..."></label>
        <div class="form-actions"><button class="gold-button" type="submit" ${state.busy ? 'disabled' : ''}>${state.busy ? 'جارٍ الحفظ...' : 'حفظ المنتج'}</button><button class="outline-button" type="button" data-screen="manage">إلغاء</button></div>
      </form>`;
  }

  function render() {
    const views = {
      home: renderHome,
      cart: renderCart,
      orders: renderOrders,
      cashier: renderCashier,
      manage: renderManage,
      productForm: renderProductForm
    };
    app.innerHTML = (views[state.screen] || renderHome)();
    const count = state.cart.reduce((sum, item) => sum + Number(item.quantity), 0);
    document.querySelector('#cart-count').textContent = count;
    document.querySelector('#nav-cart-count').textContent = count ? `(${count})` : '';
    document.querySelectorAll('.bottom-nav [data-screen]').forEach(button => {
      button.classList.toggle('active', button.dataset.screen === state.screen || (state.screen === 'manage' || state.screen === 'productForm') && button.dataset.screen === 'cashier');
    });
  }

  function persistCart() {
    saveStore('sova_cart', state.cart);
  }

  function addToCart(product) {
    if (Number(product.price) <= 0) {
      toast('أدخل سعر المنتج من إدارة المنيو أولاً.', 'error');
      return;
    }
    const found = state.cart.find(item => String(item.id) === String(product.id));
    state.cart = found
      ? state.cart.map(item => String(item.id) === String(product.id) ? { ...item, quantity: item.quantity + 1 } : item)
      : [...state.cart, { id: product.id, name: product.name, price: Number(product.price), quantity: 1 }];
    persistCart();
    render();
    toast('تمت إضافة المنتج إلى السلة.', 'success');
  }

  function changeQuantity(id, amount) {
    state.cart = state.cart.map(item => String(item.id) === String(id)
      ? { ...item, quantity: Number(item.quantity) + amount }
      : item).filter(item => item.quantity > 0);
    persistCart();
    render();
  }

  async function loadProducts() {
    if (!state.supabase) return;
    const { data, error } = await state.supabase.from('products').select('*').eq('active', true);
    if (error) {
      state.connectionError = `تعذر تحميل المنيو من Supabase: ${error.message}`;
      render();
      console.error('Products:', error);
      return;
    }
    if (data?.length) {
      state.products = data.map(product => ({ ...product, id: String(product.id), image: product.image || product.image_url || '' }));
      saveStore('sova_products', state.products);
    }
    state.connectionError = '';
    render();
  }

  async function loadOrders(showMessage = false) {
    if (!state.supabase || !state.staff) return;
    const { data, error } = await state.supabase.from('orders').select('*').order('created_at', { ascending: false });
    if (error) {
      state.connectionError = `تعذر تحميل الطلبات: ${error.message}`;
      render();
      console.error('Orders:', error);
      if (showMessage) toast('تعذر تحديث الطلبات. تحقق من الصلاحيات والاتصال.', 'error');
      return;
    }
    state.orders = data || [];
    saveStore('sova_orders', state.orders);
    state.connectionError = '';
    render();
    if (showMessage) toast('تم تحديث الطلبات.', 'success');
  }

  function setStaff(value) {
    state.staff = value;
    if (!value && state.channel) {
      state.supabase.removeChannel(state.channel);
      state.channel = null;
    } else if (value) {
      loadOrders();
      subscribeToOrders();
    }
    render();
  }

  function subscribeToOrders() {
    if (!state.supabase || !state.staff || state.channel) return;
    state.channel = state.supabase.channel('sova-orders-web')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'orders' }, async payload => {
        const order = payload.new;
        if (order?.id && state.orders.some(item => item.id === order.id)) return;
        state.orders = [order, ...state.orders];
        saveStore('sova_orders', state.orders);
        render();
        toast(`طلب جديد — ${order.order_number || ''}`, 'success');
        playBell();
        try {
          await printOrder(order, 'kitchen');
        } catch (error) {
          console.warn('Automatic kitchen printing was blocked by the browser.', error);
          toast('وصل طلب جديد. افتحه من الطلبات لطباعة تذكرة المطبخ.');
        }
      })
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'orders' }, payload => {
        state.orders = state.orders.map(order => order.id === payload.new.id ? payload.new : order);
        saveStore('sova_orders', state.orders);
        render();
      })
      .subscribe(status => {
        if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
          console.error(`Supabase realtime subscription: ${status}`);
          toast('تعذر الاتصال بالتحديثات الحية. استخدم «تحديث الطلبات».', 'error');
        }
      });
  }

  async function playBell() {
    if (!state.bellEnabled) return;
    clearTimeout(state.bellTimer);
    const count = Math.max(1, Math.min(10, parseInt(state.bellCount, 10) || 1));
    let played = 0;
    const playOnce = async () => {
      try {
        bellNode.currentTime = 0;
        await bellNode.play();
        played += 1;
        if (played < count) state.bellTimer = setTimeout(playOnce, 2000);
      } catch (error) {
        console.warn('Browser did not allow the order bell to play.', error);
        toast('انقر «تجربة الجرس» مرة واحدة لتفعيل الصوت في المتصفح.');
      }
    };
    await playOnce();
  }

  async function checkout(form) {
    if (!state.cart.length) {
      toast('أضف منتجات إلى السلة أولاً.', 'error');
      return;
    }
    if (!form.reportValidity()) return;
    if (!state.supabase) {
      toast('تعذر الاتصال بقاعدة البيانات. لم يتم إرسال الطلب.', 'error');
      return;
    }
    state.customer = form.elements.customer.value.trim();
    state.phone = form.elements.phone.value.trim();
    state.address = form.elements.address?.value.trim() || '';
    state.tableNumber = form.elements.tableNumber?.value.trim() || '';
    state.notes = form.elements.notes.value.trim();
    state.busy = true;
    render();
    const orderNumber = `SOVA-${Date.now()}`;
    const total = state.cart.reduce((sum, item) => sum + Number(item.price) * item.quantity, 0);
    const newOrder = {
      order_number: orderNumber,
      customer: state.customer,
      phone: state.phone,
      address: state.address,
      order_type: state.orderType,
      method: state.method,
      table_number: state.tableNumber,
      notes: state.notes,
      items: state.cart.map(({ id, name, price, quantity }) => ({ id, name, price, quantity })),
      total,
      status: 'جديد'
    };
    try {
      const { data, error } = await state.supabase.from('orders').insert([newOrder]).select();
      if (error) throw error;
      state.myOrderNumbers = [...state.myOrderNumbers, orderNumber];
      saveStore('sova_my_orders', state.myOrderNumbers);
      const savedOrder = data?.[0] || newOrder;
      state.orders = [savedOrder, ...state.orders];
      saveStore('sova_orders', state.orders);
      state.cart = [];
      persistCart();
      state.customer = state.phone = state.address = state.tableNumber = state.notes = '';
      state.screen = 'orders';
      toast(`تم إرسال الطلب بنجاح. رقم طلبك: ${orderNumber}`, 'success');
    } catch (error) {
      console.error('Checkout failed:', error);
      toast(`تعذر إرسال الطلب: ${error.message || 'تحقق من اتصال قاعدة البيانات وسياساتها.'}`, 'error');
    } finally {
      state.busy = false;
      render();
    }
  }

  async function login(form) {
    if (!state.supabase) {
      toast('تعذر الاتصال بخدمة تسجيل الدخول.', 'error');
      return;
    }
    if (!form.reportValidity()) return;
    state.email = form.elements.email.value.trim();
    state.busy = true;
    render();
    try {
      const { error } = await state.supabase.auth.signInWithPassword({
        email: state.email,
        password: form.elements.password.value
      });
      if (error) throw error;
      setStaff(true);
      state.screen = 'cashier';
      toast('تم تسجيل الدخول إلى لوحة الكاشير.', 'success');
    } catch (error) {
      console.error('Cashier login failed:', error);
      toast(`فشل تسجيل الدخول: ${error.message}`, 'error');
    } finally {
      state.busy = false;
      render();
    }
  }

  async function logout() {
    const { error } = await state.supabase.auth.signOut();
    if (error) {
      console.error('Cashier logout failed:', error);
      toast(`تعذر تسجيل الخروج: ${error.message}`, 'error');
      return;
    }
    setStaff(false);
    state.screen = 'home';
    toast('تم تسجيل الخروج.', 'success');
  }

  async function updateStatus(orderNumber, status) {
    const order = state.orders.find(item => String(item.order_number || item.id) === String(orderNumber));
    if (!order?.id) {
      toast('تعذر العثور على الطلب لتحديثه.', 'error');
      return;
    }
    const { error } = await state.supabase.from('orders').update({ status }).eq('id', order.id);
    if (error) {
      console.error('Order status update failed:', error);
      toast(`تعذر تحديث حالة الطلب: ${error.message}`, 'error');
      return;
    }
    state.orders = state.orders.map(item => item.id === order.id ? { ...item, status } : item);
    saveStore('sova_orders', state.orders);
    render();
    toast('تم تحديث حالة الطلب.', 'success');
  }

  async function printOrder(order, type = 'customer') {
    const isCustomer = type === 'customer';
    const rows = (order.items || []).map(item => `<tr><td>${escapeHTML(item.name)}</td><td>${Number(item.quantity || 1)}</td>${isCustomer ? `<td>${money(item.price)}</td>` : ''}</tr>`).join('');
    const popup = window.open('', '_blank', 'width=640,height=780');
    if (!popup) throw new Error('تعذر فتح نافذة الطباعة');
    popup.document.write(`<!doctype html><html dir="rtl" lang="ar"><head><meta charset="utf-8"><title>SOVA ${isCustomer ? 'فاتورة' : 'طلب مطبخ'}</title>
      <style>body{font:15px Arial,sans-serif;direction:rtl;padding:24px;color:#222}h1,h2,p{text-align:center}h1{letter-spacing:4px}table{width:100%;border-collapse:collapse;margin-top:20px}th,td{border-bottom:1px solid #aaa;padding:10px 5px;text-align:center}.total{font-size:20px;font-weight:bold;margin-top:22px;text-align:center}.notes{margin-top:20px;border:1px solid #aaa;padding:10px}</style>
      </head><body><h1>SOVA CAFE</h1><h2>${isCustomer ? 'فاتورة العميل' : 'طلب المطبخ'}</h2>
      <p>رقم الطلب: ${escapeHTML(order.order_number)}</p><p>العميل: ${escapeHTML(order.customer)}</p><p>نوع الطلب: ${escapeHTML(order.order_type)}</p>
      ${isCustomer ? `<p>الهاتف: ${escapeHTML(order.phone)}</p>` : ''}${order.table_number ? `<p>رقم الطاولة: ${escapeHTML(order.table_number)}</p>` : ''}${order.order_type === 'دليفري' ? `<p>العنوان: ${escapeHTML(order.address)}</p>` : ''}
      <table><thead><tr><th>الصنف</th><th>الكمية</th>${isCustomer ? '<th>السعر</th>' : ''}</tr></thead><tbody>${rows}</tbody></table>
      ${isCustomer ? `<p class="total">الإجمالي: ${money(order.total)}</p><p>طريقة الدفع: ${escapeHTML(order.method)}</p>` : `<div class="notes"><strong>ملاحظات المطبخ:</strong><br>${escapeHTML(order.notes || 'لا توجد ملاحظات')}</div>`}
      <p style="margin-top:30px">YOUR MOMENT. YOUR TASTE.</p></body></html>`);
    popup.document.close();
    popup.focus();
    popup.print();
  }

  function openProduct(product = null) {
    state.editingId = product?.id || null;
    state.productName = product?.name || '';
    state.productPrice = product ? String(product.price) : '';
    state.productCategory = product?.category || 'مشروبات ساخنة';
    state.productImage = product?.image || '';
    state.screen = 'productForm';
    render();
  }

  async function saveProduct(form) {
    if (!form.reportValidity()) return;
    const price = Number(form.elements.productPrice.value);
    if (!Number.isFinite(price) || price <= 0) {
      toast('اكتب سعراً أكبر من صفر.', 'error');
      return;
    }
    state.busy = true;
    render();
    const row = {
      name: form.elements.productName.value.trim(),
      price,
      category: form.elements.productCategory.value,
      image: form.elements.productImage.value.trim(),
      active: true
    };
    try {
      const result = state.editingId
        ? await state.supabase.from('products').update(row).eq('id', state.editingId)
        : await state.supabase.from('products').insert([row]);
      if (result.error) throw result.error;
      await loadProducts();
      state.screen = 'manage';
      toast('تم حفظ المنتج.', 'success');
    } catch (error) {
      console.error('Saving product failed:', error);
      toast(`تعذر حفظ المنتج: ${error.message}`, 'error');
    } finally {
      state.busy = false;
      render();
    }
  }

  async function deleteProduct(id) {
    const product = state.products.find(item => String(item.id) === String(id));
    if (!product || !window.confirm(`هل تريد إخفاء «${product.name}» من المنيو؟`)) return;
    const { error } = await state.supabase.from('products').update({ active: false }).eq('id', product.id);
    if (error) {
      console.error('Hiding product failed:', error);
      toast(`تعذر إخفاء المنتج: ${error.message}`, 'error');
      return;
    }
    await loadProducts();
    toast('تم إخفاء المنتج من المنيو.', 'success');
  }

  app.addEventListener('click', async event => {
    const button = event.target.closest('button');
    if (!button) return;
    if (button.dataset.screen) {
      state.screen = button.dataset.screen;
      render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const { action, id, value } = button.dataset;
    if (action === 'add') {
      const product = state.products.find(item => String(item.id) === String(id));
      if (product) addToCart(product);
    } else if (action === 'quantity') {
      changeQuantity(id, Number(button.dataset.delta));
    } else if (action === 'category') {
      state.category = value;
      render();
    } else if (action === 'order-type') {
      state.orderType = value;
      render();
    } else if (action === 'method') {
      state.method = value;
      render();
    } else if (action === 'scroll-menu') {
      document.querySelector('#menu')?.scrollIntoView({ behavior: 'smooth' });
    } else if (action === 'toggle-bell') {
      state.bellEnabled = !state.bellEnabled;
      saveStore('sova_bell_enabled', state.bellEnabled);
      render();
    } else if (action === 'test-bell') {
      await playBell();
    } else if (action === 'refresh-orders') {
      await loadOrders(true);
    } else if (action === 'logout') {
      await logout();
    } else if (action === 'status') {
      await updateStatus(button.dataset.order, value);
    } else if (action === 'print') {
      const order = state.orders.find(item => String(item.order_number || item.id) === String(button.dataset.order));
      try { await printOrder(order, button.dataset.printType); }
      catch (error) { console.error('Print failed:', error); toast('تعذر فتح نافذة الطباعة. تحقق من إعدادات المتصفح.', 'error'); }
    } else if (action === 'new-product') {
      openProduct();
    } else if (action === 'edit-product') {
      const product = state.products.find(item => String(item.id) === String(id));
      if (product) openProduct(product);
    } else if (action === 'delete-product') {
      await deleteProduct(id);
    }
  });

  app.addEventListener('input', event => {
    const { field } = event.target.dataset;
    if (field === 'search') {
      state.search = event.target.value;
      const visible = state.products.filter(product =>
        product.active !== false &&
        (state.category === 'الكل' || product.category === state.category) &&
        String(product.name || '').toLowerCase().includes(state.search.toLowerCase())
      );
      document.querySelector('#product-grid').innerHTML = visible.map(productCard).join('');
      document.querySelector('#empty-products').classList.toggle('hidden', visible.length > 0);
    } else if (field === 'bellCount') {
      state.bellCount = event.target.value;
      saveStore('sova_bell_count', state.bellCount);
    } else if (event.target.name) {
      state[event.target.name] = event.target.value;
    }
  });

  app.addEventListener('change', event => {
    if (event.target.name) state[event.target.name] = event.target.value;
  });

  app.addEventListener('submit', async event => {
    event.preventDefault();
    if (event.target.id === 'checkout-form') await checkout(event.target);
    if (event.target.id === 'login-form') await login(event.target);
    if (event.target.id === 'product-form') await saveProduct(event.target);
  });

  document.addEventListener('click', event => {
    const button = event.target.closest('[data-screen]');
    if (!button || app.contains(button)) return;
    event.preventDefault();
    state.screen = button.dataset.screen;
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  async function initialize() {
    render();
    const config = window.SOVA_CONFIG;
    if (!window.supabase?.createClient || !config?.supabaseUrl || !config?.supabaseAnonKey) {
      state.connectionError = 'تعذر تحميل إعدادات Supabase. تحقق من الاتصال بالإنترنت وملف config.js.';
      render();
      console.error('Supabase SDK or configuration is missing.');
      return;
    }
    state.supabase = window.supabase.createClient(config.supabaseUrl, config.supabaseAnonKey, {
      auth: { autoRefreshToken: true, persistSession: true, detectSessionInUrl: true }
    });
    try {
      const { data, error } = await state.supabase.auth.getSession();
      if (error) throw error;
      if (data.session) {
        state.staff = true;
        subscribeToOrders();
        await loadOrders();
      }
    } catch (error) {
      console.error('Restoring cashier session failed:', error);
      state.connectionError = `تعذر استعادة جلسة الكاشير: ${error.message}`;
    }
    state.supabase.auth.onAuthStateChange((_event, session) => {
      setStaff(Boolean(session));
    });
    await loadProducts();
    render();
  }

  initialize();
})();
