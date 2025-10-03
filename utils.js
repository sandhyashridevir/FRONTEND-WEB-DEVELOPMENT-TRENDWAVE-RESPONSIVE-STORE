// utils.js - helper functions for cart/wishlist/toast/format
function formatINR(n){
  try{
    return new Intl.NumberFormat('en-IN',{ style:'currency', currency:'INR', maximumFractionDigits:0 }).format(n);
  }catch(e){
    return '₹' + n;
  }
}

function showToast(msg, timeout=1500){
  const t = document.getElementById('toast');
  if(!t) return;
  t.textContent = msg;
  t.classList.remove('hidden');
  t.classList.add('show');
  setTimeout(()=> { t.classList.add('hidden'); t.classList.remove('show'); }, timeout);
}

// Cart helpers
function getCart(){ return JSON.parse(localStorage.getItem('trendwave_cart') || '[]'); }
function saveCart(c){ localStorage.setItem('trendwave_cart', JSON.stringify(c)); }
function addToCartById(productId, qty=1){
  const cart = getCart();
  const item = cart.find(i=>i.id===productId);
  if(item){ item.quantity = (item.quantity||1) + qty; }
  else {
    // need product details - script.js will call with full object where possible
    // fallback: push id only
    cart.push({ id: productId, quantity: qty });
  }
  saveCart(cart); updateCartBadge();
  showToast('Added to cart');
}
function addToCartObj(product, qty=1){
  const cart = getCart();
  const item = cart.find(i=>i.id===product.id);
  if(item){ item.quantity = (item.quantity||1) + qty; }
  else { cart.push({ id: product.id, title: product.title, price: product.price, image: product.image, quantity: qty }); }
  saveCart(cart); updateCartBadge();
  showToast(`${product.title} added to cart`);
}
function updateCartBadge(){
  const el = document.getElementById('cart-count');
  const el2 = document.querySelector('a[href="cart.html"] span') || document.getElementById('cart-count');
  const cart = getCart();
  const total = cart.reduce((s,i)=> s + (i.quantity||1), 0);
  if(el) el.textContent = total;
  if(el2) el2.textContent = total;
}

// Wishlist helpers
function getWishlist(){ return JSON.parse(localStorage.getItem('trendwave_wishlist') || '[]'); }
function saveWishlist(l){ localStorage.setItem('trendwave_wishlist', JSON.stringify(l)); }
function toggleWishlistItem(product){
  const list = getWishlist();
  const idx = list.findIndex(i=>i.id===product.id);
  if(idx>=0){ list.splice(idx,1); saveWishlist(list); updateWishlistBadge(); showToast('Removed from wishlist'); return false; }
  list.push({ id: product.id, title: product.title, price: product.price, image: product.image });
  saveWishlist(list); updateWishlistBadge(); showToast('Added to wishlist'); return true;
}
function updateWishlistBadge(){
  const el = document.getElementById('wishlist-count');
  const size = getWishlist().length;
  if(el) el.textContent = size;
}

// init badges on load
document.addEventListener('DOMContentLoaded', ()=>{ updateCartBadge(); updateWishlistBadge(); });
