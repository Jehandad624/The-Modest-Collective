const $ = s => document.querySelector(s);
const preview = location.protocol === 'file:';
const money = n => 'PKR ' + Number(n).toLocaleString('en-US');
const esc = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
let products = [], category = 'All';
let bag = JSON.parse(localStorage.getItem('tmc-bag') || '[]');
const cart = $('#cart');
async function api(table, payload) {
  if (preview) return catalog[table];
  const r = await fetch('/api/'+table, payload ? {
    method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)
  } : {});
  if (!r.ok) throw Error('Request failed');
  return r.json();
}

function drawProducts(){
  const query = ($('#search')?.value || '').trim().toLowerCase();
  document.querySelectorAll('.filters button').forEach(b=>b.setAttribute('aria-pressed',b.textContent===category));
  const visible = products.filter(p => ($('#search') || +p.featured) &&
    (category==='All'||category===p.category) && p.title.toLowerCase().includes(query));
  $('#grid').innerHTML = visible.map(p=>`<article class="col">
    <img src="images/p${+p.id}.jpg" alt="${esc(p.category)}'s clothing">
    <h3>${esc(p.title)}</h3><div class="price">${money(p.price)}

    <select aria-label="Size for ${esc(p.title).replaceAll('"','&quot;')}"><option>S</option><option selected>M</option><option>L</option><option>XL</option></select></div>
    <button class="cta" data-add="${+p.id}">Add to cart</button></article>`).join('') || '<p class="col-12">No pieces match. Try another search or category.</p>';
}
function updateBag(){
  localStorage.setItem('tmc-bag',JSON.stringify(bag));
  $('#bag b').textContent = bag.reduce((n,x)=>n+x.qty,0);
  let total=0;
  $('#items').innerHTML = bag.map((x,i)=>{
    const p=products.find(p=>p.id===x.id);
    total+=p.price*x.qty;
    return `<div class="rowItem"><img src="images/p${+p.id}.jpg" alt="">
      <div>${esc(p.title)} · ${esc(x.size)}<br>
      <button data-change="-1" data-index="${i}" aria-label="Decrease quantity">−</button> ${x.qty}

      <button data-change="1" data-index="${i}" aria-label="Increase quantity" ${x.qty>=99?'disabled':''}>+</button>
      <button data-change="-99" data-index="${i}">Remove</button></div>${money(p.price*x.qty)}</div>`;
  }).join('') + (bag.length ? `<h3>Total · ${money(total)}</h3><button id="checkout" class="cta mt-3">Checkout ⟶</button>` :
   '<p class="mt-4">Your bag is empty.</p><a class="under" href="shop.html">Shop collection ⟶</a>');
  $('#orders').hidden=true;
}

function showPosts(posts){
  $('#posts').innerHTML=posts.map((p,i)=>`<article class="col"><button data-post="${i}">
    <img alt="" src="images/${String(p.picture).replace(/[^p0-9]/g,'')}.jpg"><h3>${esc(p.title)} ↗</h3></button>
    <time>${esc(p.published)}</time><p>${esc(p.description)}</p></article>`).join('');
  $('#posts').onclick=e=>{
    const b=e.target.closest('button');
    if(!b)return;
    $('#detail').innerHTML='<button class="close" aria-label="Close image">×</button>'+b.parentElement.innerHTML.replace(/<\/?button[^>]*>/g,'');
    $('#detail .close').onclick=()=>$('#detail').close();
    $('#detail').showModal();
  };
}
async function start(){
  $('#bag').disabled=true;
  products=await api('products');
  bag=bag.filter(x=>products.some(p=>p.id===x.id));
  updateBag();
  $('#bag').disabled=false;
  $('#bag').onclick=()=>cart.showModal();
  $('#cart .close').onclick=()=>cart.close();
  if($('#grid')){
    drawProducts();
    $('#grid').onclick=e=>{
      const id=Number(e.target.dataset.add);
      if(!id)return;
      const size=e.target.parentElement.querySelector('select').value;
      const item=bag.find(x=>x.id===id&&x.size===size);
      if(item)item.qty=Math.min(99,item.qty+1);
      else bag.push({id,size,qty:1});
      updateBag();cart.showModal();
    };
  }
  if($('#search')){
    $('#search').oninput=drawProducts;
    document.querySelectorAll('.filters button').forEach(b=>b.onclick=()=>{category=b.textContent;drawProducts()});
    if(location.search)$('#search').focus();
  }
  if($('#posts'))showPosts(await api('posts'));
}
$('#items').onclick=e=>{
  if(e.target.id==='checkout'){
    $('#orders').hidden=false;e.target.hidden=true;$('#orders input').focus();return;
  }
  const {index,change}=e.target.dataset;
  if(change){
    bag[index].qty+=Number(change);
    bag=bag.filter(x=>x.qty>0);
    updateBag();
  }
};
document.querySelectorAll('form').forEach(form=>{
  const status=form.querySelector('output');
  const button=form.querySelector('button');
  const note=preview?'Preview only. Submissions are not saved.':'';
  status.textContent=note;
  form.onsubmit=async e=>{
    e.preventDefault();
    const data=Object.fromEntries(new FormData(form));
    for(const key in data)data[key]=data[key].trim();
    if(Object.values(data).some(v=>!v)||data.customer.length<2||data.address?.length<8){
      status.textContent='Please complete all fields.';return;
    }
    if(!/^\+?[\d ()-]+$/.test(data.phone)||!/^\d{7,15}$/.test(data.phone.replace(/\D/g,''))){
      status.textContent='Enter a phone number with 7 to 15 digits.';return;
    }
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)){status.textContent='Check your email address.';return}
    const order=form.id==='orders';
    if(order)data.items=bag;
    button.disabled=true;status.textContent='Submitting…';
    try{
      const result=await api(form.id,data);
      form.reset();
      if(order){
        bag=[];updateBag();
        $('#items').innerHTML='<p class="mt-4">'+(preview?'Checkout preview complete. No order was saved.':'Thank you. Order #'+Number(result.id)+' has been placed.')+'</p><a class="under" href="shop.html">Continue shopping ⟶</a>';
        status.textContent=note;
      }else status.textContent=preview?'Form validated. No message was saved.':'Thank you. Your message has been received.';
    }catch{status.textContent='Could not confirm submission. Check the server connection.'}
    finally{button.disabled=false}
  };
});
start().catch(()=> $('main').insertAdjacentHTML('afterbegin','<p class="alert alert-warning">Store data unavailable. Check the Node.js server and SQLite database.</p>'));
