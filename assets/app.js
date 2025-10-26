
// Simple client-side "store" using localStorage
const STORE_KEY = "farma_cart_v1";
const PRODUCTS = [
  { id: 1, category:"Medicamentos", subcategory:"Analgésicos", brand:"EMS", name: "Dipirona 500mg", price: 15.9, discount: 0.29, requiresRx: false, isControlled: false, img: "assets/dipirona.png", dosage: "500mg",
    description: "Analgésico e antitérmico para dores e febre. Uso adulto. Marca: EMS." },
  { id: 2, category:"Medicamentos", subcategory:"Anti-inflamatórios", brand:"Medley", name: "Ibuprofeno 600mg", price: 22.5, discount: 0.0, requiresRx: true, isControlled: false, img: "assets/ibuprofeno.png", dosage: "600mg",
    description: "Anti-inflamatório e analgésico. Pode exigir retenção de receita conforme orientação do farmacêutico. Marca: Medley." },
  { id: 3, category:"Suplementos", subcategory:"Vitaminas", brand:"Sundown", name: "Vitamina C 1g", price: 29.9, discount: 0.17, requiresRx: false, isControlled: false, img: "assets/vitamina_c.png", dosage: "1g",
    description: "Suplemento vitamínico para fortalecer a imunidade. 30 comprimidos efervescentes. Marca: Sundown." },
  { id: 4, category:"Higiene", subcategory:"Cabelos", brand:"Head & Shoulders", name: "Shampoo Anticaspa", price: 18.5, discount: 0.16, requiresRx: false, isControlled: false, img: "assets/shampoo.png",
    dosage: "", description: "Shampoo especializado para tratamento de caspa. Embalagem 200ml. Marca: Head & Shoulders." }
];

function formatBRL(n){ return n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }); }

function getCart(){
  try { return JSON.parse(localStorage.getItem(STORE_KEY) || "[]"); } catch(e){ return []; }
}
function setCart(items){
  localStorage.setItem(STORE_KEY, JSON.stringify(items));
  updateCartCount();
}
function addToCart(id, qty=1){
  const p = PRODUCTS.find(x=>x.id===id);
  if(!p) return;
  if(p.isControlled){
    alert("Medicamento controlado: venda apenas presencial conforme legislação.");
    return;
  }
  const cart = getCart();
  const i = cart.findIndex(x=>x.id===id);
  if(i>=0){ cart[i].qty += qty; } else { cart.push({id, qty}); }
  setCart(cart);
  alert("Adicionado ao carrinho!");
}
function removeFromCart(id){
  setCart(getCart().filter(x=>x.id!==id));
  if (document.querySelector("#cart-body")) renderCart();
}
function updateCartCount(){
  const cart = getCart();
  const count = cart.reduce((a,b)=>a+b.qty,0);
  document.querySelectorAll("[data-cart-count]").forEach(el=>{ el.textContent = count; });
}
function productCard(p){
  const original = p.discount ? (p.price/(1-p.discount)) : p.price;
  const discountBadge = p.discount ? `<span class="badge" style="background:#ffd6e7;color:#c2185b;border:1px solid #f8a9c6">-${Math.round(p.discount*100)}%</span>` : "";

  const badgeRx = p.requiresRx && !p.isControlled ? `<span class="badge rx">Exige Receita</span>` : "";
  const badgeCtrl = p.isControlled ? `<span class="badge ctrl">Venda só presencial</span>` : "";
  const href = `produto.html?id=${p.id}`;
  return `
  <div class="card product">
    <a href="${href}" style="text-decoration:none;color:inherit">
      <div style="display:flex;justify-content:space-between;align-items:center">
        <span class="small" style="opacity:.7">${p.brand||""}</span>
        ${discountBadge}
      </div>
      <img alt="" src="${p.img||'assets/placeholder.png'}" style="width:100%;height:160px;object-fit:cover;border-radius:12px;background:#f2f2f2">
      <h4>${p.name}</h4>
      <div class="small">${p.dosage}</div>
      <div class="small" style="text-decoration:${p.discount?'line-through':'none'};opacity:.7">${p.discount?formatBRL(original):""}</div>
      <div class="price">${formatBRL(p.price)}</div>
      ${badgeRx} ${badgeCtrl}
    </a>
    <p class="small" style="margin-top:8px">${p.description||""}</p>
    <div style="margin-top:10px;display:flex;gap:8px">
      ${p.requiresRx && !p.isControlled
        ? `<a href="receita.html?pid=${p.id}" class="btn">Enviar Receita</a>`
        : `<button class="btn" ${p.isControlled?"disabled title='Venda apenas presencial'":""} onclick="addToCart(${p.id})">Adicionar ao Carrinho</button>`}
    </div>
  </div>`;
}
function renderProductList(containerSelector){
  const el = document.querySelector(containerSelector);
  if(!el) return;
  el.innerHTML = PRODUCTS.map(productCard).join("");
}

function renderFilters(){
  const el = document.querySelector("#filters");
  if(!el) return;
  // get category from URL
  const url = new URL(window.location.href);
  const catParam = url.searchParams.get("cat");
  const list = catParam ? PRODUCTS.filter(p=>p.category===catParam) : PRODUCTS.slice();

  const subs = Array.from(new Set(list.map(p=>p.subcategory))).filter(Boolean);
  const subRadios = subs.map((s,i)=>`
    <label style="display:flex;gap:8px;align-items:center;margin:6px 0">
      <input type="radio" name="sub" value="${s}" ${i===0?'':' '}/> ${s}
    </label>`).join("")

  el.innerHTML = `
    <div class="card">
      <div class="small" style="font-weight:700">Subcategorias</div>
      <label style="display:flex;gap:8px;align-items:center;margin:6px 0">
        <input type="radio" name="sub" value="__all" checked/> Todas
      </label>
      ${subRadios || '<div class="small" style="opacity:.7">Sem subcategorias</div>'}
      <hr class="sep">
      <label class="label" for="q">Busca</label>
      <input id="q" class="input" placeholder="Digite o nome">
      <button class="btn" style="margin-top:12px" onclick="applyFilters()">Aplicar</button>
    </div>`;
}

function applyFilters(){
  const url = new URL(window.location.href);
  const catParam = url.searchParams.get("cat");
  const q = (document.querySelector("#q")?.value || "").toLowerCase();
  const f = document.querySelector("#f")?.value || "all";
  const sub = (document.querySelector('input[name="sub"]:checked')?.value)||"__all";
  const order = (document.querySelector("#order")?.value)||"name-az";

  let list = PRODUCTS.slice();
  if(catParam) list = list.filter(p=>p.category===catParam);
  if(q) list = list.filter(p => p.name.toLowerCase().includes(q));
  if(f==="otc") list = list.filter(p=>!p.requiresRx);
  if(f==="rx") list = list.filter(p=>p.requiresRx);
  if(sub!=="__all") list = list.filter(p=>p.subcategory===sub);

  // ordering
  const by = {
    "name-az": (a,b)=>a.name.localeCompare(b.name),
    "price-asc": (a,b)=>a.price-b.price,
    "price-desc": (a,b)=>b.price-a.price,
    "discount-desc": (a,b)=>(b.discount||0)-(a.discount||0),
  }[order] || ((a,b)=>0);
  list.sort(by);

  const container = document.querySelector("#products");
  container.innerHTML = list.map(productCard).join("");
  const countEl = document.querySelector("#result-count");
  if(countEl) countEl.textContent = `${list.length} produto(s) encontrado(s)`;
}
function urlParam(name){
  const u = new URL(window.location.href);
  return u.searchParams.get(name);
}
function renderProductDetail(){
  const id = parseInt(urlParam("id")||"0",10);
  const p = PRODUCTS.find(x=>x.id===id);
  if(!p) return;
  const badgeRx = p.requiresRx && !p.isControlled ? `<span class="badge rx">Exige Receita</span>` : "";
  const badgeCtrl = p.isControlled ? `<span class="badge ctrl">Venda só presencial</span>` : "";
  const btn = p.requiresRx && !p.isControlled
    ? `<a href="receita.html?pid=${p.id}" class="btn">Enviar Receita</a>`
    : `<button class="btn" ${p.isControlled?"disabled title='Venda apenas presencial'":""} onclick="addToCart(${p.id})">${p.isControlled?"Indisponível":"Comprar"}</button>`;


  const original = p.discount ? (p.price/(1-p.discount)) : p.price;
  document.querySelector("#p-title").textContent = p.name;
  document.querySelector("#p-brand").textContent = p.brand || "";
  document.querySelector("#p-dosage").textContent = p.dosage;
  document.querySelector("#p-price-original").textContent = p.discount?formatBRL(original):"";
  document.querySelector("#p-price-original").style.textDecoration = p.discount?"line-through":"none";
  document.querySelector("#p-price").textContent = formatBRL(p.price);
  document.querySelector("#p-desc").textContent = p.description || "";

  document.querySelector("#p-badges").innerHTML = badgeRx + " " + badgeCtrl;
  document.querySelector("#p-actions").innerHTML = btn;
  const imgEl = document.querySelector("#p-img"); if(imgEl && p.img){ imgEl.src = p.img; }
}
function renderCart(){
  const cart = getCart();
  const tbody = document.querySelector("#cart-body");
  const totalEl = document.querySelector("#cart-total");
  if(!tbody || !totalEl) return;
  if(cart.length===0){
    tbody.innerHTML = `<tr><td colspan="5" style="text-align:center;color:#6b7280">Seu carrinho está vazio.</td></tr>`;
    totalEl.textContent = formatBRL(0);
    return;
  }
  let total = 0;
  tbody.innerHTML = cart.map(item=>{
    const p = PRODUCTS.find(x=>x.id===item.id);
    const line = (p?.price || 0) * item.qty;
    total += line;
    return `
      <tr>
        <td>${p?.name || "??"}</td>
        <td><button class="btn" onclick="changeQty(${item.id},-1)">–</button> <span style="padding:0 8px">${item.qty}</span> <button class="btn" onclick="changeQty(${item.id},1)">+</button></td>
        <td>${formatBRL(p?.price||0)}</td>
        <td>${formatBRL(line)}</td>
        <td><button class="btn" onclick="removeFromCart(${item.id})">Remover</button></td>
      </tr>
    `;
  }).join("");
  totalEl.textContent = formatBRL(total);
}
function initUpload(){
  const fileInput = document.querySelector("#file");
  const preview = document.querySelector("#preview");
  const status = document.querySelector("#status");
  if(fileInput){
    fileInput.addEventListener("change", () => {
      const f = fileInput.files?.[0];
      if(!f){ preview.src=""; status.textContent="Nenhum arquivo"; return; }
      const reader = new FileReader();
      reader.onload = e => { preview.src = e.target.result; };
      reader.readAsDataURL(f);
      status.textContent = "Aguardando validação do farmacêutico";
    });
  }
}

// Boot
document.addEventListener("DOMContentLoaded", () => {
  if(document.querySelector("#products")) { renderProductList("#products"); applyFilters(); }
  if(document.querySelector("#filters")) renderFilters();
  if(document.querySelector("#cart-body")) renderCart();
  if(document.querySelector("#p-title")) renderProductDetail();
  if(document.querySelector("#file")) initUpload();
  // cart count always
  const count = (JSON.parse(localStorage.getItem(STORE_KEY)||"[]")).reduce((a,b)=>a+b.qty,0);
  document.querySelectorAll("[data-cart-count]").forEach(el=> el.textContent = count);
});


// Checkout totals (mock)
(function(){
  const totalEl = document.querySelector("#checkout-total");
  const freteEl = document.querySelector("#checkout-frete");
  const subtotalEl = document.querySelector("#checkout-subtotal");
  const cepEl = document.querySelector("#cep");
  const cupomEl = document.querySelector("#cupom");
  const aplicarBtn = document.querySelector("#aplicar-cupom");

  function subtotal(){
    const cart = JSON.parse(localStorage.getItem("farma_cart_v1")||"[]");
    const PRODUCTS_MAP = new Map(PRODUCTS.map(p=>[p.id,p]));
    return cart.reduce((acc,item)=>{
      const p = PRODUCTS_MAP.get(item.id);
      return acc + (p ? p.price*item.qty : 0);
    },0);
  }

  function calcFrete(cep){
    const s = subtotal();
    if(s >= 99) return 0; // frete grátis acima de 99
    if(!cep || cep.length < 8) return 15; // mock padrão
    // mock por região: final do CEP
    const last = parseInt(cep[cep.length-1]||"0",10);
    return [12,14,16,18][last % 4];
  }

  let desconto = 0;
  function aplicarCupom(){
    const code = (cupomEl.value||"").trim().toUpperCase();
    const s = subtotal();
    if(code === "BEMVINDO10"){ desconto = s*0.10; }
    else if(code === "FRETEGRATIS"){ desconto = 0; window.__forceFreeShipping = true; }
    else { desconto = 0; window.__forceFreeShipping = false; alert("Cupom inválido"); }
    atualizar();
  }

  function atualizar(){
    const s = subtotal();
    let frete = window.__forceFreeShipping ? 0 : calcFrete(cepEl.value||"");
    const total = Math.max(0, s - desconto) + frete;
    subtotalEl.textContent = formatBRL(s);
    freteEl.textContent = frete===0 ? "Grátis" : formatBRL(frete);
    totalEl.textContent = formatBRL(total);
  }

  aplicarBtn?.addEventListener("click", aplicarCupom);
  cepEl?.addEventListener("input", atualizar);
  atualizar();
})();


 document.addEventListener('change', (e)=>{ if(e.target && e.target.id==='order'){ applyFilters(); } });

function changeQty(id, delta){
  const cart = getCart();
  const i = cart.findIndex(x=>x.id===id);
  if(i<0) return;
  cart[i].qty = Math.max(0, cart[i].qty + delta);
  if(cart[i].qty===0) cart.splice(i,1);
  setCart(cart);
  renderCart();
}
