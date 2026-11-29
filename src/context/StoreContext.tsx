import { formatProductMoney, moneyPaise } from '../utils/productPricing';
import { useCampaignCatalog } from '../hooks/useCampaignCatalog';
import type { SaleCampaign } from '../utils/saleCampaigns';
import { cancellationApi } from '../services/cancellationClient';
import { cartPurchaseIssue as cartCatalogIssue, displayableWishlist } from '../utils/shoppingState';
import { preferPaymentOrder, requestedOrder, type PaymentOutcome } from '../utils/paymentState';
import { checkoutBusinessRequest, prepareCartCheckout, paymentApi, openPayment, type CheckoutResponse, type PaymentProgress } from '../services/paymentClient';
import { createCodOrder } from '../services/codClient';
import React, { createContext, useContext, useState, useEffect, useRef, useMemo } from 'react';
import {
  AppView,
  AppliedCheckoutCharge,
  CartItem,
  Category,
  Coupon,
  CustomerProfile,
  CustomMeasurements,
  FilterState,
  Order,
  OrderStatus,
  PaymentMethod,
  Product,
  ReviewItem,
  ShippingAddress,
  ShippingMethod,
  SizeOption,
  StoreCategory
} from '../types';
import { refreshCartProducts } from '../utils/productData';
import { calculateCheckoutTotals, legacyChargeAmounts } from '../utils/checkoutTotals';
import { CURRENCIES } from '../data/initialData';
import { AuthSession, authErrorMessage, logoutFirebaseUser, registerWithEmail, requestPasswordReset, signInWithEmail, startAuthSession } from '../firebase/auth';
import { cartLineKey, commerceRepository, normalizeCartItems, normalizeWishlistProductIds } from '../services/commerceRepository';
import { cmsRepository, DEFAULT_CMS, PublicCms } from '../services/cmsRepository';

interface Toast {
  id: string;
  title: string;
  message: string;
  type: 'success' | 'info' | 'error';
  action?: { label: string; onClick: () => void };
}

interface StoreContextType {
  authStatus: 'loading' | 'authenticated' | 'unauthenticated';
  /** True once the signed-in customer's profile, cart, and orders have hydrated. */
  isCustomerDataReady: boolean;
  privateDataError: boolean;
  authSession: AuthSession;
  products: Product[];
  saleCampaigns: SaleCampaign[];
  saleSlug: string | null;
  categories: StoreCategory[];
  categoryStatus: 'loading' | 'ready' | 'error';
  catalogStatus: 'loading' | 'ready' | 'error';
  cartIssue: string | null;
  cart: CartItem[];
  wishlist: string[];
  wishlistProducts: Product[];
  wishlistStatus: 'loading' | 'ready' | 'error';
  wishlistUnavailableCount: number;
  wishlistMissingCount: number;
  orders: Order[];
  coupons: Coupon[];
  customer: CustomerProfile;
  cms: PublicCms;
  cmsStatus: 'loading' | 'ready' | 'error';
  activeView: AppView;
  currentView: AppView;
  selectedProductId: string | null;
  selectedTrackingOrderId: string | null;
  lastPlacedOrder: Order | null;
  currentOrder: Order | null;
  filters: FilterState;
  quickViewProduct: Product | null;
  isSizeGuideOpen: boolean;
  isCartDrawerOpen: boolean;
  isWishlistDrawerOpen: boolean;
  appliedCoupon: Coupon | null;
  toasts: Toast[];

  // Navigation
  navigate: (view: AppView, productId?: string, trackingOrderId?: string) => void;
  navigateFromUrl: () => void;
  refreshCms: () => Promise<void>;
  setQuickViewProduct: (product: Product | null) => void;
  setIsSizeGuideOpen: (open: boolean) => void;
  setIsCartDrawerOpen: (open: boolean) => void;
  setIsWishlistDrawerOpen: (open: boolean) => void;

  // Cart operations
  addToCart: (
    product: Product,
    selectedColor: string,
    selectedSize: SizeOption,
    quantity?: number,
    isCustomTailored?: boolean,
    customMeasurements?: CustomMeasurements,
    giftPackaging?: boolean,
    giftNote?: string
  ) => Promise<boolean>;
  buyNow: (
    product: Product,
    selectedColor: string,
    selectedSize: SizeOption,
    quantity?: number,
    isCustomTailored?: boolean,
    customMeasurements?: CustomMeasurements,
    giftPackaging?: boolean,
    giftNote?: string
  ) => Promise<boolean>;
  updateCartQuantity: (cartItemId: string, quantity: number) => Promise<boolean>;
  adjustCartQuantity: (cartItemId: string, delta: number) => Promise<boolean>;
  removeFromCart: (cartItemId: string) => Promise<boolean>;
  clearCart: () => Promise<boolean>;

  // Wishlist
  toggleWishlist: (productId: string) => Promise<boolean>;
  isInWishlist: (productId: string) => boolean;

  // Pricing & Currency
  formatPrice: (inrAmount: number) => string;
  convertPrice: (inrAmount: number) => number;

  // Discounts
  applyCoupon: (code: string) => boolean;
  removeCoupon: () => void;

  // Cart Totals
  cartSubtotalINR: number;
  cartTailoringTotalINR: number;
  cartDiscountINR: number;
  cartTaxINR: number;
  cartShippingINR: number;
  cartCharges: AppliedCheckoutCharge[];
  cartTotalINR: number;

  // Checkout & Orders
  createOrder: (
    shippingAddress: ShippingAddress,
    shippingMethod: ShippingMethod,
    paymentMethod: PaymentMethod,
    onProgress?: PaymentProgress
  ) => Promise<PaymentOutcome>;
  cancelOrder: (orderId: string, reason: string) => Promise<void>;

  // Customer Vault
  updateCustomerMeasurements: (measurements: CustomMeasurements) => Promise<void>;
  saveMeasurements: (measurements: CustomMeasurements) => Promise<void>;
  updateCustomerProfile: (profile: Partial<CustomerProfile>) => Promise<void>;
  addSavedAddress: (address: ShippingAddress) => Promise<void>;
  updateSavedAddress: (addressId: string, address: ShippingAddress) => Promise<void>;
  deleteSavedAddress: (addressId: string) => Promise<void>;

  // Admin Operations
  updateOrderStatus: (orderId: string, status: OrderStatus, trackingNumber?: string) => Promise<void>;
  addProduct: (product: Product) => void;
  updateProduct: (product: Product) => void;
  deleteProduct: (productId: string) => void;
  addCoupon: (coupon: Coupon) => void;
  deleteCoupon: (couponCode: string) => void;
  loadProductReviews: (productId: string) => Promise<ReviewItem[]>;
  submitReview: (productId: string, review: ReviewItem) => Promise<void>;

  // Filters & Search
  setFilters: React.Dispatch<React.SetStateAction<FilterState>>;
  resetFilters: () => void;

  // Notifications
  showToast: (title: string, message: string, type?: 'success' | 'info' | 'error', action?: Toast['action']) => void;
  removeToast: (id: string) => void;
  requireAuth: (view?: AppView) => void;
  completeAuthentication: () => void;
  login: (email: string, password: string, remember?: boolean) => Promise<AuthSession>;
  register: (fullName: string, email: string, phone: string, password: string) => Promise<AuthSession>;
  requestPasswordReset: (email: string) => Promise<void>;
  logout: () => Promise<void>;
}

const initialFilterState: FilterState = {
  category: 'All',
  fabrics: [],
  occasions: [],
  sizes: [],
  colors: [],
  minPriceINR: 0,
  maxPriceINR: 150000,
  readyToShipOnly: false,
  handloomOnly: false,
  searchQuery: '',
  sortBy: 'featured'
};

const StoreContext = createContext<StoreContextType | undefined>(undefined);

const categoryFromSlug = (slug: string, categories: StoreCategory[]): Category | null => {
  const configured = categories.find((category) => category.isActive && category.slug === slug);
  if (configured) return configured.name;
  const match: Record<string, Category> = {
    'kanjeevaram-silks': 'Kanjeevaram Silks', 'banarasi-brocades': 'Banarasi Sarees',
    'designer-sarees': 'Designer Sarees', 'bridal-lehengas': 'Bridal Lehengas',
    'chikankari-suits': 'Unstitched Suits', 'temple-antique-jewelry': 'Temple Jewelry'
  };
  return match[slug] || null;
};

const pathForView = (view: AppView, productId?: string, orderId?: string) => {
  const paths: Partial<Record<AppView, string>> = {
    home: '/', shop: '/shop', cart: '/cart', wishlist: '/wishlist', checkout: '/checkout', account: '/account',
    admin: '/admin', about: '/about', 'tailoring-guide': '/tailoring', contact: '/contact', login: '/login', register: '/register',
    'forgot-password': '/forgot-password', 'shipping-policy': '/shipping', 'returns-policy': '/returns', 'cancellation-policy': '/cancellation',
    'privacy-policy': '/privacy', 'terms-policy': '/terms', 'cookie-policy': '/cookies', 'not-found': '/404'
  };
  if (view === 'product-detail' && productId) return `/product/${encodeURIComponent(productId)}`;
  if (view === 'sale') return productId ? `/sale/${encodeURIComponent(productId)}` : '/sale';
  if (view === 'order-confirmation' && orderId) return `/order-confirmation/${encodeURIComponent(orderId)}`;
  if (view === 'order-tracking' && orderId) return `/orders/${encodeURIComponent(orderId)}`;
  return paths[view] || '/';
};

const customerForSession = (session: NonNullable<AuthSession>): CustomerProfile => ({
  id: session.uid,
  fullName: session.displayName || '',
  email: session.email,
  phone: '',
  tier: 'Silver Patron',
  savedAddresses: [],
  totalSpendINR: 0,
  ordersCount: 0
});

const INITIAL_CUSTOMER: CustomerProfile = { id: '', fullName: '', email: '', phone: '', tier: 'Silver Patron', savedAddresses: [], totalSpendINR: 0, ordersCount: 0 };

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [regularProducts, setProducts] = useState<Product[]>([]);
  const { products, campaigns: saleCampaigns, status: saleStatus } = useCampaignCatalog(regularProducts);
  const [saleSlug, setSaleSlug] = useState<string | null>(null);
  const [catalogReferenceIds, setCatalogReferenceIds] = useState<string[]>([]);
  const [categories, setCategories] = useState<StoreCategory[]>([]);
  const [categoryStatus, setCategoryStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  // The once-registered history listener must read the latest category snapshot.
  const categoriesRef = useRef(categories);
  categoriesRef.current = categories;
  const [regularCatalogStatus, setCatalogStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const catalogStatus = regularCatalogStatus === 'ready' ? saleStatus : regularCatalogStatus;

  // Do not hydrate cart or wishlist before Firebase resolves the owner.
  // This prevents a prior account's browser state from flashing for another user.
  const [storedCart, setCart] = useState<CartItem[]>([]);
  const [cartGeneration, setCartGeneration] = useState('');
  const [storedWishlist, setWishlist] = useState<string[]>([]);

  const [orders, setOrders] = useState<Order[]>([]);

  const [coupons, setCoupons] = useState<Coupon[]>([]);

  const [customer, setCustomer] = useState<CustomerProfile>(INITIAL_CUSTOMER);

  const [cms, setCms] = useState<PublicCms>(DEFAULT_CMS);
  const [cmsStatus, setCmsStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const selectedCurrency = 'INR' as const;
  const [activeView, setActiveView] = useState<AppView>('home');
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const [selectedTrackingOrderId, setSelectedTrackingOrderId] = useState<string | null>(null);
  const [lastPlacedOrder, setLastPlacedOrder] = useState<Order | null>(null);
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);

  const [filters, setFilters] = useState<FilterState>(initialFilterState);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [isSizeGuideOpen, setIsSizeGuideOpen] = useState<boolean>(false);
  const [isCartDrawerOpen, setIsCartDrawerOpen] = useState<boolean>(false);
  const [isWishlistDrawerOpen, setIsWishlistDrawerOpen] = useState<boolean>(false);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [firebaseUserId, setFirebaseUserId] = useState<string | null>(null);
  const [privateDataReady, setPrivateDataReady] = useState(false);
  const [privateDataError, setPrivateDataError] = useState(false);
  const [authStatus, setAuthStatus] = useState<'loading' | 'authenticated' | 'unauthenticated'>('loading');
  const [authSession, setAuthSession] = useState<AuthSession>(null);
  const [pendingProtectedView, setPendingProtectedView] = useState<AppView | null>(null);
  const activePrivateUidRef = useRef<string | null>(null);
  const privateLoadVersionRef = useRef(0);
  const pendingCartLineKeysRef = useRef(new Set<string>());
  const pendingWishlistProductIdsRef = useRef(new Set<string>());
  const pendingShoppingActionRef = useRef<(() => Promise<boolean>) | null>(null);

  const shoppingActionsRef = useRef({} as Pick<StoreContextType, 'addToCart' | 'buyNow' | 'toggleWishlist' | 'updateCartQuantity' | 'adjustCartQuantity' | 'removeFromCart' | 'clearCart'>);

  const refreshCms = async () => {
    setCmsStatus('loading');
    try { setCms(await cmsRepository.loadPublicCms(true)); setCmsStatus('ready'); }
    catch { setCmsStatus('error'); }
  };

  useEffect(() => { void refreshCms(); }, []);
  useEffect(() => cmsRepository.subscribeToStoreSettings(
    (settings) => setCms((current) => ({ ...current, ...settings })),
    (error) => console.warn('Store settings listener failed.', error)
  ), []);
  useEffect(() => cmsRepository.subscribeToCategories(
    (nextCategories) => {
      setCategories(nextCategories);
      setCategoryStatus('ready');
      const [first, second] = window.location.pathname.replace(/^\/+|\/+$/g, '').split('/');
      if (first === 'collections' && second) {
        const category = categoryFromSlug(second, nextCategories);
        if (category) { setFilters((current) => ({ ...current, category, searchQuery: '' })); setActiveView('shop'); }
      }
    },
    (error) => { setCategoryStatus('error'); console.warn('Category listener failed.', error); }
  ), []);

  const resetPrivateState = (session: AuthSession = null) => {
    pendingCartLineKeysRef.current.clear();
    pendingWishlistProductIdsRef.current.clear();
    setPrivateDataError(false);
    setPrivateDataReady(false);
    setCart([]); setCartGeneration('');
    setWishlist([]);
    setOrders([]);
    setCustomer(session ? customerForSession(session) : INITIAL_CUSTOMER);
    setLastPlacedOrder(null);
    setSelectedTrackingOrderId(null);
    setAppliedCoupon(null);
    setIsCartDrawerOpen(false);
    setIsWishlistDrawerOpen(false);
  };

  const applyAuthSession = (session: AuthSession) => {
    const nextUid = session?.uid || null;
    if (activePrivateUidRef.current !== nextUid) {
      privateLoadVersionRef.current += 1;
      resetPrivateState(session);
      activePrivateUidRef.current = nextUid;
    }
    setAuthSession(session);
    setFirebaseUserId(nextUid);
    setAuthStatus(session ? 'authenticated' : 'unauthenticated');
  };

  useEffect(() => startAuthSession(applyAuthSession), []);

  useEffect(() => commerceRepository.subscribeToCatalog(
    (nextProducts) => { setProducts(nextProducts); setCatalogStatus('ready'); },
    (error) => { console.warn('Catalog listener failed.', error); setProducts([]); setCatalogStatus('error'); },
    setCatalogReferenceIds
  ), []);
  useEffect(() => { void commerceRepository.loadCoupons().then(setCoupons); }, []);

  const ownsShopping = authStatus === 'authenticated' && authSession?.uid === activePrivateUidRef.current;
  const cart = useMemo(() => ownsShopping ? refreshCartProducts(storedCart, products) : [], [ownsShopping, storedCart, products]);
  const savedWishlistIds = ownsShopping ? normalizeWishlistProductIds(storedWishlist) : [];
  const wishlistStatus = privateDataError || catalogStatus === 'error' ? 'error' : authStatus === 'loading' || (ownsShopping && !privateDataReady) || catalogStatus === 'loading' ? 'loading' : 'ready';
  const wishlistProducts = wishlistStatus === 'ready' ? displayableWishlist(savedWishlistIds, products) : [];
  const wishlist = wishlistProducts.map(product => product.id);
  const wishlistMissingCount = wishlistStatus === 'ready' ? savedWishlistIds.filter(id => !catalogReferenceIds.includes(id)).length : 0;
  const wishlistUnavailableCount = wishlistStatus === 'ready' ? savedWishlistIds.length - wishlist.length - wishlistMissingCount : 0;
  const cartIssue = catalogStatus !== 'ready' ? 'The catalog is unavailable. Please wait or refresh before checking out.' : cartCatalogIssue(cart, products);

  useEffect(() => {
    const loadVersion = ++privateLoadVersionRef.current;

    if (!firebaseUserId) {
      // A signed-out visitor never reads or writes a browser-backed cart or
      // wishlist. Both stay empty until Firebase Auth resolves a real UID.
      if (authStatus === 'loading') return;
      setCart([]); setCartGeneration('');
      setWishlist([]);
      setPrivateDataReady(true);
      return;
    }

    setPrivateDataError(false);
    setPrivateDataReady(false);
    const uid = firebaseUserId;
    const readiness = { cart: false, wishlist: false, profile: false, failed: false };
    const currentOwner = () => privateLoadVersionRef.current === loadVersion && activePrivateUidRef.current === uid;
    const ready = () => { if (currentOwner()) setPrivateDataReady(!readiness.failed && readiness.cart && readiness.wishlist && readiness.profile); };
    const shoppingOff = commerceRepository.subscribeToShopping(uid, (items, generation) => {
      if (!currentOwner()) return;
      setCart(items); setCartGeneration(generation || ''); readiness.cart = true; ready();
    }, (ids) => {
      if (!currentOwner()) return;
      setWishlist(ids); readiness.wishlist = true; ready();
    }, () => {
      if (!currentOwner()) return;
      readiness.failed = true;
      setCart([]); setCartGeneration(''); setWishlist([]); setPrivateDataReady(false); setPrivateDataError(true);
      showToast('Unable to load your selections', 'Refresh to reconnect your shopping cart and wishlist.', 'error');
    });
    const sessionCustomer = authSession ? customerForSession(authSession) : INITIAL_CUSTOMER;
    void commerceRepository.loadCustomerData(uid, {
      cart: [],
      wishlist: [],
      profile: sessionCustomer,
      orders: []
    }).then((snapshot) => {
      // Ignore stale reads from a previous user after a sign-out or account switch.
      if (privateLoadVersionRef.current !== loadVersion || activePrivateUidRef.current !== uid) return;

      if (snapshot.profile) setCustomer(snapshot.profile);
      if (!snapshot.profileExists && authSession) {
        void commerceRepository.createProfile(uid, sessionCustomer).catch(() => {
          if (currentOwner()) showToast('Unable to save your profile', 'Your account profile could not be saved. Please retry from your account.', 'error');
        });
        setCustomer(sessionCustomer);
      }
      if (authSession?.isAdmin) {
        void commerceRepository.loadAdminOrders(snapshot.orders || []).then((adminOrders) => {
          if (privateLoadVersionRef.current === loadVersion && activePrivateUidRef.current === uid) setOrders(adminOrders);
        });
      } else {
        setOrders(snapshot.orders || []);
      }
      readiness.profile = true; ready();
    }).catch(() => {
      if (!currentOwner()) return;
      readiness.failed = true; setPrivateDataReady(false); setPrivateDataError(true);
      showToast('Unable to load your account', 'Refresh to reconnect before changing your selections.', 'error');
    });
    return shoppingOff;
    // Authentication ownership changes are the only reason to rehydrate private state.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authStatus, firebaseUserId]);

  // Customer tracking reads the same canonical order documents that the
  // admin fulfils. Legacy subcollection records remain as read-only history.
  useEffect(() => {
    if (!firebaseUserId) return;
    const uid = firebaseUserId; let active = true;
    const receive = (canonicalOrders: Order[]) => {
      if (!active || activePrivateUidRef.current !== uid) return;
      setOrders((current) => {
        const legacy = current.filter((order) => !canonicalOrders.some((item) => item.id === order.id));
        return [...canonicalOrders, ...legacy].sort((left, right) => right.createdAt.localeCompare(left.createdAt));
      });
    };
    const error = (error: Error) => { if (active && activePrivateUidRef.current === uid) showToast('Order updates unavailable', 'Refresh to reconnect before making order decisions.', 'error'); };
    const unsubscribe = authSession?.isAdmin ? commerceRepository.subscribeToAdminOrders(receive, error) : commerceRepository.subscribeToCustomerOrders(uid, receive, error);
    return () => { active = false; unsubscribe(); };
  }, [authSession?.isAdmin, firebaseUserId]);

  const login = async (email: string, password: string, remember = true) => {
    try {
      const session = await signInWithEmail(email, password, remember);
      applyAuthSession(session);
      return session;
    } catch (error) {
      throw new Error(authErrorMessage(error));
    }
  };

  const register = async (fullName: string, email: string, phone: string, password: string) => {
    try {
      const session = await registerWithEmail(email, password);
      const profile: CustomerProfile = { ...customerForSession(session), fullName: fullName.trim(), phone: phone.trim() };
      await commerceRepository.createProfile(session.uid, profile);
      applyAuthSession(session);
      setCustomer(profile);
      return session;
    } catch (error) {
      throw new Error(authErrorMessage(error));
    }
  };

  const resetPassword = async (email: string) => {
    try { await requestPasswordReset(email); } catch (error) { throw new Error(authErrorMessage(error)); }
  };

  const logout = async () => {
    const previous = authSession;
    pendingShoppingActionRef.current = null;
    applyAuthSession(null);
    try { await logoutFirebaseUser(); } catch (error) { applyAuthSession(previous); throw error; }
    setActiveView('home');
  };

  const requireAuth = (view: AppView = 'account') => {
    if (authStatus === 'authenticated') {
      setActiveView(view);
      return;
    }
    setPendingProtectedView(view);
    setActiveView('login');
  };

  const completeAuthentication = () => {
    const destination = pendingProtectedView || 'account';
    setPendingProtectedView(null);
    setActiveView(destination);
  };

  useEffect(() => {
    // Leaving an auth screen abandons an attempted shopping action. It only
    // exists in memory, so it cannot be replayed by a later, unrelated login.
    if (authStatus === 'unauthenticated' && pendingProtectedView && !['login', 'register', 'forgot-password'].includes(activeView)) {
      pendingShoppingActionRef.current = null;
      setPendingProtectedView(null);
    }
  }, [activeView, authStatus, pendingProtectedView]);

  useEffect(() => {
    if (authStatus !== 'authenticated' || !firebaseUserId || !privateDataReady) return;
    const action = pendingShoppingActionRef.current;
    if (!action) return;
    pendingShoppingActionRef.current = null;
    void action();
  }, [authStatus, firebaseUserId, privateDataReady]);

  // Toast Helper
  const showToast = (title: string, message: string, type: 'success' | 'info' | 'error' = 'success', action?: Toast['action']) => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, title, message, type, action }]);
    setTimeout(() => {
      removeToast(id);
    }, 4000);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Currency & Price conversion
  const formatPrice = (inrAmount: number): string => {
    const curr = CURRENCIES[selectedCurrency] || CURRENCIES.INR;
    const converted = inrAmount * curr.rateAgainstINR;
    
    if (selectedCurrency === 'INR') {
      return `₹${formatProductMoney(converted)}`;
    }
    return `${curr.symbol}${converted.toLocaleString('en-US', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2
    })}`;
  };

  const convertPrice = (inrAmount: number): number => {
    const curr = CURRENCIES[selectedCurrency] || CURRENCIES.INR;
    return Math.round(inrAmount * curr.rateAgainstINR);
  };

  const canChangePrivateData = (continueAfterAuthentication?: () => Promise<boolean>) => {
    // Do not infer a guest state while Firebase is still resolving the session.
    if (authStatus === 'loading') {
      showToast('Checking your account', 'Please wait a moment before updating your cart or wishlist.', 'info');
      return false;
    }
    if (authStatus !== 'authenticated' || !firebaseUserId) {
      if (continueAfterAuthentication) {
        pendingShoppingActionRef.current = continueAfterAuthentication;
        setPendingProtectedView(['login', 'register', 'forgot-password'].includes(activeView) ? (pendingProtectedView || 'shop') : activeView);
        setQuickViewProduct(null);
        setIsCartDrawerOpen(false);
        setIsWishlistDrawerOpen(false);
        setActiveView('login');
      }
      return false;
    }
    if (privateDataReady && activePrivateUidRef.current === firebaseUserId) return true;
    showToast('Your selections are loading', 'Please wait a moment before updating your cart or wishlist.', 'info');
    return false;
  };

  const stillOwnsPrivateData = (uid: string | null, version: number) => activePrivateUidRef.current === uid && privateLoadVersionRef.current === version;

  const commitCart = async (change: (items: CartItem[]) => CartItem[]) => {
    const uid = firebaseUserId;
    if (!uid || activePrivateUidRef.current !== uid) return false;
    const version = privateLoadVersionRef.current;
    try {
      await commerceRepository.mutateCart(uid, change);
      if (!stillOwnsPrivateData(uid, version)) return false;
      // Confirmed subscription snapshots are the sole UI source.
      return true;
    } catch (error) {
      if (!stillOwnsPrivateData(uid, version)) return false;
      console.error('Unable to save shopping cart.', error);
      showToast('Unable to update shopping cart', 'Your shopping cart was not changed. Please try again.', 'error');
      return false;
    }
  };

  const commitWishlist = async (change: (ids: string[]) => string[]) => {
    const uid = firebaseUserId;
    if (!uid || activePrivateUidRef.current !== uid) return false;
    const version = privateLoadVersionRef.current;
    try {
      await commerceRepository.mutateWishlist(uid, change);
      if (!stillOwnsPrivateData(uid, version)) return false;
      // Confirmed subscription snapshots are the sole UI source.
      return true;
    } catch (error) {
      if (!stillOwnsPrivateData(uid, version)) return false;
      console.error('Unable to save wishlist.', error);
      showToast('Unable to update wishlist', 'Your wishlist was not changed. Please try again.', 'error');
      return false;
    }
  };

  // Cart operations
  const addToCart = async (
    product: Product,
    selectedColor: string,
    selectedSize: SizeOption,
    quantity: number = 1,
    isCustomTailored: boolean = false,
    customMeasurements?: CustomMeasurements,
    giftPackaging: boolean = false,
    giftNote?: string
  ): Promise<boolean> => {
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 25) { showToast('Check quantity', 'Choose between 1 and 25 per cart line.', 'error'); return false; }
    if (!canChangePrivateData(() => shoppingActionsRef.current.addToCart(product, selectedColor, selectedSize, quantity, isCustomTailored, customMeasurements, giftPackaging, giftNote))) return false;
    const currentProduct = products.find((item) => item.id === product.id);
    if (catalogStatus !== 'ready' || !currentProduct) {
      showToast('Product unavailable', 'Please refresh the catalog and try again.', 'error'); return false;
    }
    product = currentProduct;
    const newItem: CartItem = {
      cartItemId: `cart-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      product,
      selectedColor,
      selectedSize,
      quantity: Math.max(1, Math.floor(quantity)),
      isCustomTailored,
      customMeasurements: isCustomTailored ? (customMeasurements || customer.savedMeasurements) : undefined,
      tailoringFeeINR: isCustomTailored ? product.customStitchingFeeINR : 0,
      giftPackaging,
      giftNote
    };
    const lineKey = cartLineKey(newItem);
    const currentCart = normalizeCartItems(cart);
    const alreadyInCart = () => showToast('Already in Cart', 'This item is already in your shopping cart.', 'info', { label: 'View Cart', onClick: () => setIsCartDrawerOpen(true) });
    if (currentCart.some((item) => cartLineKey(item) === lineKey)) {
      alreadyInCart();
      return false;
    }
    if (pendingCartLineKeysRef.current.has(lineKey)) {
      showToast('Adding to Cart', 'Please wait while this item is saved.', 'info');
      return false;
    }

    const issue = cartCatalogIssue([newItem, ...currentCart], products);
    if (issue) { showToast('Check your cart', issue, 'error'); return false; }
    const operationUid = firebaseUserId;
    pendingCartLineKeysRef.current.add(lineKey);
    try {
      let inserted = false;
      const saved = await commitCart((items) => {
        inserted = false; // Firestore can retry this callback after a competing tab.
        if (items.some((item) => cartLineKey(item) === lineKey)) return items;
        const next = [newItem, ...items];
        const issue = cartCatalogIssue(next, products);
        if (issue) throw new Error(issue);
        inserted = true;
        return next;
      });
      if (saved && !inserted) { alreadyInCart(); return false; }
      if (saved) {
        showToast('Added to Shopping Cart', `${product.title}${selectedSize ? ` (${selectedSize})` : ""} is now in your cart.`);
        setIsCartDrawerOpen(true);
      }
      return saved;
    } finally {
      if (activePrivateUidRef.current === operationUid) pendingCartLineKeysRef.current.delete(lineKey);
    }
  };

  const updateCartQuantity = async (cartItemId: string, quantity: number): Promise<boolean> => {
    if (!Number.isInteger(quantity) || quantity > 25) return false;
    if (!canChangePrivateData(() => shoppingActionsRef.current.updateCartQuantity(cartItemId, quantity))) return false;
    if (quantity <= 0) return removeFromCart(cartItemId);
    const currentCart = normalizeCartItems(cart);
    if (!currentCart.some((item) => item.cartItemId === cartItemId)) return false;
    if (quantity > currentCart.find(item => item.cartItemId === cartItemId)!.quantity && catalogStatus !== 'ready') { showToast('Catalog unavailable', 'Retry before increasing quantity.', 'error'); return false; }
    const updated = currentCart.map((item) => item.cartItemId === cartItemId ? { ...item, quantity: Math.max(1, Math.floor(quantity)) } : item);
    const issue = cartCatalogIssue(updated, products);
    const previous = currentCart.find((item) => item.cartItemId === cartItemId)!;
    if (quantity > previous.quantity && issue) { showToast('Check quantity', issue, 'error'); return false; }
    return commitCart((items) => {
      const next = items.map((item) => item.cartItemId === cartItemId ? { ...item, quantity: Math.max(1, Math.floor(quantity)) } : item);
      const prior = items.find((item) => item.cartItemId === cartItemId);
      const issue = cartCatalogIssue(next, products);
      if (prior && quantity > prior.quantity && issue) throw new Error(issue);
      return next;
    });
  };

  const adjustCartQuantity = async (cartItemId: string, delta: number): Promise<boolean> => {
    if (!Number.isInteger(delta) || Math.abs(delta) !== 1) return false;
    if (!canChangePrivateData(() => shoppingActionsRef.current.adjustCartQuantity(cartItemId, delta))) return false;
    return commitCart(items => {
      const current = items.find(item => item.cartItemId === cartItemId);
      if (!current) return items;
      const quantity = current.quantity + delta;
      if (quantity < 1) return items; // Removal is always an explicit action.
      const next = refreshCartProducts(items, products).map(item => item.cartItemId === cartItemId ? { ...item, quantity } : item);
      const issue = catalogStatus !== 'ready' ? 'The catalog is unavailable. Retry before increasing quantity.' : cartCatalogIssue(next, products);
      if (delta > 0 && issue) throw new Error(issue);
      return next;
    });
  };

  const removeFromCart = async (cartItemId: string): Promise<boolean> => {
    if (!canChangePrivateData(() => shoppingActionsRef.current.removeFromCart(cartItemId))) return false;
    const currentCart = normalizeCartItems(cart);
    if (!currentCart.some((item) => item.cartItemId === cartItemId)) return false;
    const removed = await commitCart((items) => items.filter((item) => item.cartItemId !== cartItemId));
    if (removed) showToast('Item Removed', 'Product removed from shopping cart.', 'info');
    return removed;
  };

  const clearCart = async (): Promise<boolean> => {
    if (!canChangePrivateData(() => shoppingActionsRef.current.clearCart())) return false;
    if (!cart.length) {
      setAppliedCoupon(null);
      return true;
    }
    const cleared = await commitCart(() => []);
    if (cleared) setAppliedCoupon(null);
    return cleared;
  };

  // Wishlist
  const toggleWishlist = async (productId: string): Promise<boolean> => {
    if (!canChangePrivateData(() => shoppingActionsRef.current.toggleWishlist(productId))) return false;
    if (pendingWishlistProductIdsRef.current.has(productId)) return false;
    const product = products.find((item) => item.id === productId);
    if (!product && !savedWishlistIds.includes(productId)) {
      showToast('Unavailable product', 'This item is no longer available to save.', 'error');
      return false;
    }
    const currentWishlist = normalizeWishlistProductIds(savedWishlistIds);
    const isSaved = currentWishlist.includes(productId);
    const operationUid = firebaseUserId;
    pendingWishlistProductIdsRef.current.add(productId);
    try {
      const saved = await commitWishlist((ids) => isSaved ? ids.filter((id) => id !== productId) : [...ids, productId]);
      if (saved) showToast(isSaved ? 'Removed from Wishlist' : 'Saved to Wishlist', isSaved ? `${product?.title || 'Saved item'} removed.` : `${product?.title || 'Saved item'} added to your wishlist.`, isSaved ? 'info' : 'success');
      return saved;
    } finally {
      if (activePrivateUidRef.current === operationUid) pendingWishlistProductIdsRef.current.delete(productId);
    }
  };

  const isInWishlist = (productId: string) => normalizeWishlistProductIds(wishlist).includes(productId);

  const buyNow = async (
    product: Product,
    selectedColor: string,
    selectedSize: SizeOption,
    quantity: number = 1,
    isCustomTailored: boolean = false,
    customMeasurements?: CustomMeasurements,
    giftPackaging: boolean = false,
    giftNote?: string
  ): Promise<boolean> => {
    if (!canChangePrivateData(() => shoppingActionsRef.current.buyNow(product, selectedColor, selectedSize, quantity, isCustomTailored, customMeasurements, giftPackaging, giftNote))) return false;
    const alreadyAdded = cart.some((item) => cartLineKey(item) === cartLineKey({ product, selectedColor, selectedSize, isCustomTailored }));
    if (alreadyAdded) {
      if (cartIssue) { showToast('Cart needs attention', cartIssue, 'error'); return false; }
      setIsCartDrawerOpen(false); navigate('checkout'); return true;
    }
    const added = await addToCart(product, selectedColor, selectedSize, quantity, isCustomTailored, customMeasurements, giftPackaging, giftNote);
    if (!added) return false;
    setIsCartDrawerOpen(false);
    navigate('checkout');
    return true;
  };

  // All displayed totals use the same configuration-driven calculation as checkout.
  const checkoutTotals = calculateCheckoutTotals(cart, appliedCoupon, cms.checkoutCharges);
  const cartSubtotalINR = checkoutTotals.subtotalINR;
  const cartTailoringTotalINR = checkoutTotals.tailoringTotalINR;
  const cartDiscountINR = checkoutTotals.couponDiscountINR;
  const cartCharges = checkoutTotals.charges;
  const legacyCharges = legacyChargeAmounts(cartCharges);
  const cartTaxINR = legacyCharges.taxGstINR;
  const cartShippingINR = legacyCharges.shippingCostINR;
  const cartTotalINR = checkoutTotals.totalINR;

  // Coupon handling
  const applyCoupon = (code: string): boolean => {
    const formatted = code.trim().toUpperCase();
    const found = coupons.find((c) => c.code.toUpperCase() === formatted && c.isActive);
    if (!found) {
      showToast('Invalid Coupon', 'The promo code entered does not exist or has expired.', 'error');
      return false;
    }
    if (cartSubtotalINR < found.minCartValueINR) {
      showToast(
        'Minimum Order Not Met',
        `This coupon requires a minimum cart value of ₹${found.minCartValueINR.toLocaleString('en-IN')}`,
        'error'
      );
      return false;
    }
    setAppliedCoupon(found);
    showToast('Coupon Applied!', `Promo code ${found.code} successfully applied.`);
    return true;
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
    showToast('Coupon Removed', 'Promo code removed from your order.', 'info');
  };

  // Checkout returns a result, not an assumption that a resolved promise means paid.
  const paymentInFlight = useRef<Promise<PaymentOutcome> | null>(null);
  const createOrder = (shippingAddress: ShippingAddress, _shippingMethod: ShippingMethod, _paymentMethod: PaymentMethod, onProgress?: PaymentProgress): Promise<PaymentOutcome> => {
    if (paymentInFlight.current) return paymentInFlight.current;
    const operation = (async (): Promise<PaymentOutcome> => {
      let prepared: CheckoutResponse | undefined;
      try {
        if (!firebaseUserId || !cart.length) throw new Error('Sign in and add products before paying.');
        if (!['cod', 'razorpay'].includes(_paymentMethod)) throw new Error('Select a valid payment method.');
        const uid = firebaseUserId;
        onProgress?.('preparing');
        const request = await prepareCartCheckout(uid, checkoutBusinessRequest(cart, shippingAddress, appliedCoupon?.code || null), cartGeneration, authSession?.isAdmin ? [] : orders);
        if (_paymentMethod === 'cod') {
          const result = await createCodOrder(request, moneyPaise(cartTotalINR));
          if (activePrivateUidRef.current !== uid) throw new Error('Sign in to the account that placed this order.');
          const order = result.order;
          if (!order || order.paymentMethod !== 'cod' || order.paymentProvider !== 'cod' || order.codOrderVersion !== 1 || order.paymentStatus !== 'Pending' || order.razorpayOrderId || order.razorpayPaymentId) throw new Error('COD order could not be confirmed. Check My Orders before retrying.');
          setOrders(prev => [preferPaymentOrder(prev.find(item => item.id === order.id), order), ...prev.filter(item => item.id !== order.id)]);
          setSelectedTrackingOrderId(order.id); setLastPlacedOrder(order);
          return { kind: 'cod-placed', order };
        }
        prepared = await paymentApi<CheckoutResponse>('create-order', request);
        const preparedOrder = prepared.order;
        if (activePrivateUidRef.current !== uid) throw new Error('Sign in to the account that started this payment.');
        setOrders(prev => [preferPaymentOrder(prev.find(order => order.id === preparedOrder.id), preparedOrder), ...prev.filter(order => order.id !== preparedOrder.id)]);
        setSelectedTrackingOrderId(preparedOrder.id);
        const pricesChanged = moneyPaise(cartTotalINR) !== preparedOrder.amountPaise || cart.some(line => {
          const saved = preparedOrder.items.find(item => item.product.id === line.product.id && item.selectedColor === line.selectedColor && item.selectedSize === line.selectedSize && item.isCustomTailored === line.isCustomTailored);
          return !saved || moneyPaise(saved.product.priceINR) !== moneyPaise(line.product.priceINR) || moneyPaise(saved.tailoringFeeINR) !== moneyPaise(line.tailoringFeeINR);
        });
        if (pricesChanged && !window.confirm(`Checkout prices have changed. The server-confirmed total is INR ${formatProductMoney(preparedOrder.totalINR)}. Review this updated total and select OK to continue to payment, or Cancel to review the saved order. The same payment attempt will be retained.`)) {
          return { kind: 'error', order: preparedOrder, message: 'Prices changed. Review the updated prices and total in this saved order before paying. No payment was opened.' };
        }
        const outcome = await openPayment(prepared, onProgress);
        if (activePrivateUidRef.current !== uid) throw new Error('Sign in to the account that started this payment.');
        // Dismissal/error carries a stale pre-Checkout snapshot. Preserve listener data.
        if (outcome.kind === 'dismissed' || outcome.kind === 'error') return outcome;
        const newOrder = outcome.order;
        setOrders(prev => [preferPaymentOrder(prev.find(order => order.id === newOrder.id), newOrder), ...prev.filter(order => order.id !== newOrder.id)]);
        setLastPlacedOrder(newOrder);
        // Trusted backend capture performs purchased-only Cart cleanup.
        // Never clear the current Cart or forget its stable payment intent here:
        // a retry of unchanged checkout details must reuse the existing order.
        return outcome;
      } catch (e) {
        return { kind: 'error', order: activePrivateUidRef.current === firebaseUserId ? prepared?.order : undefined,
          message: e instanceof Error ? e.message : 'Payment could not be confirmed. Check your order before retrying.' };
      }
    })();
    paymentInFlight.current = operation;
    void operation.finally(() => { if (paymentInFlight.current === operation) paymentInFlight.current = null; }).catch(() => undefined);
    return operation;
  };

  const cancelOrder = async (orderId: string, reason: string) => {
    const uid = firebaseUserId; const version = privateLoadVersionRef.current;
    if (!uid || activePrivateUidRef.current !== uid) throw new Error('Please sign in to request cancellation.');
    const result = await cancellationApi('request', orderId, reason);
    if (!stillOwnsPrivateData(uid, version)) return;
    if (result.order) setOrders(current => current.map(order => order.id === result.order!.id ? preferPaymentOrder(order, result.order!) : order));
    showToast('Cancellation requested', 'The store must approve your request. No refund has been initiated.', 'info');
  };

  // Customer Profile & Measurements
  const updateCustomerMeasurements = async (measurements: CustomMeasurements) => {
    const uid = firebaseUserId;
    if (!uid || activePrivateUidRef.current !== uid) throw new Error('Sign in before saving your measurements.');
    await commerceRepository.saveProfile(uid, { ...customer, savedMeasurements: measurements });
    if (activePrivateUidRef.current !== uid) return;
    setCustomer(prev => ({ ...prev, savedMeasurements: measurements }));
    showToast('Measurements Saved', 'Your custom measurements are now ready for checkout.');
  };

  const currentOrder = requestedOrder(orders, selectedTrackingOrderId, lastPlacedOrder);

  const updateCustomerProfile = async (profile: Partial<CustomerProfile>) => {
    const uid = firebaseUserId;
    if (!uid || activePrivateUidRef.current !== uid) throw new Error('Sign in before saving your profile.');
    await commerceRepository.saveProfile(uid, { ...customer, ...profile });
    if (activePrivateUidRef.current !== uid) return;
    setCustomer(prev => ({ ...prev, ...profile }));
    showToast('Profile Updated', 'Account details have been saved.');
  };

  const saveAddresses = async (savedAddresses: ShippingAddress[]) => {
    const next = { ...customer, savedAddresses };
    await commerceRepository.saveProfile(firebaseUserId, next);
    setCustomer(next);
  };
  const addSavedAddress = async (address: ShippingAddress) => {
    await saveAddresses([...customer.savedAddresses, { ...address, id: crypto.randomUUID(), isDefault: customer.savedAddresses.length === 0 || Boolean(address.isDefault) }]);
    showToast('Address Saved', 'New delivery destination added to your address book.');
  };
  const updateSavedAddress = async (addressId: string, address: ShippingAddress) => {
    const legacyIndex = addressId.startsWith('legacy-') ? Number(addressId.slice(7)) : -1;
    const matches = (item: ShippingAddress, index: number) => item.id === addressId || index === legacyIndex;
    const wasDefault = customer.savedAddresses.find(matches)?.isDefault;
    const savedAddresses = customer.savedAddresses.map((item, index) => ({ ...item, ...(matches(item, index) ? { ...address, id: item.id || crypto.randomUUID(), isDefault: Boolean(address.isDefault || wasDefault) } : {}), isDefault: address.isDefault && !matches(item, index) ? false : item.isDefault }));
    await saveAddresses(savedAddresses);
    showToast('Address Updated', 'Your delivery address has been saved.');
  };
  const deleteSavedAddress = async (addressId: string) => {
    const legacyIndex = addressId.startsWith('legacy-') ? Number(addressId.slice(7)) : -1;
    const matches = (item: ShippingAddress, index: number) => item.id === addressId || index === legacyIndex;
    const removed = customer.savedAddresses.find(matches);
    let savedAddresses = customer.savedAddresses.filter((item, index) => !matches(item, index));
    if (removed?.isDefault && savedAddresses.length) savedAddresses = savedAddresses.map((item, index) => ({ ...item, isDefault: index === 0 }));
    await saveAddresses(savedAddresses);
    showToast('Address Deleted', 'The selected delivery address was removed.');
  };

  // Admin actions
  const updateOrderStatus = async (orderId: string, status: OrderStatus, trackingNumber?: string) => {
    if (!authSession?.isAdmin) {
      throw new Error('Only an authorized Firebase admin can update fulfilment status.');
    }
    const order = orders.find((item) => item.id === orderId);
    if (!order) throw new Error('Order could not be found. Refresh the admin dashboard and try again.');
    const updated = await commerceRepository.updateOrderStatus(order, status, trackingNumber);
    setOrders((current) => current.map((item) => item.id === updated.id ? updated : item));
  };

  const addProduct = (product: Product) => {
    if (!authSession?.isAdmin) {
      showToast('Admin Access Required', 'Only an authorized Firebase admin can publish products.', 'error');
      return;
    }
    setProducts((prev) => [product, ...prev]);
    void commerceRepository.saveProduct(product).catch((error) => {
      console.warn(error);
      showToast('Cloud Save Pending', 'Product is visible locally but requires an authenticated Firebase admin to publish.', 'error');
    });
    showToast('Product Created', `Added ${product.title} to boutique catalog.`);
  };

  const updateProduct = (product: Product) => {
    if (!authSession?.isAdmin) {
      showToast('Admin Access Required', 'Only an authorized Firebase admin can change catalog data.', 'error');
      return;
    }
    setProducts((prev) => prev.map((p) => (p.id === product.id ? product : p)));
    void commerceRepository.saveProduct(product).catch((error) => console.warn(error));
    showToast('Product Updated', `Saved modifications to ${product.title}.`);
  };

  const deleteProduct = (productId: string) => {
    if (!authSession?.isAdmin) {
      showToast('Admin Access Required', 'Only an authorized Firebase admin can remove products.', 'error');
      return;
    }
    setProducts((prev) => prev.filter((p) => p.id !== productId));
    void commerceRepository.deleteProduct(productId).catch((error) => console.warn(error));
    showToast('Product Removed', 'Item removed from boutique catalog.', 'info');
  };

  const addCoupon = (coupon: Coupon) => {
    if (!authSession?.isAdmin) {
      showToast('Admin Access Required', 'Only an authorized Firebase admin can manage coupons.', 'error');
      return;
    }
    setCoupons((prev) => [coupon, ...prev]);
    void commerceRepository.saveCoupon(coupon).catch((error) => {
      console.warn(error);
      showToast('Coupon Save Failed', 'The coupon could not be published to Firebase.', 'error');
    });
    showToast('Coupon Created', `Created promo code ${coupon.code}`);
  };

  const deleteCoupon = (couponCode: string) => {
    if (!authSession?.isAdmin) {
      showToast('Admin Access Required', 'Only an authorized Firebase admin can manage coupons.', 'error');
      return;
    }
    setCoupons((prev) => prev.filter((c) => c.code !== couponCode));
    void commerceRepository.deleteCoupon(couponCode).catch((error) => {
      console.warn(error);
      showToast('Coupon Delete Failed', 'The coupon could not be removed from Firebase.', 'error');
    });
    showToast('Coupon Deleted', `Promo code ${couponCode} removed.`, 'info');
  };

  const loadProductReviews = (productId: string) => commerceRepository.loadProductReviews(productId);

  const submitReview = async (productId: string, review: ReviewItem) => {
    if (!authSession?.uid) {
      requireAuth('product-detail');
      throw new Error('Please sign in to submit a review.');
    }
    const pendingReview = { ...review, verifiedBuyer: false };
    await commerceRepository.saveReview(authSession.uid, productId, pendingReview);
    setProducts((previous) => previous.map((product) => product.id === productId ? {
      ...product,
      reviews: [pendingReview, ...(product.reviews || [])],
      reviewCount: product.reviewCount + 1
    } : product));
    showToast('Review Submitted', 'Thank you. Your review has been received for moderation.');
  };

  shoppingActionsRef.current = { addToCart, buyNow, toggleWishlist, updateCartQuantity, adjustCartQuantity, removeFromCart, clearCart };

  // Navigation router
  const navigate = (view: AppView, productId?: string, trackingOrderId?: string) => {
    if (view === 'sale') setSaleSlug(productId || null);
    if (productId) setSelectedProductId(productId);
    if (trackingOrderId) setSelectedTrackingOrderId(trackingOrderId);
    const nextPath = pathForView(view, productId, trackingOrderId);
    if (window.location.pathname !== nextPath) window.history.pushState({}, '', nextPath);
    setActiveView(view);
  };

  const navigateFromUrl = () => {
    const [first, second] = window.location.pathname.replace(/^\/+|\/+$/g, '').split('/');
    const paths: Record<string, AppView> = {
      '': 'home', shop: 'shop', cart: 'cart', wishlist: 'wishlist', checkout: 'checkout', account: 'account', admin: 'admin', about: 'about',
      tailoring: 'tailoring-guide', contact: 'contact', login: 'login', register: 'register', 'forgot-password': 'forgot-password',
      shipping: 'shipping-policy', returns: 'returns-policy', cancellation: 'cancellation-policy', privacy: 'privacy-policy', terms: 'terms-policy', cookies: 'cookie-policy', '404': 'not-found'
    };
    if (first === 'product' && second) { setSelectedProductId(decodeURIComponent(second)); setActiveView('product-detail'); return; }
    if (first === 'sale') { setSaleSlug(second ? (/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(second) && second.length <= 80 ? second : '__unavailable__') : null); setActiveView('sale'); return; }
    if (first === 'order-confirmation' && second) { setSelectedTrackingOrderId(decodeURIComponent(second)); setActiveView('order-confirmation'); return; }
    if (first === 'orders' && second) { setSelectedTrackingOrderId(decodeURIComponent(second)); setActiveView('order-tracking'); return; }
    if (first === 'collections' && second) {
      const category = categoryFromSlug(second, categoriesRef.current);
      if (category) { setFilters((current) => ({ ...current, category, searchQuery: '' })); setActiveView('shop'); return; }
    }
    setActiveView(paths[first] || 'not-found');
  };

  const resetFilters = () => {
    setFilters(initialFilterState);
    if (activeView === 'shop' && window.location.pathname.startsWith('/collections/')) window.history.replaceState({}, '', '/shop');
  };

  return (
    <StoreContext.Provider
      value={{
        saleCampaigns, saleSlug,
        authStatus,
        isCustomerDataReady: privateDataReady,
        privateDataError,
        authSession,
        products,
        categories, categoryStatus,
        catalogStatus,
        cartIssue,
        cart,
        wishlist,
        wishlistProducts,
        wishlistStatus,
        wishlistUnavailableCount,
        wishlistMissingCount,
        orders,
        coupons,
        customer,
        cms,
        cmsStatus,
        activeView,
        currentView: activeView,
        selectedProductId,
        selectedTrackingOrderId,
        lastPlacedOrder,
        currentOrder,
        filters,
        quickViewProduct,
        isSizeGuideOpen,
        isCartDrawerOpen,
        isWishlistDrawerOpen,
        appliedCoupon,
        toasts,
        navigate,
        navigateFromUrl,
        refreshCms,
        setQuickViewProduct,
        setIsSizeGuideOpen,
        setIsCartDrawerOpen,
        setIsWishlistDrawerOpen,
        addToCart,
        buyNow,
        updateCartQuantity,
        adjustCartQuantity,
        removeFromCart,
        clearCart,
        toggleWishlist,
        isInWishlist,
        formatPrice,
        convertPrice,
        applyCoupon,
        removeCoupon,
        cartSubtotalINR,
        cartTailoringTotalINR,
        cartDiscountINR,
        cartTaxINR,
        cartShippingINR,
        cartCharges,
        cartTotalINR,
        createOrder,
        cancelOrder,
        updateCustomerMeasurements,
        saveMeasurements: updateCustomerMeasurements,
        updateCustomerProfile,
        addSavedAddress,
        updateSavedAddress,
        deleteSavedAddress,
        updateOrderStatus,
        addProduct,
        updateProduct,
        deleteProduct,
        addCoupon,
        deleteCoupon,
        loadProductReviews,
        submitReview,
        setFilters,
        resetFilters,
        showToast,
        removeToast,
        requireAuth,
        completeAuthentication,
        login,
        register,
        requestPasswordReset: resetPassword,
        logout
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export const useStore = () => {
  const context = useContext(StoreContext);
  if (!context) {
    throw new Error('useStore must be used within a StoreProvider');
  }
  return context;
};
