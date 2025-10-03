// wishlist.js
document.addEventListener('DOMContentLoaded', ()=>{
  const container = document.getElementById('wishlist-container');
  function render(){
    const list = getWishlist();
    container.innerHTML = '';
    if(!list.length){ container.innerHTML = '<p class="text-center text-gray-500">No items in wishlist.</p>'; return; }
    list.forEach(item=>{
      const card = document.createElement('div');
      card.className = 'bg-white dark:bg-gray-800 p-4 rounded flex gap-4 items-center';
      card.innerHTML = `
        <img src="${item.image}" class="w-28 h-28 object-cover rounded" />
        <div class="flex-1">
          <div class="font-semibold">${item.title}</div>
          <div class="text-indigo-600 font-bold mt-1">${formatINR(item.price)}</div>
          <div class="mt-3 flex gap-2">
            <button class="add-to-cart px-3 py-1 bg-indigo-600 text-white rounded" data-id="${item.id}">Add to Cart</button>
            <button class="remove-wish px-3 py-1 bg-red-600 text-white rounded" data-id="${item.id}">Remove</button>
          </div>
        </div>
      `;
      container.appendChild(card);
    });

    container.querySelectorAll('.add-to-cart').forEach(b=>{
      b.addEventListener('click', ()=>{
        const id = Number(b.dataset.id);
        fetch('products.json').then(r=>r.json()).then(products=>{
          const prod = products.find(p=>p.id===id);
          if(prod) addToCartObj(prod,1);
        });
      });
    });

    container.querySelectorAll('.remove-wish').forEach(b=>{
      b.addEventListener('click', ()=>{
        const id = Number(b.dataset.id);
        const list = getWishlist();
        const newList = list.filter(x=>x.id!==id);
        saveWishlist(newList); updateWishlistBadge(); render(); showToast('Removed from wishlist');
      });
    });
  }

  render();
});
