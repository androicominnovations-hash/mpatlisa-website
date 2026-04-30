(function(){
  const path = (location.pathname || "/").toLowerCase();
  document.querySelectorAll('nav.links a').forEach(a=>{
    const href = (a.getAttribute('href') || "").toLowerCase();
    if(href && (href === path || (href !== "/" && path.startsWith(href)))) a.classList.add("active");
    if(href === "/" && (path === "/" || path.endsWith("/index.html"))) a.classList.add("active");
  });

  const root = document.getElementById('payment-success-app');
  if(!root) return;

  const qs = new URLSearchParams(location.search);
  const token = qs.get('token') || '';
  const db = (qs.get('db') || '').toLowerCase();
  const payerId = qs.get('PayerID') || '';
  const error = qs.get('error') || '';

  function stateFor(dbValue, err){
    if(err) return {kind:'err',title:'We could not confirm this payment yet',message:'There was a processing issue while checking your payment. Please contact support if this continues.'};
    if(dbValue.includes('spotlight_paid')) return {kind:'ok',title:'Spotlight ad paid and activated',message:'Your spotlight campaign is now active on Mpatlisa Marketplace. Your banner is ready to appear in the search flow for your targeted audience.'};
    if(dbValue === 'paid' || dbValue.includes('listing')) return {kind:'ok',title:'Listing payment confirmed',message:'Your listing payment was confirmed successfully. Your listing is now active on Mpatlisa Marketplace.'};
    if(dbValue.includes('boost')) return {kind:'ok',title:'Boost payment confirmed',message:'Your boost payment was confirmed successfully. Your promotion is being prepared for activation.'};
    if(dbValue.includes('disabled') || dbValue.includes('pending') || dbValue.includes('approved')) return {kind:'wait',title:'Payment received',message:'Your payment was received. Activation is still being finalized in the system.'};
    if(dbValue.includes('not_found') || dbValue.includes('missing')) return {kind:'warn',title:'Payment received — final check needed',message:'We received your return from PayPal, but the activation record still needs review. Please keep this reference and contact support if needed.'};
    if(dbValue) return {kind:'wait',title:'Payment status received',message:'Your payment return was received. We are checking the final activation status.'};
    return {kind:'wait',title:'Payment return received',message:'We are checking your payment status now.'};
  }

  const state = stateFor(db, error);
  const productLabel = db.includes('spotlight') ? 'Spotlight Ad' : db.includes('boost') ? 'Spotlight Boost' : 'Marketplace Listing';
  const statusLabel = state.kind === 'ok' ? 'Confirmed' : state.kind === 'err' ? 'Needs review' : state.kind === 'warn' ? 'Check pending' : 'Processing';

  root.innerHTML = `
    <section class="hero">
      <div class="container">
        <div class="badge">Payment Status</div>
        <h1>${state.title}</h1>
        <p>${state.message}</p>
      </div>
    </section>
    <main class="success-wrap">
      <div class="container">
        <div class="success-card">
          <div class="success-top">
            <img class="success-logo" src="/assets/logo.png" alt="Mpatlisa Marketplace logo" />
            <div>
              <div class="success-state ${state.kind}">${statusLabel}</div>
              <h2 style="margin:10px 0 0 0;">Mpatlisa Marketplace</h2>
            </div>
          </div>
          <p class="success-message">${state.message}</p>
          <div class="success-grid">
            <div class="success-meta"><strong>Product</strong>${productLabel}</div>
            <div class="success-meta"><strong>Status code</strong>${db || 'pending'}</div>
            <div class="success-meta"><strong>PayPal order</strong><span class="token">${token || 'Not available'}</span></div>
            <div class="success-meta"><strong>Payer reference</strong><span class="token">${payerId || 'Not provided'}</span></div>
          </div>
          ${error ? `<div class="notice"><strong>Error:</strong> ${decodeURIComponent(error)}</div>` : ''}
          <div class="success-actions">
            <a class="btn dark" href="/">Return Home</a>
            <a class="btn" href="/contact.html">Contact Support</a>
          </div>
        </div>
      </div>
    </main>`;
})();
