// script.js
document.addEventListener('DOMContentLoaded', async () => {
  const products = await fetch('products.json').then(r=>r.json());
  let displayed = [...products];
  const productContainer = document.getElementById('product-container');
  const categoryFilter = document.getElementById('category-filter');
  const searchInput = document.getElementById('searchInput');
  const sortSelect = document.getElementById('sortSelect');
  const priceRange = document.getElementById('price-range');
  const priceValue = document.getElementById('price-value');

  // build categories dynamically (but keep order and add All first)
  const cats = ['all', ...Array.from(new Set(products.map(p=>p.category)))];
  categoryFilter.innerHTML = '';
  cats.forEach(c=>{
    const btn = document.createElement('button');
    btn.className = 'category-btn';
    btn.textContent = c.charAt(0).toUpperCase() + c.slice(1);
    btn.dataset.cat = c;
    btn.addEventListener('click', ()=>{
      // highlight
      Array.from(categoryFilter.children).forEach(ch=>ch.classList.remove('ring','ring-indigo-400'));
      btn.classList.add('ring','ring-indigo-400');
      applyFilters({ category: c });
    });
    categoryFilter.appendChild(btn);
  });

  // init price slider max
  const maxP = Math.max(...products.map(p=>p.price));
  if(priceRange){ priceRange.max = Math.ceil(maxP/500)*500; priceRange.value = priceRange.max; priceValue.textContent = formatINR(priceRange.value); }
  // display helper
  function render(list){
    productContainer.innerHTML = '';
    if(!list.length){ productContainer.innerHTML = '<p class="text-center text-gray-500">No products found.</p>'; return; }
    list.forEach(p=>{
      const card = document.createElement('div');
      card.className = 'bg-white dark:bg-gray-800 rounded-lg shadow p-4 flex flex-col';
      card.innerHTML = `
        <div class="relative">
          <img src="${p.image}" alt="${p.title}" class="w-full h-44 object-cover rounded mb-3">
        </div>
        <h3 class="font-semibold text-lg">${p.title}</h3>
        <p class="text-indigo-600 font-bold mt-1">${formatINR(p.price)}</p>
        <p class="text-sm text-gray-500">${p.category}</p>
        <div class="mt-3 flex gap-2">
          <button class="add-cart px-3 py-1 bg-indigo-600 text-white rounded" data-id="${p.id}">Add to Cart</button>
          <button class="wish-btn px-3 py-1 bg-gray-200 dark:bg-gray-700 rounded" data-id="${p.id}">♡</button>
        </div>
      `;
      card.addEventListener('click', (e)=>{
        // ignore clicks on buttons; open modal when clicking card background
        if(e.target.closest('button')) return;
        openModal(p);
      });
      productContainer.appendChild(card);
    });

    // bind buttons
    productContainer.querySelectorAll('.add-cart').forEach(b=>{
      b.addEventListener('click', e=>{
        e.stopPropagation();
        const id = Number(b.dataset.id);
        const prod = products.find(x=>x.id===id);
        if(prod) addToCartObj(prod,1);
      });
    });
    productContainer.querySelectorAll('.wish-btn').forEach(b=>{
      b.addEventListener('click', e=>{
        e.stopPropagation();
        const id = Number(b.dataset.id);
        const prod = products.find(x=>x.id===id);
        if(prod) toggleWishlistItem(prod);
      });
    });
  }
  // Apply filters: category, search, price, sort
  function applyFilters(opts={}) {
    const cat = opts.category || null;
    const search = (searchInput?.value || '').trim().toLowerCase();
    const maxPrice = priceRange ? Number(priceRange.value) : Infinity;
    let res = [...products];

    if(cat && cat !== 'all') res = res.filter(p=>p.category === cat);
    if(search) res = res.filter(p => (p.title + ' ' + (p.description||'')).toLowerCase().includes(search));
    res = res.filter(p => p.price <= maxPrice);

    const sortVal = sortSelect?.value || 'default';
    if(sortVal === 'low-high') res.sort((a,b)=>a.price - b.price);
    else if(sortVal === 'high-low') res.sort((a,b)=>b.price - a.price);

    displayed = res;
    render(displayed);
  }

  // events
  searchInput?.addEventListener('input', ()=> applyFilters());
  sortSelect?.addEventListener('change', ()=> applyFilters());
  priceRange?.addEventListener('input', ()=> { priceValue.textContent = formatINR(priceRange.value); applyFilters(); });

  // Swiper featured
  function populateFeatured(arr){
    const slider = document.getElementById('featured-slider');
    slider.innerHTML = '';
    arr.forEach(p=>{
      const slide = document.createElement('div'); slide.className = 'swiper-slide';
      slide.innerHTML = `
        <div class="bg-white dark:bg-gray-800 rounded-lg p-3">
          <img src="${p.image}" class="w-full h-56 object-cover rounded mb-2" />
          <h4 class="font-semibold">${p.title}</h4>
          <p class="text-indigo-600 font-bold">${formatINR(p.price)}</p>
        </div>`;
      slider.appendChild(slide);
    });
    new Swiper('.mySwiper', {
      slidesPerView: 1,
      spaceBetween: 20,
      loop: true,
      autoplay:{ delay: 3000 },
      pagination:{ el: '.swiper-pagination', clickable:true },
      navigation:{ nextEl: '.swiper-button-next', prevEl: '.swiper-button-prev' },
      breakpoints:{ 640: { slidesPerView:2 }, 1024:{ slidesPerView:3 } }
    });
  }
  populateFeatured(products.slice(0,8));
  render(displayed);

  // Modal logic
  const modal = document.getElementById('productModal');
  const closeModal = document.getElementById('closeModal');
  const modalAddCart = document.getElementById('modalAddCart');
  const modalWishlist = document.getElementById('modalWishlist');
  let currentModalProduct = null;
  function openModal(p){
    currentModalProduct = p;
    document.getElementById('modalImage').src = p.image;
    document.getElementById('modalTitle').textContent = p.title;
    document.getElementById('modalPrice').textContent = formatINR(p.price);
    document.getElementById('modalCategory').textContent = `Category: ${p.category}`;
    document.getElementById('modalDescription').textContent = p.description || '';
    modal.classList.remove('hidden'); modal.classList.add('flex');
  }
  closeModal?.addEventListener('click', ()=>{ modal.classList.add('hidden'); modal.classList.remove('flex'); });
  modalAddCart?.addEventListener('click', ()=>{ if(currentModalProduct){ addToCartObj(currentModalProduct,1); } });
  modalWishlist?.addEventListener('click', ()=>{ if(currentModalProduct){ toggleWishlistItem(currentModalProduct); } });
  // theme toggle (persist)
  const themeToggle = document.getElementById('themeToggle');
  themeToggle?.addEventListener('click', ()=>{
    document.documentElement.classList.toggle('dark');
    localStorage.setItem('trendwave_theme', document.documentElement.classList.contains('dark') ? 'dark' : 'light');
    themeToggle.textContent = document.documentElement.classList.contains('dark') ? '☀️' : '🌙';
  });
  if(localStorage.getItem('trendwave_theme')==='dark'){ document.documentElement.classList.add('dark'); themeToggle.textContent='☀️'; }
  // load more support (optional)
  document.getElementById('load-more')?.addEventListener('click', ()=>{ /* implement pagination if needed */ });
});
