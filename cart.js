// cart.js
document.addEventListener('DOMContentLoaded', ()=>{
  const container = document.getElementById('cart-container');
  const subtotalEl = document.getElementById('cart-subtotal');
  const clearBtn = document.getElementById('clear-cart');
  const checkoutBtn = document.getElementById('checkout-btn');

  function render(){
    const cart = getCart();
    container.innerHTML = '';
    if(!cart.length){ container.innerHTML = '<p class="text-center text-gray-500">Your cart is empty.</p>'; subtotalEl.textContent = '₹0'; return; }
    let total = 0;
    cart.forEach(item=>{
      total += (item.price * (item.quantity||1));
      const row = document.createElement('div');
      row.className = 'bg-white dark:bg-gray-800 p-4 rounded flex items-center justify-between';
      row.innerHTML = `
        <div class="flex items-center gap-4">
          <img src="${item.image}" class="w-20 h-20 object-cover rounded" />
          <div>
            <div class="font-semibold">${item.title}</div>
            <div class="text-sm text-gray-500">${formatINR(item.price)}</div>
          </div>
        </div>
        <div class="flex items-center gap-2">
          <button class="dec px-2 py-1 bg-gray-200 dark:bg-gray-700" data-id="${item.id}">-</button>
          <span>${item.quantity||1}</span>
          <button class="inc px-2 py-1 bg-gray-200 dark:bg-gray-700" data-id="${item.id}">+</button>
          <button class="remove px-3 py-1 bg-red-600 text-white rounded" data-id="${item.id}">Remove</button>
        </div>
      `;
      container.appendChild(row);
    });
    subtotalEl.textContent = formatINR(total);
    // attach events
    container.querySelectorAll('.inc').forEach(b=>{
      b.addEventListener('click', ()=> {
        const id = Number(b.dataset.id);
        const c = getCart();
        const it = c.find(x=>x.id===id);
        if(it){ it.quantity = (it.quantity||1) + 1; saveCart(c); render(); updateCartBadge(); }
      });
    });
    container.querySelectorAll('.dec').forEach(b=>{
      b.addEventListener('click', ()=> {
        const id = Number(b.dataset.id);
        const c = getCart();
        const it = c.find(x=>x.id===id);
        if(it){
          it.quantity = (it.quantity||1) - 1;
          if(it.quantity <= 0) { const idx = c.findIndex(x=>x.id===id); c.splice(idx,1); }
          saveCart(c); render(); updateCartBadge();
        }
      });
    });
    container.querySelectorAll('.remove').forEach(b=>{
      b.addEventListener('click', ()=> {
        const id = Number(b.dataset.id);
        let c = getCart(); c = c.filter(x=>x.id!==id); saveCart(c); render(); updateCartBadge(); showToast('Removed from cart');
      });
    });
  }

  clearBtn?.addEventListener('click', ()=>{ localStorage.removeItem('trendwave_cart'); render(); updateCartBadge(); showToast('Cart cleared'); });
  checkoutBtn?.addEventListener('click', ()=> {
    const orderId = 'TW' + Math.floor(100000 + Math.random()*900000);
    localStorage.setItem('lastOrderId', orderId);
    localStorage.removeItem('trendwave_cart');
    updateCartBadge();
    window.location.href = 'checkout.html';
  });

  render();
});
