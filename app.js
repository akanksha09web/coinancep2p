const assets = [
  { code: "USDT", usd: 1, label: "Tether", logo: "assets/usdt-logo.png" },
  { code: "USDC", usd: 1, label: "USD Coin", logo: "assets/usdc-logo.png" }
];

const paymentMethods = ["UPI", "Bank Transfer", "Cash Deposit"];
const USERNAME_MAX_LENGTH = 12;
const USERNAME_EDIT_COOLDOWN_MS = 30 * 24 * 60 * 60 * 1000;
const USER_PROFILE_STORAGE_KEY = "coinanceUserProfiles";

const countries = [
  { code: "IN", name: "India", fiat: "INR", flag: "🇮🇳", rate: 83.4, payments: paymentMethods },
  { code: "US", name: "United States", fiat: "USD", flag: "🇺🇸", rate: 1, payments: paymentMethods },
  { code: "KR", name: "South Korea", fiat: "KRW", flag: "🇰🇷", rate: 1370, payments: paymentMethods },
  { code: "BR", name: "Brazil", fiat: "BRL", flag: "🇧🇷", rate: 5.15, payments: paymentMethods },
  { code: "MX", name: "Mexico", fiat: "MXN", flag: "🇲🇽", rate: 18.1, payments: paymentMethods },
  { code: "GB", name: "United Kingdom", fiat: "GBP", flag: "🇬🇧", rate: 0.79, payments: paymentMethods }
];

const networks = [
  {
    code: "BEP20",
    name: "BEP20",
    chain: "BNB Smart Chain",
    address: "0xC01nA63bE9F20A7f2b14D8E3aC0FfEedBEEF2026"
  },
  {
    code: "TRC20",
    name: "TRC20",
    chain: "TRON",
    address: "TCoinanceP2PDeposit9Kq3Jx7uV6mX2026"
  },
  {
    code: "ERC20",
    name: "ERC20",
    chain: "Ethereum",
    address: "0xC01nA63eRc20f8D6a9b7C3D2E1F0aAaA20260518"
  }
];

const merchantNames = [
  "SparkSphere",
  "MOGAL",
  "Loophole",
  "RaviCrypto",
  "SwiftMint",
  "HarborOTC"
];

const state = {
  view: "market",
  side: "BUY",
  asset: "USDT",
  country: "IN",
  payment: "all",
  sort: "price",
  amount: "",
  orders: [],
  balances: {
    USDT: 250.75,
    USDC: 120
  },
  depositHistory: [
    { id: "DEP-1001", asset: "USDT", network: "TRC20", amount: 100, status: "Credited", date: "Today" },
    { id: "DEP-1000", asset: "USDC", network: "BEP20", amount: 50, status: "Pending backend verification", date: "Yesterday" }
  ],
  withdrawHistory: [
    { id: "WDR-1000", asset: "USDT", network: "BEP20", amount: 25, address: "0x8f1...91b2", status: "Completed", date: "Yesterday" }
  ],
  loggedIn: false,
  loginMethod: "email",
  userName: "User89866",
  userKey: "guest",
  phone: "",
  pendingView: "",
  activeChatOrderId: ""
};

const els = {};
const routeViews = new Set(["login", "market", "orders", "orderChat", "wallet", "deposit", "withdraw", "redeem", "profile"]);
const protectedViews = new Set(["orders", "orderChat", "wallet", "deposit", "withdraw", "profile"]);

document.addEventListener("DOMContentLoaded", init);

function init() {
  try {
    cacheElements();
    populateControls();
    bindEvents();
    window.addEventListener("hashchange", handleHashChange);
    applyHashView();
    renderAll();
    document.documentElement.dataset.appReady = "true";
  } catch (error) {
    document.documentElement.dataset.appError = "true";
    console.error("Coinance failed to start", error);
    showStartupError(error);
  }
}

function cacheElements() {
  [
    "globalCountry",
    "currencySelect",
    "paymentSelect",
    "paymentChoices",
    "filterCurrencyPrefix",
    "sortSelect",
    "amountFilter",
    "assetSelect",
    "assetPickerButton",
    "countryPickerButton",
    "pickerDialog",
    "pickerSheetTitle",
    "pickerOptions",
    "adRows",
    "emptyState",
    "ordersList",
    "orderCount",
    "chatTitle",
    "chatSubtitle",
    "chatOrderSummary",
    "chatMessages",
    "chatComposer",
    "chatInput",
    "sendChatMessage",
    "orderDialog",
    "filterDialog",
    "orderDialogContent",
    "toast",
    "loginPhone",
    "loginInputLabel",
    "loginEmailMode",
    "loginPhoneMode",
    "loginContinue",
    "otpPanel",
    "otpCode",
    "verifyOtp",
    "googleLogin",
    "createAccount",
    "marketPostAd",
    "homeLoginAction",
    "quickFilterButton",
    "applyFilters",
    "resetFilters",
    "walletRefresh",
    "walletTotalValue",
    "walletWithdrawableValue",
    "walletPendingValue",
    "walletBalances",
    "depositAsset",
    "depositNetwork",
    "depositNetworkLabel",
    "depositAddress",
    "depositAmount",
    "submitDeposit",
    "withdrawAsset",
    "withdrawNetwork",
    "withdrawAddress",
    "withdrawAmount",
    "submitWithdraw",
    "depositHistory",
    "withdrawHistory",
    "profileTitle",
    "profileSubtitle",
    "profileAvatar",
    "profileLoginAction",
    "profileLogout",
    "usernameEditAction",
    "usernameDialog",
    "usernameInput",
    "saveUsername",
    "usernameHint"
  ].forEach((id) => {
    els[id] = document.getElementById(id);
    if (!els[id]) {
      throw new Error(`Missing element #${id}`);
    }
  });
}

function showStartupError(error) {
  const marketView = document.getElementById("marketView");
  if (!marketView) return;
  marketView.classList.add("is-active");
  const warning = document.createElement("div");
  warning.className = "startup-warning";
  warning.innerHTML = `
    <strong>Coinance loaded in fallback mode.</strong>
    <span>${escapeHtml(error && error.message ? error.message : "Please refresh the page.")}</span>
  `;
  marketView.prepend(warning);
}

function populateControls() {
  const countryOptions = countries.map((country) => `<option value="${country.code}">${country.fiat}</option>`).join("");
  const assetOptions = assets.map((asset) => `<option value="${asset.code}">${asset.code}</option>`).join("");
  const networkOptions = networks.map((network) => `<option value="${network.code}">${network.name}</option>`).join("");
  els.globalCountry.innerHTML = countryOptions;
  els.currencySelect.innerHTML = countryOptions;
  els.assetSelect.innerHTML = assetOptions;
  els.depositAsset.innerHTML = assetOptions;
  els.withdrawAsset.innerHTML = assetOptions;
  els.depositNetwork.innerHTML = networkOptions;
  els.withdrawNetwork.innerHTML = networkOptions;
}

function bindEvents() {
  document.addEventListener("click", (event) => {
    const viewLink = event.target.closest("[data-view-link]");
    if (viewLink) {
      event.preventDefault();
      setView(viewLink.dataset.viewLink);
    }

    const sideButton = event.target.closest("[data-side]");
    if (sideButton) {
      state.side = sideButton.dataset.side;
      renderMarket();
    }

    const assetButton = event.target.closest("[data-asset]");
    if (assetButton) {
      state.asset = assetButton.dataset.asset;
      renderMarket();
    }

    const tradeButton = event.target.closest("[data-trade-ad]");
    if (tradeButton) openOrder(tradeButton.dataset.tradeAd);

    const chatButton = event.target.closest("[data-open-chat]");
    if (chatButton) openOrderChat(chatButton.dataset.openChat);

    const orderAction = event.target.closest("[data-order-action]");
    if (orderAction) updateOrder(orderAction.dataset.orderAction, orderAction.dataset.orderId);

    const paymentChoice = event.target.closest("[data-payment-choice]");
    if (paymentChoice) {
      state.payment = paymentChoice.dataset.paymentChoice;
      els.paymentSelect.value = state.payment;
      renderPaymentSelect();
      renderAds();
    }

    const pickerOption = event.target.closest("[data-picker-option]");
    if (pickerOption) {
      selectMarketPickerOption(pickerOption.dataset.pickerType, pickerOption.dataset.pickerOption);
      return;
    }

    const pickerTrigger = event.target.closest("[data-picker-type]:not([data-picker-option])");
    if (pickerTrigger) {
      openMarketPicker(pickerTrigger.dataset.pickerType);
    }
  });

  els.globalCountry.addEventListener("change", () => {
    state.country = els.globalCountry.value;
    state.payment = "all";
    renderMarket();
  });

  els.assetSelect.addEventListener("change", () => {
    state.asset = els.assetSelect.value;
    renderMarket();
  });

  els.paymentSelect.addEventListener("change", () => {
    state.payment = els.paymentSelect.value;
    renderMarket();
  });

  els.sortSelect.addEventListener("change", () => {
    state.sort = els.sortSelect.value;
    renderMarket();
  });

  els.amountFilter.addEventListener("input", () => {
    state.amount = els.amountFilter.value;
    renderMarket();
  });

  els.loginEmailMode.addEventListener("click", () => setLoginMethod("email"));
  els.loginPhoneMode.addEventListener("click", () => setLoginMethod("phone"));
  els.loginContinue.addEventListener("click", startOtpLogin);
  els.verifyOtp.addEventListener("click", verifyOtp);
  els.googleLogin.addEventListener("click", googleLogin);
  els.createAccount.addEventListener("click", () => {
    showToast("Use Continue or Google. New accounts are created automatically.");
    els.loginPhone.focus();
  });
  els.marketPostAd.addEventListener("click", () => {
    showToast(state.loggedIn ? "Merchant posting opens after approval." : "Log in before posting a merchant ad.");
    if (!state.loggedIn) setView("login");
  });
  els.homeLoginAction.addEventListener("click", (event) => {
    if (!state.loggedIn) return;
    event.preventDefault();
    setView("wallet");
  });
  els.quickFilterButton.addEventListener("click", openFilterSheet);
  els.applyFilters.addEventListener("click", applyFilterSheet);
  els.resetFilters.addEventListener("click", resetFilters);
  els.walletRefresh.addEventListener("click", () => {
    renderWallet();
    showToast("Wallet refreshed.");
  });
  els.depositAsset.addEventListener("change", renderDepositAddress);
  els.depositNetwork.addEventListener("change", renderDepositAddress);
  els.submitDeposit.addEventListener("click", submitDepositProof);
  els.submitWithdraw.addEventListener("click", submitWithdrawRequest);
  els.chatComposer.addEventListener("submit", sendChatMessage);
  els.profileLoginAction.addEventListener("click", () => {
    if (!state.loggedIn) {
      setView("login");
      return;
    }
    showToast("Security center will open after backend setup.");
  });
  els.profileLogout.addEventListener("click", logoutUser);
  els.usernameEditAction.addEventListener("click", openUsernameEditor);
  els.usernameInput.addEventListener("input", () => {
    els.usernameInput.value = sanitizeUsername(els.usernameInput.value);
  });
  els.saveUsername.addEventListener("click", saveUsername);
}

function setLoginMethod(method) {
  state.loginMethod = method;
  els.loginEmailMode.classList.toggle("active", method === "email");
  els.loginPhoneMode.classList.toggle("active", method === "phone");
  els.loginInputLabel.textContent = method === "email" ? "Email address" : "Phone number";
  els.loginPhone.placeholder = method === "email" ? "Enter your email" : "Enter phone number";
  els.loginPhone.inputMode = method === "email" ? "email" : "tel";
  els.loginPhone.setAttribute("inputmode", method === "email" ? "email" : "tel");
  els.loginPhone.value = "";
  els.otpCode.value = "";
  if (els.otpPanel.open) els.otpPanel.close();
}

function normalizeView(view) {
  return view === "redeem" ? "withdraw" : view;
}

function applyHashView() {
  const rawHash = window.location.hash.replace("#", "");
  if (routeViews.has(rawHash)) {
    const view = normalizeView(rawHash);
    if (protectedViews.has(view) && !state.loggedIn) {
      state.pendingView = view;
      state.view = "login";
      window.location.hash = "login";
    } else {
      state.view = view;
      if (rawHash === "redeem") window.location.hash = "withdraw";
    }
  }
}

function handleHashChange() {
  applyHashView();
  renderAll();
}

function renderAll() {
  renderNavigation();
  renderMarket();
  renderOrders();
  renderOrderChat();
  renderWallet();
  renderProfile();
}

function setView(view) {
  view = normalizeView(view);
  if (protectedViews.has(view) && !state.loggedIn) {
    state.pendingView = view;
    state.view = "login";
    window.location.hash = "login";
    renderNavigation();
    showToast("Log in to continue.");
    return;
  }

  state.view = view;
  window.location.hash = view;
  renderNavigation();
  if (view === "orders") renderOrders();
  if (view === "orderChat") renderOrderChat();
  if (["wallet", "deposit", "withdraw"].includes(view)) renderWallet();
  if (view === "profile") renderProfile();
}

function renderNavigation() {
  document.querySelectorAll(".view").forEach((view) => view.classList.remove("is-active"));
  const activeView = document.getElementById(`${state.view}View`);
  if (activeView) activeView.classList.add("is-active");

  const navView = ["deposit", "withdraw"].includes(state.view)
    ? "wallet"
    : state.view === "orderChat"
      ? "orders"
      : state.view;
  document.querySelectorAll("[data-view-link]").forEach((button) => {
    button.classList.toggle("active", button.dataset.viewLink === navView);
  });
}

function renderMarket() {
  renderSideButtons();
  renderMarketSelectors();
  renderPaymentSelect();
  renderAds();
  els.globalCountry.value = state.country;
  els.currencySelect.value = state.country;
}

function renderSideButtons() {
  document.querySelectorAll("[data-side]").forEach((button) => {
    button.classList.toggle("is-active", button.dataset.side === state.side);
  });
}

function renderMarketSelectors() {
  const asset = getAsset();
  const country = getCountry();
  els.assetSelect.value = asset.code;
  els.globalCountry.value = country.code;
  els.assetPickerButton.innerHTML = `
    <span class="picker-token"><img src="${asset.logo}" alt=""></span>
    <span class="picker-copy"><strong>${asset.code}</strong></span>
    <span class="picker-chevron"></span>
  `;
  els.countryPickerButton.innerHTML = `
    <span class="picker-token flag-token"><span class="country-flag flag-${country.code.toLowerCase()}"></span></span>
    <span class="picker-copy"><strong>${country.fiat}</strong></span>
    <span class="picker-chevron"></span>
  `;
}

function openMarketPicker(type) {
  els.pickerSheetTitle.textContent = type === "asset" ? "Choose coin" : "Choose currency";
  renderPickerOptions(type);
  showDialog(els.pickerDialog);
}

function renderPickerOptions(type) {
  const isAsset = type === "asset";
  const items = isAsset ? assets : countries;
  const selectedValue = isAsset ? state.asset : state.country;
  els.pickerOptions.innerHTML = items
    .map((item) => {
      const value = isAsset ? item.code : item.code;
      const selected = value === selectedValue;
      const icon = isAsset
        ? `<img src="${item.logo}" alt="">`
        : `<span class="country-flag flag-${item.code.toLowerCase()}"></span>`;
      const title = isAsset ? item.code : item.fiat;
      const subtitle = isAsset ? item.label : item.name;
      const badge = isAsset ? "Coin" : item.code;
      return `
        <button class="picker-option ${selected ? "is-selected" : ""}" type="button" data-picker-type="${type}" data-picker-option="${escapeAttr(value)}">
          <span class="picker-option-icon ${isAsset ? "" : "flag-option-icon"}">${icon}</span>
          <span class="picker-option-copy">
            <strong>${escapeHtml(title)}</strong>
            <small>${escapeHtml(subtitle)}</small>
          </span>
          <span class="picker-option-badge">${escapeHtml(badge)}</span>
        </button>
      `;
    })
    .join("");
}

function selectMarketPickerOption(type, value) {
  if (type === "asset") {
    state.asset = value;
  } else {
    state.country = value;
    state.payment = "all";
  }
  renderMarket();
  if (typeof els.pickerDialog.close === "function") els.pickerDialog.close();
  else els.pickerDialog.removeAttribute("open");
}

function renderPaymentSelect() {
  const country = getCountry();
  els.paymentSelect.innerHTML = [`<option value="all">All payments</option>`]
    .concat(country.payments.map((method) => `<option value="${escapeAttr(method)}">${method}</option>`))
    .join("");
  els.paymentSelect.value = country.payments.includes(state.payment) ? state.payment : "all";
  state.payment = els.paymentSelect.value;
  els.filterCurrencyPrefix.textContent = country.fiat;
  const choices = ["all", ...country.payments];
  els.paymentChoices.innerHTML = choices
    .map((method) => {
      const label = method === "all" ? "All" : method;
      return `
        <button class="${method === state.payment ? "is-selected" : ""}" type="button" data-payment-choice="${escapeAttr(method)}">
          ${escapeHtml(label)}
        </button>
      `;
    })
    .join("");
}

function renderAds() {
  const ads = getFilteredAds();
  els.emptyState.hidden = ads.length > 0;
  els.adRows.innerHTML = ads.map((ad, index) => renderMobileAd(ad, index === 0)).join("");
}

function renderMobileAd(ad, featured) {
  const country = getCountry(ad.country);
  const sideLabel = state.side === "BUY" ? "Buy" : "Sell";
  const merchantName = shortMerchantName(ad.merchant);
  return `
    <article class="mobile-ad-card ${featured ? "featured" : ""}">
      <div class="mobile-ad-head">
        <div class="avatar">${merchantName.slice(0, 1)}</div>
        <div class="merchant-main">
          <div class="merchant-name">
            <span class="merchant-label">${escapeHtml(merchantName)}</span>
            ${ad.verified ? '<span class="verify-mark" aria-label="Verified merchant"></span>' : ""}
          </div>
          <div class="merchant-meta">${formatCompactNumber(ad.orders)} trades • ${ad.completion}% success</div>
        </div>
      </div>

      <div class="ad-body">
        <div class="ad-primary">
          <div class="price-cell">
            <strong><span>${country.fiat}</span>${formatNumber(ad.price, country)}</strong>
            <span>/${state.asset}</span>
          </div>
          <div class="limit-cell">
            <span><b>${formatPlainFiat(ad.min, country)} - ${formatPlainFiat(ad.max, country)}</b></span>
            <span><strong>${formatCrypto(ad.available, state.asset)}</strong> available</span>
          </div>
        </div>
        <div class="trade-cell">
          <div class="payment-stack">
            ${ad.payments.slice(0, 3).map((method, index) => `<span class="method-chip method-${index}">${method}</span>`).join("")}
          </div>
          <button class="trade-button ${state.side === "SELL" ? "sell" : "buy"}" type="button" data-trade-ad="${ad.id}">
            ${sideLabel}
          </button>
        </div>
      </div>

    </article>
  `;
}

function shortMerchantName(name) {
  return sanitizeUsername(String(name || "Merchant")).slice(0, USERNAME_MAX_LENGTH) || "Merchant";
}

function formatCompactNumber(value) {
  return new Intl.NumberFormat("en", {
    notation: Number(value) >= 10000 ? "compact" : "standard",
    maximumFractionDigits: 1
  }).format(value);
}

function getFilteredAds() {
  const country = getCountry();
  const amount = Number(state.amount || 0);
  let ads = createAdsForCountry(country, state.side, state.asset);

  if (state.payment !== "all") {
    ads = ads.filter((ad) => ad.payments.includes(state.payment));
  }

  if (amount > 0) {
    ads = ads.filter((ad) => amount >= ad.min && amount <= ad.max);
  }

  return sortAds(ads);
}

function createAdsForCountry(country, side, asset) {
  const base = referencePrice(country, asset);
  const spreads = side === "BUY" ? [0.2663, 0.19892, 0.19904, 0.206, 0.218] : [-0.035, -0.044, -0.052, -0.061, -0.069];
  return spreads.map((spread, index) => {
    const price = base * (1 + spread);
    const min = roundTo(country.rate * (6 + index * 22), country);
    const max = min * (8 + index * 10);
    const payments = country.payments.slice(0, 3);
    return {
      id: `${country.code}-${side}-${asset}-${index}`,
      rank: index,
      country: country.code,
      side,
      asset,
      merchant: merchantNames[index % merchantNames.length],
      verified: index < 3,
      orders: [17996, 293, 7, 149, 624][index] || 88,
      completion: [99.9, 96.4, 100, 96.8, 98.6][index] || 98.1,
      release: [15, 30, 60, 30, 12][index] || 20,
      price,
      available: [16304.64, 143.48, 1838.14, 3615.31, 940.22][index] || 500,
      min,
      max,
      payments
    };
  });
}

function sortAds(ads) {
  const featured = ads.find((ad) => ad.rank === 0);
  const sorted = ads.filter((ad) => ad.rank !== 0);
  if (state.sort === "completion") sorted.sort((a, b) => b.completion - a.completion);
  else if (state.sort === "speed") sorted.sort((a, b) => b.orders - a.orders);
  else if (state.sort === "available") sorted.sort((a, b) => b.available - a.available);
  else sorted.sort((a, b) => (state.side === "BUY" ? a.price - b.price : b.price - a.price));
  return featured ? [featured, ...sorted] : sorted;
}

function openOrder(adId) {
  const ad = getFilteredAds().find((item) => item.id === adId);
  if (!ad) return;
  const country = getCountry(ad.country);
  const fiatAmount = Number(state.amount || ad.min);
  const safeAmount = Math.min(Math.max(fiatAmount, ad.min), ad.max);
  const cryptoAmount = safeAmount / ad.price;
  const merchantName = shortMerchantName(ad.merchant);
  const sideLabel = state.side === "BUY" ? "Buy" : "Sell";
  const amountLabel = state.side === "BUY" ? "Spend" : "Receive";

  els.orderDialogContent.innerHTML = `
    <section class="order-ticket">
      <div class="order-ticket-head">
        <span>${sideLabel}</span>
        <h2>${state.asset}</h2>
        <small>${merchantName}</small>
      </div>

      <label class="order-amount-card">
        <span>${amountLabel}</span>
        <div>
          <input id="orderAmountInput" type="number" min="${ad.min}" max="${ad.max}" step="100" value="${safeAmount}">
          <b>${country.fiat}</b>
        </div>
      </label>

      <div class="order-live-card" id="orderLiveQuote"></div>

      <div class="order-merchant-card">
        <div class="order-merchant-row">
          <span class="order-avatar">${merchantName.slice(0, 1)}</span>
          <div>
            <strong>${merchantName}</strong>
            <small>${formatCompactNumber(ad.orders)} trades • ${ad.completion}% success</small>
          </div>
          ${ad.verified ? '<span class="verify-mark" aria-label="Verified merchant"></span>' : ""}
        </div>
        <div class="order-chip-row">
          <span>${ad.payments[0]}</span>
          <span>${formatPlainFiat(ad.min, country)} - ${formatPlainFiat(ad.max, country)}</span>
        </div>
      </div>

      <div class="order-actions">
        <button class="secondary-action" type="button" id="cancelOrderButton">Cancel</button>
        <button class="primary-action" type="button" id="placeOrderButton">Place order</button>
      </div>
    </section>
  `;

  const amountInput = document.getElementById("orderAmountInput");
  const liveQuote = document.getElementById("orderLiveQuote");
  const updateQuote = () => {
    const amount = Number(amountInput.value || 0);
    liveQuote.innerHTML = `
      <div><span>Rate</span><strong>${formatPlainFiat(ad.price, country)}</strong></div>
      <div><span>${state.side === "BUY" ? "Get" : "Lock"}</span><strong>${formatCrypto(amount / ad.price, state.asset)}</strong></div>
      <div><span>Time</span><strong>15 min</strong></div>
    `;
  };
  updateQuote();
  amountInput.addEventListener("input", updateQuote);
  document.getElementById("placeOrderButton").addEventListener("click", () => createOrder(ad, Number(amountInput.value || 0)));
  document.getElementById("cancelOrderButton").addEventListener("click", () => els.orderDialog.close());
  showDialog(els.orderDialog);
}

function createOrder(ad, amount) {
  const country = getCountry(ad.country);
  const fiatAmount = Math.min(Math.max(amount, ad.min), ad.max);
  const id = `CN-${Date.now().toString().slice(-6)}`;
  const userRole = state.side === "BUY" ? "buyer" : "seller";
  const order = {
    id,
    side: state.side,
    asset: state.asset,
    merchant: ad.merchant,
    country: ad.country,
    fiatAmount,
    cryptoAmount: fiatAmount / ad.price,
    price: ad.price,
    payment: ad.payments[0],
    status: "Payment pending",
    userRole,
    messages: [
      {
        from: "system",
        text: `Order ${id} opened. Keep all payment discussion inside this chat.`,
        time: "Just now"
      },
      {
        from: "them",
        text: userRole === "buyer"
          ? `Hi, I am the seller. Please pay by ${ad.payments[0]} and tap Payment done after transfer.`
          : `Hi, I am the buyer. I will pay by ${ad.payments[0]}. Please release only after confirming funds.`,
        time: "Just now"
      }
    ]
  };
  state.orders.unshift(order);
  els.orderDialog.close();
  showToast(`Order ${order.id} created.`);
  setView("orders");
}

function renderOrders() {
  els.orderCount.textContent = `${state.orders.length} open`;
  if (!state.orders.length) {
    els.ordersList.innerHTML = `
      <div class="order-empty">
        <span class="empty-doc"></span>
        <p>You have no order history.</p>
      </div>
    `;
    return;
  }

  els.ordersList.innerHTML = state.orders
    .map((order) => {
      const country = getCountry(order.country);
      const actionButtons = renderOrderActions(order);
      const merchantName = shortMerchantName(order.merchant);
      return `
        <article class="order-card ${order.side === "BUY" ? "buy-order" : "sell-order"}">
          <div class="order-card-top">
            <div class="order-title-block">
              <span>${order.id}</span>
              <h3>${order.side === "BUY" ? "Buy" : "Sell"} ${order.asset}</h3>
            </div>
            <span class="order-status ${orderStatusClass(order.status)}">${orderStatusLabel(order.status)}</span>
          </div>

          <div class="order-merchant-line">
            <span class="order-mini-avatar">${merchantName.slice(0, 1)}</span>
            <strong>${escapeHtml(merchantName)}</strong>
            <button class="order-chat-button" type="button" data-open-chat="${order.id}" aria-label="Open order chat">
              <span class="message-icon" aria-hidden="true"></span>
              <span>Chat</span>
            </button>
          </div>

          <div class="order-mini-grid">
            <div><span>Amount</span><strong>${formatPlainFiat(order.fiatAmount, country)}</strong></div>
            <div><span>Crypto</span><strong>${formatCrypto(order.cryptoAmount, order.asset)}</strong></div>
          </div>

          <div class="order-actions">${actionButtons}</div>
        </article>
      `;
    })
    .join("");
}

function renderOrderActions(order) {
  const isClosed = ["Canceled", "Released"].includes(order.status);
  const buyerButtons = `
    <button class="order-action-btn paid" type="button" data-order-action="paid" data-order-id="${order.id}" ${isClosed ? "disabled" : ""}>Paid</button>
    <button class="order-action-btn neutral" type="button" data-order-action="cancel" data-order-id="${order.id}" ${isClosed ? "disabled" : ""}>Cancel</button>
  `;
  const sellerButtons = `
    <button class="order-action-btn paid" type="button" data-order-action="release" data-order-id="${order.id}" ${isClosed ? "disabled" : ""}>Release</button>
  `;

  return `
    ${order.side === "BUY" ? buyerButtons : sellerButtons}
    <button class="order-action-btn danger" type="button" data-order-action="appeal" data-order-id="${order.id}" ${isClosed ? "disabled" : ""}>Appeal</button>
  `;
}

function orderStatusLabel(status) {
  if (status === "Payment pending") return "Pending";
  if (status === "Payment marked done") return "Paid";
  if (status === "Appeal opened") return "Appeal";
  return status;
}

function orderStatusClass(status) {
  if (status === "Canceled") return "is-canceled";
  if (status === "Released") return "is-released";
  if (status === "Appeal opened") return "is-appeal";
  if (status === "Payment marked done") return "is-paid";
  return "is-pending";
}

function updateOrder(action, orderId) {
  const order = state.orders.find((item) => item.id === orderId);
  if (!order) return;
  if (action === "paid") order.status = "Payment marked done";
  if (action === "cancel") order.status = "Canceled";
  if (action === "release") order.status = "Released";
  if (action === "appeal") order.status = "Appeal opened";
  addOrderSystemMessage(order, statusMessageForAction(action));
  renderOrders();
  if (state.activeChatOrderId === order.id) renderOrderChat();
}

function statusMessageForAction(action) {
  if (action === "paid") return "Buyer marked the payment as done.";
  if (action === "cancel") return "The order was canceled.";
  if (action === "release") return "Seller released the crypto from escrow.";
  if (action === "appeal") return "An appeal was opened for support review.";
  return "Order status updated.";
}

function addOrderSystemMessage(order, text) {
  order.messages = order.messages || [];
  order.messages.push({ from: "system", text, time: "Just now" });
}

function openOrderChat(orderId) {
  const order = state.orders.find((item) => item.id === orderId);
  if (!order) {
    showToast("Order chat is no longer available.");
    return;
  }
  state.activeChatOrderId = orderId;
  setView("orderChat");
}

function renderOrderChat() {
  const order = state.orders.find((item) => item.id === state.activeChatOrderId);
  if (!order) {
    els.chatTitle.textContent = "Order Chat";
    els.chatSubtitle.textContent = "Select an order";
    els.chatOrderSummary.innerHTML = `
      <strong>No order selected</strong>
      <span>Open a P2P order and tap the message icon to chat with the merchant.</span>
    `;
    els.chatMessages.innerHTML = "";
    els.chatInput.disabled = true;
    els.sendChatMessage.disabled = true;
    return;
  }

  const country = getCountry(order.country);
  els.chatInput.disabled = false;
  els.sendChatMessage.disabled = false;
  els.chatTitle.textContent = order.merchant;
  els.chatSubtitle.textContent = `${order.side === "BUY" ? "Buyer" : "Seller"} chat - ${order.id}`;
  els.chatOrderSummary.innerHTML = `
    <div>
      <span>${order.side === "BUY" ? "Buy" : "Sell"} ${order.asset}</span>
      <strong>${formatCrypto(order.cryptoAmount, order.asset)}</strong>
    </div>
    <div>
      <span>Status</span>
      <strong>${order.status}</strong>
    </div>
    <div>
      <span>Amount</span>
      <strong>${formatPlainFiat(order.fiatAmount, country)}</strong>
    </div>
  `;

  els.chatMessages.innerHTML = (order.messages || [])
    .map((message) => renderChatMessage(message, order))
    .join("");
  els.chatMessages.scrollTop = els.chatMessages.scrollHeight;
}

function renderChatMessage(message, order) {
  if (message.from === "system") {
    return `<div class="chat-system">${escapeHtml(message.text)}</div>`;
  }

  const name = message.from === "me"
    ? "You"
    : order.side === "BUY"
      ? "Seller"
      : "Buyer";

  return `
    <article class="chat-bubble ${message.from === "me" ? "from-me" : "from-them"}">
      <span>${name} - ${message.time}</span>
      <p>${escapeHtml(message.text)}</p>
    </article>
  `;
}

function sendChatMessage(event) {
  event.preventDefault();
  const order = state.orders.find((item) => item.id === state.activeChatOrderId);
  const text = els.chatInput.value.trim();
  if (!order || !text) return;

  order.messages = order.messages || [];
  order.messages.push({ from: "me", text, time: "Now" });
  els.chatInput.value = "";
  renderOrderChat();

  window.setTimeout(() => {
    if (!state.orders.includes(order)) return;
    order.messages.push({
      from: "them",
      text: order.side === "BUY"
        ? "Received. I will check the payment and release after confirmation."
        : "Thanks. I will upload payment proof here after transfer.",
      time: "Now"
    });
    if (state.activeChatOrderId === order.id) renderOrderChat();
  }, 700);
}

function renderWallet() {
  renderBalances();
  renderDepositAddress();
  renderWalletHistory();
}

function walletUsdTotals() {
  const withdrawableUsd = assets.reduce((sum, asset) => sum + (state.balances[asset.code] || 0) * asset.usd, 0);
  const holdUsd = state.depositHistory
    .filter((item) => item.status.toLowerCase().includes("pending"))
    .reduce((sum, item) => {
      const asset = assets.find((assetItem) => assetItem.code === item.asset);
      return sum + (asset ? asset.usd * Number(item.amount || 0) : 0);
    }, 0);

  return {
    withdrawableUsd,
    holdUsd,
    totalUsd: withdrawableUsd + holdUsd
  };
}

function renderBalances() {
  const { withdrawableUsd, holdUsd, totalUsd } = walletUsdTotals();

  els.walletTotalValue.textContent = formatUsd(totalUsd);
  els.walletWithdrawableValue.textContent = formatUsd(withdrawableUsd);
  els.walletPendingValue.textContent = formatUsd(holdUsd);
  renderHeaderWallet();

  els.walletBalances.innerHTML = assets
    .map((asset) => {
      const balance = state.balances[asset.code] || 0;
      const estimatedUsd = balance * asset.usd;
      return `
        <article class="balance-card ${asset.code.toLowerCase()}-balance">
          <span class="balance-coin">
            <img class="coin-logo" src="${asset.logo}" alt="">
          </span>
          <div class="balance-copy">
            <strong>${asset.code}</strong>
            <small>${asset.label}</small>
          </div>
          <div class="balance-value">
            <b>${formatCrypto(balance, asset.code)}</b>
            <small>${formatUsd(estimatedUsd)}</small>
          </div>
        </article>
      `;
    })
    .join("");
}

function renderDepositAddress() {
  const network = networks.find((item) => item.code === els.depositNetwork.value) || networks[0];
  els.depositNetworkLabel.textContent = `${network.name} address`;
  els.depositAddress.textContent = network.address;
}

function renderWalletHistory() {
  els.depositHistory.innerHTML = renderHistoryRows(state.depositHistory, "No deposit history yet.");
  els.withdrawHistory.innerHTML = renderHistoryRows(state.withdrawHistory, "No withdraw history yet.");
}

function renderHistoryRows(items, emptyText) {
  if (!items.length) {
    return `<div class="history-empty">${emptyText}</div>`;
  }

  return items
    .map(
      (item) => `
        <article class="history-row ${historyToneClass(item.status)}">
          <div>
            <strong>${item.amount} ${item.asset}</strong>
            <span>${item.network} - ${item.date}</span>
            ${item.address ? `<small>${item.address}</small>` : ""}
          </div>
          <b>${item.status}</b>
        </article>
      `
    )
    .join("");
}

function historyToneClass(status) {
  const normalized = status.toLowerCase();
  if (normalized.includes("credit") || normalized.includes("complete")) return "status-success";
  if (normalized.includes("pending") || normalized.includes("review")) return "status-pending";
  return "status-neutral";
}

function submitDepositProof() {
  const asset = els.depositAsset.value;
  const network = els.depositNetwork.value;
  const amount = Number(els.depositAmount.value || 0);

  if (amount <= 0) {
    showToast("Enter the amount you deposited.");
    return;
  }

  state.depositHistory.unshift({
    id: `DEP-${Date.now().toString().slice(-6)}`,
    asset,
    network,
    amount,
    status: "Pending backend verification",
    date: "Just now"
  });
  els.depositAmount.value = "";
  renderWallet();
  showToast("Deposit proof submitted for backend verification.");
}

function submitWithdrawRequest() {
  const asset = els.withdrawAsset.value;
  const network = els.withdrawNetwork.value;
  const amount = Number(els.withdrawAmount.value || 0);
  const address = els.withdrawAddress.value.trim();
  const available = state.balances[asset] || 0;

  if (!address) {
    showToast("Add your wallet address.");
    return;
  }

  if (amount <= 0) {
    showToast("Enter withdraw amount.");
    return;
  }

  if (amount > available) {
    showToast(`Insufficient ${asset} balance.`);
    return;
  }

  state.balances[asset] = available - amount;
  state.withdrawHistory.unshift({
    id: `WDR-${Date.now().toString().slice(-6)}`,
    asset,
    network,
    amount,
    address: shortenAddress(address),
    status: "Pending release",
    date: "Just now"
  });
  els.withdrawAmount.value = "";
  els.withdrawAddress.value = "";
  renderWallet();
  showToast("Withdraw request submitted.");
}

function shortenAddress(address) {
  if (address.length <= 14) return address;
  return `${address.slice(0, 6)}...${address.slice(-6)}`;
}

function sanitizeUsername(value) {
  return String(value || "")
    .replace(/\s+/g, "_")
    .replace(/[^a-zA-Z0-9_]/g, "")
    .slice(0, USERNAME_MAX_LENGTH);
}

function getStoredProfiles() {
  try {
    return JSON.parse(localStorage.getItem(USER_PROFILE_STORAGE_KEY) || "{}");
  } catch (error) {
    return {};
  }
}

function saveStoredProfiles(profiles) {
  localStorage.setItem(USER_PROFILE_STORAGE_KEY, JSON.stringify(profiles));
}

function currentProfile() {
  const profiles = getStoredProfiles();
  return profiles[state.userKey] || {};
}

function usernameTaken(username, currentKey = state.userKey) {
  const normalized = username.toLowerCase();
  const profiles = getStoredProfiles();
  return Object.entries(profiles).some(([key, profile]) => {
    return key !== currentKey && String(profile.username || "").toLowerCase() === normalized;
  });
}

function uniqueUsername(preferred, userKey) {
  const base = sanitizeUsername(preferred) || "Coinance";
  if (!usernameTaken(base, userKey)) return base;

  for (let index = 1; index < 1000; index += 1) {
    const suffix = String(index);
    const candidate = `${base.slice(0, USERNAME_MAX_LENGTH - suffix.length)}${suffix}`;
    if (!usernameTaken(candidate, userKey)) return candidate;
  }

  return `User${Date.now().toString().slice(-8)}`.slice(0, USERNAME_MAX_LENGTH);
}

function usernameCooldownRemaining(profile = currentProfile()) {
  const lastEditedAt = Number(profile.usernameEditedAt || 0);
  return Math.max(0, lastEditedAt + USERNAME_EDIT_COOLDOWN_MS - Date.now());
}

function formatCooldown(ms) {
  const days = Math.ceil(ms / (24 * 60 * 60 * 1000));
  return `${days} day${days === 1 ? "" : "s"}`;
}

function loginUser(userKey, preferredName, message) {
  const profiles = getStoredProfiles();
  state.loggedIn = true;
  state.userKey = userKey;
  state.userName = profiles[userKey]?.username || uniqueUsername(preferredName, userKey);
  profiles[userKey] = { ...profiles[userKey], username: state.userName };
  saveStoredProfiles(profiles);
  showToast(message);
  renderProfile();
  const nextView = state.pendingView || "market";
  state.pendingView = "";
  setView(nextView);
}

function openUsernameEditor() {
  if (!state.loggedIn) {
    showToast("Log in before editing username.");
    setView("login");
    return;
  }

  const remaining = usernameCooldownRemaining();
  els.usernameInput.value = state.userName;
  els.usernameInput.disabled = remaining > 0;
  els.saveUsername.disabled = remaining > 0;
  els.usernameHint.textContent = remaining > 0
    ? `You can edit again in ${formatCooldown(remaining)}.`
    : "Use letters, numbers, or underscore.";
  showDialog(els.usernameDialog);
  if (remaining > 0) {
    showToast(`Username can be edited again in ${formatCooldown(remaining)}.`);
  }
}

function saveUsername() {
  if (!state.loggedIn) {
    showToast("Log in before setting a username.");
    setView("login");
    return;
  }

  const username = sanitizeUsername(els.usernameInput.value);
  if (username.toLowerCase() === state.userName.toLowerCase()) {
    els.usernameDialog.close();
    showToast("Username unchanged.");
    return;
  }

  const remaining = usernameCooldownRemaining();
  if (remaining > 0) {
    els.usernameHint.textContent = `You can edit again in ${formatCooldown(remaining)}.`;
    showToast(`Username can be edited again in ${formatCooldown(remaining)}.`);
    return;
  }

  if (username.length < 3) {
    els.usernameHint.textContent = "Username must be at least 3 characters.";
    showToast("Choose at least 3 characters.");
    return;
  }

  if (usernameTaken(username)) {
    els.usernameHint.textContent = "This username is already taken.";
    showToast("Username already taken.");
    return;
  }

  const profiles = getStoredProfiles();
  state.userName = username;
  profiles[state.userKey] = {
    ...profiles[state.userKey],
    username,
    usernameEditedAt: Date.now()
  };
  saveStoredProfiles(profiles);
  renderProfile();
  els.usernameDialog.close();
  showToast("Username updated.");
}

function startOtpLogin() {
  state.phone = els.loginPhone.value.trim();
  if (!state.phone) {
    showToast(state.loginMethod === "email" ? "Enter your email to continue." : "Enter your phone number to continue.");
    return;
  }
  els.otpCode.value = "";
  showDialog(els.otpPanel);
  window.setTimeout(() => els.otpCode.focus(), 80);
  showToast(`Verification code sent to your ${state.loginMethod}.`);
}

function verifyOtp() {
  const code = els.otpCode.value.trim();
  if (code.length < 6) {
    showToast("Enter the OTP code to continue.");
    return;
  }
  const userKey = state.loginMethod === "email"
    ? `email:${state.phone.toLowerCase()}`
    : `phone:${state.phone.replace(/\D/g, "")}`;
  const preferredName = state.loginMethod === "email"
    ? state.phone.split("@")[0]
    : `User${state.phone.replace(/\D/g, "").slice(-5)}`;
  if (els.otpPanel.open) els.otpPanel.close();
  loginUser(userKey, preferredName, `Logged in with ${state.loginMethod} OTP.`);
}

function googleLogin() {
  loginUser("google:demo", "CoinanceUser", "Logged in with Google.");
}

function logoutUser() {
  state.loggedIn = false;
  state.userKey = "guest";
  state.userName = "User89866";
  state.phone = "";
  state.pendingView = "";
  state.activeChatOrderId = "";
  setView("market");
  renderAll();
  showToast("Logged out.");
}

function renderProfile() {
  els.profileTitle.textContent = state.userName;
  els.profileSubtitle.textContent = state.loggedIn ? "Verified Coinance account" : "Regular user";
  els.profileAvatar.textContent = state.userName.slice(0, 1).toUpperCase();
  els.profileLoginAction.textContent = state.loggedIn ? "Security" : "Log in";
  els.profileLogout.hidden = !state.loggedIn;
  renderHeaderWallet();
  els.usernameEditAction.disabled = !state.loggedIn;
  els.usernameEditAction.title = state.loggedIn ? "Edit username" : "Log in to edit username";
}

function renderHeaderWallet() {
  const { totalUsd } = walletUsdTotals();
  els.homeLoginAction.hidden = false;
  els.homeLoginAction.classList.toggle("is-logged-in", state.loggedIn);
  els.homeLoginAction.classList.remove("active");
  els.homeLoginAction.innerHTML = `
    <span class="header-wallet-icon" aria-hidden="true"></span>
    ${state.loggedIn ? `<span class="header-wallet-balance">${formatUsd(totalUsd)}</span>` : ""}
  `;
  if (state.loggedIn) {
    els.homeLoginAction.removeAttribute("data-view-link");
    els.homeLoginAction.setAttribute("aria-label", `Open wallet. Balance ${formatUsd(totalUsd)}`);
  } else {
    els.homeLoginAction.dataset.viewLink = "login";
    els.homeLoginAction.setAttribute("aria-label", "Log in to open wallet");
  }
}

function openFilterSheet() {
  const selected = els.filterDialog.querySelector(`input[name="filterSort"][value="${state.sort}"]`);
  if (selected) selected.checked = true;
  els.amountFilter.value = state.amount;
  els.paymentSelect.value = state.payment;
  showDialog(els.filterDialog);
}

function applyFilterSheet() {
  state.amount = els.amountFilter.value;
  state.payment = els.paymentSelect.value;
  const selected = els.filterDialog.querySelector('input[name="filterSort"]:checked');
  if (selected) {
    state.sort = selected.value;
    els.sortSelect.value = state.sort;
  }
  renderMarket();
  els.filterDialog.close();
  const label = els.sortSelect.options[els.sortSelect.selectedIndex].textContent;
  showToast(`Filtered by ${label}.`);
}

function resetFilters() {
  state.sort = "price";
  state.payment = "all";
  state.amount = "";
  els.sortSelect.value = state.sort;
  els.paymentSelect.value = state.payment;
  els.amountFilter.value = "";
  renderMarket();
  els.filterDialog.close();
  showToast("Filters reset.");
}

function referencePrice(country, assetCode) {
  const asset = assets.find((item) => item.code === assetCode) || assets[0];
  return country.rate * asset.usd;
}

function getAsset(code = state.asset) {
  return assets.find((asset) => asset.code === code) || assets[0];
}

function getCountry(code = state.country) {
  return countries.find((country) => country.code === code) || countries[0];
}

function roundTo(value, country) {
  if (["KRW"].includes(country.fiat)) return Math.round(value / 1000) * 1000;
  return Math.round(value / 10) * 10;
}

function formatNumber(value, country) {
  const decimals = ["KRW"].includes(country.fiat) ? 0 : 2;
  return Number(value || 0).toLocaleString("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  });
}

function formatPlainFiat(value, country) {
  return `${formatNumber(value, country)} ${country.fiat}`;
}

function formatUsd(value) {
  return `$${Number(value || 0).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })}`;
}

function formatCrypto(value, asset) {
  const decimals = 2;
  return `${Number(value || 0).toLocaleString("en-US", {
    maximumFractionDigits: decimals
  })} ${asset}`;
}

function escapeAttr(value) {
  return String(value).replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;");
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function showDialog(dialog) {
  if (dialog.open) return;
  if (typeof dialog.showModal === "function") dialog.showModal();
  else dialog.setAttribute("open", "");
}

function showToast(message) {
  els.toast.textContent = message;
  els.toast.classList.add("is-visible");
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => els.toast.classList.remove("is-visible"), 2200);
}
