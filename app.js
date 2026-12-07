(() => {
  'use strict';

  const MENU = [
    {id:'hd-1',category:'Hot Drinks',name:'African Tea',price:6000},{id:'hd-2',category:'Hot Drinks',name:'Milk Coffee',price:6000},{id:'hd-3',category:'Hot Drinks',name:'Black Coffee',price:6000},{id:'hd-4',category:'Hot Drinks',name:'Black Tea',price:5000},{id:'hd-5',category:'Hot Drinks',name:'Hot Water',price:2000},
    {id:'cd-1',category:'Cold Drinks',name:'Mango Juice',price:5000},{id:'cd-2',category:'Cold Drinks',name:'Passion Juice',price:5000},{id:'cd-3',category:'Cold Drinks',name:'Pineapple Juice',price:5000},{id:'cd-4',category:'Cold Drinks',name:'Cocktail',price:7000},{id:'cd-5',category:'Cold Drinks',name:'Watermelon Juice',price:5000},{id:'cd-6',category:'Cold Drinks',name:'Water - Small',price:2000},{id:'cd-7',category:'Cold Drinks',name:'Water – Big',price:4000},{id:'cd-8',category:'Cold Drinks',name:'Soda',price:2000},{id:'cd-9',category:'Cold Drinks',name:'Oner',price:4000},
    {id:'fs-1',category:'Foods & Stews',name:'Goat Stew',price:15000,stew:true},{id:'fs-2',category:'Foods & Stews',name:'Beef Stew',price:12000,stew:true},{id:'fs-3',category:'Foods & Stews',name:'Chicken Stew',price:15000,stew:true},{id:'fs-4',category:'Foods & Stews',name:'Beans',price:7000,stew:true},{id:'fs-5',category:'Foods & Stews',name:'Peas',price:7000,stew:true},{id:'fs-6',category:'Foods & Stews',name:'Fish & G-nuts',price:10000,stew:true},{id:'fs-7',category:'Foods & Stews',name:'G-Nuts',price:7000,stew:true},{id:'fs-8',category:'Foods & Stews',name:'Molokony',price:7000,stew:true},{id:'fs-9',category:'Foods & Stews',name:'Goat Ofals',price:10000,stew:true},
    {id:'ks-1',category:'Kikalayi Specials',name:'Chicken Kikalayi',price:40000},{id:'ks-2',category:'Kikalayi Specials',name:'Goat Kikalayi',price:40000},{id:'ks-3',category:'Kikalayi Specials',name:'Pork Kikalayi',price:40000},
    {id:'bf-1',category:'Breakfast',name:'Katogo',price:7000},{id:'bf-2',category:'Breakfast',name:'Chapatti and Gravy',price:5000},{id:'bf-3',category:'Breakfast',name:'Boiled Eggs',price:1000},{id:'bf-4',category:'Breakfast',name:'Omellete',price:4000},{id:'bf-5',category:'Breakfast',name:'Bogoya',price:1000},{id:'bf-6',category:'Breakfast',name:'Half Cake',price:1000},{id:'bf-7',category:'Breakfast',name:'Pan Cakes (Pair)',price:1000},{id:'bf-8',category:'Breakfast',name:'Chapatti',price:2000},{id:'bf-9',category:'Breakfast',name:'A Pair of Sausages',price:3000},{id:'bf-10',category:'Breakfast',name:'Rolex',price:5000},{id:'bf-11',category:'Breakfast',name:'Veg. Samusas (Pair)',price:3000},{id:'bf-12',category:'Breakfast',name:'Chicken & Beef Samusas (Pair)',price:5000},
    {id:'cc-1',category:'Chips Corner',name:'Plain Chips',price:5000},{id:'cc-2',category:'Chips Corner',name:'Chips & Chicken',price:15000},{id:'cc-3',category:'Chips Corner',name:'Chips & Liver',price:20000},{id:'cc-4',category:'Chips Corner',name:'Chips & Goat',price:20000},{id:'cc-5',category:'Chips Corner',name:'Plain Chicken',price:10000}
  ];
  const ACCOMPANIMENTS = ['Matooke','Rice','Posho','Cassava','Irish potatoes','Sweet potatoes'];
  const CATEGORY_META = {
    'Hot Drinks':['☕','#fff7e6'],'Cold Drinks':['🥤','#e9f7ff'],'Foods & Stews':['🍲','#fff1e7'],'Kikalayi Specials':['🍗','#fff1f2'],'Breakfast':['🍳','#fef9c3'],'Chips Corner':['🍟','#f4f0ff']
  };
  const PAYMENT_COLORS = {'Cash':'#16a06a','MTN MoMo':'#f59e0b','Airtel Money':'#dc2626','Card / Bank':'#2563eb','Credit':'#7c3aed','Split':'#64748b'};
  const STORE_KEY = 'rubkona-pos-v1';

  const defaultState = () => ({
    version:1,
    orders:[],
    creditPayments:[],
    customers:[],
    expenses:[],
    inventory:[
      {id:'stock-1',name:'Water - Small',category:'Drinks',qty:24,unit:'bottles',cost:900,reorder:12},
      {id:'stock-2',name:'Water – Big',category:'Drinks',qty:12,unit:'bottles',cost:1800,reorder:6},
      {id:'stock-3',name:'Soda',category:'Drinks',qty:24,unit:'bottles',cost:1200,reorder:12},
      {id:'stock-4',name:'Rice',category:'Ingredients',qty:10,unit:'kg',cost:4500,reorder:4},
      {id:'stock-5',name:'Cooking Oil',category:'Ingredients',qty:5,unit:'litres',cost:8000,reorder:3}
    ],
    profile:{location:'',phone:''},
    role:'Administrator'
  });

  let state = loadState();
  let cart = [];
  let activeCategory = 'All';
  let pendingStew = null;
  let deferredInstallPrompt = null;
  let activeFormType = null;

  const $ = selector => document.querySelector(selector);
  const $$ = selector => [...document.querySelectorAll(selector)];
  const money = value => `UGX ${Math.round(Number(value)||0).toLocaleString('en-UG')}`;
  const todayKey = (d = new Date()) => {
    const y=d.getFullYear(),m=String(d.getMonth()+1).padStart(2,'0'),day=String(d.getDate()).padStart(2,'0');
    return `${y}-${m}-${day}`;
  };
  const escapeHtml = value => String(value ?? '').replace(/[&<>'"]/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[char]));
  const uid = prefix => `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2,7)}`;

  function loadState(){
    try{
      const saved = JSON.parse(localStorage.getItem(STORE_KEY));
      return saved && saved.version === 1 ? {...defaultState(),...saved} : defaultState();
    }catch{return defaultState();}
  }
  function saveState(message){
    localStorage.setItem(STORE_KEY,JSON.stringify(state));
    $('#syncLabel').textContent = navigator.onLine ? 'Saved locally' : 'Saved offline';
    $('#syncDetail').textContent = new Date().toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'});
    if(message) toast(message);
  }
  function toast(message,type='success'){
    const node=document.createElement('div');node.className=`toast ${type}`;node.textContent=message;$('#toastRegion').appendChild(node);
    setTimeout(()=>node.remove(),2800);
  }
  function formatDateTime(iso){return new Date(iso).toLocaleString('en-UG',{day:'2-digit',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'});}
  function isToday(iso){return todayKey(new Date(iso))===todayKey();}
  function cartTotals(){
    const subtotal=cart.reduce((s,item)=>s+item.price*item.qty,0);
    const raw=Math.max(0,Number($('#discountValue')?.value)||0);
    const discount=$('#discountType')?.value==='percent'?Math.min(subtotal,subtotal*Math.min(raw,100)/100):Math.min(subtotal,raw);
    return {subtotal,discount,total:Math.max(0,subtotal-discount)};
  }

  function setup(){
    const hour=new Date().getHours();
    $('#pageTitle').textContent=`Good ${hour<12?'morning':hour<18?'afternoon':'evening'}`;
    bindNavigation();
    bindActions();
    renderCategories();
    renderMenu();
    renderAll();
    updateConnection();
    if('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('./service-worker.js').catch(()=>{});
    window.addEventListener('online',updateConnection);window.addEventListener('offline',updateConnection);
    window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferredInstallPrompt=e;$('#installButton').hidden=false;});
  }

  function bindNavigation(){
    $$('.nav-item').forEach(button=>button.addEventListener('click',()=>showView(button.dataset.view)));
    $$('[data-go]').forEach(button=>button.addEventListener('click',()=>showView(button.dataset.go)));
    $('#menuButton').addEventListener('click',()=>$('#sidebar').classList.toggle('open'));
    $('#roleButton').addEventListener('click',()=>showView('settings'));
  }
  function showView(view){
    $$('.nav-item').forEach(b=>b.classList.toggle('active',b.dataset.view===view));
    $$('.view').forEach(v=>v.classList.toggle('active',v.id===`view-${view}`));
    const meta={dashboard:['Dashboard','Here is today’s restaurant snapshot.'],pos:['New sale','Select menu items and complete the bill.'],orders:['Orders','Review transactions and reprint receipts.'],inventory:['Inventory','Monitor stock, ingredients and supplies.'],customers:['Customers','Manage regular and credit customers.'],expenses:['Expenses','Record and review operating costs.'],reports:['Reports','Understand sales and business performance.'],settings:['Settings','Restaurant profile, roles and backups.']}[view];
    $('#pageTitle').textContent=meta[0];$('#pageSubtitle').textContent=meta[1];$('#sidebar').classList.remove('open');
    if(view!=='pos') renderAll();
    window.scrollTo({top:0,behavior:'smooth'});
  }

  function bindActions(){
    $('#menuSearch').addEventListener('input',renderMenu);
    $('#orderSearch').addEventListener('input',renderOrders);
    $('#orderStatusFilter').addEventListener('change',renderOrders);
    $('#clearCart').addEventListener('click',()=>{if(cart.length&&confirm('Clear all items from this order?')){cart=[];renderCart();}});
    $('#discountValue').addEventListener('input',renderCart);
    $('#discountType').addEventListener('change',renderCart);
    $('#openPayment').addEventListener('click',openPayment);
    $('#paymentForm').addEventListener('submit',completePayment);
    $$('input[name="paymentMethod"]').forEach(r=>r.addEventListener('change',paymentMethodChanged));
    $('#amountReceived').addEventListener('input',updateChange);
    $('#splitAmountOne').addEventListener('input',updateSplitRemainder);
    $('#itemForm').addEventListener('submit',confirmStew);
    $('#holdOrder').addEventListener('click',holdOrder);
    $('#addStockButton').addEventListener('click',()=>openForm('inventory'));
    $('#addCustomerButton').addEventListener('click',()=>openForm('customer'));
    $('#addExpenseButton').addEventListener('click',()=>openForm('expense'));
    $('#dynamicForm').addEventListener('submit',saveDynamicForm);
    $('#closeReceipt').addEventListener('click',()=>$('#receiptDialog').close());
    $('#printReceipt').addEventListener('click',()=>window.print());
    $('#exportCsvButton').addEventListener('click',exportCsv);
    $('#saveProfile').addEventListener('click',saveProfile);
    $('#backupButton').addEventListener('click',downloadBackup);
    $('#restoreInput').addEventListener('change',restoreBackup);
    $('#resetButton').addEventListener('click',resetData);
    $('#installButton').addEventListener('click',installApp);
    $$('.role-option').forEach(button=>button.addEventListener('click',()=>setRole(button.dataset.role)));
    $('#inventoryBody').addEventListener('click',inventoryAction);
    $('#customersBody').addEventListener('click',customerAction);
    $('#expensesBody').addEventListener('click',expenseAction);
    $('#ordersBody').addEventListener('click',orderAction);
  }

  function renderAll(){
    renderDashboard();renderOrders();renderInventory();renderCustomers();renderExpenses();renderReports();renderCustomerSelect();renderRole();
    $('#restaurantLocation').value=state.profile.location||'';$('#restaurantPhone').value=state.profile.phone||'';
  }

  function renderCategories(){
    const categories=['All',...Object.keys(CATEGORY_META)];
    $('#categoryTabs').innerHTML=categories.map(c=>`<button class="category-button ${c===activeCategory?'active':''}" data-category="${escapeHtml(c)}">${escapeHtml(c)}</button>`).join('');
    $$('#categoryTabs button').forEach(button=>button.addEventListener('click',()=>{activeCategory=button.dataset.category;renderCategories();renderMenu();}));
  }
  function renderMenu(){
    const q=$('#menuSearch').value.trim().toLowerCase();
    const items=MENU.filter(item=>(activeCategory==='All'||item.category===activeCategory)&&item.name.toLowerCase().includes(q));
    $('#menuGrid').innerHTML=items.length?items.map(item=>{const [icon,bg]=CATEGORY_META[item.category];return `<button class="menu-card" data-id="${item.id}"><span class="menu-icon" style="background:${bg}">${icon}</span><b>${escapeHtml(item.name)}</b><small>${escapeHtml(item.category)}${item.stew?' · sides included':''}</small><strong>${money(item.price)}</strong></button>`;}).join(''):'<div class="empty">No menu items match your search.</div>';
    $$('#menuGrid .menu-card').forEach(button=>button.addEventListener('click',()=>selectMenuItem(button.dataset.id)));
  }
  function selectMenuItem(id){
    const item=MENU.find(m=>m.id===id);if(!item)return;
    if(item.stew){
      pendingStew=item;
      $('#accompanimentOptions').innerHTML=ACCOMPANIMENTS.map(a=>`<label><input type="checkbox" value="${escapeHtml(a)}"> ${escapeHtml(a)}</label>`).join('');
      $('#itemDialog').showModal();return;
    }
    addToCart(item,[]);
  }
  function confirmStew(event){
    if(event.submitter?.value==='cancel') return;
    event.preventDefault();
    const sides=$$('#accompanimentOptions input:checked').map(i=>i.value);
    addToCart(pendingStew,sides);pendingStew=null;$('#itemDialog').close();
  }
  function addToCart(item,sides){
    const key=`${item.id}|${[...sides].sort().join(',')}`;
    const existing=cart.find(x=>x.key===key);
    if(existing)existing.qty+=1;else cart.push({key,id:item.id,name:item.name,price:item.price,category:item.category,qty:1,sides});
    renderCart();toast(`${item.name} added`);
  }
  function renderCart(){
    $('#cartItems').innerHTML=cart.length?cart.map((item,index)=>`<div class="cart-item"><div class="cart-item-info"><b>${escapeHtml(item.name)}</b>${item.sides?.length?`<small>With: ${item.sides.map(escapeHtml).join(', ')}</small>`:''}<strong>${money(item.price*item.qty)}</strong></div><div class="qty-control"><button data-action="minus" data-index="${index}" aria-label="Decrease">−</button><span>${item.qty}</span><button data-action="plus" data-index="${index}" aria-label="Increase">＋</button></div></div>`).join(''):'<div class="cart-empty"><span>🧾</span><p>No items yet</p><small>Tap a menu item to start the order.</small></div>';
    $$('#cartItems button').forEach(button=>button.addEventListener('click',()=>{const i=Number(button.dataset.index);cart[i].qty+=button.dataset.action==='plus'?1:-1;if(cart[i].qty<=0)cart.splice(i,1);renderCart();}));
    const t=cartTotals();$('#cartSubtotal').textContent=money(t.subtotal);$('#cartDiscount').textContent=`− ${money(t.discount)}`;$('#cartTotal').textContent=money(t.total);$('#openPayment').disabled=!cart.length;
  }
  function renderCustomerSelect(){
    const current=$('#orderCustomer').value;
    $('#orderCustomer').innerHTML='<option value="">Walk-in customer</option>'+state.customers.map(c=>`<option value="${c.id}">${escapeHtml(c.name)} · ${escapeHtml(c.phone)}</option>`).join('');
    if(state.customers.some(c=>c.id===current))$('#orderCustomer').value=current;
  }

  function openPayment(){
    const t=cartTotals();$('#paymentAmount').textContent=money(t.total);$('#amountReceived').value=t.total;document.querySelector('input[name="paymentMethod"][value="Cash"]').checked=true;paymentMethodChanged();updateChange();$('#paymentDialog').showModal();
  }
  function paymentMethodChanged(){
    const method=$('input[name="paymentMethod"]:checked').value;
    $('#amountReceivedField').style.display=method==='Cash'?'grid':'none';
    $('#splitFields').hidden=method!=='Split';
    if(method==='Split'){
      $('#splitAmountOne').value=Math.floor(cartTotals().total/2);
      updateSplitRemainder();
    }
  }
  function updateChange(){
    const due=cartTotals().total,received=Number($('#amountReceived').value)||0;
    $('#changeDue').textContent=`Change: ${money(Math.max(0,received-due))}`;
  }
  function updateSplitRemainder(){
    const remainder=Math.max(0,cartTotals().total-(Number($('#splitAmountOne').value)||0));
    $('#splitRemainder').textContent=`Remainder: ${money(remainder)}`;
  }
  function nextReceipt(){
    const date=todayKey().replaceAll('-','');
    const count=state.orders.filter(o=>isToday(o.createdAt)&&o.status!=='Held').length+1;
    return `RF-${date}-${String(count).padStart(3,'0')}`;
  }
  function completePayment(event){
    if(event.submitter?.value==='cancel') return;
    event.preventDefault();
    const method=$('input[name="paymentMethod"]:checked').value;
    const customerId=$('#orderCustomer').value;
    const totals=cartTotals();
    if(method==='Cash'&&(Number($('#amountReceived').value)||0)<totals.total){toast('Amount received is less than amount due','error');return;}
    if(method==='Credit'&&!customerId){toast('Select a registered customer for a credit sale','error');return;}
    let paymentBreakdown=null;
    if(method==='Split'){
      const firstMethod=$('#splitMethodOne').value,secondMethod=$('#splitMethodTwo').value,firstAmount=Number($('#splitAmountOne').value)||0;
      if(firstMethod===secondMethod){toast('Choose two different payment methods','error');return;}
      if(firstAmount<=0||firstAmount>=totals.total){toast('First split amount must be between zero and the total','error');return;}
      paymentBreakdown=[{method:firstMethod,amount:firstAmount},{method:secondMethod,amount:totals.total-firstAmount}];
    }
    const customer=state.customers.find(c=>c.id===customerId);
    const paymentLabel=paymentBreakdown?`Split: ${paymentBreakdown.map(p=>p.method).join(' + ')}`:method;
    const order={id:uid('order'),receipt:nextReceipt(),createdAt:new Date().toISOString(),customerId:customerId||null,customerName:customer?.name||'Walk-in customer',items:structuredClone(cart),...totals,paymentMethod:paymentLabel,paymentBreakdown,status:method==='Credit'?'Credit':'Paid',balance:method==='Credit'?totals.total:0,amountPaid:method==='Credit'?0:totals.total,amountReceived:method==='Cash'?Number($('#amountReceived').value):totals.total,change:method==='Cash'?Math.max(0,Number($('#amountReceived').value)-totals.total):0};
    state.orders.unshift(order);deductReadyStock(order);saveState('Sale completed and saved');cart=[];$('#discountValue').value=0;renderCart();renderAll();$('#paymentDialog').close();showReceipt(order);
  }
  function deductReadyStock(order){
    order.items.forEach(line=>{
      const stock=state.inventory.find(s=>s.name.toLowerCase()===line.name.toLowerCase());
      if(stock)stock.qty=Math.max(0,stock.qty-line.qty);
    });
  }
  function holdOrder(){
    if(!cart.length){toast('Add at least one item before holding an order','error');return;}
    const totals=cartTotals(),customer=state.customers.find(c=>c.id===$('#orderCustomer').value);
    state.orders.unshift({id:uid('hold'),receipt:`HOLD-${Date.now().toString().slice(-6)}`,createdAt:new Date().toISOString(),customerId:customer?.id||null,customerName:customer?.name||'Walk-in customer',items:structuredClone(cart),...totals,paymentMethod:'Pending',status:'Held'});
    cart=[];$('#discountValue').value=0;saveState('Order held');renderCart();renderAll();
  }

  function renderDashboard(){
    const todayOrders=state.orders.filter(o=>isToday(o.createdAt)&&o.status!=='Held');
    const paid=todayOrders.filter(o=>o.status==='Paid'&&o.paymentMethod!=='Credit');
    const creditCollected=(state.creditPayments||[]).filter(p=>isToday(p.createdAt));
    const revenue=paid.reduce((s,o)=>s+o.total,0)+creditCollected.reduce((s,p)=>s+p.amount,0);
    const credit=state.orders.filter(o=>o.paymentMethod==='Credit'&&(o.balance??o.total)>0);
    $('#metricRevenue').textContent=money(revenue).replace('UGX ','');$('#metricOrders').textContent=todayOrders.length;$('#metricAverage').textContent=money(todayOrders.length?todayOrders.reduce((s,o)=>s+o.total,0)/todayOrders.length:0).replace('UGX ','');$('#metricCredit').textContent=money(credit.reduce((s,o)=>s+(o.balance??o.total),0)).replace('UGX ','');$('#creditCount').textContent=`${credit.length} open credit sale${credit.length===1?'':'s'}`;
    const recent=state.orders.slice(0,5);$('#recentOrdersBody').innerHTML=recent.length?recent.map(orderRow).join(''):'<tr><td colspan="6"><div class="empty">No orders recorded yet.</div></td></tr>';
    renderSevenDayChart();renderPaymentMix($('#paymentMix'),[...paid,...creditCollected.map(p=>({paymentMethod:p.method,total:p.amount}))]);
    const low=state.inventory.filter(i=>i.qty<=i.reorder);
    $('#stockAlerts').innerHTML=low.length?low.slice(0,5).map(i=>`<div class="alert-item"><span>!</span><div><strong>${escapeHtml(i.name)}</strong><small>${i.qty} ${escapeHtml(i.unit)} left · reorder at ${i.reorder}</small></div></div>`).join(''):'<div class="empty">All tracked stock is above reorder level.</div>';
  }
  function orderRow(o){return `<tr><td><strong>${escapeHtml(o.receipt)}</strong></td><td>${new Date(o.createdAt).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})}</td><td>${escapeHtml(o.customerName)}</td><td>${escapeHtml(o.paymentMethod)}</td><td><strong>${money(o.total)}</strong></td><td><span class="badge ${o.status.toLowerCase()}">${o.status}</span></td></tr>`;}
  function renderSevenDayChart(){
    const days=[];for(let i=6;i>=0;i--){const d=new Date();d.setDate(d.getDate()-i);const key=todayKey(d),direct=state.orders.filter(o=>todayKey(new Date(o.createdAt))===key&&o.status==='Paid'&&o.paymentMethod!=='Credit').reduce((s,o)=>s+o.total,0),repaid=(state.creditPayments||[]).filter(p=>todayKey(new Date(p.createdAt))===key).reduce((s,p)=>s+p.amount,0);days.push({d,key,value:direct+repaid});}
    const max=Math.max(1,...days.map(x=>x.value));
    $('#salesChart').innerHTML=days.map(x=>`<div class="chart-day"><b>${x.value?`${Math.round(x.value/1000)}k`:'0'}</b><div class="chart-bar-shell"><span class="chart-bar" style="height:${Math.max(2,x.value/max*100)}%"></span></div><small>${x.d.toLocaleDateString('en',{weekday:'short'})}</small></div>`).join('');
  }
  function renderPaymentMix(container,orders){
    const totals={};orders.forEach(o=>{if(o.paymentBreakdown?.length)o.paymentBreakdown.forEach(p=>totals[p.method]=(totals[p.method]||0)+p.amount);else totals[o.paymentMethod]=(totals[o.paymentMethod]||0)+o.total;});const grand=Object.values(totals).reduce((a,b)=>a+b,0);
    container.innerHTML=grand?Object.entries(totals).sort((a,b)=>b[1]-a[1]).map(([name,value])=>`<div class="mix-row"><span class="mix-label"><i style="background:${PAYMENT_COLORS[name]||'#64748b'}"></i>${escapeHtml(name)}</span><span class="mix-bar"><span style="width:${value/grand*100}%;background:${PAYMENT_COLORS[name]||'#64748b'}"></span></span><b>${money(value)}</b></div>`).join(''):'<div class="empty">No collections recorded yet.</div>';
  }

  function renderOrders(){
    const q=$('#orderSearch').value.trim().toLowerCase(),status=$('#orderStatusFilter').value;
    const orders=state.orders.filter(o=>(status==='all'||o.status===status)&&(`${o.receipt} ${o.customerName}`).toLowerCase().includes(q));
    $('#ordersBody').innerHTML=orders.length?orders.map(o=>`<tr><td><strong>${escapeHtml(o.receipt)}</strong></td><td>${formatDateTime(o.createdAt)}</td><td>${escapeHtml(o.customerName)}</td><td>${o.items.reduce((s,i)=>s+i.qty,0)}</td><td>${escapeHtml(o.paymentMethod)}</td><td><strong>${money(o.total)}</strong></td><td><span class="badge ${o.status.toLowerCase()}">${o.status}</span></td><td><button class="table-action" data-action="${o.status==='Held'?'resume':'receipt'}" data-id="${o.id}">${o.status==='Held'?'Resume':'Receipt'}</button></td></tr>`).join(''):'<tr><td colspan="8"><div class="empty">No matching orders.</div></td></tr>';
  }
  function orderAction(event){
    const button=event.target.closest('button[data-id]');if(!button)return;const order=state.orders.find(o=>o.id===button.dataset.id);if(!order)return;
    if(button.dataset.action==='receipt')showReceipt(order);else{if(cart.length&&!confirm('Replace the current cart with this held order?'))return;cart=structuredClone(order.items);$('#discountValue').value=order.discount;$('#discountType').value='fixed';state.orders=state.orders.filter(o=>o.id!==order.id);saveState('Held order resumed');renderCart();renderOrders();showView('pos');}
  }

  function renderInventory(){
    const value=state.inventory.reduce((s,i)=>s+i.qty*i.cost,0),low=state.inventory.filter(i=>i.qty<=i.reorder).length;
    $('#inventoryValue').textContent=money(value);$('#lowStockCount').textContent=low;$('#stockItemCount').textContent=state.inventory.length;
    $('#inventoryBody').innerHTML=state.inventory.length?state.inventory.map(i=>`<tr><td><strong>${escapeHtml(i.name)}</strong></td><td>${escapeHtml(i.category)}</td><td>${i.qty} ${escapeHtml(i.unit)}</td><td>${money(i.cost)}</td><td>${money(i.qty*i.cost)}</td><td><span class="badge ${i.qty<=i.reorder?'low':'paid'}">${i.qty<=i.reorder?'Low stock':'In stock'}</span></td><td><button class="table-action" data-action="edit" data-id="${i.id}">Update</button> <button class="table-action" data-action="delete" data-id="${i.id}">Delete</button></td></tr>`).join(''):'<tr><td colspan="7"><div class="empty">No inventory items.</div></td></tr>';
  }
  function inventoryAction(event){const b=event.target.closest('button[data-id]');if(!b)return;if(b.dataset.action==='edit')openForm('inventory',state.inventory.find(i=>i.id===b.dataset.id));else if(confirm('Delete this stock item?')){state.inventory=state.inventory.filter(i=>i.id!==b.dataset.id);saveState('Stock item deleted');renderInventory();}}

  function customerStats(customer){const orders=state.orders.filter(o=>o.customerId===customer.id&&o.status!=='Held');return {orders:orders.length,spent:orders.reduce((s,o)=>s+o.total,0),credit:orders.filter(o=>o.paymentMethod==='Credit').reduce((s,o)=>s+(o.balance??o.total),0)};}
  function renderCustomers(){
    $('#customersBody').innerHTML=state.customers.length?state.customers.map(c=>{const s=customerStats(c);return `<tr><td><strong>${escapeHtml(c.name)}</strong></td><td>${escapeHtml(c.phone)}</td><td>${s.orders}</td><td>${money(s.spent)}</td><td>${money(s.credit)}</td><td>${s.credit?`<button class="table-action" data-action="pay" data-id="${c.id}">Record payment</button> `:''}<button class="table-action" data-action="edit" data-id="${c.id}">Edit</button> <button class="table-action" data-action="delete" data-id="${c.id}">Delete</button></td></tr>`;}).join(''):'<tr><td colspan="6"><div class="empty">No customers yet. Add regular or credit customers here.</div></td></tr>';
  }
  function customerAction(event){const b=event.target.closest('button[data-id]');if(!b)return;const customer=state.customers.find(c=>c.id===b.dataset.id);if(b.dataset.action==='pay')openForm('creditPayment',customer);else if(b.dataset.action==='edit')openForm('customer',customer);else if(customerStats(customer).orders){toast('Customers with transaction history cannot be deleted','error');}else if(confirm('Delete this customer?')){state.customers=state.customers.filter(c=>c.id!==customer.id);saveState('Customer deleted');renderCustomers();renderCustomerSelect();}}

  function renderExpenses(){
    const today=state.expenses.filter(e=>todayKey(new Date(e.date))===todayKey()).reduce((s,e)=>s+e.amount,0),now=new Date(),month=state.expenses.filter(e=>{const d=new Date(e.date);return d.getMonth()===now.getMonth()&&d.getFullYear()===now.getFullYear();}).reduce((s,e)=>s+e.amount,0);
    $('#expenseToday').textContent=money(today);$('#expenseMonth').textContent=money(month);$('#expenseCount').textContent=state.expenses.length;
    $('#expensesBody').innerHTML=state.expenses.length?state.expenses.map(e=>`<tr><td>${new Date(e.date).toLocaleDateString('en-UG',{day:'2-digit',month:'short',year:'numeric'})}</td><td><strong>${escapeHtml(e.description)}</strong></td><td>${escapeHtml(e.category)}</td><td>${escapeHtml(e.payee||'—')}</td><td><strong>${money(e.amount)}</strong></td><td><button class="table-action" data-action="delete" data-id="${e.id}">Delete</button></td></tr>`).join(''):'<tr><td colspan="6"><div class="empty">No expenses recorded yet.</div></td></tr>';
  }
  function expenseAction(event){const b=event.target.closest('button[data-id]');if(b&&confirm('Delete this expense entry?')){state.expenses=state.expenses.filter(e=>e.id!==b.dataset.id);saveState('Expense deleted');renderExpenses();renderReports();}}

  function renderReports(){
    const directPaid=state.orders.filter(o=>o.status==='Paid'&&o.paymentMethod!=='Credit'),creditPayments=state.creditPayments||[],revenue=directPaid.reduce((s,o)=>s+o.total,0)+creditPayments.reduce((s,p)=>s+p.amount,0),expenses=state.expenses.reduce((s,e)=>s+e.amount,0);
    $('#reportRevenue').textContent=money(revenue);$('#reportExpenses').textContent=money(expenses);$('#reportNet').textContent=money(revenue-expenses);
    const itemTotals={};state.orders.filter(o=>o.status!=='Held').forEach(o=>o.items.forEach(i=>{itemTotals[i.name]=(itemTotals[i.name]||0)+i.qty;}));const top=Object.entries(itemTotals).sort((a,b)=>b[1]-a[1]).slice(0,8);const max=top[0]?.[1]||1;
    $('#bestSellers').innerHTML=top.length?top.map(([name,qty],i)=>`<div class="mix-row"><span class="mix-label">${i+1}. ${escapeHtml(name)}</span><span class="mix-bar"><span style="width:${qty/max*100}%;background:#f59e0b"></span></span><b>${qty} sold</b></div>`).join(''):'<div class="empty">Complete a sale to see item rankings.</div>';
    renderPaymentMix($('#allPaymentMix'),[...directPaid,...creditPayments.map(p=>({paymentMethod:p.method,total:p.amount}))]);
  }

  function openForm(type,record=null){
    activeFormType={type,record};const config={
      inventory:{eyebrow:'Inventory',title:record?'Update stock item':'Add stock item',fields:`<label class="field"><span>Item name</span><input name="name" required value="${escapeHtml(record?.name||'')}"></label><div class="form-row"><label class="field"><span>Category</span><select name="category"><option>Ingredients</option><option>Drinks</option><option>Supplies</option></select></label><label class="field"><span>Unit</span><input name="unit" required placeholder="kg, bottles, packs" value="${escapeHtml(record?.unit||'')}"></label></div><div class="form-row"><label class="field"><span>Quantity</span><input name="qty" type="number" min="0" step="0.01" required value="${record?.qty??0}"></label><label class="field"><span>Unit cost (UGX)</span><input name="cost" type="number" min="0" required value="${record?.cost??0}"></label></div><label class="field"><span>Low-stock alert at</span><input name="reorder" type="number" min="0" step="0.01" required value="${record?.reorder??0}"></label>`},
      customer:{eyebrow:'Customer management',title:record?'Edit customer':'Add customer',fields:`<label class="field"><span>Full name</span><input name="name" required value="${escapeHtml(record?.name||'')}"></label><label class="field"><span>Telephone</span><input name="phone" type="tel" required value="${escapeHtml(record?.phone||'')}"></label>`},
      expense:{eyebrow:'Operating cost',title:'Record expense',fields:`<label class="field"><span>Description</span><input name="description" required placeholder="e.g. Charcoal purchase"></label><div class="form-row"><label class="field"><span>Category</span><select name="category"><option>Ingredients</option><option>Utilities</option><option>Transport</option><option>Staff</option><option>Maintenance</option><option>Other</option></select></label><label class="field"><span>Amount (UGX)</span><input name="amount" type="number" min="0" required></label></div><label class="field"><span>Supplier / payee</span><input name="payee" placeholder="Optional"></label><label class="field"><span>Date</span><input name="date" type="date" required value="${todayKey()}"></label>`},
      creditPayment:{eyebrow:'Credit management',title:`Record payment — ${record.name}`,fields:`<div class="payment-total"><span>Outstanding balance</span><strong>${money(customerStats(record).credit)}</strong></div><label class="field"><span>Amount received (UGX)</span><input name="amount" type="number" min="1" max="${customerStats(record).credit}" required></label><label class="field"><span>Payment method</span><select name="method"><option>Cash</option><option>MTN MoMo</option><option>Airtel Money</option><option>Card / Bank</option></select></label>`}
    }[type];
    $('#formEyebrow').textContent=config.eyebrow;$('#formTitle').textContent=config.title;$('#formFields').innerHTML=config.fields;
    if(type==='inventory'&&record)$('#formFields [name="category"]').value=record.category;
    $('#formDialog').showModal();
  }
  function saveDynamicForm(event){
    if(event.submitter?.value==='cancel') return;
    event.preventDefault();const data=Object.fromEntries(new FormData(event.target).entries()),{type,record}=activeFormType;
    if(type==='inventory'){
      const value={id:record?.id||uid('stock'),name:data.name.trim(),category:data.category,unit:data.unit.trim(),qty:Number(data.qty),cost:Number(data.cost),reorder:Number(data.reorder)};
      if(record)Object.assign(record,value);else state.inventory.unshift(value);
    }else if(type==='customer'){
      const value={id:record?.id||uid('customer'),name:data.name.trim(),phone:data.phone.trim()};if(record)Object.assign(record,value);else state.customers.unshift(value);
    }else if(type==='creditPayment'){
      const amount=Number(data.amount),outstanding=customerStats(record).credit;if(amount<=0||amount>outstanding){toast('Payment must not exceed the outstanding balance','error');return;}
      let remaining=amount;state.orders.filter(o=>o.customerId===record.id&&o.paymentMethod==='Credit'&&(o.balance??o.total)>0).sort((a,b)=>new Date(a.createdAt)-new Date(b.createdAt)).forEach(o=>{if(!remaining)return;const balance=o.balance??o.total,applied=Math.min(balance,remaining);o.balance=balance-applied;o.amountPaid=(o.amountPaid||0)+applied;remaining-=applied;if(o.balance===0)o.status='Paid';});
      state.creditPayments.unshift({id:uid('credit-payment'),customerId:record.id,customerName:record.name,amount,method:data.method,createdAt:new Date().toISOString()});
    }else state.expenses.unshift({id:uid('expense'),description:data.description.trim(),category:data.category,amount:Number(data.amount),payee:data.payee.trim(),date:new Date(`${data.date}T12:00:00`).toISOString()});
    saveState(`${type[0].toUpperCase()+type.slice(1)} saved`);$('#formDialog').close();renderAll();
  }

  function showReceipt(order){
    const profile=state.profile;
    $('#receiptContent').innerHTML=`<div class="receipt-paper"><div class="receipt-brand"><img src="assets/logo.svg" alt=""><h2>RUBkona FOODS</h2>${profile.location?`<p>${escapeHtml(profile.location)}</p>`:''}${profile.phone?`<p>${escapeHtml(profile.phone)}</p>`:''}</div><div class="receipt-meta"><div><span>Receipt</span><b>${escapeHtml(order.receipt)}</b></div><div><span>Date</span><b>${formatDateTime(order.createdAt)}</b></div><div><span>Customer</span><b>${escapeHtml(order.customerName)}</b></div></div><div class="receipt-items">${order.items.map(i=>`<div class="receipt-line"><span>${i.qty} × ${escapeHtml(i.name)}${i.sides?.length?`<small>With: ${i.sides.map(escapeHtml).join(', ')}</small>`:''}</span><b>${money(i.qty*i.price)}</b></div>`).join('')}</div><div class="receipt-totals"><div><span>Subtotal</span><b>${money(order.subtotal)}</b></div>${order.discount?`<div><span>Discount</span><b>− ${money(order.discount)}</b></div>`:''}<div class="receipt-grand"><span>TOTAL</span><b>${money(order.total)}</b></div><div><span>Payment</span><b>${escapeHtml(order.paymentMethod)}</b></div>${order.paymentBreakdown?.map(p=>`<div><span>${escapeHtml(p.method)}</span><b>${money(p.amount)}</b></div>`).join('')||''}${order.change?`<div><span>Change</span><b>${money(order.change)}</b></div>`:''}</div><div class="receipt-thanks"><p><b>Thank you for dining with us.</b></p><p>Fresh food. Warm service.</p></div></div>`;
    $('#receiptDialog').showModal();
  }

  function exportCsv(){
    const rows=[['Receipt','Date','Customer','Status','Payment','Subtotal UGX','Discount UGX','Total UGX'],...state.orders.filter(o=>o.status!=='Held').map(o=>[o.receipt,o.createdAt,o.customerName,o.status,o.paymentMethod,o.subtotal,o.discount,o.total])];
    const csv=rows.map(row=>row.map(v=>`"${String(v).replaceAll('"','""')}"`).join(',')).join('\n');downloadBlob(csv,`rubkona-sales-${todayKey()}.csv`,'text/csv');toast('Sales CSV exported');
  }
  function saveProfile(){state.profile.location=$('#restaurantLocation').value.trim();state.profile.phone=$('#restaurantPhone').value.trim();saveState('Restaurant profile saved');}
  function downloadBackup(){downloadBlob(JSON.stringify(state,null,2),`rubkona-backup-${todayKey()}.json`,'application/json');toast('Backup downloaded');}
  function downloadBlob(content,name,type){const url=URL.createObjectURL(new Blob([content],{type}));const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),500);}
  function restoreBackup(event){const file=event.target.files[0];if(!file)return;const reader=new FileReader();reader.onload=()=>{try{const data=JSON.parse(reader.result);if(!data||data.version!==1||!Array.isArray(data.orders))throw new Error();state={...defaultState(),...data};saveState('Backup restored');renderAll();}catch{toast('This backup file is not valid','error');}event.target.value='';};reader.readAsText(file);}
  function resetData(){if(confirm('Reset all local RUBkona FOODS data on this device? This cannot be undone unless you have a backup.')){state=defaultState();cart=[];saveState('Local data reset');renderCart();renderAll();}}
  function setRole(role){state.role=role;saveState(`${role} view selected`);renderRole();}
  function renderRole(){$('#currentRole').textContent=state.role;$$('.role-option').forEach(b=>b.classList.toggle('active',b.dataset.role===state.role));}
  function updateConnection(){const online=navigator.onLine;$('#connectionBadge').classList.toggle('offline',!online);$('#connectionBadge b').textContent=online?'Online':'Offline';$('#syncDot').style.background=online?'#22c55e':'#f59e0b';$('#syncLabel').textContent=online?'Saved locally':'Saved offline';$('#syncDetail').textContent=online?'Ready to sync':'Billing remains available';}
  async function installApp(){if(!deferredInstallPrompt){toast('Use your browser menu to install this app');return;}deferredInstallPrompt.prompt();await deferredInstallPrompt.userChoice;deferredInstallPrompt=null;$('#installButton').hidden=true;}

  setup();
})();
