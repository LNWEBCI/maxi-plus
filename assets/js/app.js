// assets/js/app.js - Application React Frontend Ultra-Animée & Moderne pour MAXI PLUS SARL
const { useState, useEffect, useMemo, useRef } = React;

const formatFCFA = (amount) => {
  if (amount === undefined || amount === null) return '0 FCFA';
  return new Intl.NumberFormat('fr-FR').format(amount) + ' FCFA';
};

function App() {
  const isPiecesPage = window.MAXI_PAGE === 'pieces' || window.location.pathname.toLowerCase().includes('pieces');
  const isSalePage = window.MAXI_PAGE === 'sale' || window.location.pathname.toLowerCase().includes('engins-en-vente');

  const [siteData, setSiteData] = useState(window.INITIAL_SITE_DATA || {});
  const [currentPage, setCurrentPage] = useState(isPiecesPage ? 'products' : (isSalePage ? 'sale' : 'home')); // 'home', 'services', 'rental', 'sale', 'products', 'contact'
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [machines, setMachines] = useState([]);
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);

  // Lire les paramètres initiaux (?category=...&search=...) sur la page Nos pièces
  useEffect(() => {
    if (isPiecesPage) {
      const params = new URLSearchParams(window.location.search);
      const cat = params.get('category');
      const search = params.get('search');
      if (cat) setSelectedCategory(cat);
      if (search) setSearchQuery(search);
    }
  }, [isPiecesPage]);

  // Écouter le hash de l'URL pour scroller / naviguer proprement
  useEffect(() => {
    if (isPiecesPage || isSalePage) return;

    const handleHashChange = () => {
      const hash = window.location.hash.replace('#', '').trim();
      if (hash === 'catalogue-pieces' || hash === 'pieces') {
        window.location.href = 'pieces.html';
        return;
      }
      if (hash === 'engins-en-vente' || hash === 'vente') {
        window.location.href = 'engins-en-vente.html';
        return;
      }
      if (['services', 'engins-location', 'location', 'contact'].includes(hash)) {
        if (hash === 'services') setCurrentPage('services');
        else if (hash === 'engins-location' || hash === 'location') setCurrentPage('rental');
        else if (hash === 'contact') setCurrentPage('contact');

        const targetId = hash === 'location' ? 'engins-location' : hash;
        setTimeout(() => {
          document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth' });
        }, 120);
      } else if (!hash || hash === 'accueil' || hash === 'home') {
        setCurrentPage('home');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    };

    handleHashChange();
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, [isPiecesPage, isSalePage]);

  const navigateTo = (page) => {
    if (page === 'products') {
      if (!isPiecesPage) {
        window.location.href = 'pieces.html';
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
      return;
    }

    if (page === 'sale') {
      if (!isSalePage) {
        window.location.href = 'engins-en-vente.html';
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
      return;
    }

    if (isPiecesPage || isSalePage) {
      if (page === 'home') window.location.href = 'index.html';
      else if (page === 'services') window.location.href = 'index.html#services';
      else if (page === 'rental') window.location.href = 'index.html#location';
      else if (page === 'contact') window.location.href = 'index.html#contact';
      return;
    }

    setCurrentPage(page);
    if (page === 'home') {
      window.location.hash = '';
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (page === 'services') {
      window.location.hash = 'services';
      document.getElementById('services')?.scrollIntoView({ behavior: 'smooth' });
    } else if (page === 'rental') {
      window.location.hash = 'location';
      document.getElementById('engins-location')?.scrollIntoView({ behavior: 'smooth' });
    } else if (page === 'contact') {
      window.location.hash = 'contact';
      document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // Filtres, recherche et pagination (20 pièces par page)
  const ITEMS_PER_PAGE = 20;
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentCatalogPage, setCurrentCatalogPage] = useState(1);
  const [selectedMachineType, setSelectedMachineType] = useState('all');
  const [selectedSaleType, setSelectedSaleType] = useState('all');
  const [saleSearchQuery, setSaleSearchQuery] = useState('');

  // Gestion du panier (Cart) persisté entre index.html et pieces.html
  const [cart, setCart] = useState(() => {
    try {
      const saved = localStorage.getItem('MAXI_PLUS_CART_V1');
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem('MAXI_PLUS_CART_V1', JSON.stringify(cart));
    } catch (e) { }
  }, [cart]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState(null);
  const [cartBump, setCartBump] = useState(false);

  // Modals interactifs
  const [bookingMachine, setBookingMachine] = useState(null);
  const [buyingMachine, setBuyingMachine] = useState(null);
  const [rentalDuration, setRentalDuration] = useState(1);
  const [rentalDurationUnit, setRentalDurationUnit] = useState('days'); // 'days' ou 'months'
  const [videoModalOpen, setVideoModalOpen] = useState(false);

  // Formulaire de commande client
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerCity, setCustomerCity] = useState('Abidjan');
  const [orderNotes, setOrderNotes] = useState('');
  const [isSubmittingOrder, setIsSubmittingOrder] = useState(false);

  // Menu mobile et état du scroll
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  // Détection du scroll pour fixer et animer la navbar
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 20) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Charger les données depuis l'API PHP
  useEffect(() => {
    fetchInitialData();
  }, []);

  const fetchInitialData = async () => {
    try {
      setLoading(true);

      const pRes = await fetch('api/products.php');
      const pData = await pRes.json();
      if (pData.success) {
        setProducts(pData.products || []);
        setCategories(pData.categories || []);
      }

      const mRes = await fetch('api/machines.php');
      const mData = await mRes.json();
      if (mData.success) {
        setMachines(mData.machines || []);
      }

      const bRes = await fetch('api/brands.php');
      const bData = await bRes.json();
      if (bData.success) {
        setBrands(bData.brands || []);
      }

      const sRes = await fetch('api/site_settings.php');
      const sData = await sRes.json();
      if (sData.success && sData.settings) {
        setSiteData(prev => ({
          ...prev,
          heroImage: sData.settings.hero_image?.image_url || prev.heroImage,
          heroThumb: sData.settings.hero_video_thumb?.image_url || prev.heroThumb,
          logoImage: sData.settings.logo_image?.image_url || prev.logoImage,
          servicePartsImage: sData.settings.service_parts_image?.image_url || prev.servicePartsImage,
          serviceRentalImage: sData.settings.service_rental_image?.image_url || prev.serviceRentalImage,
          mobileAppImage: sData.settings.mobile_app_image?.image_url || prev.mobileAppImage,
          ctaBannerImage: sData.settings.cta_banner_image?.image_url || prev.ctaBannerImage
        }));
      }
    } catch (err) {
      console.error('Erreur données API:', err);
    } finally {
      setLoading(false);
    }
  };

  // Filtrage des pièces
  const filteredProducts = useMemo(() => {
    return products.filter(p => {
      const matchCat = selectedCategory === 'all' || p.category_id == selectedCategory || p.category_name?.toLowerCase().includes(selectedCategory.toLowerCase());
      const query = searchQuery.toLowerCase().trim();
      const matchQuery = !query ||
        p.name.toLowerCase().includes(query) ||
        p.ref.toLowerCase().includes(query) ||
        p.brand?.toLowerCase().includes(query);
      return matchCat && matchQuery;
    });
  }, [products, selectedCategory, searchQuery]);

  // Réinitialiser la page à 1 lors d'un changement de filtre ou recherche
  useEffect(() => {
    setCurrentCatalogPage(1);
  }, [selectedCategory, searchQuery]);

  const totalCatalogPages = Math.max(1, Math.ceil(filteredProducts.length / ITEMS_PER_PAGE));
  const safeCatalogPage = Math.min(currentCatalogPage, totalCatalogPages);
  const paginatedProducts = useMemo(() => {
    const start = (safeCatalogPage - 1) * ITEMS_PER_PAGE;
    return filteredProducts.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredProducts, safeCatalogPage]);

  const goToCatalogPage = (pageNum) => {
    const clamped = Math.max(1, Math.min(pageNum, totalCatalogPages));
    setCurrentCatalogPage(clamped);
    document.getElementById('catalogue-pieces')?.scrollIntoView({ behavior: 'smooth' });
  };

  // Liste des marques actives pour la page d'accueil (avec répétition fluide pour le défilement infini)
  const activeBrands = useMemo(() => {
    const fallback = [
      { id: 1, name: 'SDLG', description: 'Pelles & Chargeuses', icon: '🚜', active: 1 },
      { id: 2, name: 'XCMG', description: 'Engins Lourds BTP', icon: '🏗️', active: 1 },
      { id: 3, name: 'LIUGONG', description: 'Chargeuses & Niveleuses', icon: '⚙️', active: 1 },
      { id: 4, name: 'SHANTUI', description: 'Bulldozers & Bouteurs', icon: '🚧', active: 1 },
      { id: 5, name: 'SANY', description: 'Grues & Terrassement', icon: '🛠️', active: 1 },
      { id: 6, name: 'CATERPILLAR', description: 'Moteurs & Pièces Cat', icon: '⚡', active: 1 }
    ];
    const source = brands.length > 0 ? brands.filter(b => b.active !== 0 && b.active !== false) : fallback;
    return source.length > 0 ? source : fallback;
  }, [brands]);

  const marqueeBrands = useMemo(() => {
    if (activeBrands.length === 0) return [];
    let half = [...activeBrands];
    while (half.length < 12) {
      half = [...half, ...activeBrands];
    }
    return [...half, ...half];
  }, [activeBrands]);

  // Filtrage des engins en location
  const filteredMachines = useMemo(() => {
    return machines.filter(m => {
      if (m.for_rent === 0 || m.for_rent === false) return false;
      if (selectedMachineType === 'all') return true;
      return m.type.toLowerCase().includes(selectedMachineType.toLowerCase());
    });
  }, [machines, selectedMachineType]);

  // Filtrage des engins en vente (y compris ceux activés depuis la location)
  const saleMachines = useMemo(() => {
    return machines.filter(m => {
      const isForSale = m.for_sale === 1 || m.for_sale === true;
      if (!isForSale) return false;
      const matchType = selectedSaleType === 'all' || m.type?.toLowerCase().includes(selectedSaleType.toLowerCase());
      const q = saleSearchQuery.toLowerCase().trim();
      const matchQuery = !q ||
        m.name?.toLowerCase().includes(q) ||
        m.brand?.toLowerCase().includes(q) ||
        m.model?.toLowerCase().includes(q) ||
        m.type?.toLowerCase().includes(q);
      return matchType && matchQuery;
    });
  }, [machines, selectedSaleType, saleSearchQuery]);

  // Ajout au panier avec animation Bump
  const addToCart = (product) => {
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        return prev.map(item => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item);
      }
      return [...prev, { ...product, quantity: 1 }];
    });
    setCartBump(true);
    setTimeout(() => setCartBump(false), 500);
    setIsCartOpen(true);
  };

  const updateCartQuantity = (id, delta) => {
    setCart(prev => prev.map(item => {
      if (item.id === id) {
        const newQty = item.quantity + delta;
        return newQty > 0 ? { ...item, quantity: newQty } : null;
      }
      return item;
    }).filter(Boolean));
  };

  const cartTotal = useMemo(() => {
    return cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  }, [cart]);

  const WHATSAPP_PHONE = '2250709365023';
  const WHATSAPP_DISPLAY = '+225 07 09 36 50 23';

  // Simulateur interactif express de devis (Page d'accueil)
  const [simType, setSimType] = useState('rental'); // 'rental' ou 'parts'
  const [simMachineId, setSimMachineId] = useState(1);
  const [simDuration, setSimDuration] = useState(3);
  const [simDurationUnit, setSimDurationUnit] = useState('days');

  // Passer commande avec envoi WhatsApp automatique au +225 07 09 36 50 23
  const handleCheckout = async (e) => {
    e.preventDefault();
    if (!customerName || !customerPhone) {
      alert('Veuillez renseigner votre nom et votre numéro de téléphone.');
      return;
    }

    try {
      setIsSubmittingOrder(true);
      const res = await fetch('api/orders.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer_name: customerName,
          customer_phone: customerPhone,
          customer_email: customerEmail,
          customer_city: customerCity,
          type: 'Vente Pièces',
          items: cart.map(item => ({
            id: item.id,
            name: item.name,
            ref: item.ref,
            price: item.price,
            quantity: item.quantity,
            total: item.price * item.quantity
          })),
          total_amount: cartTotal,
          notes: orderNotes
        })
      });

      const data = await res.json();
      if (data.success) {
        const orderRef = data.order_ref;
        const itemsList = cart.map(item => `• ${item.quantity}x ${item.name} (${item.ref}) : ${formatFCFA(item.price * item.quantity)}`).join('\n');
        const waMsg = `🔔 *NOUVELLE COMMANDE PIÈCES DÉTACHÉES*\n🏢 *MAXI PLUS SARL - Abidjan*\n----------------------------------------\n📋 *Réf Commande :* ${orderRef}\n👤 *Client :* ${customerName}\n📞 *Téléphone :* ${customerPhone}\n📍 *Ville / Chantier :* ${customerCity}\n----------------------------------------\n📦 *Articles commandés :*\n${itemsList}\n----------------------------------------\n💰 *MONTANT TOTAL :* ${formatFCFA(cartTotal)}\n📝 *Instructions :* ${orderNotes || 'Aucune'}\n📅 *Date :* ${new Date().toLocaleDateString('fr-FR')} à ${new Date().toLocaleTimeString('fr-FR')}\n----------------------------------------\n✅ _Merci de confirmer la prise en charge et le délai de livraison._`;
        const waUrl = `https://api.whatsapp.com/send?phone=${WHATSAPP_PHONE}&text=${encodeURIComponent(waMsg)}`;

        // Tentative d'ouverture automatique de WhatsApp
        try {
          window.open(waUrl, '_blank');
        } catch (err) {
          console.log('Popup bloqué');
        }

        setOrderSuccess({
          ref: orderRef,
          total: cartTotal,
          phone: customerPhone,
          customerName: customerName,
          waUrl: waUrl,
          isRental: false
        });
        setCart([]);
        setIsCartOpen(false);
      } else {
        alert(data.error || 'Erreur lors de la commande');
      }
    } catch (err) {
      alert('Erreur réseau lors de la commande.');
    } finally {
      setIsSubmittingOrder(false);
    }
  };

  // Demande d'achat d'un engin en vente avec envoi WhatsApp automatique au +225 07 09 36 50 23
  const handleMachinePurchase = async (e) => {
    e.preventDefault();
    if (!customerName || !customerPhone) {
      alert('Veuillez renseigner votre nom et numéro de téléphone.');
      return;
    }

    const totalSale = parseInt(buyingMachine.sale_price) || 0;

    try {
      setIsSubmittingOrder(true);
      const res = await fetch('api/orders.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer_name: customerName,
          customer_phone: customerPhone,
          customer_email: customerEmail,
          customer_city: customerCity,
          type: 'Vente Engin',
          items: [{
            machine_id: buyingMachine.id,
            name: buyingMachine.name,
            type: buyingMachine.type,
            brand: buyingMachine.brand,
            quantity: 1,
            price: totalSale,
            total: totalSale
          }],
          total_amount: totalSale,
          notes: `Achat Engin: ${buyingMachine.name}. Ville: ${customerCity}. ${orderNotes}`
        })
      });

      const data = await res.json();
      if (data.success) {
        const orderRef = data.order_ref;
        const priceLabel = totalSale > 0 ? formatFCFA(totalSale) : 'Sur devis';
        const waMsg = `🚜 *DEMANDE D'ACHAT D'ENGIN BTP*\n🏢 *MAXI PLUS SARL - Abidjan*\n----------------------------------------\n📋 *Réf Dossier :* ${orderRef}\n👤 *Client :* ${customerName}\n📞 *Téléphone :* ${customerPhone}\n📍 *Ville / Chantier :* ${customerCity}\n----------------------------------------\n🚜 *Engin souhaité :* ${buyingMachine.name}\n🏷️ *Type / Marque :* ${buyingMachine.type} - ${buyingMachine.brand} ${buyingMachine.model || ''}\n----------------------------------------\n💰 *PRIX DE VENTE :* ${priceLabel}\n📝 *Instructions :* ${orderNotes || 'Demande de proforma et visite dépôt'}\n📅 *Date :* ${new Date().toLocaleDateString('fr-FR')} à ${new Date().toLocaleTimeString('fr-FR')}\n----------------------------------------\n✅ _Merci de me confirmer la disponibilité et les conditions d'acquisition._`;
        const waUrl = `https://api.whatsapp.com/send?phone=${WHATSAPP_PHONE}&text=${encodeURIComponent(waMsg)}`;

        try {
          window.open(waUrl, '_blank');
        } catch (err) {
          console.log('Popup bloqué');
        }

        setBuyingMachine(null);
        setOrderSuccess({
          ref: orderRef,
          total: totalSale,
          phone: customerPhone,
          customerName: customerName,
          waUrl: waUrl,
          isRental: false,
          isSale: true,
          machineName: buyingMachine.name
        });
      } else {
        alert(data.error || 'Erreur lors de la demande d\'achat');
      }
    } catch (err) {
      alert('Erreur réseau.');
    } finally {
      setIsSubmittingOrder(false);
    }
  };

  // Réserver un engin avec envoi WhatsApp automatique au +225 07 09 36 50 23
  const handleMachineBooking = async (e) => {
    e.preventDefault();
    if (!customerName || !customerPhone) {
      alert('Veuillez renseigner votre nom et numéro de téléphone.');
      return;
    }

    const durationNum = parseInt(rentalDuration) || 1;
    const rate = rentalDurationUnit === 'days' ? bookingMachine.price_day : bookingMachine.price_month;
    const totalEst = rate * durationNum;

    try {
      setIsSubmittingOrder(true);
      const res = await fetch('api/orders.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer_name: customerName,
          customer_phone: customerPhone,
          customer_email: customerEmail,
          customer_city: customerCity,
          type: 'Location Engin',
          items: [{
            machine_id: bookingMachine.id,
            name: bookingMachine.name,
            type: bookingMachine.type,
            brand: bookingMachine.brand,
            duration: `${durationNum} ${rentalDurationUnit === 'days' ? 'Jour(s)' : 'Mois'}`,
            rate: rate,
            total: totalEst
          }],
          total_amount: totalEst,
          notes: `Location: ${bookingMachine.name}. Chantier: ${customerCity}. ${orderNotes}`
        })
      });

      const data = await res.json();
      if (data.success) {
        const orderRef = data.order_ref;
        const waMsg = `🚜 *DEMANDE DE LOCATION D'ENGIN BTP*\n🏢 *MAXI PLUS SARL - Abidjan*\n----------------------------------------\n📋 *Réf Réservation :* ${orderRef}\n👤 *Client :* ${customerName}\n📞 *Téléphone :* ${customerPhone}\n📍 *Chantier / Ville :* ${customerCity}\n----------------------------------------\n🚜 *Engin souhaité :* ${bookingMachine.name}\n🏷️ *Type / Marque :* ${bookingMachine.type} - ${bookingMachine.brand} ${bookingMachine.model || ''}\n⏱️ *Durée de location :* ${durationNum} ${rentalDurationUnit === 'days' ? 'Jour(s)' : 'Mois'}\n💵 *Tarif unitaire :* ${formatFCFA(rate)} / ${rentalDurationUnit === 'days' ? 'jour' : 'mois'}\n----------------------------------------\n💰 *TOTAL ESTIMÉ :* ${formatFCFA(totalEst)}\n📝 *Précisions chantier :* ${orderNotes || 'Chantier ' + customerCity}\n📅 *Date :* ${new Date().toLocaleDateString('fr-FR')} à ${new Date().toLocaleTimeString('fr-FR')}\n----------------------------------------\n✅ _Merci de me confirmer la disponibilité de cet engin et les formalités contractuelles._`;
        const waUrl = `https://api.whatsapp.com/send?phone=${WHATSAPP_PHONE}&text=${encodeURIComponent(waMsg)}`;

        try {
          window.open(waUrl, '_blank');
        } catch (err) {
          console.log('Popup bloqué');
        }

        setBookingMachine(null);
        setOrderSuccess({
          ref: orderRef,
          total: totalEst,
          phone: customerPhone,
          customerName: customerName,
          waUrl: waUrl,
          isRental: true,
          machineName: bookingMachine.name
        });
      } else {
        alert(data.error || 'Erreur lors de la réservation');
      }
    } catch (err) {
      alert('Erreur réseau.');
    } finally {
      setIsSubmittingOrder(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 overflow-x-clip pb-16 sm:pb-0">

      {/* 1. TOP BAR & NAVIGATION FIXÉE (FOND VERT TRÈS PUR & PROFOND QUI TIRE SUR LE NOIR) */}
      <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${isScrolled
        ? 'navbar-scrolled'
        : 'navbar-fixed-dark'
        }`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className={`flex items-center justify-between transition-all duration-300 ${isScrolled ? 'h-16' : 'h-20'}`}>

            {/* Logo officiel MAXI PLUS - Sublime intégration sur fond sombre */}
            <a href="index.html" className="flex items-center gap-3.5 group">
              <div className="relative w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-white/95 p-1 border border-white/20 shadow-md flex items-center justify-center transition-all duration-300 group-hover:scale-105 group-hover:border-[#81B39D] group-hover:shadow-[0_0_20px_rgba(129,179,157,0.4)]">
                <img
                  src={siteData.logoImage}
                  alt="MAXI PLUS SARL"
                  className="w-full h-full object-contain filter drop-shadow-sm"
                  onError={(e) => { e.target.src = 'assets/images/logo.jpg'; }}
                />
              </div>
              <div className="flex flex-col">
                <div className="flex items-center gap-1.5">
                  <span className="font-black text-xl sm:text-2xl tracking-tight text-white font-display">MAXI PLUS</span>
                  <span className="text-[10px] bg-[#81B39D] text-[#011406] font-black px-2 py-0.5 rounded-full shadow-sm">SARL</span>
                </div>
                <span className="text-[9px] sm:text-[10px] font-extrabold text-[#81B39D] uppercase tracking-widest">
                  BTP & Maintenance d'engins
                </span>
              </div>
            </a>

            {/* Menu de navigation bureau : Uniquement les 5 éléments avec support multi-pages interactif */}
            <nav className="hidden lg:flex items-center gap-8">
              <button
                onClick={() => navigateTo('services')}
                className={`text-xs font-black transition-colors uppercase tracking-wider relative group py-2 ${currentPage === 'services' ? 'text-white' : 'text-slate-300 hover:text-white'
                  }`}
              >
                <span>Nos services</span>
                <span className={`absolute bottom-0 left-0 h-0.5 bg-[#81B39D] transition-all duration-300 ${currentPage === 'services' ? 'w-full' : 'w-0 group-hover:w-full'
                  }`}></span>
              </button>

              <a
                href="engins-en-vente.html"
                className={`text-xs font-black transition-colors uppercase tracking-wider relative group py-2 flex items-center gap-1.5 ${isSalePage || currentPage === 'sale' ? 'text-white' : 'text-slate-300 hover:text-white'
                  }`}
              >
                <span>Engins en vente</span>
                <span className="bg-amber-400/20 text-amber-300 text-[9px] font-black px-2 py-0.5 rounded-full border border-amber-400/40">Vente</span>
                <span className={`absolute bottom-0 left-0 h-0.5 bg-[#81B39D] transition-all duration-300 ${isSalePage || currentPage === 'sale' ? 'w-full' : 'w-0 group-hover:w-full'
                  }`}></span>
              </a>

              <a
                href="pieces.html"
                className={`text-xs font-black transition-colors uppercase tracking-wider relative group py-2 flex items-center gap-1.5 ${isPiecesPage || currentPage === 'products' ? 'text-white' : 'text-slate-300 hover:text-white'
                  }`}
              >
                <span>Nos pièces</span>
                <span className="bg-[#81B39D]/30 text-[#81B39D] text-[9px] font-black px-2 py-0.5 rounded-full border border-[#81B39D]/40">En stock</span>
                <span className={`absolute bottom-0 left-0 h-0.5 bg-[#81B39D] transition-all duration-300 ${isPiecesPage || currentPage === 'products' ? 'w-full' : 'w-0 group-hover:w-full'
                  }`}></span>
              </a>

              <button
                onClick={() => navigateTo('contact')}
                className={`text-xs font-black transition-colors uppercase tracking-wider relative group py-2 ${currentPage === 'contact' ? 'text-white' : 'text-slate-300 hover:text-white'
                  }`}
              >
                <span>Contact</span>
                <span className={`absolute bottom-0 left-0 h-0.5 bg-[#81B39D] transition-all duration-300 ${currentPage === 'contact' ? 'w-full' : 'w-0 group-hover:w-full'
                  }`}></span>
              </button>

              <a
                href={`https://wa.me/2250709365023?text=${encodeURIComponent('Bonjour MAXI PLUS SARL, je souhaite demander des informations / devis.')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-black text-[#011406] hover:bg-[#9cd4bc] transition-all uppercase tracking-wider flex items-center gap-1.5 bg-[#81B39D] px-4 py-2 rounded-full shadow-md"
              >
                <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" /></svg>
                <span>WhatsApp</span>
              </a>
            </nav>

            {/* Actions à droite */}
            <div className="flex items-center gap-3">

              {/* Bouton Panier interactif animé */}
              <button
                onClick={() => setIsCartOpen(true)}
                className={`relative p-3 rounded-2xl bg-white/10 hover:bg-[#81B39D]/20 text-white transition-all duration-300 border border-white/15 ${cartBump ? 'scale-125 bg-[#81B39D]/40' : ''}`}
                title="Consulter votre commande"
              >
                <svg className="w-5 h-5 text-[#81B39D]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                </svg>
                {cart.length > 0 && (
                  <span className="absolute -top-1 -right-1 bg-[#f59e0b] text-white text-[10px] font-black w-5 h-5 rounded-full flex items-center justify-center shadow-lg animate-bounce">
                    {cart.reduce((sum, item) => sum + item.quantity, 0)}
                  </span>
                )}
              </button>

              {/* Bouton Accès Dashboard Admin mis en valeur */}
              <a
                href="admin.html"
                className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-[#81B39D] hover:text-white text-xs font-black transition-all border border-[#81B39D]/30"
                title="Accéder au tableau de bord"
              >
                <svg className="w-3.5 h-3.5 text-[#81B39D]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
                <span>Dashboard</span>
              </a>

              {/* Hamburger Mobile */}
              <button
                onClick={() => setMobileNavOpen(!mobileNavOpen)}
                className="lg:hidden p-2.5 rounded-xl bg-white/10 text-white border border-white/15"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" /></svg>
              </button>

            </div>

          </div>
        </div>

        {/* Ligne lumineuse en bas de la navbar */}
        <div className="navbar-glow-line"></div>

        {/* Menu déroulant Mobile : Fond vert très sombre pur */}
        {mobileNavOpen && (
          <div className="lg:hidden bg-[#011406]/98 backdrop-blur-md border-b border-[#81B39D]/30 px-6 py-5 space-y-3.5 animate-fade-up">
            {(isPiecesPage || isSalePage) && (
              <a href="index.html" onClick={() => setMobileNavOpen(false)} className="block w-full text-left py-2 text-xs font-black text-[#81B39D] hover:text-white uppercase tracking-wider">← Accueil</a>
            )}
            <button onClick={() => { navigateTo('services'); setMobileNavOpen(false); }} className="block w-full text-left py-2 text-xs font-black text-slate-200 hover:text-white uppercase tracking-wider">Nos services</button>
            <a href="engins-en-vente.html" onClick={() => setMobileNavOpen(false)} className={`block w-full text-left py-2 text-xs font-black uppercase tracking-wider ${isSalePage ? 'text-[#81B39D]' : 'text-slate-200 hover:text-white'}`}>Engins en vente</a>
            <button onClick={() => { navigateTo('rental'); setMobileNavOpen(false); }} className="block w-full text-left py-2 text-xs font-black text-slate-200 hover:text-white uppercase tracking-wider">Location d'engins</button>
            <a href="pieces.html" onClick={() => setMobileNavOpen(false)} className={`block w-full text-left py-2 text-xs font-black uppercase tracking-wider ${isPiecesPage ? 'text-[#81B39D]' : 'text-slate-200 hover:text-white'}`}>Nos pièces</a>
            <button onClick={() => { navigateTo('contact'); setMobileNavOpen(false); }} className="block w-full text-left py-2 text-xs font-black text-slate-200 hover:text-white uppercase tracking-wider">Contact</button>
            <a
              href={`https://wa.me/2250709365023?text=${encodeURIComponent('Bonjour MAXI PLUS SARL, je souhaite demander des informations / devis.')}`}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMobileNavOpen(false)}
              className="block py-3 px-4 rounded-xl btn-primary-mint text-xs font-black text-center shadow-md"
            >
              WhatsApp (+225 07 09 36 50 23)
            </a>
            <a href="admin.html" className="block py-2.5 px-4 rounded-xl bg-white/10 text-[#81B39D] font-black text-xs text-center border border-[#81B39D]/30">
              Tableau de Bord Administrateur
            </a>
          </div>
        )}
      </header>

      {/* ==============================================================
          CONTENU DE LA PAGE D'ACCUEIL (SI !isPiecesPage && !isSalePage)
         ============================================================== */}
      {!isPiecesPage && !isSalePage && (
        <>
          {/* 2. HERO SECTION IMMERSIVE - FOND VERT SOMBRE PUR AVEC LE TRACTEUR EN TRANSPARENCE */}
          <section id="accueil" className="relative pt-24 sm:pt-28 pb-16 lg:pb-24 hero-fullscreen-dark">

            {/* IMAGE DU TRACTEUR EN FOND TRANSPARENT (HERO TRACTOR) */}
            <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none flex items-center justify-end">
              <div className="w-full lg:w-3/5 h-full relative opacity-25 lg:opacity-40 transition-opacity">
                <img
                  src="assets/images/hero_tractor.png"
                  alt="Tracteur BTP MAXI PLUS"
                  className="w-full h-full object-contain object-right lg:scale-110 animate-tractor"
                  onError={(e) => { e.target.src = 'assets/images/hero_tractor.jpg'; }}
                />
                {/* Dégradé de fusion pour lier harmonieusement la navbar et le fond */}
                <div className="absolute inset-0 bg-gradient-to-r from-[#011406] via-[#011406]/70 to-transparent"></div>
                <div className="absolute inset-0 bg-gradient-to-t from-[#011406] via-transparent to-[#011406]"></div>
              </div>
            </div>

            {/* Cercles de lueur d'ambiance animés & Grille technique subtile */}
            <div className="absolute top-0 right-1/4 w-96 h-96 bg-[#81B39D]/15 rounded-full blur-3xl pointer-events-none animate-pulse-glow"></div>
            <div className="absolute bottom-10 left-10 w-80 h-80 bg-emerald-500/10 rounded-full blur-2xl pointer-events-none animate-pulse-glow" style={{ animationDelay: '2s' }}></div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-white">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">

                {/* Colonne gauche : Typographie équilibrée, concise et très professionnelle */}
                <div className="lg:col-span-7 flex flex-col items-start space-y-5">

                  {/*  <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-md text-[11px] font-black text-[#81B39D] tracking-wider uppercase border border-[#81B39D]/30 shadow-lg">
                <span className="w-2 h-2 rounded-full bg-[#81B39D] animate-ping"></span>
                <span>IMPORTATION PIÈCES CHINOISES • LOCATION BTP CÔTE D'IVOIRE</span>
              </div> */}

                  {/* Titre calibré pour ne pas occuper toute la session */}
                  <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-[1.12] font-display">
                    La disponibilité de vos engins est notre{' '}
                    <span className="text-[#81B39D] inline-block relative underline decoration-[#81B39D]/40 decoration-wavy underline-offset-6">
                      priorité absolue
                    </span>
                  </h1>

                  {/*  className="text-slate-300 text-sm sm:text-base max-w-xl font-normal leading-relaxed">
                Réduisez drastiquement les temps d'arrêt de vos chantiers. <strong>MAXI PLUS SARL</strong> distribue en stock physique à Abidjan les pièces certifiées d'origine (SDLG, XCMG, LiuGong, SANY, Cat) et met en location immédiate des engins lourds et tracteurs avec chauffeurs certifiés.
              </p>*/}

                  {/* Boutons d'action clairs et directs */}
                  <div className="flex flex-wrap items-center gap-3.5 pt-2 w-full sm:w-auto">
                    <a
                      href="pieces.html"
                      className="px-6 py-3.5 rounded-xl btn-primary-mint text-xs sm:text-sm font-black shadow-xl flex items-center justify-center gap-2.5 group w-full sm:w-auto"
                    >
                      <svg className="w-4 h-4 text-[#011406]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                      </svg>
                      <span>Nos Pièces en Stock</span>
                      <svg className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                      </svg>
                    </a>
                    <button
                      onClick={() => navigateTo('rental')}
                      className="px-6 py-3.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs sm:text-sm font-black border border-white/20 backdrop-blur-md transition-all flex items-center justify-center gap-2 w-full sm:w-auto hover:border-[#81B39D]"
                    >
                      <svg className="w-4 h-4 text-[#81B39D]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                      </svg>
                      <span>Louer un Engin</span>
                    </button>
                  </div>

                  {/* Vignette Interactive Vidéo & Visite du Dépôt */}
                  <div
                    onClick={() => setVideoModalOpen(true)}
                    className="flex items-center gap-3.5 bg-black/40 border border-white/15 rounded-xl p-2.5 pr-5 backdrop-blur-md cursor-pointer hover:bg-black/60 hover:border-[#81B39D]/50 transition-all group shadow-lg"
                  >
                    <div className="relative w-16 h-11 rounded-lg overflow-hidden bg-slate-800 flex-shrink-0 shadow-md">
                      <img src={siteData.heroThumb} alt="Terrain" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
                      <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                        <div className="w-6 h-6 rounded-full bg-[#81B39D] flex items-center justify-center text-[#011406] shadow-md group-hover:scale-110 transition-transform">
                          <svg className="w-3 h-3 fill-current ml-0.5" viewBox="0 0 24 24"><path d="M8 5v14l11-7z" /></svg>
                        </div>
                      </div>
                    </div>
                    <div>
                      <div className="text-xs font-black text-white flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
                        <span>Parc d'engins en opération</span>
                      </div>
                      <div className="text-[10px] text-slate-300">Dépôt Angré Djorobité, Abidjan</div>
                    </div>
                  </div>

                </div>

                {/* Colonne droite : Visuel Engin en vedette avec Badges discrets et élégants */}
                <div className="lg:col-span-5 relative flex items-center justify-center mt-6 lg:mt-0">

                  <div className="relative w-full max-w-md aspect-square flex items-center justify-center">

                    {/* Image du tracteur / engin avec animation dynamique */}
                    <div className="w-full h-full animate-tractor flex items-center justify-center">
                      <img
                        src="assets/images/hero_tractor.png"
                        alt="Tracteur MAXI PLUS"
                        className="w-full h-full object-contain filter drop-shadow-[0_20px_30px_rgba(0,0,0,0.8)]"
                        onError={(e) => { e.target.src = siteData.heroImage; }}
                      />
                    </div>

                    {/* Badge Flottant 1 : Pièces en stock */}
                    <div className="absolute -top-2 -right-1 sm:right-0 glass-badge text-slate-800 p-2.5 sm:p-3.5 rounded-xl flex items-center gap-2.5 shadow-xl animate-float-reverse">
                      <div className="w-9 h-9 rounded-lg bg-[#011406] flex items-center justify-center text-[#81B39D] font-black border border-[#81B39D]/30">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7" />
                        </svg>
                      </div>
                      <div>
                        <div className="text-[11px] font-black text-[#011406] uppercase">+500 PIÈCES EN STOCK</div>
                        <div className="text-[10px] text-slate-600 font-semibold">Disponibilité immédiate</div>
                      </div>
                    </div>

                    {/* Badge Flottant 2 : Devis en FCFA */}
                    <div className="absolute -bottom-2 -left-1 sm:left-2 glass-badge text-slate-800 p-2.5 sm:p-3.5 rounded-xl flex items-center gap-2.5 shadow-xl animate-float-slow">
                      <div className="w-9 h-9 rounded-lg bg-[#011406] flex items-center justify-center text-[#81B39D] font-black border border-[#81B39D]/30">
                        <span className="text-[10px] font-black">FCFA</span>
                      </div>
                      <div>
                        <div className="text-[11px] font-black text-[#011406]">TARIFS DIRECTS DISTRIBUTEUR</div>
                        <div className="text-[10px] text-slate-600 font-semibold">Facturation transparente en FCFA</div>
                      </div>
                    </div>

                  </div>

                </div>

              </div>

              {/* BANDEAU DE STATS CHIFFRÉES RAPIDES */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6 pt-10 mt-10 border-t border-white/10 text-center relative z-10">
                <div className="p-3 rounded-xl bg-white/5 backdrop-blur-sm border border-white/5">
                  <div className="text-2xl sm:text-3xl font-black text-[#81B39D] font-display">+500</div>
                  <div className="text-[11px] text-slate-300 font-semibold mt-0.5">Références de pièces en stock</div>
                </div>
                <div className="p-3 rounded-xl bg-white/5 backdrop-blur-sm border border-white/5">
                  <div className="text-2xl sm:text-3xl font-black text-white font-display">2h à 4h</div>
                  <div className="text-[11px] text-slate-300 font-semibold mt-0.5">Délai moyen de livraison à Abidjan</div>
                </div>
                <div className="p-3 rounded-xl bg-white/5 backdrop-blur-sm border border-white/5">
                  <div className="text-2xl sm:text-3xl font-black text-[#81B39D] font-display">100%</div>
                  <div className="text-[11px] text-slate-300 font-semibold mt-0.5">Pièces testées & certifiées</div>
                </div>
                <div className="p-3 rounded-xl bg-white/5 backdrop-blur-sm border border-white/5">
                  <div className="text-2xl sm:text-3xl font-black text-white font-display">24/7</div>
                  <div className="text-[11px] text-slate-300 font-semibold mt-0.5">Assistance dépannage sur chantier</div>
                </div>
              </div>

            </div>
          </section>

          {/* BANDEAU DÉFILANT CONTINU DES GRANDES MARQUES BTP (MARQUEE TICKER) */}
          <div className="w-full bg-[#011406] border-y border-[#81B39D]/20 py-4 relative z-10 overflow-hidden">
            <div className="max-w-7xl mx-auto px-4 mb-2 flex items-center justify-between">
              <span className="text-[10px] font-black tracking-widest uppercase text-[#81B39D] flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
                <span>MARQUES & CONSTRUCTEURS COUVERTS EN CÔTE D'IVOIRE</span>
              </span>
              <span className="text-[10px] text-slate-400 font-semibold hidden sm:inline">Pièces certifiées & compatibles 100% origine</span>
            </div>

            <div className="marquee-container py-1">
              <div className="marquee-track">
                {marqueeBrands.map((brand, bIdx) => (
                  <a
                    key={`${brand.id || 'b'}-${bIdx}`}
                    href={`pieces.html?search=${encodeURIComponent(brand.name)}`}
                    className="flex items-center gap-2.5 px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-white whitespace-nowrap hover:bg-white/10 hover:border-[#81B39D]/40 transition-all flex-shrink-0"
                  >
                    {brand.image ? (
                      <img src={brand.image} alt={brand.name} className="w-6 h-6 object-contain rounded bg-white/90 p-0.5 flex-shrink-0" />
                    ) : (
                      <span className="text-base">{brand.icon || '⚙️'}</span>
                    )}
                    <div>
                      <div className="text-xs font-black text-white tracking-wide">{brand.name}</div>
                      <div className="text-[9px] text-[#81B39D] font-medium">{brand.description || brand.desc}</div>
                    </div>
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* ESTIMATEUR EXPRESS & SIMULATEUR DEVIS EN DIRECT */}
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-10 mb-6 relative z-20">
            <div className="bg-white rounded-3xl p-5 sm:p-7 border border-slate-200/90 shadow-xl relative overflow-hidden">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-[#03300D] text-[#81B39D] flex items-center justify-center font-black">
                    ⚡
                  </div>
                  <div>
                    <h3 className="text-base sm:text-lg font-black text-[#03300D] font-display">
                      Simulateur Express de Devis & Tarifs en Direct
                    </h3>
                    <p className="text-slate-500 text-xs">
                      Calculez immédiatement le coût d'une location ou d'une pièce en Francs CFA et transmettez sur WhatsApp (+225 07 09 36 50 23).
                    </p>
                  </div>
                </div>

                {/* Sélecteur de mode */}
                <div className="flex rounded-xl bg-slate-100 p-1 border border-slate-200/60 self-start md:self-auto">
                  <button
                    onClick={() => setSimType('rental')}
                    className={`px-4 py-1.5 rounded-lg text-xs font-black transition-all ${simType === 'rental' ? 'bg-[#03300D] text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
                      }`}
                  >
                    🚜 Location d'Engin
                  </button>
                  <button
                    onClick={() => setSimType('parts')}
                    className={`px-4 py-1.5 rounded-lg text-xs font-black transition-all ${simType === 'parts' ? 'bg-[#03300D] text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
                      }`}
                  >
                    ⚙️ Pièces de Rechange
                  </button>
                </div>
              </div>

              {/* Contenu Simulateur Location */}
              {simType === 'rental' && (() => {
                const selectedMach = machines.find(m => m.id === parseInt(simMachineId)) || machines[0] || {};
                const unitRate = simDurationUnit === 'days' ? (selectedMach.price_day || 0) : (selectedMach.price_month || 0);
                const estTotal = unitRate * (parseInt(simDuration) || 1);
                const waSimMsg = `Bonjour MAXI PLUS SARL, je souhaite demander la disponibilité pour la location de : ${selectedMach.name || 'Engin BTP'} pour une durée de ${simDuration} ${simDurationUnit === 'days' ? 'Jour(s)' : 'Mois'}. Estimation : ${formatFCFA(estTotal)}. Chantier en Côte d'Ivoire.`;

                return (
                  <div className="pt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 mb-1">Choisir l'Engin :</label>
                      <select
                        value={simMachineId}
                        onChange={(e) => setSimMachineId(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs font-bold text-[#03300D] bg-slate-50 outline-none"
                      >
                        {machines.map(m => (
                          <option key={m.id} value={m.id}>{m.name} ({m.brand})</option>
                        ))}
                      </select>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[11px] font-bold text-slate-600 mb-1">Durée :</label>
                        <input
                          type="number"
                          min="1"
                          value={simDuration}
                          onChange={(e) => setSimDuration(e.target.value)}
                          className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-xs font-bold outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-slate-600 mb-1">Période :</label>
                        <select
                          value={simDurationUnit}
                          onChange={(e) => setSimDurationUnit(e.target.value)}
                          className="w-full px-2.5 py-2.5 rounded-xl border border-slate-300 text-xs font-bold bg-white outline-none"
                        >
                          <option value="days">Jour(s)</option>
                          <option value="months">Mois</option>
                        </select>
                      </div>
                    </div>

                    <div className="bg-emerald-50 p-3 rounded-xl border border-emerald-200">
                      <div className="text-[10px] font-bold text-emerald-800 uppercase">Tarif Estimé ({simDuration} {simDurationUnit === 'days' ? 'j' : 'mois'})</div>
                      <div className="text-lg font-black text-emerald-950 font-mono mt-0.5">{formatFCFA(estTotal)}</div>
                    </div>

                    <div>
                      <a
                        href={`https://api.whatsapp.com/send?phone=${WHATSAPP_PHONE}&text=${encodeURIComponent(waSimMsg)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs flex items-center justify-center gap-2 shadow-md transition-all active:scale-95"
                      >
                        <svg className="w-4 h-4 fill-current flex-shrink-0" viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" /></svg>
                        <span>Transmettre sur WhatsApp</span>
                      </a>
                    </div>
                  </div>
                );
              })()}

              {/* Contenu Simulateur Pièces */}
              {simType === 'parts' && (
                <div className="pt-5 grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">Catégorie de Pièce :</label>
                    <select
                      value={selectedCategory}
                      onChange={(e) => setSelectedCategory(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs font-bold text-[#03300D] bg-slate-50 outline-none"
                    >
                      <option value="all">Toutes les catégories ({products.length} références)</option>
                      {categories.map(c => (
                        <option key={c.id} value={c.id.toString()}>{c.name}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">Recherche par Mot-clé / Réf :</label>
                    <input
                      type="text"
                      placeholder="Ex: SDLG, filtre huile, godet..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs outline-none"
                    />
                  </div>

                  <div>
                    <button
                      onClick={() => {
                        const q = new URLSearchParams();
                        if (selectedCategory && selectedCategory !== 'all') q.set('category', selectedCategory);
                        if (searchQuery.trim()) q.set('search', searchQuery.trim());
                        const qs = q.toString();
                        window.location.href = qs ? `pieces.html?${qs}` : 'pieces.html';
                      }}
                      className="w-full py-3 px-4 rounded-xl btn-primary-mint text-xs font-black flex items-center justify-center gap-2 shadow-md transition-all active:scale-95"
                    >
                      <span>Explorer les pièces disponibles</span>
                      <span>→</span>
                    </button>
                  </div>
                </div>
              )}

            </div>
          </div>

          {/* 3. NOS DOMAINES D'EXPERTISE (SERVICES WE PROVIDE - DÉTAILLÉ & COMPLET) */}
          <section id="services" className={`py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto transition-all ${currentPage === 'services' ? 'ring-2 ring-[#81B39D] rounded-3xl p-6 bg-white shadow-xl my-6' : ''
            }`}>
            {currentPage === 'services' && (
              <div className="mb-6 flex items-center justify-between bg-emerald-50 border border-emerald-200 px-4 py-2.5 rounded-2xl">
                <span className="text-xs font-black text-emerald-900 uppercase tracking-wider">Page dédiée : Nos Services</span>
                <button onClick={() => navigateTo('home')} className="text-xs text-emerald-700 font-bold hover:underline">← Retour à l'accueil</button>
              </div>
            )}
            <div className="text-center max-w-3xl mx-auto mb-16 space-y-3">
              <span className="text-xs font-black uppercase tracking-widest text-[#03300D] bg-[#81B39D]/25 px-4 py-1.5 rounded-full inline-block border border-[#81B39D]/30">
                EXPERTISE CHANTIER & LOGISTIQUE BTP
              </span>
              <h2 className="text-3xl sm:text-5xl font-extrabold text-[#03300D] tracking-tight font-display">
                NOS SERVICES & DOMAINES D'EXPERTISE
              </h2>
              <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                MAXI PLUS SARL vous accompagne de bout en bout pour garantir la productivité continue de vos chantiers en Côte d'Ivoire. Découvrez nos solutions complètes ci-dessous.
              </p>
            </div>

            {/* Grille de 4 Services Détaillés & Professionnels */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">

              {/* Service 1 : Importation & Vente de Pièces */}
              <div className="service-card-dark p-6 sm:p-7 flex flex-col justify-between shadow-2xl relative overflow-hidden group">
                <div>
                  <div className="w-12 h-12 rounded-2xl bg-white/10 text-[#81B39D] flex items-center justify-center font-black mb-5 border border-white/10 group-hover:scale-110 transition-transform">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" /></svg>
                  </div>
                  <div className="flex flex-wrap gap-1.5 mb-3">
                    <span className="text-[10px] font-bold bg-[#81B39D]/20 text-[#81B39D] px-2.5 py-0.5 rounded-full">Chine & Europe</span>
                    <span className="text-[10px] font-bold bg-[#81B39D]/20 text-[#81B39D] px-2.5 py-0.5 rounded-full">Stock Local</span>
                  </div>
                  <h3 className="text-xl font-black text-white font-display mb-2.5">
                    Vente & Importation de Pièces
                  </h3>
                  <p className="text-slate-300 text-xs leading-relaxed mb-4">
                    Approvisionnement direct auprès des usines mères chinoises (SDLG, XCMG, LiuGong, Shantui) et européennes. Pièces d'usure, filtres Donaldson/Fleetguard, dents de godet et composants certifiés avec garantie de conformité.
                  </p>
                  <ul className="text-[11px] text-slate-300 space-y-1.5 border-t border-white/10 pt-3">
                    <li className="flex items-center gap-1.5">✓ Dents de godet & lames d'usure</li>
                    <li className="flex items-center gap-1.5">✓ Filtration gasoil, huile, air</li>
                    <li className="flex items-center gap-1.5">✓ Pompes & distributeurs hydrauliques</li>
                  </ul>
                </div>

                <div className="pt-6 mt-4 border-t border-white/10 flex items-center justify-between">
                  <a href="pieces.html" className="px-4 py-2 rounded-xl btn-primary-mint text-xs font-black inline-flex items-center gap-1.5">
                    <span>Voir les Pièces</span>
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" /></svg>
                  </a>
                  <div className="w-12 h-12 rounded-xl overflow-hidden bg-white/10 p-1 flex-shrink-0">
                    <img src={siteData.servicePartsImage} alt="Pièces" className="w-full h-full object-contain" />
                  </div>
                </div>
              </div>

              {/* Service 2 : Location de Matériel Lourd */}
              <div className="service-card-light p-6 sm:p-7 flex flex-col justify-between shadow-xl relative overflow-hidden group">
                <div>
                  <div className="w-12 h-12 rounded-2xl bg-[#03300D] text-[#81B39D] flex items-center justify-center font-black mb-5 shadow-sm group-hover:scale-110 transition-transform">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" /></svg>
                  </div>
                  <div className="flex flex-wrap gap-1.5 mb-3">
                    <span className="text-[10px] font-bold bg-[#03300D]/10 text-[#03300D] px-2.5 py-0.5 rounded-full">Jour / Mois</span>
                    <span className="text-[10px] font-bold bg-[#03300D]/10 text-[#03300D] px-2.5 py-0.5 rounded-full">+ Chauffeur</span>
                  </div>
                  <h3 className="text-xl font-black text-[#03300D] font-display mb-2.5">
                    Vente et Location d'Engins & Poids Lourds
                  </h3>
                  <p className="text-slate-600 text-xs leading-relaxed mb-4">
                    Parc moderne de pelles hydrauliques (21T - 36T), chargeuses sur pneus, bulldozers et camions bennes 20m³. Disponibilité immédiate avec chauffeurs expérimentés et suivi télématique.
                  </p>
                  <ul className="text-[11px] text-slate-600 space-y-1.5 border-t border-slate-200 pt-3">
                    <li className="flex items-center gap-1.5">✓ Pelles chenillées SDLG & Cat</li>
                    <li className="flex items-center gap-1.5">✓ Chargeuses frontales & bulldozers</li>
                    <li className="flex items-center gap-1.5">✓ Camions bennes terrassement</li>
                  </ul>
                </div>

                <div className="pt-6 mt-4 border-t border-slate-200 flex items-center justify-between">
                  <a href="#engins-location" className="px-4 py-2 rounded-xl btn-primary-dark text-xs font-black inline-flex items-center gap-1.5">
                    <span>Louer un Engin</span>
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" /></svg>
                  </a>
                  <div className="w-12 h-12 rounded-xl overflow-hidden bg-[#81B39D]/20 p-1 flex-shrink-0">
                    <img src={siteData.serviceRentalImage} alt="Location" className="w-full h-full object-contain" />
                  </div>
                </div>
              </div>

              {/* Service 3 : Maintenance & Atelier Mobile */}
              <div className="bg-white border border-slate-200 rounded-[28px] p-6 sm:p-7 flex flex-col justify-between shadow-xl hover:border-[#81B39D] transition-all group">
                <div>
                  <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-700 flex items-center justify-center font-black mb-5 border border-amber-200 group-hover:scale-110 transition-transform">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                  </div>
                  <div className="flex flex-wrap gap-1.5 mb-3">
                    <span className="text-[10px] font-bold bg-amber-100 text-amber-900 px-2.5 py-0.5 rounded-full">Sur Chantier</span>
                    <span className="text-[10px] font-bold bg-amber-100 text-amber-900 px-2.5 py-0.5 rounded-full">24h/7j</span>
                  </div>
                  <h3 className="text-xl font-black text-[#03300D] font-display mb-2.5">
                    Maintenance & Atelier Mobile
                  </h3>
                  <p className="text-slate-600 text-xs leading-relaxed mb-4">
                    Véhicules d'intervention équipés de sertisseuses de flexibles hydrauliques mobiles, valises de diagnostic électronique multimarques et mécaniciens chevronnés pour dépanner vos engins directement sur site.
                  </p>
                  <ul className="text-[11px] text-slate-600 space-y-1.5 border-t border-slate-100 pt-3">
                    <li className="flex items-center gap-1.5">✓ Sertissage de flexibles sur chantier</li>
                    <li className="flex items-center gap-1.5">✓ Remplacement de joints de vérins</li>
                    <li className="flex items-center gap-1.5">✓ Révision moteurs Weichai / Cummins</li>
                  </ul>
                </div>

                <div className="pt-6 mt-4 border-t border-slate-100 flex items-center justify-between">
                  <a
                    href={`https://wa.me/2250709365023?text=${encodeURIComponent('Bonjour MAXI PLUS, j\'ai une urgence mécanique sur chantier.')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-black inline-flex items-center gap-1.5 shadow-sm"
                  >
                    <span>Dépannage 24/7</span>
                  </a>
                  <span className="text-[11px] font-bold text-slate-400">Intervention 2h</span>
                </div>
              </div>

              {/* Service 4 : Sourcing Express & Devis Personnalisé */}
              <div className="bg-white border border-slate-200 rounded-[28px] p-6 sm:p-7 flex flex-col justify-between shadow-xl hover:border-[#81B39D] transition-all group">
                <div>
                  <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-800 flex items-center justify-center font-black mb-5 border border-emerald-200 group-hover:scale-110 transition-transform">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>
                  </div>
                  <div className="flex flex-wrap gap-1.5 mb-3">
                    <span className="text-[10px] font-bold bg-emerald-100 text-emerald-900 px-2.5 py-0.5 rounded-full">Devis sous 15 min</span>
                    <span className="text-[10px] font-bold bg-emerald-100 text-emerald-900 px-2.5 py-0.5 rounded-full">Facture Proforma</span>
                  </div>
                  <h3 className="text-xl font-black text-[#03300D] font-display mb-2.5">
                    Sourcing Express de Pièces Rares
                  </h3>
                  <p className="text-slate-600 text-xs leading-relaxed mb-4">
                    Une pièce introuvable sur le marché ivoirien ? Notre bureau de liaison en Chine localise la référence exacte en usine avec expédition aérienne express en 72h-96h à l'aéroport d'Abidjan (FHB).
                  </p>
                  <ul className="text-[11px] text-slate-600 space-y-1.5 border-t border-slate-100 pt-3">
                    <li className="flex items-center gap-1.5">✓ Identification par numéro de châssis</li>
                    <li className="flex items-center gap-1.5">✓ Expédition par fret aérien express</li>
                    <li className="flex items-center gap-1.5">✓ Dédouanement et livraison chantier</li>
                  </ul>
                </div>

                <div className="pt-6 mt-4 border-t border-slate-100 flex items-center justify-between">
                  <a
                    href="#contact"
                    className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-[#03300D] text-xs font-black inline-flex items-center gap-1.5"
                  >
                    <span>Demander un Devis</span>
                  </a>
                  <span className="text-[11px] font-mono font-bold text-emerald-700">Abidjan & Intérieur</span>
                </div>
              </div>

            </div>

            {/* Bannière de réassurance des marques prises en charge */}
            <div className="mt-12 p-6 rounded-3xl bg-slate-100/80 border border-slate-200 flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-[#03300D] text-[#81B39D] flex items-center justify-center font-black flex-shrink-0">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" /></svg>
                </div>
                <div>
                  <div className="text-sm font-black text-[#03300D]">Pièces 100% Compatibles & Certifiées Origine</div>
                  <div className="text-xs text-slate-500">Prise en charge officielle : SDLG, XCMG, LIUGONG, SHANTUI, SANY, CATERPILLAR, KOMATSU, WEICHAI.</div>
                </div>
              </div>
              <a
                href={`https://wa.me/2250709365023?text=${encodeURIComponent('Bonjour MAXI PLUS, j\'aimerais vérifier la compatibilité d\'une pièce.')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-6 py-3 rounded-2xl btn-primary-mint text-xs font-black whitespace-nowrap shadow-md"
              >
                Vérifier une référence par photo
              </a>
            </div>
          </section>

          {/* 4. SECTION LOCATION ENGINS, TRACTEURS & POIDS LOURDS */}
          <section id="engins-location" className={`py-16 bg-slate-100/80 border-y border-slate-200 px-4 sm:px-6 lg:px-8 transition-all ${currentPage === 'rental' ? 'ring-2 ring-[#81B39D] rounded-3xl p-6 bg-white shadow-xl my-6' : ''
            }`}>
            <div className="max-w-7xl mx-auto">
              {currentPage === 'rental' && (
                <div className="mb-6 flex items-center justify-between bg-emerald-50 border border-emerald-200 px-4 py-2.5 rounded-2xl">
                  <span className="text-xs font-black text-emerald-900 uppercase tracking-wider">Page dédiée : Location d'Engins & Poids Lourds</span>
                  <button onClick={() => navigateTo('home')} className="text-xs text-emerald-700 font-bold hover:underline">← Retour à l'accueil</button>
                </div>
              )}

              <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
                <div>
                  <span className="text-xs font-extrabold uppercase tracking-widest text-[#03300D] bg-[#81B39D]/25 px-4 py-1.5 rounded-full inline-block">
                    PARC ENGINS EN LOCATION & EN VENTE
                  </span>
                  <h2 className="text-3xl sm:text-4xl font-extrabold text-[#03300D] tracking-tight mt-2 font-display">
                    Tracteurs, Pelles & Poids Lourds
                  </h2>
                  <p className="text-slate-600 text-sm mt-1 max-w-xl">
                    Location flexible à la journée ou au mois. Statuts de disponibilité vérifiés en direct.
                  </p>
                </div>

                {/* Filtres par type */}
                <div className="flex flex-wrap gap-2">
                  {[
                    { label: 'Tous les engins', val: 'all' },
                    { label: 'Pelles Mécaniques', val: 'Pelle' },
                    { label: 'Chargeuses', val: 'Chargeuse' },
                    { label: 'Bulldozers', val: 'Bulldozer' },
                    { label: 'Poids Lourds & Tracteurs', val: 'Poids Lourd' },
                    { label: 'Chariots', val: 'Manutention' }
                  ].map(f => (
                    <button
                      key={f.val}
                      onClick={() => setSelectedMachineType(f.val)}
                      className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${selectedMachineType === f.val
                        ? 'bg-[#03300D] text-white shadow-md'
                        : 'bg-white text-slate-700 hover:bg-slate-200 border border-slate-200'
                        }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Grille des Engins - 2 Colonnes par ligne sur Mobile (grid-cols-2) */}
              <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6 lg:gap-8">
                {filteredMachines.map(mach => {
                  const isDispo = mach.status === 'Disponible';
                  const isLoue = mach.status === 'En location';
                  const isMaint = mach.status === 'En maintenance';

                  return (
                    <div
                      key={mach.id}
                      className="bg-white rounded-2xl sm:rounded-3xl border border-slate-200 shadow-sm hover:shadow-2xl transition-all duration-300 flex flex-col overflow-hidden group mobile-card-tight"
                    >
                      <div className="relative aspect-[4/3] bg-gradient-to-br from-[#0a2e16] to-[#03300D] overflow-hidden p-2 sm:p-6 flex items-center justify-center product-img-box">
                        <img
                          src={mach.image}
                          alt={mach.name}
                          className="w-full h-full object-contain transition-transform duration-500 group-hover:scale-105"
                          onError={(e) => { e.target.src = 'assets/images/machine_excavator.svg'; }}
                        />

                        {/* Badge Statut */}
                        <div className="absolute top-2 right-2 sm:top-4 sm:right-4">
                          {isDispo && (
                            <span className="inline-flex items-center gap-1 sm:gap-1.5 px-2 py-0.5 sm:px-3 sm:py-1 rounded-full badge-disponible text-[10px] sm:text-xs font-black shadow-sm">
                              <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-emerald-600 animate-pulse"></span>
                              <span className="hidden xs:inline">Disponible</span>
                              <span className="xs:hidden">Dispo</span>
                            </span>
                          )}
                          {isLoue && (
                            <span className="inline-flex items-center gap-1 sm:gap-1.5 px-2 py-0.5 sm:px-3 sm:py-1 rounded-full badge-location text-[10px] sm:text-xs font-black shadow-sm">
                              <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-amber-600"></span>
                              <span>Loué</span>
                            </span>
                          )}
                          {isMaint && (
                            <span className="inline-flex items-center gap-1 sm:gap-1.5 px-2 py-0.5 sm:px-3 sm:py-1 rounded-full badge-maintenance text-[10px] sm:text-xs font-black shadow-sm">
                              <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-slate-500"></span>
                              <span>Maintenance</span>
                            </span>
                          )}
                        </div>

                        <div className="absolute bottom-1.5 left-2 sm:bottom-3 sm:left-4 bg-black/60 backdrop-blur-md px-2 py-0.5 sm:px-3 sm:py-1 rounded text-white text-[9px] sm:text-[11px] font-bold">
                          {mach.brand}
                        </div>
                      </div>

                      <div className="p-3 sm:p-6 flex-1 flex flex-col justify-between space-y-2 sm:space-y-4">
                        <div>
                          <div className="text-[10px] sm:text-xs font-extrabold text-[#81B39D] uppercase tracking-wider">{mach.type}</div>
                          <h3 className="text-xs sm:text-xl font-extrabold text-[#03300D] font-display mt-0.5 sm:mt-1 line-clamp-1">{mach.name}</h3>
                          <p className="text-slate-500 text-[10px] sm:text-xs mt-1 sm:mt-2 line-clamp-2 leading-relaxed hidden sm:block">
                            {mach.specs}
                          </p>
                        </div>

                        <div className="bg-slate-50 rounded-xl sm:rounded-2xl p-2 sm:p-4 border border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-0">
                          <div>
                            <div className="text-[9px] sm:text-[11px] text-slate-500 font-semibold uppercase">Tarif Jour</div>
                            <div className="text-xs sm:text-lg font-black text-[#03300D]">{formatFCFA(mach.price_day)}</div>
                          </div>
                          <div className="sm:text-right sm:border-l sm:border-slate-200 sm:pl-4">
                            <div className="text-[9px] sm:text-[11px] text-slate-500 font-semibold uppercase">Tarif Mois</div>
                            <div className="text-[11px] sm:text-sm font-bold text-slate-700">{formatFCFA(mach.price_month)}</div>
                          </div>
                        </div>

                        <button
                          onClick={() => setBookingMachine(mach)}
                          disabled={!isDispo}
                          className={`w-full py-2.5 sm:py-3.5 rounded-xl font-black text-[11px] sm:text-xs flex items-center justify-center gap-1.5 sm:gap-2 transition-all ${isDispo
                            ? 'btn-primary-dark shadow-md'
                            : 'bg-slate-200 text-slate-500 cursor-not-allowed'
                            }`}
                        >
                          <svg className="w-3.5 h-3.5 sm:w-4 sm:h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                          </svg>
                          <span>{isDispo ? 'Réserver' : 'Indisponible'}</span>
                        </button>

                      </div>
                    </div>
                  );
                })}
              </div>

            </div>
          </section>

          {/* 6. SECTION CONTACT & DEVIS (ANCRE #contact) */}
          <section id="contact" className={`py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-white to-slate-100 transition-all ${currentPage === 'contact' ? 'ring-2 ring-[#81B39D] rounded-3xl p-6 bg-white shadow-xl my-6' : ''
            }`}>
            {currentPage === 'contact' && (
              <div className="max-w-7xl mx-auto mb-6 flex items-center justify-between bg-emerald-50 border border-emerald-200 px-4 py-2.5 rounded-2xl">
                <span className="text-xs font-black text-emerald-900 uppercase tracking-wider">Page dédiée : Contact & Demande de Devis</span>
                <button onClick={() => navigateTo('home')} className="text-xs text-emerald-700 font-bold hover:underline">← Retour à l'accueil</button>
              </div>
            )}
            <div className="max-w-7xl mx-auto rounded-[40px] bg-gradient-to-br from-[#011406] via-[#03300D] to-[#011406] text-white p-8 sm:p-14 lg:p-16 relative overflow-hidden shadow-2xl border border-[#81B39D]/20">

              <div className="absolute top-0 right-0 w-80 h-80 bg-[#81B39D]/15 rounded-full blur-3xl pointer-events-none"></div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center relative z-10">

                <div className="lg:col-span-7 space-y-6">
                  <span className="text-xs font-black uppercase tracking-widest text-[#81B39D] bg-white/10 px-4 py-1.5 rounded-full inline-block border border-white/10">
                    SERVICE CLIENT IMMÉDIAT • CÔTE D'IVOIRE
                  </span>
                  <h2 className="text-3xl sm:text-5xl font-black font-display tracking-tight leading-tight">
                    BESOIN D'UNE PIÈCE OU D'UN ENGIN EN URGENCE ?
                  </h2>
                  <p className="text-slate-200 text-base leading-relaxed">
                    Prenez simplement une photo de la pièce défaillante ou de la plaque constructeur de votre machine et contactez notre équipe technique directement. Nous vous transmettons votre devis chiffré en FCFA sous 15 minutes.
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                    <div className="bg-white/10 backdrop-blur-md p-4 rounded-2xl border border-white/15">
                      <div className="text-[#81B39D] font-black text-lg mb-1">Moins de 5 min</div>
                      <div className="text-xs text-slate-300">Temps moyen de réponse de nos magasiniers</div>
                    </div>
                    <div className="bg-white/10 backdrop-blur-md p-4 rounded-2xl border border-white/15">
                      <div className="text-emerald-400 font-black text-lg mb-1">Livraison 2h à 4h</div>
                      <div className="text-xs text-slate-300">Expédition express sur les chantiers du Grand Abidjan</div>
                    </div>
                  </div>

                  <div className="pt-4 flex flex-wrap gap-4">
                    <a
                      href={`https://wa.me/2250709365023?text=${encodeURIComponent('Bonjour MAXI PLUS SARL, je vous envoie la photo d\'une pièce d\'engin pour un devis urgent.')}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-8 py-4 rounded-2xl btn-primary-mint text-sm font-black inline-flex items-center gap-3 shadow-2xl"
                    >
                      <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" /></svg>
                      <span>Discuter sur WhatsApp (+225 07 09 36 50 23)</span>
                    </a>
                    <a
                      href="admin.html"
                      className="px-6 py-4 rounded-2xl bg-white/10 hover:bg-white/20 text-white text-sm font-black border border-white/20 backdrop-blur-md transition-all inline-flex items-center gap-2"
                    >
                      <svg className="w-4 h-4 text-[#81B39D]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                      </svg>
                      <span>Tableau de Bord Administrateur</span>
                    </a>
                  </div>
                </div>

                <div className="lg:col-span-5 flex items-center justify-center">
                  <div className="w-full max-w-sm animate-float-slow">
                    <img
                      src={siteData.mobileAppImage}
                      alt="App Mobile MAXI PLUS"
                      className="w-full h-auto drop-shadow-2xl"
                    />
                  </div>
                </div>

              </div>
            </div>
          </section>
        </>
      )}

      {/* ==============================================================
          PAGE DÉDIÉE : ENGINS EN VENTE (2 COLONNES PAR LIGNE & RESPONSIVE)
         ============================================================== */}
      {isSalePage && (
        <>
          <section className="relative pt-24 sm:pt-28 pb-10 sm:pb-14 hero-fullscreen-dark w-full">
            <div className="absolute top-0 right-1/4 w-72 h-72 bg-[#81B39D]/15 rounded-full blur-3xl pointer-events-none"></div>
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-white">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="space-y-2.5 max-w-2xl">
                  <div className="flex items-center gap-2 text-xs text-slate-300 font-semibold">
                    <a href="index.html" className="hover:text-[#81B39D] transition-colors flex items-center gap-1">
                      <span>← Accueil</span>
                    </a>
                    <span className="text-slate-500">/</span>
                    <span className="text-[#81B39D] font-bold">Engins en vente</span>
                  </div>
                  <span className="text-[10px] sm:text-xs font-extrabold uppercase tracking-widest text-[#011406] bg-[#81B39D] px-3.5 py-1 rounded-full inline-block shadow-sm">
                    EN VENTE • MATÉRIEL LOURD BTP & POIDS LOURDS
                  </span>
                  <h1 className="text-2xl sm:text-4xl lg:text-5xl font-black tracking-tight font-display leading-tight">
                    Engins en Vente Directe
                  </h1>
                  <p className="text-slate-300 text-xs sm:text-base leading-relaxed">
                    Pelles hydrauliques, chargeuses, bulldozers, camions bennes et tracteurs routiers disponibles à l'acquisition à Abidjan. Tarifs en Francs CFA.
                  </p>
                </div>

                <div className="flex flex-wrap sm:flex-col gap-2.5 sm:items-end">
                  <div className="bg-white/10 backdrop-blur-md border border-white/15 rounded-2xl px-4 py-2.5 flex items-center gap-3">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping"></span>
                    <div>
                      <div className="text-xs font-black text-white">{saleMachines.length} Engin(s) en vente</div>
                      <div className="text-[10px] text-[#81B39D]">Inspection possible à Angré Djorobité</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <section id="engins-vente" className="py-8 sm:py-12 px-3 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full min-w-0">

            {/* Barre de Recherche & Filtres par Type */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 w-full min-w-0">
              <div className="w-full md:max-w-md relative">
                <input
                  type="text"
                  placeholder="Rechercher un engin (ex: SDLG, XCMG, Pelle, HOWO)..."
                  value={saleSearchQuery}
                  onChange={(e) => setSaleSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-9 py-3 rounded-2xl bg-white border border-slate-300 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#81B39D] shadow-sm"
                />
                <svg className="w-4 h-4 sm:w-5 sm:h-5 text-slate-400 absolute left-3.5 top-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                {saleSearchQuery && (
                  <button
                    onClick={() => setSaleSearchQuery('')}
                    className="absolute right-3 top-3 text-slate-400 hover:text-slate-700 text-sm font-bold px-1"
                  >
                    ✕
                  </button>
                )}
              </div>

              <div className="text-xs font-bold text-slate-600 bg-white border border-slate-200 px-3.5 py-2 rounded-xl shadow-sm self-start md:self-auto">
                {saleMachines.length} engin(s) affiché(s)
              </div>
            </div>

            <div className="w-full min-w-0 mb-6 sm:mb-8">
              <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
                {[
                  { label: 'Tous les engins en vente', val: 'all' },
                  { label: 'Pelles Mécaniques', val: 'Pelle' },
                  { label: 'Chargeuses', val: 'Chargeuse' },
                  { label: 'Bulldozers', val: 'Bulldozer' },
                  { label: 'Poids Lourds & Tracteurs', val: 'Poids Lourd' },
                  { label: 'Chariots', val: 'Manutention' }
                ].map(f => (
                  <button
                    key={f.val}
                    onClick={() => setSelectedSaleType(f.val)}
                    className={`px-4 py-2 rounded-full text-[11px] sm:text-xs font-black whitespace-nowrap flex-shrink-0 transition-all ${selectedSaleType === f.val
                      ? 'bg-[#03300D] text-white shadow-md'
                      : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
                      }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Grille des Engins en Vente : STRICTEMENT 2 COLONNES PAR LIGNE & RESPONSIVE */}
            {loading ? (
              <div className="grid grid-cols-2 md:grid-cols-2 gap-2.5 sm:gap-6 lg:gap-8">
                {[1, 2, 3, 4].map(n => (
                  <div key={n} className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-5 border border-slate-200 animate-pulse h-64"></div>
                ))}
              </div>
            ) : saleMachines.length === 0 ? (
              <div className="bg-white rounded-3xl border border-slate-200 p-10 sm:p-16 text-center space-y-4 shadow-sm">
                <div className="w-16 h-16 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
                  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" /></svg>
                </div>
                <h3 className="text-lg font-black text-[#03300D] font-display">Aucun engin en vente ne correspond à ce filtre</h3>
                <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto">
                  Réinitialisez vos filtres ou contactez-nous directement sur WhatsApp pour connaître nos arrivages d'engins neufs et d'occasion.
                </p>
                <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                  {(selectedSaleType !== 'all' || saleSearchQuery) && (
                    <button
                      onClick={() => { setSelectedSaleType('all'); setSaleSearchQuery(''); }}
                      className="px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-[#03300D] text-xs font-black"
                    >
                      Afficher tous les engins
                    </button>
                  )}
                  <a
                    href={`https://api.whatsapp.com/send?phone=${WHATSAPP_PHONE}&text=${encodeURIComponent('Bonjour MAXI PLUS SARL, je souhaite connaître vos engins disponibles à la vente.')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-5 py-2.5 rounded-xl btn-primary-mint text-xs font-black shadow-md"
                  >
                    Contacter sur WhatsApp
                  </a>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-2 gap-2.5 sm:gap-6 lg:gap-8 w-full">
                {saleMachines.map(mach => {
                  const salePrice = parseInt(mach.sale_price) || 0;
                  const waBuyMsg = `Bonjour MAXI PLUS SARL, je suis intéressé par l'achat de l'engin : ${mach.name} (${mach.brand} ${mach.model || ''}) affiché à ${salePrice > 0 ? formatFCFA(salePrice) : 'Sur devis'}.`;

                  return (
                    <div
                      key={mach.id}
                      className="catalog-card-2col rounded-2xl sm:rounded-3xl overflow-hidden flex flex-col justify-between shadow-sm hover:shadow-2xl transition-all group min-w-0 bg-white border border-slate-200"
                    >
                      {/* Bandeau supérieur "EN VENTE" au-dessus */}
                      <div className="bg-gradient-to-r from-[#03300D] to-[#064d16] px-2.5 sm:px-5 py-1.5 sm:py-2 flex items-center justify-between gap-2 text-white">
                        <span className="inline-flex items-center gap-1 sm:gap-1.5 text-[9px] sm:text-xs font-black uppercase tracking-wider text-[#81B39D]">
                          <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                          <span>EN VENTE</span>
                        </span>
                        <span className="text-[8px] sm:text-[10px] font-bold bg-white/15 px-2 py-0.5 rounded-full truncate">
                          {mach.brand} {mach.model}
                        </span>
                      </div>

                      {/* Image Engin */}
                      <div className="relative aspect-[4/3] sm:aspect-[16/10] bg-gradient-to-br from-[#0a2e16] to-[#03300D] overflow-hidden p-2.5 sm:p-6 flex items-center justify-center">
                        <img
                          src={mach.image}
                          alt={mach.name}
                          className="w-full h-full object-contain transition-transform duration-500 group-hover:scale-105"
                          onError={(e) => { e.target.src = 'assets/images/machine_excavator.svg'; }}
                        />
                        {(mach.for_rent === 1 || mach.for_rent === true) && (
                          <div className="absolute bottom-1.5 right-1.5 sm:bottom-3 sm:right-3 bg-white/90 backdrop-blur-sm text-[#03300D] text-[8px] sm:text-[10px] font-black px-2 py-0.5 rounded-full shadow-sm">
                            Aussi en location
                          </div>
                        )}
                      </div>

                      {/* Contenu & Prix de Vente */}
                      <div className="p-2.5 sm:p-6 flex-1 flex flex-col justify-between space-y-2.5 sm:space-y-4">
                        <div className="min-w-0">
                          <div className="text-[9px] sm:text-xs font-extrabold text-[#81B39D] uppercase tracking-wider truncate">
                            {mach.type}
                          </div>
                          <h3 className="text-xs sm:text-xl font-black text-[#03300D] font-display mt-0.5 sm:mt-1 line-clamp-2 leading-snug min-h-[2rem] sm:min-h-0">
                            {mach.name}
                          </h3>
                          <p className="hidden sm:block text-slate-500 text-xs mt-2 line-clamp-2 leading-relaxed">
                            {mach.specs}
                          </p>
                        </div>

                        <div className="bg-emerald-50/70 rounded-xl sm:rounded-2xl p-2 sm:p-4 border border-emerald-200/70 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                          <div>
                            <div className="text-[8px] sm:text-[10px] text-emerald-800 font-bold uppercase tracking-wider">Prix de vente TTC</div>
                            <div className="text-xs sm:text-xl font-black text-[#03300D]">
                              {salePrice > 0 ? formatFCFA(salePrice) : 'Sur devis'}
                            </div>
                          </div>
                          {mach.price_day > 0 && (mach.for_rent === 1 || mach.for_rent === true) && (
                            <div className="hidden sm:block text-right text-[10px] text-slate-500 border-l border-emerald-200 pl-3">
                              <div>Option Location</div>
                              <div className="font-bold text-slate-700">{formatFCFA(mach.price_day)} / j</div>
                            </div>
                          )}
                        </div>

                        <div className="flex items-center gap-1.5 sm:gap-2.5">
                          <a
                            href={`https://api.whatsapp.com/send?phone=${WHATSAPP_PHONE}&text=${encodeURIComponent(waBuyMsg)}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-2 sm:p-3 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 transition-all flex-shrink-0"
                            title="Demander info achat sur WhatsApp (+225 07 09 36 50 23)"
                          >
                            <svg className="w-4 h-4 sm:w-5 sm:h-5 fill-current" viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg>
                          </a>
                          <button
                            onClick={() => setBuyingMachine(mach)}
                            className="flex-1 py-2 sm:py-3 px-2.5 sm:px-4 rounded-xl btn-primary-mint text-[#03300D] font-black text-[10px] sm:text-xs shadow-md flex items-center justify-center gap-1.5 transition-all"
                          >
                            <svg className="w-3.5 h-3.5 sm:w-4 sm:h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                            </svg>
                            <span>Acheter / Devis</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

          </section>
        </>
      )}

      {/* ==============================================================
          PAGE DÉDIÉE : NOS PIÈCES (CATALOGUE COMPLET + PAGINATION 20/PAGE)
         ============================================================== */}
      {isPiecesPage && (
        <>
          {/* En-tête immersif compact de la page Nos Pièces */}
          <section className="relative pt-24 sm:pt-28 pb-10 sm:pb-14 hero-fullscreen-dark w-full">
            <div className="absolute top-0 right-1/4 w-72 h-72 bg-[#81B39D]/15 rounded-full blur-3xl pointer-events-none"></div>
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-white">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="space-y-2.5 max-w-2xl">
                  <div className="flex items-center gap-2 text-xs text-slate-300 font-semibold">
                    <a href="index.html" className="hover:text-[#81B39D] transition-colors flex items-center gap-1">
                      <span>← Accueil</span>
                    </a>
                    <span className="text-slate-500">/</span>
                    <span className="text-[#81B39D] font-bold">Nos pièces</span>
                  </div>
                  <span className="text-[10px] sm:text-xs font-extrabold uppercase tracking-widest text-[#011406] bg-[#81B39D] px-3.5 py-1 rounded-full inline-block shadow-sm">
                    VENTE DIRECTE • PIÈCES D'ENGINS BTP
                  </span>
                  <h1 className="text-2xl sm:text-4xl lg:text-5xl font-black tracking-tight font-display leading-tight">
                    Catalogue de Nos Pièces de Rechange
                  </h1>
                  <p className="text-slate-300 text-xs sm:text-base leading-relaxed">
                    Stock physique disponible à Abidjan. Commandez directement en Francs CFA (FCFA) et recevez sur votre chantier partout en Côte d'Ivoire.
                  </p>
                </div>

                <div className="flex flex-wrap sm:flex-col gap-2.5 sm:items-end">
                  <div className="bg-white/10 backdrop-blur-md border border-white/15 rounded-2xl px-4 py-2.5 flex items-center gap-3">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping"></span>
                    <div>
                      <div className="text-xs font-black text-white">{products.length} Référence(s) en Catalogue</div>
                      <div className="text-[10px] text-[#81B39D]">Livraison express Abidjan 2h–4h</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Section Catalogue des Pièces avec Filtrage, 2 Colonnes Mobiles & Pagination 20/page */}
          <section id="catalogue-pieces" className="py-8 sm:py-12 px-3 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full min-w-0 scroll-mt-20">

            {/* Barre de Recherche & Infos */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 w-full min-w-0">
              <div className="w-full md:max-w-md relative">
                <input
                  type="text"
                  placeholder="Rechercher par nom, réf ou marque (ex: SDLG, filtre)..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-9 py-3 rounded-2xl bg-white border border-slate-300 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#81B39D] shadow-sm"
                />
                <svg className="w-4 h-4 sm:w-5 sm:h-5 text-slate-400 absolute left-3.5 top-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3 top-3 text-slate-400 hover:text-slate-700 text-sm font-bold px-1"
                    title="Effacer la recherche"
                  >
                    ✕
                  </button>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between md:justify-end gap-3 text-xs text-slate-600">
                <span className="font-bold bg-white border border-slate-200 px-3.5 py-2 rounded-xl shadow-sm">
                  {filteredProducts.length === 0
                    ? '0 pièce trouvée'
                    : `Affichage ${(safeCatalogPage - 1) * ITEMS_PER_PAGE + 1}–${Math.min(safeCatalogPage * ITEMS_PER_PAGE, filteredProducts.length)} sur ${filteredProducts.length} pièce(s)`}
                </span>
                {(selectedCategory !== 'all' || searchQuery) && (
                  <button
                    onClick={() => {
                      setSelectedCategory('all');
                      setSearchQuery('');
                    }}
                    className="px-3 py-2 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 font-bold border border-red-200 transition-colors"
                  >
                    Réinitialiser filtres
                  </button>
                )}
              </div>
            </div>

            {/* Onglets de Catégories (scrollable sans casser la largeur mobile) */}
            <div className="w-full min-w-0 mb-6 sm:mb-8">
              <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
                <button
                  onClick={() => setSelectedCategory('all')}
                  className={`px-4 sm:px-5 py-2 sm:py-2.5 rounded-full text-[11px] sm:text-xs font-black whitespace-nowrap flex-shrink-0 transition-all ${selectedCategory === 'all'
                    ? 'bg-[#03300D] text-white shadow-md'
                    : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
                    }`}
                >
                  Toutes les Pièces ({products.length})
                </button>
                {categories.map(c => (
                  <button
                    key={c.id}
                    onClick={() => setSelectedCategory(c.id.toString())}
                    className={`px-4 sm:px-5 py-2 sm:py-2.5 rounded-full text-[11px] sm:text-xs font-black whitespace-nowrap flex-shrink-0 transition-all ${selectedCategory === c.id.toString()
                      ? 'bg-[#03300D] text-white shadow-md'
                      : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
                      }`}
                  >
                    {c.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Grille des Pièces : STRICTEMENT 2 COLONNES PAR LIGNE SUR MOBILE & DESKTOP */}
            {loading ? (
              <div className="grid grid-cols-2 md:grid-cols-2 gap-2.5 sm:gap-6 lg:gap-8">
                {[1, 2, 3, 4].map(n => (
                  <div key={n} className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-5 border border-slate-200 animate-pulse h-56 sm:h-48"></div>
                ))}
              </div>
            ) : paginatedProducts.length === 0 ? (
              <div className="bg-white rounded-3xl border border-slate-200 p-10 sm:p-16 text-center space-y-4 shadow-sm">
                <div className="w-16 h-16 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
                  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
                <h3 className="text-lg font-black text-[#03300D] font-display">Aucune pièce ne correspond à votre recherche</h3>
                <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto">
                  Essayez un autre mot-clé ou contactez directement notre service commercial sur WhatsApp avec la photo ou référence de la pièce recherchée.
                </p>
                <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                  <button
                    onClick={() => {
                      setSelectedCategory('all');
                      setSearchQuery('');
                    }}
                    className="px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-[#03300D] text-xs font-black transition-all"
                  >
                    Afficher toutes les pièces
                  </button>
                  <a
                    href={`https://api.whatsapp.com/send?phone=${WHATSAPP_PHONE}&text=${encodeURIComponent(`Bonjour MAXI PLUS SARL, je recherche une pièce : ${searchQuery || 'Pièce BTP'}.`)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-5 py-2.5 rounded-xl btn-primary-mint text-xs font-black shadow-md"
                  >
                    Demander sur WhatsApp
                  </a>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-2 gap-2.5 sm:gap-6 lg:gap-8 w-full">
                {paginatedProducts.map(prod => (
                  <div
                    key={prod.id}
                    className="catalog-card-2col rounded-2xl sm:rounded-3xl p-2.5 sm:p-5 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 sm:gap-6 group relative overflow-hidden shadow-sm hover:shadow-xl transition-all min-w-0"
                  >
                    {/* Boîte Image avec Zoom & Badges */}
                    <div className="relative w-full sm:w-44 sm:h-44 aspect-square rounded-xl sm:rounded-2xl bg-gradient-to-br from-slate-50 to-slate-100 border border-slate-200/80 p-2 sm:p-3 flex items-center justify-center overflow-hidden flex-shrink-0">
                      <img
                        src={prod.image}
                        alt={prod.name}
                        className="w-full h-full object-contain transition-transform duration-500 group-hover:scale-110"
                        onError={(e) => { e.target.src = 'assets/images/part_filter_oil.svg'; }}
                      />
                      <div className="absolute top-1.5 left-1.5 sm:top-2 sm:left-2 bg-slate-900/85 backdrop-blur-sm text-white text-[8px] sm:text-[9px] font-mono font-bold px-1.5 sm:px-2 py-0.5 rounded-md shadow-sm max-w-[85%] truncate">
                        {prod.ref}
                      </div>
                      {prod.stock > 0 ? (
                        <div className="absolute bottom-1.5 left-1.5 sm:bottom-2 sm:left-2 bg-emerald-100 text-emerald-800 text-[8px] sm:text-[9px] font-black px-1.5 sm:px-2 py-0.5 rounded-full border border-emerald-200 shadow-sm flex items-center gap-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-pulse flex-shrink-0"></span>
                          <span className="sm:hidden">Stock ({prod.stock})</span>
                          <span className="hidden sm:inline">En Stock ({prod.stock})</span>
                        </div>
                      ) : (
                        <div className="absolute bottom-1.5 left-1.5 sm:bottom-2 sm:left-2 bg-amber-100 text-amber-800 text-[8px] sm:text-[9px] font-black px-1.5 sm:px-2 py-0.5 rounded-full border border-amber-200 shadow-sm">
                          Sur commande
                        </div>
                      )}
                    </div>

                    {/* Détails Produit */}
                    <div className="flex-1 min-w-0 w-full flex flex-col justify-between space-y-2 sm:space-y-3">
                      <div className="min-w-0">
                        <div className="flex items-center justify-between gap-1.5">
                          <span className="text-[8px] sm:text-[10px] font-black text-[#03300D] bg-[#81B39D]/20 px-2 sm:px-2.5 py-0.5 rounded-full uppercase tracking-wider truncate max-w-full">
                            {prod.brand || 'SDLG / LiuGong'}
                          </span>
                          <span className="hidden sm:inline text-[10px] text-slate-400 font-semibold truncate">{prod.category_name || 'Pièce certifiée'}</span>
                        </div>
                        <h3 className="text-[11px] sm:text-base font-black text-[#03300D] font-display mt-1 sm:mt-1.5 line-clamp-2 leading-snug min-h-[2rem] sm:min-h-0 group-hover:text-emerald-800 transition-colors">
                          {prod.name}
                        </h3>
                        <p className="hidden sm:block text-slate-500 text-xs mt-1.5 line-clamp-2 leading-relaxed">
                          {prod.description}
                        </p>
                      </div>

                      <div className="pt-2 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-3">
                        <div className="min-w-0">
                          <div className="text-[8px] sm:text-[9px] text-slate-400 font-bold uppercase">Prix TTC</div>
                          <div className="text-xs sm:text-lg font-black text-[#03300D] truncate">{formatFCFA(prod.price)}</div>
                        </div>

                        <div className="flex items-center gap-1.5 sm:gap-2 w-full sm:w-auto">
                          <a
                            href={`https://api.whatsapp.com/send?phone=${WHATSAPP_PHONE}&text=${encodeURIComponent(`Bonjour MAXI PLUS SARL, je souhaite commander la pièce : ${prod.name} (Réf : ${prod.ref}) au tarif de ${formatFCFA(prod.price)}.`)}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-1.5 sm:p-2.5 rounded-lg sm:rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 text-xs font-bold transition-all flex-shrink-0"
                            title="Commander directement sur WhatsApp (+225 07 09 36 50 23)"
                          >
                            <svg className="w-3.5 h-3.5 sm:w-4 sm:h-4 fill-current" viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" /></svg>
                          </a>

                          <button
                            onClick={() => addToCart(prod)}
                            className="flex-1 sm:flex-initial justify-center px-2 sm:px-3.5 py-1.5 sm:py-2.5 rounded-lg sm:rounded-xl btn-primary-mint text-[#03300D] font-black text-[10px] sm:text-xs shadow-sm hover:shadow-md flex items-center gap-1 sm:gap-1.5 transition-all"
                          >
                            <svg className="w-3.5 h-3.5 sm:w-4 sm:h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 4v16m8-8H4" />
                            </svg>
                            <span>Ajouter</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* BARRE DE PAGINATION PROFESSIONNELLE (20 PIÈCES PAR PAGE) */}
            {filteredProducts.length > 0 && (() => {
              const pages = [];
              if (totalCatalogPages <= 7) {
                for (let i = 1; i <= totalCatalogPages; i++) pages.push(i);
              } else {
                const set = new Set([1, totalCatalogPages, safeCatalogPage - 1, safeCatalogPage, safeCatalogPage + 1]);
                const sorted = [...set].filter(p => p >= 1 && p <= totalCatalogPages).sort((a, b) => a - b);
                for (let i = 0; i < sorted.length; i++) {
                  if (i > 0 && sorted[i] - sorted[i - 1] > 1) pages.push('...');
                  pages.push(sorted[i]);
                }
              }

              return (
                <div className="mt-10 bg-white rounded-2xl sm:rounded-3xl border border-slate-200 p-4 sm:px-6 sm:py-4 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="text-xs text-slate-600 font-semibold text-center sm:text-left">
                    Page <span className="font-black text-[#03300D]">{safeCatalogPage}</span> sur{' '}
                    <span className="font-black text-[#03300D]">{totalCatalogPages}</span> •{' '}
                    <span className="text-slate-400">20 pièces max / page ({filteredProducts.length} au total)</span>
                  </div>

                  <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2">
                    <button
                      onClick={() => goToCatalogPage(safeCatalogPage - 1)}
                      disabled={safeCatalogPage <= 1}
                      className={`px-3 sm:px-4 py-2 rounded-xl text-xs font-black flex items-center gap-1.5 border transition-all ${safeCatalogPage <= 1
                          ? 'bg-slate-50 text-slate-300 border-slate-200 cursor-not-allowed'
                          : 'bg-white text-[#03300D] border-slate-300 hover:bg-slate-50 hover:border-[#81B39D] shadow-sm'
                        }`}
                    >
                      <span>←</span>
                      <span>Précédent</span>
                    </button>

                    {pages.map((p, idx) =>
                      p === '...' ? (
                        <span key={`dots-${idx}`} className="px-2 text-xs font-bold text-slate-400">...</span>
                      ) : (
                        <button
                          key={p}
                          onClick={() => goToCatalogPage(p)}
                          className={`w-9 h-9 rounded-xl text-xs font-black transition-all flex items-center justify-center ${safeCatalogPage === p
                              ? 'bg-[#03300D] text-[#81B39D] shadow-md border border-[#03300D]'
                              : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
                            }`}
                        >
                          {p}
                        </button>
                      )
                    )}

                    <button
                      onClick={() => goToCatalogPage(safeCatalogPage + 1)}
                      disabled={safeCatalogPage >= totalCatalogPages}
                      className={`px-3 sm:px-4 py-2 rounded-xl text-xs font-black flex items-center gap-1.5 border transition-all ${safeCatalogPage >= totalCatalogPages
                          ? 'bg-slate-50 text-slate-300 border-slate-200 cursor-not-allowed'
                          : 'bg-[#03300D] text-white border-[#03300D] hover:bg-[#054a15] shadow-sm'
                        }`}
                    >
                      <span>Suivant</span>
                      <span>→</span>
                    </button>
                  </div>
                </div>
              );
            })()}

          </section>
        </>
      )}

      {/* ==============================================================
          PAGE DÉDIÉE : ENGINS EN VENTE (2 COLONNES PAR LIGNE & RESPONSIVE)
         ============================================================== */}
      {isSalePage && (
        <>
          <section className="relative pt-24 sm:pt-28 pb-10 sm:pb-14 hero-fullscreen-dark w-full">
            <div className="absolute top-0 right-1/4 w-72 h-72 bg-[#81B39D]/15 rounded-full blur-3xl pointer-events-none"></div>
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-white">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="space-y-2.5 max-w-2xl">
                  <div className="flex items-center gap-2 text-xs text-slate-300 font-semibold">
                    <a href="index.html" className="hover:text-[#81B39D] transition-colors flex items-center gap-1">
                      <span>← Accueil</span>
                    </a>
                    <span className="text-slate-500">/</span>
                    <span className="text-[#81B39D] font-bold">Engins en vente</span>
                  </div>
                  <span className="text-[10px] sm:text-xs font-extrabold uppercase tracking-widest text-[#011406] bg-[#81B39D] px-3.5 py-1 rounded-full inline-block shadow-sm">
                    EN VENTE • MATÉRIEL LOURD BTP & POIDS LOURDS
                  </span>
                  <h1 className="text-2xl sm:text-4xl lg:text-5xl font-black tracking-tight font-display leading-tight">
                    Engins en Vente Directe
                  </h1>
                  <p className="text-slate-300 text-xs sm:text-base leading-relaxed">
                    Pelles hydrauliques, chargeuses, bulldozers, camions bennes et tracteurs routiers disponibles à l'acquisition à Abidjan. Tarifs en Francs CFA.
                  </p>
                </div>

                <div className="flex flex-wrap sm:flex-col gap-2.5 sm:items-end">
                  <div className="bg-white/10 backdrop-blur-md border border-white/15 rounded-2xl px-4 py-2.5 flex items-center gap-3">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping"></span>
                    <div>
                      <div className="text-xs font-black text-white">{saleMachines.length} Engin(s) en vente</div>
                      <div className="text-[10px] text-[#81B39D]">Inspection possible à Angré Djorobité</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <section id="engins-vente" className="py-8 sm:py-12 px-3 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full min-w-0">

            {/* Barre de Recherche & Filtres par Type */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 w-full min-w-0">
              <div className="w-full md:max-w-md relative">
                <input
                  type="text"
                  placeholder="Rechercher un engin (ex: SDLG, XCMG, Pelle, HOWO)..."
                  value={saleSearchQuery}
                  onChange={(e) => setSaleSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-9 py-3 rounded-2xl bg-white border border-slate-300 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#81B39D] shadow-sm"
                />
                <svg className="w-4 h-4 sm:w-5 sm:h-5 text-slate-400 absolute left-3.5 top-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                {saleSearchQuery && (
                  <button
                    onClick={() => setSaleSearchQuery('')}
                    className="absolute right-3 top-3 text-slate-400 hover:text-slate-700 text-sm font-bold px-1"
                  >
                    ✕
                  </button>
                )}
              </div>

              <div className="text-xs font-bold text-slate-600 bg-white border border-slate-200 px-3.5 py-2 rounded-xl shadow-sm self-start md:self-auto">
                {saleMachines.length} engin(s) affiché(s)
              </div>
            </div>

            <div className="w-full min-w-0 mb-6 sm:mb-8">
              <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
                {[
                  { label: 'Tous les engins en vente', val: 'all' },
                  { label: 'Pelles Mécaniques', val: 'Pelle' },
                  { label: 'Chargeuses', val: 'Chargeuse' },
                  { label: 'Bulldozers', val: 'Bulldozer' },
                  { label: 'Poids Lourds & Tracteurs', val: 'Poids Lourd' },
                  { label: 'Chariots', val: 'Manutention' }
                ].map(f => (
                  <button
                    key={f.val}
                    onClick={() => setSelectedSaleType(f.val)}
                    className={`px-4 py-2 rounded-full text-[11px] sm:text-xs font-black whitespace-nowrap flex-shrink-0 transition-all ${selectedSaleType === f.val
                      ? 'bg-[#03300D] text-white shadow-md'
                      : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
                      }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Grille des Engins en Vente : STRICTEMENT 2 COLONNES PAR LIGNE & RESPONSIVE */}
            {loading ? (
              <div className="grid grid-cols-2 md:grid-cols-2 gap-2.5 sm:gap-6 lg:gap-8">
                {[1, 2, 3, 4].map(n => (
                  <div key={n} className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-5 border border-slate-200 animate-pulse h-64"></div>
                ))}
              </div>
            ) : saleMachines.length === 0 ? (
              <div className="bg-white rounded-3xl border border-slate-200 p-10 sm:p-16 text-center space-y-4 shadow-sm">
                <div className="w-16 h-16 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
                  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" /></svg>
                </div>
                <h3 className="text-lg font-black text-[#03300D] font-display">Aucun engin en vente ne correspond à ce filtre</h3>
                <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto">
                  Réinitialisez vos filtres ou contactez-nous directement sur WhatsApp pour connaître nos arrivages d'engins neufs et d'occasion.
                </p>
                <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                  {(selectedSaleType !== 'all' || saleSearchQuery) && (
                    <button
                      onClick={() => { setSelectedSaleType('all'); setSaleSearchQuery(''); }}
                      className="px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-[#03300D] text-xs font-black"
                    >
                      Afficher tous les engins
                    </button>
                  )}
                  <a
                    href={`https://api.whatsapp.com/send?phone=${WHATSAPP_PHONE}&text=${encodeURIComponent('Bonjour MAXI PLUS SARL, je souhaite connaître vos engins disponibles à la vente.')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-5 py-2.5 rounded-xl btn-primary-mint text-xs font-black shadow-md"
                  >
                    Contacter sur WhatsApp
                  </a>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-2 gap-2.5 sm:gap-6 lg:gap-8 w-full">
                {saleMachines.map(mach => {
                  const salePrice = parseInt(mach.sale_price) || 0;
                  const waBuyMsg = `Bonjour MAXI PLUS SARL, je suis intéressé par l'achat de l'engin : ${mach.name} (${mach.brand} ${mach.model || ''}) affiché à ${salePrice > 0 ? formatFCFA(salePrice) : 'Sur devis'}.`;

                  return (
                    <div
                      key={mach.id}
                      className="catalog-card-2col rounded-2xl sm:rounded-3xl overflow-hidden flex flex-col justify-between shadow-sm hover:shadow-2xl transition-all group min-w-0 bg-white border border-slate-200"
                    >
                      {/* Bandeau supérieur "EN VENTE" au-dessus */}
                      <div className="bg-gradient-to-r from-[#03300D] to-[#064d16] px-2.5 sm:px-5 py-1.5 sm:py-2 flex items-center justify-between gap-2 text-white">
                        <span className="inline-flex items-center gap-1 sm:gap-1.5 text-[9px] sm:text-xs font-black uppercase tracking-wider text-[#81B39D]">
                          <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                          <span>EN VENTE</span>
                        </span>
                        <span className="text-[8px] sm:text-[10px] font-bold bg-white/15 px-2 py-0.5 rounded-full truncate">
                          {mach.brand} {mach.model}
                        </span>
                      </div>

                      {/* Image Engin */}
                      <div className="relative aspect-[4/3] sm:aspect-[16/10] bg-gradient-to-br from-[#0a2e16] to-[#03300D] overflow-hidden p-2.5 sm:p-6 flex items-center justify-center">
                        <img
                          src={mach.image}
                          alt={mach.name}
                          className="w-full h-full object-contain transition-transform duration-500 group-hover:scale-105"
                          onError={(e) => { e.target.src = 'assets/images/machine_excavator.svg'; }}
                        />
                        {(mach.for_rent === 1 || mach.for_rent === true) && (
                          <div className="absolute bottom-1.5 right-1.5 sm:bottom-3 sm:right-3 bg-white/90 backdrop-blur-sm text-[#03300D] text-[8px] sm:text-[10px] font-black px-2 py-0.5 rounded-full shadow-sm">
                            Aussi en location
                          </div>
                        )}
                      </div>

                      {/* Contenu & Prix de Vente */}
                      <div className="p-2.5 sm:p-6 flex-1 flex flex-col justify-between space-y-2.5 sm:space-y-4">
                        <div className="min-w-0">
                          <div className="text-[9px] sm:text-xs font-extrabold text-[#81B39D] uppercase tracking-wider truncate">
                            {mach.type}
                          </div>
                          <h3 className="text-xs sm:text-xl font-black text-[#03300D] font-display mt-0.5 sm:mt-1 line-clamp-2 leading-snug min-h-[2rem] sm:min-h-0">
                            {mach.name}
                          </h3>
                          <p className="hidden sm:block text-slate-500 text-xs mt-2 line-clamp-2 leading-relaxed">
                            {mach.specs}
                          </p>
                        </div>

                        <div className="bg-emerald-50/70 rounded-xl sm:rounded-2xl p-2 sm:p-4 border border-emerald-200/70 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                          <div>
                            <div className="text-[8px] sm:text-[10px] text-emerald-800 font-bold uppercase tracking-wider">Prix de vente TTC</div>
                            <div className="text-xs sm:text-xl font-black text-[#03300D]">
                              {salePrice > 0 ? formatFCFA(salePrice) : 'Sur devis'}
                            </div>
                          </div>
                          {mach.price_day > 0 && (mach.for_rent === 1 || mach.for_rent === true) && (
                            <div className="hidden sm:block text-right text-[10px] text-slate-500 border-l border-emerald-200 pl-3">
                              <div>Option Location</div>
                              <div className="font-bold text-slate-700">{formatFCFA(mach.price_day)} / j</div>
                            </div>
                          )}
                        </div>

                        <div className="flex items-center gap-1.5 sm:gap-2.5">
                          <a
                            href={`https://api.whatsapp.com/send?phone=${WHATSAPP_PHONE}&text=${encodeURIComponent(waBuyMsg)}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-2 sm:p-3 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 transition-all flex-shrink-0"
                            title="Demander info achat sur WhatsApp (+225 07 09 36 50 23)"
                          >
                            <svg className="w-4 h-4 sm:w-5 sm:h-5 fill-current" viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg>
                          </a>
                          <button
                            onClick={() => setBuyingMachine(mach)}
                            className="flex-1 py-2 sm:py-3 px-2.5 sm:px-4 rounded-xl btn-primary-mint text-[#03300D] font-black text-[10px] sm:text-xs shadow-md flex items-center justify-center gap-1.5 transition-all"
                          >
                            <svg className="w-3.5 h-3.5 sm:w-4 sm:h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                            </svg>
                            <span>Acheter / Devis</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

          </section>
        </>
      )}

      {/* 7. MODAL VIDÉO INTERACTIVE */}
      {videoModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-up">
          <div className="w-full max-w-3xl bg-slate-900 rounded-3xl overflow-hidden shadow-2xl border border-white/20">
            <div className="p-4 bg-slate-800 flex items-center justify-between text-white border-b border-white/10">
              <div className="font-bold text-sm flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400"></span>
                <span>Présentation du Parc Engins & Dépôt MAXI PLUS SARL</span>
              </div>
              <button onClick={() => setVideoModalOpen(false)} className="text-slate-400 hover:text-white text-lg">✕</button>
            </div>
            <div className="p-8 text-center space-y-6">
              <div className="aspect-video bg-black rounded-2xl flex items-center justify-center relative overflow-hidden border border-white/10">
                <img src={siteData.heroThumb} alt="Vidéo" className="w-full h-full object-cover opacity-60" />
                <div className="absolute inset-0 flex flex-col items-center justify-center text-white space-y-3">
                  <div className="w-16 h-16 rounded-full bg-[#81B39D] text-[#03300D] flex items-center justify-center shadow-2xl animate-pulse">
                    <svg className="w-8 h-8 fill-current ml-1" viewBox="0 0 24 24"><path d="M8 5v14l11-7z" /></svg>
                  </div>
                  <div className="font-black text-lg">Parc Matériel & Magasin Pièces Abidjan</div>
                  <div className="text-xs text-slate-300">Angré Djorobité, Garage zone industrielle</div>
                </div>
              </div>
              <p className="text-xs text-slate-400 max-w-lg mx-auto">
                Visitez notre dépôt et nos ateliers de réparation à Abidjan pour vérifier la disponibilité de vos pièces détachées ou réserver vos engins de terrassement.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* 8. FOOTER OFFICIEL */}
      <footer className="bg-white border-t border-slate-200 pt-16 pb-12 px-4 sm:px-6 lg:px-8 mt-auto">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-10 pb-12 border-b border-slate-100">

          <div className="space-y-4 md:col-span-1">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl overflow-hidden bg-white p-1 border border-slate-200">
                <img src={siteData.logoImage} alt="MAXI PLUS SARL" className="w-full h-full object-contain" />
              </div>
              <div className="font-black text-xl text-[#03300D] font-display">MAXI PLUS SARL</div>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">
              Importation et distribution de pièces pour engins lourds et location d'équipements de terrassement en Côte d'Ivoire.
            </p>
            <div className="text-[11px] text-slate-500 font-mono space-y-1">
              <div>RCCM : {siteData.rccm}</div>
              <div>NCC : {siteData.ncc}</div>
            </div>
          </div>

          <div>
            <h4 className="text-xs font-black uppercase tracking-wider text-[#03300D] mb-4">Navigation</h4>
            <ul className="space-y-2.5 text-xs text-slate-600 font-medium">
              <li><a href="index.html#accueil" className="hover:text-[#03300D]">Accueil</a></li>
              <li><a href="index.html#services" className="hover:text-[#03300D]">Nos Services</a></li>
              <li><a href="engins-en-vente.html" className="hover:text-[#03300D] font-bold text-[#03300D]">Engins en Vente</a></li>
              <li><a href="index.html#engins-location" className="hover:text-[#03300D]">Engins en Location</a></li>
              <li><a href="pieces.html" className="hover:text-[#03300D] font-bold text-[#03300D]">Nos Pièces (Catalogue)</a></li>
              <li><a href="admin.html" className="text-[#81B39D] font-bold hover:underline">Espace Administrateur</a></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-black uppercase tracking-wider text-[#03300D] mb-4">Marques Couvertes</h4>
            <ul className="space-y-2 text-xs text-slate-600">
              {activeBrands.slice(0, 6).map(b => (
                <li key={b.id || b.name}>• {b.name}{b.description ? ` (${b.description})` : ''}</li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-black uppercase tracking-wider text-[#03300D] mb-4">Implantation & Contact</h4>
            <div className="space-y-3 text-xs text-slate-600">
              <div className="flex items-start gap-2">
                <svg className="w-4 h-4 text-[#81B39D] flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                <span>Angré Djorobité, Garage zone industrielle, Abidjan</span>
              </div>
              <div className="flex items-center gap-2">
                <svg className="w-4 h-4 text-[#81B39D] flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>
                <span>+225 07 09 36 50 23 / 05 12 33 44 55</span>
              </div>
            </div>
          </div>

        </div>

        <div className="max-w-7xl mx-auto pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-400 gap-4">
          <div>© {new Date().getFullYear()} MAXI PLUS SARL. Tarifs en Francs CFA (FCFA / XOF).</div>
          <a href="admin.html" className="text-slate-500 hover:text-[#03300D] font-bold">Connexion Admin</a>
        </div>
      </footer>

      {/* MODAL PANIER */}
      {isCartOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden flex justify-end bg-black/60 backdrop-blur-sm animate-fade-up">
          <div className="w-full max-w-lg bg-white h-full shadow-2xl flex flex-col justify-between">

            <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#03300D] text-[#81B39D] flex items-center justify-center font-bold">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" /></svg>
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-[#03300D]">Votre Commande de Pièces</h3>
                  <div className="text-xs text-slate-500">{cart.length} référence(s) sélectionnée(s)</div>
                </div>
              </div>

              <button
                onClick={() => setIsCartOpen(false)}
                className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-200"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>

            <div className="p-6 flex-1 overflow-y-auto space-y-4">
              {cart.length === 0 ? (
                <div className="text-center py-12 space-y-4">
                  <div>
                    <svg className="w-16 h-16 text-slate-300 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
                    <p className="text-sm font-bold text-slate-600">Votre panier est vide</p>
                    <p className="text-xs text-slate-400 mt-1">Parcourez le catalogue et ajoutez vos pièces.</p>
                  </div>
                  {!isPiecesPage && (
                    <a
                      href="pieces.html"
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl btn-primary-mint text-xs font-black shadow-sm"
                    >
                      <span>Parcourir Nos Pièces</span>
                      <span>→</span>
                    </a>
                  )}
                </div>
              ) : (
                <div className="space-y-3">
                  {cart.map(item => (
                    <div key={item.id} className="p-3 bg-slate-50 rounded-2xl border border-slate-200 flex items-center justify-between gap-3">
                      <div className="w-12 h-12 rounded-xl bg-white p-1 border border-slate-100 flex-shrink-0">
                        <img src={item.image} alt={item.name} className="w-full h-full object-contain" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-xs font-bold text-[#03300D] truncate">{item.name}</div>
                        <div className="text-[11px] font-mono text-slate-400">{item.ref}</div>
                        <div className="text-xs font-black text-[#03300D] mt-0.5">{formatFCFA(item.price)}</div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => updateCartQuantity(item.id, -1)}
                          className="w-7 h-7 rounded-lg bg-white border border-slate-300 flex items-center justify-center font-bold text-slate-700 hover:bg-slate-100"
                        >-</button>
                        <span className="text-xs font-bold w-4 text-center">{item.quantity}</span>
                        <button
                          onClick={() => updateCartQuantity(item.id, 1)}
                          className="w-7 h-7 rounded-lg bg-white border border-slate-300 flex items-center justify-center font-bold text-slate-700 hover:bg-slate-100"
                        >+</button>
                      </div>
                    </div>
                  ))}

                  <form onSubmit={handleCheckout} className="pt-4 border-t border-slate-200 space-y-3">
                    <h4 className="text-xs font-black uppercase text-[#03300D]">Coordonnées pour la livraison</h4>
                    <div>
                      <input
                        type="text"
                        required
                        placeholder="Nom ou Entreprise *"
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-[#81B39D] outline-none"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="tel"
                        required
                        placeholder="Téléphone / WhatsApp *"
                        value={customerPhone}
                        onChange={(e) => setCustomerPhone(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-[#81B39D] outline-none"
                      />
                      <input
                        type="text"
                        placeholder="Ville / Chantier (ex: Abidjan)"
                        value={customerCity}
                        onChange={(e) => setCustomerCity(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-[#81B39D] outline-none"
                      />
                    </div>
                    <div>
                      <textarea
                        rows="2"
                        placeholder="Précisions de livraison..."
                        value={orderNotes}
                        onChange={(e) => setOrderNotes(e.target.value)}
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-[#81B39D] outline-none resize-none"
                      ></textarea>
                    </div>

                    <button
                      type="submit"
                      disabled={isSubmittingOrder}
                      className="w-full py-3.5 rounded-xl btn-primary-mint text-xs font-extrabold shadow-lg flex items-center justify-center gap-2"
                    >
                      {isSubmittingOrder ? <span>Traitement...</span> : <span>Valider la commande • {formatFCFA(cartTotal)}</span>}
                    </button>
                  </form>
                </div>
              )}
            </div>

            {cart.length > 0 && (
              <div className="p-4 bg-slate-100 border-t border-slate-200 flex items-center justify-between">
                <span className="text-xs font-bold text-slate-600">Total :</span>
                <span className="text-lg font-black text-[#03300D]">{formatFCFA(cartTotal)}</span>
              </div>
            )}

          </div>
        </div>
      )}

      {/* MODAL RÉSERVATION ENGIN */}
      {bookingMachine && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-up">
          <div className="w-full max-w-xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden">

            <div className="p-6 bg-[#03300D] text-white flex items-center justify-between">
              <div>
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#81B39D] bg-white/10 px-2.5 py-0.5 rounded">
                  RÉSERVATION LOCATION
                </span>
                <h3 className="text-lg font-extrabold font-display mt-1">{bookingMachine.name}</h3>
                <div className="text-xs text-slate-300">{bookingMachine.brand} • {bookingMachine.model}</div>
              </div>
              <button
                onClick={() => setBookingMachine(null)}
                className="p-2 rounded-xl text-slate-300 hover:text-white hover:bg-white/10"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleMachineBooking} className="p-6 space-y-4 text-xs">

              <div className="grid grid-cols-2 gap-3 bg-slate-50 p-3.5 rounded-2xl border border-slate-200">
                <div>
                  <span className="text-slate-500 font-semibold">Tarif Jour :</span>
                  <div className="font-extrabold text-[#03300D] text-sm">{formatFCFA(bookingMachine.price_day)}</div>
                </div>
                <div>
                  <span className="text-slate-500 font-semibold">Tarif Mois :</span>
                  <div className="font-extrabold text-[#03300D] text-sm">{formatFCFA(bookingMachine.price_month)}</div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Durée :</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={rentalDuration}
                    onChange={(e) => setRentalDuration(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 outline-none"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Unité :</label>
                  <select
                    value={rentalDurationUnit}
                    onChange={(e) => setRentalDurationUnit(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 outline-none bg-white"
                  >
                    <option value="days">Jour(s)</option>
                    <option value="months">Mois</option>
                  </select>
                </div>
              </div>

              <div className="space-y-3 pt-2">
                <input
                  type="text"
                  required
                  placeholder="Nom ou Entreprise *"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 outline-none"
                />
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="tel"
                    required
                    placeholder="Téléphone / WhatsApp *"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 outline-none"
                  />
                  <input
                    type="text"
                    placeholder="Ville / Chantier *"
                    value={customerCity}
                    onChange={(e) => setCustomerCity(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 outline-none"
                  />
                </div>
              </div>

              <div className="p-3.5 bg-emerald-50 rounded-2xl border border-emerald-200 flex items-center justify-between">
                <span className="font-bold text-emerald-900">Total estimé :</span>
                <span className="text-base font-black text-emerald-800">
                  {formatFCFA(
                    (rentalDurationUnit === 'days' ? bookingMachine.price_day : bookingMachine.price_month) * (parseInt(rentalDuration) || 1)
                  )}
                </span>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setBookingMachine(null)}
                  className="flex-1 py-3 rounded-xl bg-slate-100 text-slate-700 font-bold"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingOrder}
                  className="flex-1 py-3 rounded-xl btn-primary-mint font-black shadow-md"
                >
                  {isSubmittingOrder ? 'Validation...' : 'Confirmer la Réservation'}
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

      {/* MODAL ACHAT ENGIN EN VENTE */}
      {buyingMachine && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-up">
          <div className="w-full max-w-xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden">

            <div className="p-6 bg-[#03300D] text-white flex items-center justify-between">
              <div>
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#011406] bg-[#81B39D] px-2.5 py-0.5 rounded">
                  EN VENTE • DEMANDE D'ACQUISITION
                </span>
                <h3 className="text-lg font-extrabold font-display mt-1.5">{buyingMachine.name}</h3>
                <div className="text-xs text-slate-300">{buyingMachine.brand} • {buyingMachine.model}</div>
              </div>
              <button
                onClick={() => setBuyingMachine(null)}
                className="p-2 rounded-xl text-slate-300 hover:text-white hover:bg-white/10"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleMachinePurchase} className="p-6 space-y-4 text-xs">
              <div className="bg-emerald-50 p-4 rounded-2xl border border-emerald-200 flex items-center justify-between">
                <span className="font-bold text-emerald-900">Prix de vente TTC :</span>
                <span className="text-lg font-black text-[#03300D]">
                  {(parseInt(buyingMachine.sale_price) || 0) > 0 ? formatFCFA(buyingMachine.sale_price) : 'Sur devis'}
                </span>
              </div>

              <div className="space-y-3">
                <input
                  type="text"
                  required
                  placeholder="Nom ou Entreprise *"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 outline-none"
                />
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="tel"
                    required
                    placeholder="Téléphone / WhatsApp *"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 outline-none"
                  />
                  <input
                    type="text"
                    placeholder="Ville / Chantier *"
                    value={customerCity}
                    onChange={(e) => setCustomerCity(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 outline-none"
                  />
                </div>
                <textarea
                  rows="2"
                  placeholder="Précisions (visite dépôt, demande facture proforma, livraison...)"
                  value={orderNotes}
                  onChange={(e) => setOrderNotes(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 outline-none resize-none"
                ></textarea>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setBuyingMachine(null)}
                  className="flex-1 py-3 rounded-xl bg-slate-100 text-slate-700 font-bold"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingOrder}
                  className="flex-1 py-3 rounded-xl btn-primary-mint font-black shadow-md"
                >
                  {isSubmittingOrder ? 'Validation...' : 'Confirmer la Demande d\'Achat'}
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

      {/* MODAL SUCCÈS COMMANDE & NOTIFICATION WHATSAPP DIRECTE */}
      {orderSuccess && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md animate-fade-up">
          <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl p-6 sm:p-8 text-center space-y-4 border border-slate-100">
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-inner">
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7" /></svg>
            </div>

            <div>
              <span className="text-[10px] font-black uppercase tracking-wider text-emerald-800 bg-emerald-100 px-3 py-1 rounded-full">
                {orderSuccess.isSale ? 'DEMANDE D\'ACHAT ENGIN ENREGISTRÉE' : (orderSuccess.isRental ? 'RÉSERVATION LOCATION ENREGISTRÉE' : 'COMMANDE PIÈCES ENREGISTRÉE')}
              </span>
              <h3 className="text-2xl font-black text-[#03300D] font-display mt-2">Dossier Validé avec Succès !</h3>
            </div>

            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-1.5 text-xs">
              <div className="text-slate-500 font-semibold">Numéro de référence officiel :</div>
              <div className="text-xl font-mono font-black text-[#03300D] tracking-wider">{orderSuccess.ref}</div>
              <div className="text-slate-800 font-extrabold text-sm pt-1 border-t border-slate-200/70 mt-1">
                Total : {formatFCFA(orderSuccess.total)}
              </div>
            </div>

            <div className="p-3 bg-emerald-50/80 rounded-2xl border border-emerald-200 text-[11px] text-emerald-900 leading-relaxed text-left space-y-1">
              <div className="font-bold flex items-center gap-1.5 text-emerald-800">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
                <span>Notification WhatsApp Commerciale :</span>
              </div>
              <p>
                Un récapitulatif détaillé a été préparé pour le service commercial MAXI PLUS SARL au <strong>+225 07 09 36 50 23</strong>.
              </p>
            </div>

            {orderSuccess.waUrl && (
              <a
                href={orderSuccess.waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black flex items-center justify-center gap-2 shadow-lg transition-all animate-pulse"
              >
                <svg className="w-5 h-5 fill-current flex-shrink-0" viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" /></svg>
                <span>Envoyer le message WhatsApp (+225 07 09 36 50 23)</span>
              </a>
            )}

            <button
              onClick={() => setOrderSuccess(null)}
              className="w-full py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-all"
            >
              Fermer la fenêtre
            </button>
          </div>
        </div>
      )}

      {/* BOUTON FLOTTANT WHATSAPP DIRECT (+225 07 09 36 50 23) */}
      <aside aria-label="Assistance WhatsApp">
        <a
          href={`https://api.whatsapp.com/send?phone=${WHATSAPP_PHONE}&text=${encodeURIComponent('Bonjour MAXI PLUS SARL, je souhaite demander des informations / un devis.')}`}
          target="_blank"
          rel="noopener noreferrer"
          className="fixed bottom-20 sm:bottom-6 right-4 sm:right-6 z-40 flex items-center gap-2.5 px-4 py-3 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs shadow-2xl floating-whatsapp-btn group backdrop-blur-sm border border-emerald-400/40"
          title="Discuter directement sur WhatsApp avec le service commercial (+225 07 09 36 50 23)"
        >
          <div className="relative">
            <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" /></svg>
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-amber-400 border border-emerald-800"></span>
          </div>
          <span className="hidden sm:inline">WhatsApp Express (+225 07 09 36 50 23)</span>
          <span className="sm:hidden font-extrabold text-[11px]">WhatsApp</span>
        </a>
      </aside>

      {/* BARRE D'ACTION MOBILE FLOTTANTE (BOTTOM NAV) */}
      <nav aria-label="Navigation mobile" className="sm:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#011406]/95 backdrop-blur-lg border-t border-[#81B39D]/30 py-2 px-3 flex items-center justify-around shadow-2xl">
        <button
          onClick={() => navigateTo('home')}
          className={`flex flex-col items-center gap-1 text-[10px] font-bold ${!isPiecesPage && !isSalePage && currentPage === 'home' ? 'text-[#81B39D]' : 'text-slate-400'
            }`}
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" /></svg>
          <span>Accueil</span>
        </button>

        <a
          href="engins-en-vente.html"
          className={`flex flex-col items-center gap-1 text-[10px] font-bold ${isSalePage || currentPage === 'sale' ? 'text-[#81B39D]' : 'text-slate-400'
            }`}
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" /></svg>
          <span>En vente</span>
        </a>

        <a
          href="pieces.html"
          className={`flex flex-col items-center gap-1 text-[10px] font-bold ${isPiecesPage || currentPage === 'products' ? 'text-[#81B39D]' : 'text-slate-400'
            }`}
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" /></svg>
          <span>Pièces</span>
        </a>

        <button
          onClick={() => setIsCartOpen(true)}
          className="relative flex flex-col items-center gap-1 text-[10px] font-bold text-slate-400 hover:text-white"
        >
          <div className="relative">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" /></svg>
            {cart.length > 0 && (
              <span className="absolute -top-1 -right-2 bg-emerald-500 text-[#011406] text-[9px] font-black w-4 h-4 rounded-full flex items-center justify-center">
                {cart.reduce((s, i) => s + i.quantity, 0)}
              </span>
            )}
          </div>
          <span>Panier</span>
        </button>

        <a
          href={`https://api.whatsapp.com/send?phone=${WHATSAPP_PHONE}&text=${encodeURIComponent('Bonjour MAXI PLUS SARL, je souhaite demander des informations.')}`}
          target="_blank"
          rel="noopener noreferrer"
          className="flex flex-col items-center gap-1 text-[10px] font-black text-emerald-400"
        >
          <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" /></svg>
          <span>WhatsApp</span>
        </a>
      </nav>

    </div>
  );
}

ReactDOM.render(<App />, document.getElementById('root'));
