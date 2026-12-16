const products=[
["Laranja pera",4.5,"Frutas","🍊"],["Maçã fuji",7,"Frutas","🍎"],["Mamão havaí",9,"Frutas","🍈"],["Limão tahiti",4,"Frutas","🍋"],["Banana prata",5,"Frutas","🍌"],["Abacate",6,"Frutas","🥑"],["Morango",10,"Frutas","🍓"],["Uva Crimson",15,"Frutas","🍇"],["Pera portugal",6,"Frutas","🍐"],["Manga",7,"Frutas","🥭"],
["Cebola",3.5,"Legumes","🧅"],["Cenoura",4.5,"Legumes","🥕"],["Batata doce",4,"Legumes","🍠"],["Pimentão",5.5,"Legumes","🫑"],["Tomate",7,"Legumes","🍅"],["Pepino",4.5,"Legumes","🥒"],["Chuchu",3,"Legumes","🥒"],["Abobrinha",5,"Legumes","🥒"],["Beterraba",4,"Legumes","🟣"],["Mandioca",4,"Legumes","🌱"],["Rabanete",5,"Legumes","🌱"],["Alho",15,"Legumes","🧄"],["Abóbora",5,"Legumes","🎃"],["Quiabo",8,"Legumes","🌿"],
["Alface crespa",4,"Verduras","🥬"],["Brócolis",9,"Verduras","🥦"],["Couve",4,"Verduras","🥬"],["Repolho",5,"Verduras","🥬"],["Cogumelo",12,"Mercearia","🍄"],["Requeijão",10,"Mercearia","🥛"],["Iogurte",5,"Mercearia","🥛"],["Queijo fresco",15,"Mercearia","🧀"],["Ovos",10,"Mercearia","🥚"],["Leite",5,"Mercearia","🥛"],["Manteiga",15,"Mercearia","🧈"],["Pão de queijo",15,"Padaria","🧀"],["Bolo",20,"Padaria","🍰"],["Pão francês",2,"Padaria","🥖"],["Pão integral",4,"Padaria","🍞"],["Pão de forma",10,"Padaria","🍞"]
].map((p,id)=>({id,name:p[0],price:p[1],category:p[2],emoji:p[3]}));
const money=n=>n.toLocaleString("pt-BR",{style:"currency",currency:"BRL"});
let activeCategory="Todos",cart={};
const $=s=>document.querySelector(s);
function renderTabs(){
  const cats=["Todos",...new Set(products.map(p=>p.category))];
  $("#category-tabs").innerHTML=cats.map(c=>' u003cbutton type="button" data-category="'+c+'" class="'+(c===activeCategory?"active":"")+'" u003e'+c+' u003c/button u003e').join("")
}
function renderProducts(){
  const q=$("#search").value.trim().toLocaleLowerCase("pt-BR");
  const list=products.filter(p=>(
    (activeCategory==="Todos"||p.category===activeCategory)&&
    p.name.toLocaleLowerCase("pt-BR").includes(q)
  ));
  $("#product-grid").innerHTML=list.length?list.map(p=>' u003carticle class="product" u003e\u003cdiv class="emoji" u003e'+p.emoji+' u003c/div u003e\u003ch3 u003e'+p.name+' u003c/h3 u003e\u003cspan class="category" u003e'+p.category+' u003c/span u003e\u003cdiv class="product-bottom" u003e\u003cstrong u003e'+money(p.price)+' u003c/strong u003e\u003cbutton class="add" type="button" data-add="'+p.id+'" u003e+ Adicionar u003c/button u003e\u003c/div u003e\u003c/article u003e').join(""):` u003cp class="no-results" u003eNenhum produto encontrado. u003c/p u003e`
}
function renderCart(){
  const rows=Object.entries(cart).filter(([,qty])=>qty>0).map(([id,qty])=>({p:products[Number(id)],qty}))
  $("#cart-count").textContent=rows.reduce((s,r)=>s+r.qty,0)
  $("#cart-total").textContent=money(rows.reduce((s,r)=>s+r.p.price*r.qty,0))
  $("#cart-items").innerHTML=rows.length?rows.map(({p,qty})=>` u003cdiv class="cart-row" u003e\u003cdiv u003e\u003cstrong u003e${p.emoji} ${p.name} u003c/strong u003e\u003csmall u003e${money(p.price)} cada · ${money(p.price*qty)} u003c/small u003e\u003c/div u003e\u003cdiv class="qty" u003e\u003cbutton type="button" data-id="${p.id}" data-delta="-1" aria-label="Diminuir" u003e− u003c/button u003e\u003cb u003e${qty} u003c/b u003e\u003cbutton type="button" data-id="${p.id}" data-delta="1" aria-label="Aumentar" u003e+ u003c/button u003e\u003c/div u003e\u003c/div u003e`).join(""):` u003cp class="empty" u003eSua sacola ainda está vazia. u003c/p u003e`
}
function openCart(){
  $("#cart").classList.add("open");
  $("#cart").setAttribute("aria-hidden","false");
  $("#backdrop").hidden=false
}
function closeCart(){
  $("#cart").classList.remove("open");
  $("#cart").setAttribute("aria-hidden","true");
  $("#backdrop").hidden=true
}

function init(){
$("#category-tabs").addEventListener("click",e=>{
  const b=e.target.closest("[data-category]");
  if(!b)return;
  activeCategory=b.dataset.category;
  renderTabs();
  renderProducts()
});
$("#product-grid").addEventListener("click",e=>{
  const b=e.target.closest("[data-add]");
  if(!b)return;
  const id=Number(b.dataset.add);
  cart[id]=(cart[id]||0)+1;
  renderCart();
  b.textContent="Adicionado ✓";
  setTimeout(()=>{
    if(b.isConnected)b.textContent="+ Adicionar"
  },700)
});
$("#cart-items").addEventListener("click",e=>{
  const b=e.target.closest("[data-id]");
  if(!b)return;
  const id=Number(b.dataset.id);
  cart[id]=Math.max(0,(cart[id]||0)+Number(b.dataset.delta));
  if(!cart[id])delete cart[id];
  renderCart()
});

$("#search").addEventListener("input",renderProducts);
$("#open-cart").addEventListener("click",openCart);
$("#close-cart").addEventListener("click",closeCart);
$("#backdrop").addEventListener("click",closeCart);
document.addEventListener("keydown",e=>{
  if(e.key==="Escape")closeCart()
});

$("#checkout").addEventListener("click", ()=>{
  const rows=Object.entries(cart).filter(([,qty])=>qty>0).map(([id,qty])=>({p:products[Number(id)],qty}))
  if(!rows.length) { alert("Adicione pelo menos um produto à sua sacola."); return }
  
  const name=$("#customer").value.trim(),
        note=$("#note").value.trim(),
        total=rows.reduce((s,r)=>s+r.p.price*r.qty,0)
        
  const lines=rows.map(r=>"• "+r.qty+"x "+r.p.name+" — "+money(r.p.price*r.qty))
  
  const msg=[
    "Olá! Gostaria de fazer um pedido pela Horta da Feira.",
    name?"Nome: "+name:null,
    "",
 ...lines,
    "",
    "Total estimado: "+money(total),
    note?"Observação: "+note:null,
    "Por favor, confirme disponibilidade, valores e entrega."
  ].filter(x=>x!==null).join(" ")
  
  window.open("https://wa.me/5591982326092?text="+encodeURIComponent(msg), "_blank", "noopener")
});

renderTabs();
renderProducts();
renderCart();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init, { once: true });
} else {
  init();
}
