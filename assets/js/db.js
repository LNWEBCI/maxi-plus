// assets/js/db.js - Moteur de Base de Données Client & Synchronisation LocalStorage pour MAXI PLUS SARL
// Compatible Déploiement Vercel / Hébergement Statique HTML

(function () {
  const STORAGE_KEY = 'MAXI_PLUS_DATABASE_V2';
  const AUTH_KEY = 'MAXI_PLUS_AUTH_SESSION_V2';

  // Données initiales officielles MAXI PLUS SARL (Côte d'Ivoire)
  const INITIAL_DATA = {
    products: [
      {
        id: 1,
        name: "Filtre à Huile Moteur SDLG / Weichai WD615",
        ref: "FIL-SDLG-01",
        category_id: 1,
        brand: "SDLG / Weichai",
        price: 25000,
        stock: 45,
        description: "Filtre à huile haute filtration pour chargeuses SDLG LG956L et moteurs Weichai. Protège contre l'abrasion et garantit une lubrification optimale.",
        image: "assets/images/part_filter_oil.svg",
        featured: 1,
        created_at: "2026-11-23 00:23:03"
      },
      {
        id: 2,
        name: "Filtre à Carburant Décanteur XCMG ZL50GN",
        ref: "FIL-XCMG-02",
        category_id: 1,
        brand: "XCMG",
        price: 32000,
        stock: 30,
        description: "Séparateur d'eau et filtre carburant pour chargeuse XCMG. Essentiel pour la qualité du gasoil en Côte d'Ivoire.",
        image: "assets/images/part_filter_fuel.svg",
        featured: 1,
        created_at: "2026-11-23 00:23:03"
      },
      {
        id: 3,
        name: "Dents de Godet Pelle 20T SDLG / Cat avec clavettes",
        ref: "DEN-SDLG-20T",
        category_id: 2,
        brand: "SDLG / LiuGong",
        price: 18500,
        stock: 120,
        description: "Dents renforcées en acier forgé haute résistance à l'abrasion pour godet de pelle mécanique 20-22 tonnes.",
        image: "assets/images/part_bucket_teeth.svg",
        featured: 1,
        created_at: "2026-11-23 00:23:03"
      },
      {
        id: 4,
        name: "Flexible Hydraulique 4 Nappes 5000 PSI 1 pouce",
        ref: "FLEX-HYD-5000",
        category_id: 3,
        brand: "Multimarques",
        price: 45000,
        stock: 60,
        description: "Flexible hydraulique ultra-haute pression certifié pour circuits hydrauliques de pelles et chargeuses.",
        image: "assets/images/part_hydraulic_hose.svg",
        featured: 1,
        created_at: "2026-11-23 00:23:03"
      },
      {
        id: 5,
        name: "Kit Joints Vérin de Bras LiuGong CLG922E",
        ref: "JNT-LIU-922",
        category_id: 3,
        brand: "LiuGong",
        price: 75000,
        stock: 18,
        description: "Kit complet de joints d'étanchéité Parker haute température pour vérins de levage.",
        image: "assets/images/part_seal_kit.svg",
        featured: 0,
        created_at: "2026-11-23 00:23:03"
      },
      {
        id: 6,
        name: "Plaquettes de Frein Essieu Chargeuse XCMG",
        ref: "FRN-XCMG-30",
        category_id: 4,
        brand: "XCMG",
        price: 38000,
        stock: 25,
        description: "Jeu de plaquettes de frein avant/arrière pour chargeuses série ZL50 et LW500.",
        image: "assets/images/part_brake_pads.svg",
        featured: 0,
        created_at: "2026-11-23 00:23:03"
      },
      {
        id: 7,
        name: "Fourches Forgées Chariot Élévateur Heli 3T (Paire)",
        ref: "FRC-HELI-3T",
        category_id: 5,
        brand: "Heli / Hangcha",
        price: 240000,
        stock: 8,
        description: "Paire de fourches en acier allié certifiées ISO 2330 pour chariots élévateurs 2.5T à 3.5T.",
        image: "assets/images/part_forks.svg",
        featured: 1,
        created_at: "2026-11-23 00:23:03"
      },
      {
        id: 8,
        name: "Phare de Travail LED Chantier 48W 24V Étanche",
        ref: "ELEC-LED-48W",
        category_id: 6,
        brand: "Universel",
        price: 18000,
        stock: 85,
        description: "Projecteur LED étanche IP68 antichoc pour travaux de nuit sur pelles et bulldozers.",
        image: "assets/images/part_light_led.svg",
        featured: 1,
        created_at: "2026-11-23 00:23:03"
      },
      {
        id: 9,
        name: "Pompe Hydraulique Principale SDLG 956L (Sur Commande)",
        ref: "POMP-SDLG-956",
        category_id: 7,
        brand: "SDLG",
        price: 1250000,
        stock: 5,
        description: "Pompe hydraulique d'origine à engrenages haute performance pour chargeuse sur pneus.",
        image: "assets/images/part_hydraulic_pump.svg",
        featured: 1,
        created_at: "2026-11-23 00:23:03"
      }
    ],
    categories: [
      { id: 1, name: "Filtration", slug: "filtration", description: "Filtres à huile, à air, carburant et hydrauliques pour engins", icon: "Filter" },
      { id: 2, name: "Pièces d'usure godet & chenille", slug: "usure-chenille", description: "Dents de godet, adaptateurs, patins de chenille, boulons", icon: "ShieldAlert" },
      { id: 3, name: "Hydraulique", slug: "hydraulique", description: "Flexibles haute pression, joints, raccords et joints spi", icon: "Activity" },
      { id: 4, name: "Freinage & Transmission", slug: "freinage-transmission", description: "Plaquettes, disques, courroies et embrayages", icon: "Disc" },
      { id: 5, name: "Chariots Élévateurs", slug: "chariots-elevateurs", description: "Fourches, chaînes de mât, galets, batteries et roues", icon: "Forklift" },
      { id: 6, name: "Électrique & Capteurs", slug: "electrique", description: "Capteurs, relais, faisceaux et phares LED de chantier", icon: "Zap" },
      { id: 7, name: "Moteurs & Composants Lourds", slug: "composants-lourds", description: "Moteurs complets, ponts, boîtes de transmission", icon: "Cpu" }
    ],
    machines: [
      {
        id: 1,
        name: "Pelle Hydraulique SDLG E6210F (21 Tonnes)",
        type: "Pelle Mécanique",
        brand: "SDLG",
        model: "E6211F",
        price_day: 220000,
        price_month: 4800000,
        sale_price: 48500000,
        for_rent: 1,
        for_sale: 1,
        specs: "Poids: 21.2 T | Godet: 1.0 m³ | Moteur: DDE Deutz 123 kW | Climatisation | Chenilles renforcées",
        status: "Disponible",
        image: "assets/images/machine_excavator.svg",
        featured: 1,
        created_at: "2026-11-23 00:23:03"
      },
      {
        id: 2,
        name: "Chargeuse sur Pneus XCMG ZL50GN (5 Tonnes)",
        type: "Chargeuse",
        brand: "XCMG",
        model: "ZL50GN",
        price_day: 180000,
        price_month: 3900000,
        sale_price: 36000000,
        for_rent: 1,
        for_sale: 1,
        specs: "Capacité godet: 3.0 m³ | Charge utile: 5000 kg | Moteur Weichai 162 kW | Confort cabine ROPS/FOPS",
        status: "Disponible",
        image: "assets/images/machine_loader.svg",
        featured: 1,
        created_at: "2026-11-23 00:23:03"
      },
      {
        id: 3,
        name: "Bulldozer Bouteur Shantui SD16 (17 Tonnes)",
        type: "Bulldozer",
        brand: "Shantui",
        model: "SD16",
        price_day: 260000,
        price_month: 5500000,
        sale_price: 54000000,
        for_rent: 1,
        for_sale: 0,
        specs: "Lame droite orientable 4.5 m³ | Ripper arrière 3 dents | Moteur Shangchai 120 kW",
        status: "En location",
        image: "assets/images/machine_bulldozer.svg",
        featured: 1,
        created_at: "2026-11-23 00:23:03"
      },
      {
        id: 4,
        name: "Camion Benne 6x4 Sinotruk HOWO 371HP (20 m³)",
        type: "Poids Lourd",
        brand: "Sinotruk",
        model: "HOWO 371",
        price_day: 150000,
        price_month: 3200000,
        sale_price: 42000000,
        for_rent: 1,
        for_sale: 1,
        specs: "Charge max: 30T | Benne renforcée roche 20m³ | Ponts doubles réducteurs | Idéal carrière & terrassement",
        status: "Disponible",
        image: "assets/images/machine_dump_truck.svg",
        featured: 1,
        created_at: "2026-11-23 00:23:03"
      },
      {
        id: 5,
        name: "Tracteur Routier 6x4 Shacman F3000 avec Porte-Engin",
        type: "Tracteur Poids Lourd",
        brand: "Shacman",
        model: "F3000",
        price_day: 290000,
        price_month: 6200000,
        sale_price: 58000000,
        for_rent: 1,
        for_sale: 0,
        specs: "Puissance 420 ch | Remorque surbaissée 60T 3 essieux | Transfert de pelles et bulldozers sur chantiers",
        status: "Disponible",
        image: "assets/images/machine_tractor_truck.svg",
        featured: 1,
        created_at: "2026-11-23 00:23:03"
      },
      {
        id: 6,
        name: "Chariot Élévateur Diesel Heli CPCD35 (3.5 Tonnes)",
        type: "Manutention",
        brand: "Heli",
        model: "CPCD35",
        price_day: 65000,
        price_month: 1400000,
        sale_price: 16500000,
        for_rent: 1,
        for_sale: 0,
        specs: "Capacité: 3500 kg | Hauteur mât triplex: 4.8m | Déplacement latéral des fourches | Pneus pleins souples",
        status: "En maintenance",
        image: "assets/images/machine_forklift.svg",
        featured: 1,
        created_at: "2026-11-23 00:23:03"
      }
    ],
    orders: [],
    settings: {
      hero_title: {
        key_name: "hero_title",
        value_text: "L'EXPERTISE BTP & PIÈCES D'ENGINS",
        image_url: "",
        description: "Titre principal Hero"
      },
      hero_subtitle: {
        key_name: "hero_subtitle",
        value_text: "Importation directe, distribution de pièces certifiées et location de matériel lourd en Côte d'Ivoire.",
        image_url: "",
        description: "Sous-titre Hero"
      },
      hero_badge: {
        key_name: "hero_badge",
        value_text: "LEADER PIÈCES CHINOISES & TOUTES MARQUES (SDLG, XCMG, LIUGONG, CAT)",
        image_url: "",
        description: "Badge d'accroche Hero"
      },
      hero_image: {
        key_name: "hero_image",
        value_text: "uploads/img_20261124_040547_59914e01.png",
        image_url: "uploads/img_20261124_040547_59914e01.png",
        description: "Grande image d'engin section Hero"
      },
      hero_video_thumb: {
        key_name: "hero_video_thumb",
        value_text: "uploads/img_20261124_040606_9ea999c2.png",
        image_url: "uploads/img_20261124_040606_9ea999c2.png",
        description: "Image miniature aperçu chantier dans le Hero"
      },
      logo_image: {
        key_name: "logo_image",
        value_text: "assets/images/logo.jpg",
        image_url: "assets/images/logo.jpg",
        description: "Logo officiel MAXI PLUS SARL"
      },
      service_parts_image: {
        key_name: "service_parts_image",
        value_text: "uploads/img_20261123_125940_f009a76d.png",
        image_url: "uploads/img_20261123_125940_f009a76d.png",
        description: "Image illustrant la vente de pièces détachées"
      },
      service_rental_image: {
        key_name: "service_rental_image",
        value_text: "assets/images/service_rental.svg",
        image_url: "assets/images/service_rental.svg",
        description: "Image illustrant la location d'engins lourds"
      },
      mobile_app_image: {
        key_name: "mobile_app_image",
        value_text: "assets/images/mobile_mockup.svg",
        image_url: "assets/images/mobile_mockup.svg",
        description: "Image mockup smartphone commande WhatsApp"
      },
      cta_banner_image: {
        key_name: "cta_banner_image",
        value_text: "assets/images/cta_banner.svg",
        image_url: "assets/images/cta_banner.svg",
        description: "Image de fond bannière devis d'urgence"
      }
    },
    brands: [
      { id: 1, name: "SDLG", description: "Pelles & Chargeuses", icon: "🚜", image: "", active: 1 },
      { id: 2, name: "XCMG", description: "Engins Lourds BTP", icon: "🏗️", image: "", active: 1 },
      { id: 3, name: "LIUGONG", description: "Chargeuses & Niveleuses", icon: "⚙️", image: "", active: 1 },
      { id: 4, name: "SHANTUI", description: "Bulldozers & Bouteurs", icon: "🚧", image: "", active: 1 },
      { id: 5, name: "SANY", description: "Grues & Terrassement", icon: "🛠️", image: "", active: 1 },
      { id: 6, name: "CATERPILLAR", description: "Moteurs & Pièces Cat", icon: "⚡", image: "", active: 1 },
      { id: 7, name: "KOMATSU", description: "Hydraulique & Chantiers", icon: "🔧", image: "", active: 1 },
      { id: 8, name: "HOWO SINOTRUK", description: "Bennes 6x4 & 8x4", icon: "🚛", image: "", active: 1 },
      { id: 9, name: "SHACMAN", description: "Tracteurs Routiers F3000", icon: "🚚", image: "", active: 1 },
      { id: 10, name: "WEICHAI", description: "Moteurs Diesel WD615", icon: "🔩", image: "", active: 1 },
      { id: 11, name: "CUMMINS", description: "Motorisation Industrielle", icon: "🔋", image: "", active: 1 },
      { id: 12, name: "HELI", description: "Chariots Élévateurs 3T-5T", icon: "📦", image: "", active: 1 }
    ]
  };

  // Chargement / Sauvegarde LocalStorage
  function loadDatabase() {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed.products && parsed.machines && parsed.categories && parsed.settings) {
          let dirty = false;
          if (!Array.isArray(parsed.brands)) {
            parsed.brands = JSON.parse(JSON.stringify(INITIAL_DATA.brands));
            dirty = true;
          }
          parsed.machines = parsed.machines.map(m => {
            if (m.for_sale === undefined || m.for_rent === undefined || m.sale_price === undefined) {
              dirty = true;
              const def = INITIAL_DATA.machines.find(im => im.id == m.id);
              return {
                ...m,
                for_rent: m.for_rent !== undefined ? m.for_rent : 1,
                for_sale: m.for_sale !== undefined ? m.for_sale : (def ? def.for_sale : 0),
                sale_price: m.sale_price !== undefined ? m.sale_price : (def ? def.sale_price : 0)
              };
            }
            return m;
          });
          if (dirty) saveDatabase(parsed);
          return parsed;
        }
      }
    } catch (e) {
      console.warn("Erreur lecture LocalStorage, initialisation avec les données par défaut", e);
    }
    saveDatabase(INITIAL_DATA);
    return JSON.parse(JSON.stringify(INITIAL_DATA));
  }

  function saveDatabase(data) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (e) {
      console.error("Erreur sauvegarde LocalStorage", e);
    }
  }

  let db = loadDatabase();

  // Gestion de session Auth Administrateur
  function getStoredAuth() {
    try {
      const session = localStorage.getItem(AUTH_KEY);
      if (session) {
        return JSON.parse(session);
      }
    } catch (e) {}
    return { isAuth: false, user: null };
  }

  function setStoredAuth(user) {
    localStorage.setItem(AUTH_KEY, JSON.stringify({ isAuth: true, user: user }));
  }

  function clearStoredAuth() {
    localStorage.removeItem(AUTH_KEY);
  }

  // API Publique MaxiDB
  window.MaxiDB = {
    getData: () => db,
    saveData: () => saveDatabase(db),
    resetToDefault: () => {
      db = JSON.parse(JSON.stringify(INITIAL_DATA));
      saveDatabase(db);
      return db;
    },
    getAuth: getStoredAuth,
    setAuth: setStoredAuth,
    clearAuth: clearStoredAuth,
    getInitialSiteData: () => {
      const s = db.settings;
      return {
        heroImage: s.hero_image?.image_url || "assets/images/hero_excavator.svg",
        heroThumb: s.hero_video_thumb?.image_url || "assets/images/hero_thumb.svg",
        logoImage: s.logo_image?.image_url || "assets/images/logo.jpg",
        servicePartsImage: s.service_parts_image?.image_url || "assets/images/service_parts.svg",
        serviceRentalImage: s.service_rental_image?.image_url || "assets/images/service_rental.svg",
        mobileAppImage: s.mobile_app_image?.image_url || "assets/images/mobile_mockup.svg",
        ctaBannerImage: s.cta_banner_image?.image_url || "assets/images/cta_banner.svg",
        companyName: "MAXI PLUS SARL",
        rccm: "CI-ABJ-03-2018-B13-21394",
        ncc: "1843673A",
        phone: "+225 07 09 36 50 23",
        whatsapp: "+225 07 09 36 50 23",
        email: "maxiplus.ci@gmail.com",
        location: "Angré Djorobité, Garage zone industrielle, Abidjan, Côte d'Ivoire",
        isAdmin: getStoredAuth().isAuth
      };
    }
  };

  // Convertir un fichier File en Data URL Base64
  function fileToDataUrl(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  // Helper Supabase Full-Stack REST
  function isSupabaseEnabled() {
    const cfg = window.SUPABASE_CONFIG;
    return !!(cfg && cfg.url && cfg.publishableKey && cfg.url.startsWith('https://'));
  }

  // Renouvelle la session Supabase avant expiration (le jeton d'accès dure ~1 h)
  async function getFreshAuth() {
    const cfg = window.SUPABASE_CONFIG;
    const auth = getStoredAuth();
    if (!auth?.access_token || !auth.refresh_token || !auth.expires_at) return auth;
    if (Date.now() < (auth.expires_at - 60) * 1000) return auth;
    try {
      const res = await nativeFetch(`${cfg.url}/auth/v1/token?grant_type=refresh_token`, {
        method: 'POST',
        headers: { 'apikey': cfg.publishableKey, 'Content-Type': 'application/json' },
        body: JSON.stringify({ refresh_token: auth.refresh_token })
      });
      if (!res.ok) {
        clearStoredAuth();
        return { isAuth: false, user: null };
      }
      const json = await res.json();
      const updated = {
        ...auth,
        access_token: json.access_token,
        refresh_token: json.refresh_token,
        expires_at: json.expires_at,
        user: { ...auth.user, access_token: json.access_token }
      };
      localStorage.setItem(AUTH_KEY, JSON.stringify(updated));
      return updated;
    } catch (e) {
      return auth;
    }
  }

  // Message affiché quand Supabase refuse une écriture (pas de session administrateur valide)
  const NO_ADMIN_RIGHTS_MSG = "Modification NON enregistrée : la base de données l'a refusée. " +
    "Vous êtes connecté sans compte administrateur Supabase (connexion de secours) ou votre session a expiré. " +
    "Déconnectez-vous puis reconnectez-vous avec votre compte administrateur Supabase.";

  async function sbRequest(path, method = 'GET', payload = null, extraHeaders = {}) {
    const cfg = window.SUPABASE_CONFIG;
    const auth = await getFreshAuth();
    const bearer = auth?.access_token || cfg.publishableKey;
    const isWrite = method !== 'GET';
    const headers = {
      'apikey': cfg.publishableKey,
      'Authorization': `Bearer ${bearer}`,
      'Content-Type': 'application/json',
      // Renvoie les lignes touchées : permet de détecter une écriture bloquée par les règles RLS
      ...((method === 'PATCH' || method === 'DELETE') ? { 'Prefer': 'return=representation' } : {}),
      ...extraHeaders
    };
    const res = await nativeFetch(`${cfg.url}/rest/v1/${path}`, {
      method,
      headers,
      body: payload ? JSON.stringify(payload) : undefined
    });
    const text = await res.text();
    let parsed = null;
    try { parsed = text ? JSON.parse(text) : null; } catch (e) { parsed = text; }
    if (!res.ok) {
      const rlsDenied = res.status === 401 || res.status === 403 || parsed?.code === '42501';
      const err = new Error(isWrite && rlsDenied
        ? NO_ADMIN_RIGHTS_MSG
        : (parsed?.message || parsed?.error_description || `Erreur Supabase (${res.status})`));
      err.status = res.status;
      throw err;
    }
    // Supabase répond « OK » sans rien modifier quand les règles RLS filtrent toutes les lignes
    if ((method === 'PATCH' || method === 'DELETE') && Array.isArray(parsed) && parsed.length === 0) {
      const err = new Error(NO_ADMIN_RIGHTS_MSG);
      err.status = 403;
      throw err;
    }
    return parsed;
  }

  async function handleSupabaseApi(urlStr, method, options) {
    const [pathPart, queryPart] = urlStr.split('?');
    const params = new URLSearchParams(queryPart || '');
    const cfg = window.SUPABASE_CONFIG;

    let body = null;
    if (options.body) {
      if (typeof options.body === 'string') {
        try { body = JSON.parse(options.body); } catch (e) { body = options.body; }
      } else {
        body = options.body;
      }
    }

    const jsonResponse = (data, status = 200) => {
      return new Response(JSON.stringify(data), {
        status,
        headers: { 'Content-Type': 'application/json; charset=utf-8' }
      });
    };

    try {
      // 1. products.php -> tables products & categories
      if (pathPart.endsWith('products.php')) {
        if (method === 'GET') {
          const id = params.get('id');
          const [prods, cats] = await Promise.all([
            sbRequest(id ? `products?id=eq.${id}&select=*` : 'products?select=*&order=id.desc'),
            sbRequest('categories?select=*&order=id.asc')
          ]);
          if (id) {
            if (!prods?.length) return jsonResponse({ error: 'Produit introuvable' }, 404);
            const catObj = cats.find(c => c.id == prods[0].category_id);
            return jsonResponse({ ...prods[0], category_name: catObj?.name || '' });
          }
          const enriched = (prods || []).map(p => ({
            ...p,
            category_name: cats.find(c => c.id == p.category_id)?.name || ''
          }));
          return jsonResponse({ success: true, products: enriched, categories: cats || [] });
        }
        if (method === 'POST') {
          const created = await sbRequest('products', 'POST', {
            name: body.name || 'Nouvelle Pièce',
            ref: body.ref || `REF-${Date.now()}`,
            category_id: parseInt(body.category_id) || 1,
            brand: body.brand || '',
            price: parseInt(body.price) || 0,
            stock: parseInt(body.stock) || 0,
            description: body.description || '',
            image: body.image || 'assets/images/part_filter_oil.svg',
            featured: body.featured ? 1 : 0
          }, { 'Prefer': 'return=representation' });
          return jsonResponse({ success: true, message: 'Pièce ajoutée au catalogue !', id: created?.[0]?.id });
        }
        if (method === 'PUT') {
          const updateData = {};
          ['name', 'ref', 'brand', 'description', 'image'].forEach(k => { if (body[k] !== undefined) updateData[k] = body[k]; });
          ['category_id', 'price', 'stock'].forEach(k => { if (body[k] !== undefined) updateData[k] = parseInt(body[k]) || 0; });
          if (body.featured !== undefined) updateData.featured = body.featured ? 1 : 0;
          await sbRequest(`products?id=eq.${body.id}`, 'PATCH', updateData);
          return jsonResponse({ success: true, message: 'Pièce modifiée avec succès !' });
        }
        if (method === 'DELETE') {
          const id = params.get('id');
          await sbRequest(`products?id=eq.${id}`, 'DELETE');
          return jsonResponse({ success: true, message: 'Pièce supprimée avec succès !' });
        }
      }

      // 2. machines.php -> table machines
      if (pathPart.endsWith('machines.php')) {
        if (method === 'GET') {
          const id = params.get('id');
          const forSale = params.get('for_sale');
          const forRent = params.get('for_rent');
          if (id) {
            const rows = await sbRequest(`machines?id=eq.${id}&select=*`);
            if (!rows?.length) return jsonResponse({ error: 'Engin introuvable' }, 404);
            return jsonResponse(rows[0]);
          }
          let q = 'machines?select=*&order=id.desc';
          if (forSale === '1' || forSale === 'true') q += '&for_sale=eq.1';
          if (forRent === '1' || forRent === 'true') q += '&for_rent=eq.1';
          const list = await sbRequest(q);
          return jsonResponse({ success: true, machines: list || [] });
        }
        if (method === 'POST') {
          const created = await sbRequest('machines', 'POST', {
            name: body.name || 'Nouvel Engin',
            type: body.type || 'Pelle Mécanique',
            brand: body.brand || 'SDLG',
            model: body.model || '',
            price_day: parseInt(body.price_day) || 0,
            price_month: parseInt(body.price_month) || 0,
            sale_price: parseInt(body.sale_price) || 0,
            for_rent: body.for_rent !== undefined ? (body.for_rent ? 1 : 0) : 1,
            for_sale: body.for_sale !== undefined ? (body.for_sale ? 1 : 0) : 0,
            specs: body.specs || '',
            status: body.status || 'Disponible',
            image: body.image || 'assets/images/machine_excavator.svg',
            featured: body.featured ? 1 : 0
          }, { 'Prefer': 'return=representation' });
          return jsonResponse({ success: true, message: 'Engin enregistré avec succès !', id: created?.[0]?.id });
        }
        if (method === 'PUT') {
          let updateData = {};
          if (body.status_only) {
            updateData = { status: body.status };
          } else if (body.sale_only_toggle) {
            updateData = { for_sale: body.for_sale ? 1 : 0 };
            if (body.sale_price !== undefined) updateData.sale_price = parseInt(body.sale_price) || 0;
          } else {
            ['name', 'type', 'brand', 'model', 'specs', 'status', 'image'].forEach(k => { if (body[k] !== undefined) updateData[k] = body[k]; });
            ['price_day', 'price_month', 'sale_price'].forEach(k => { if (body[k] !== undefined) updateData[k] = parseInt(body[k]) || 0; });
            ['for_rent', 'for_sale', 'featured'].forEach(k => { if (body[k] !== undefined) updateData[k] = body[k] ? 1 : 0; });
          }
          await sbRequest(`machines?id=eq.${body.id}`, 'PATCH', updateData);
          return jsonResponse({ success: true, message: 'Engin mis à jour avec succès !' });
        }
        if (method === 'DELETE') {
          const id = params.get('id');
          await sbRequest(`machines?id=eq.${id}`, 'DELETE');
          return jsonResponse({ success: true, message: 'Engin supprimé du parc !' });
        }
      }

      // 3. orders.php -> table orders
      if (pathPart.endsWith('orders.php')) {
        if (method === 'GET') {
          const [ords, prods, machs] = await Promise.all([
            sbRequest('orders?select=*&order=id.desc'),
            sbRequest('products?select=id'),
            sbRequest('machines?select=id,status')
          ]);
          const formatted = (ords || []).map(o => {
            let items = [];
            try { items = typeof o.items_json === 'string' ? JSON.parse(o.items_json) : (o.items_json || []); } catch (e) {}
            return { ...o, items };
          });
          const totalRevenue = formatted.filter(o => o.status !== 'Annulée').reduce((s, o) => s + (parseInt(o.total_amount) || 0), 0);
          return jsonResponse({
            success: true,
            orders: formatted,
            stats: {
              total_revenue: totalRevenue,
              orders_count: formatted.length,
              pending_count: formatted.filter(o => o.status === 'En attente').length,
              products_count: (prods || []).length,
              machines_available: (machs || []).filter(m => m.status === 'Disponible').length,
              machines_rented: (machs || []).filter(m => m.status === 'En location').length
            }
          });
        }
        if (method === 'POST') {
          const randomRef = 'CMD-2026-' + Math.random().toString(36).substring(2, 7).toUpperCase();
          // Pas de « return=representation » ici : un visiteur a le droit de créer une commande
          // mais pas de la relire (RLS). Demander la ligne en retour faisait échouer tout l'envoi.
          await sbRequest('orders', 'POST', {
            order_ref: randomRef,
            customer_name: body.customer_name || 'Client',
            customer_phone: body.customer_phone || '',
            customer_email: body.customer_email || '',
            customer_city: body.customer_city || 'Abidjan',
            type: body.type || 'Vente Pièces',
            items_json: Array.isArray(body.items) ? body.items : [],
            total_amount: parseInt(body.total_amount) || 0,
            status: 'En attente',
            notes: body.notes || ''
          }, { 'Prefer': 'return=minimal' });
          return jsonResponse({
            success: true,
            order_ref: randomRef,
            message: 'Votre commande a été transmise à notre service commercial MAXI PLUS !'
          });
        }
        if (method === 'PUT') {
          await sbRequest(`orders?id=eq.${body.id}`, 'PATCH', { status: body.status });
          return jsonResponse({ success: true, message: `Statut mis à jour : ${body.status}` });
        }
        if (method === 'DELETE') {
          const id = params.get('id');
          await sbRequest(`orders?id=eq.${id}`, 'DELETE');
          return jsonResponse({ success: true, message: 'Commande supprimée avec succès !' });
        }
      }

      // 4. brands.php -> table brands
      if (pathPart.endsWith('brands.php')) {
        if (method === 'GET') {
          const rows = await sbRequest('brands?select=*&order=id.asc');
          return jsonResponse({ success: true, brands: rows || [] });
        }
        if (method === 'POST') {
          const created = await sbRequest('brands', 'POST', {
            name: (body.name || 'NOUVELLE MARQUE').trim(),
            description: (body.description || 'Pièces & Engins BTP').trim(),
            icon: body.icon || '⚙️',
            image: body.image || '',
            active: body.active !== undefined ? (body.active ? 1 : 0) : 1
          }, { 'Prefer': 'return=representation' });
          return jsonResponse({ success: true, message: 'Marque ajoutée avec succès !', id: created?.[0]?.id, brand: created?.[0] });
        }
        if (method === 'PUT') {
          const updateData = {};
          if (body.name !== undefined) updateData.name = body.name.trim();
          if (body.description !== undefined) updateData.description = body.description.trim();
          if (body.icon !== undefined) updateData.icon = body.icon;
          if (body.image !== undefined) updateData.image = body.image;
          if (body.active !== undefined) updateData.active = body.active ? 1 : 0;
          await sbRequest(`brands?id=eq.${body.id}`, 'PATCH', updateData);
          return jsonResponse({ success: true, message: 'Marque modifiée avec succès !' });
        }
        if (method === 'DELETE') {
          const id = params.get('id');
          await sbRequest(`brands?id=eq.${id}`, 'DELETE');
          return jsonResponse({ success: true, message: 'Marque supprimée avec succès !' });
        }
      }

      // 5. site_settings.php -> table site_settings
      if (pathPart.endsWith('site_settings.php')) {
        if (method === 'GET') {
          const rows = await sbRequest('site_settings?select=*');
          const map = {};
          (rows || []).forEach(r => { map[r.key_name] = r; });
          return jsonResponse({ success: true, settings: map });
        }
        if (method === 'POST') {
          const key = body.key_name;
          if (!key) return jsonResponse({ error: 'Clé requise' }, 400);
          await sbRequest('site_settings?on_conflict=key_name', 'POST', {
            key_name: key,
            value_text: body.value_text || '',
            image_url: body.image_url || '',
            description: body.description || '',
            updated_at: new Date().toISOString()
          }, { 'Prefer': 'resolution=merge-duplicates' });
          return jsonResponse({ success: true, message: 'Image / Contenu du site mis à jour avec succès !' });
        }
      }

      // 6. auth.php
      if (pathPart.endsWith('auth.php')) {
        const action = params.get('action');
        if (method === 'GET' && action === 'check') {
          const session = getStoredAuth();
          return jsonResponse({ authenticated: session.isAuth, user: session.user });
        }
        if (method === 'POST' && action === 'login') {
          const email = (body.email || '').trim().toLowerCase();
          const pwd = (body.password || '').trim();
          // Tentative Auth Supabase réelle, avec repli sur compte admin configuré si Auth non créé
          try {
            const authRes = await nativeFetch(`${cfg.url}/auth/v1/token?grant_type=password`, {
              method: 'POST',
              headers: { 'apikey': cfg.publishableKey, 'Content-Type': 'application/json' },
              body: JSON.stringify({ email, password: pwd })
            });
            if (authRes.ok) {
              const authJson = await authRes.json();
              const user = { id: authJson.user?.id || 1, name: 'Administrateur MAXI PLUS', email, role: 'admin', access_token: authJson.access_token };
              localStorage.setItem(AUTH_KEY, JSON.stringify({
                isAuth: true,
                user,
                access_token: authJson.access_token,
                refresh_token: authJson.refresh_token,
                expires_at: authJson.expires_at
              }));
              return jsonResponse({ success: true, user, message: 'Connexion Supabase réussie.' });
            }
            const errJson = await authRes.json().catch(() => ({}));
            if (errJson.error_code === 'email_not_confirmed' || /not confirmed/i.test(errJson.msg || errJson.error_description || '')) {
              return jsonResponse({ success: false, error: 'Votre e-mail n\'est pas encore confirmé. Cliquez sur le lien reçu par e-mail, puis reconnectez-vous.' }, 401);
            }
          } catch (e) {}
          if (email === 'admin@maxiplus.ci' && pwd === 'Admin226') {
            // Connexion de secours : sans session Supabase, la base refuse lectures des commandes et écritures
            const user = { id: 1, name: 'Administrateur MAXI PLUS', email: 'admin@maxiplus.ci', role: 'admin', fallback: true };
            setStoredAuth(user);
            return jsonResponse({ success: true, user, message: 'Connexion de secours.' });
          }
          return jsonResponse({ success: false, error: 'Identifiants invalides' }, 401);
        }
        if (method === 'POST' && action === 'signup') {
          const email = (body.email || '').trim().toLowerCase();
          const pwd = body.password || '';
          const inviteCode = (body.invite_code || '').trim();
          if (!email || pwd.length < 8 || !inviteCode) {
            return jsonResponse({ success: false, error: 'E-mail, mot de passe (8 caractères minimum) et code d\'invitation sont obligatoires.' }, 400);
          }
          // Après confirmation, Supabase renvoie vers cette même page d'administration
          const redirectTo = window.location.origin + window.location.pathname;
          try {
            const res = await nativeFetch(`${cfg.url}/auth/v1/signup?redirect_to=${encodeURIComponent(redirectTo)}`, {
              method: 'POST',
              headers: { 'apikey': cfg.publishableKey, 'Content-Type': 'application/json' },
              body: JSON.stringify({ email, password: pwd, data: { invite_code: inviteCode } })
            });
            const json = await res.json().catch(() => ({}));
            if (res.ok) {
              return jsonResponse({ success: true, message: `Compte créé. Un e-mail de confirmation a été envoyé à ${email}. Cliquez sur le lien qu'il contient, puis connectez-vous.` });
            }
            const msg = json.msg || json.error_description || json.message || '';
            if (/database error saving new user|invalid_invite_code/i.test(msg) || res.status === 500) {
              return jsonResponse({ success: false, error: 'Code d\'invitation invalide.' }, 403);
            }
            if (json.error_code === 'weak_password' || /password/i.test(msg)) {
              return jsonResponse({ success: false, error: 'Mot de passe trop faible : utilisez au moins 8 caractères avec lettres et chiffres.' }, 400);
            }
            if (json.error_code === 'over_email_send_rate_limit' || res.status === 429) {
              return jsonResponse({ success: false, error: 'Trop de tentatives. Réessayez dans quelques minutes.' }, 429);
            }
            return jsonResponse({ success: false, error: msg || 'Inscription impossible pour le moment.' }, res.status);
          } catch (e) {
            return jsonResponse({ success: false, error: 'Impossible de joindre Supabase.' }, 502);
          }
        }
        if (method === 'POST' && action === 'logout') {
          clearStoredAuth();
          return jsonResponse({ success: true, message: 'Déconnexion réussie.' });
        }
      }

      // 7. upload.php -> Storage Base64 ou Supabase Storage
      if (pathPart.endsWith('upload.php')) {
        if (method === 'POST') {
          let file = body instanceof FormData ? body.get('image') : null;
          if (file && file instanceof File) {
            const dataUrl = await fileToDataUrl(file);
            return jsonResponse({ success: true, url: dataUrl, message: 'Photo enregistrée avec succès !' });
          }
          return jsonResponse({ error: 'Aucun fichier valide' }, 400);
        }
      }
    } catch (err) {
      // Lecture : repli sur les données locales pour que le site public reste affiché
      if (method === 'GET') {
        console.error('Supabase API Error, fallback local:', err);
        return handleMockApi(urlStr, method, options);
      }
      // Écriture : ne JAMAIS simuler un succès en local, sinon rien n'arrive dans la base
      console.error('Supabase API Error (écriture refusée):', err);
      return jsonResponse({ success: false, error: err.message || 'Erreur Supabase' }, err.status || 500);
    }

    return jsonResponse({ error: 'Endpoint non trouvé' }, 404);
  }

  // Interception universelle de fetch() pour router vers Supabase Full-Stack ou LocalStorage
  const nativeFetch = window.fetch.bind(window);

  window.fetch = async function (resource, options = {}) {
    const urlString = typeof resource === 'string' ? resource : (resource?.url || '');
    const method = (options.method || 'GET').toUpperCase();

    if (urlString.includes('api/')) {
      if (isSupabaseEnabled()) {
        return handleSupabaseApi(urlString, method, options);
      }
      return handleMockApi(urlString, method, options);
    }

    return nativeFetch(resource, options);
  };

  async function handleMockApi(urlStr, method, options) {
    // Normaliser l'URL pour extraire le fichier et les paramètres
    const [pathPart, queryPart] = urlStr.split('?');
    const params = new URLSearchParams(queryPart || '');
    let body = null;

    if (options.body) {
      if (typeof options.body === 'string') {
        try {
          body = JSON.parse(options.body);
        } catch (e) {
          body = options.body;
        }
      } else {
        body = options.body; // FormData ou Object
      }
    }

    // Réponse utilitaire
    const jsonResponse = (data, status = 200) => {
      return new Response(JSON.stringify(data), {
        status: status,
        headers: { 'Content-Type': 'application/json; charset=utf-8' }
      });
    };

    // 1. /api/products.php
    if (pathPart.endsWith('products.php')) {
      if (method === 'GET') {
        const id = params.get('id');
        const cat = params.get('category');
        const search = params.get('search');
        const brand = params.get('brand');

        if (id) {
          const item = db.products.find(p => p.id == id);
          if (!item) return jsonResponse({ error: 'Produit introuvable' }, 404);
          const catObj = db.categories.find(c => c.id == item.category_id);
          return jsonResponse({ ...item, category_name: catObj?.name || '' });
        }

        let list = [...db.products];
        if (cat && cat !== 'all') {
          list = list.filter(p => p.category_id == cat || db.categories.find(c => c.slug === cat)?.id == p.category_id);
        }
        if (brand && brand !== 'all') {
          list = list.filter(p => p.brand?.toLowerCase().includes(brand.toLowerCase()));
        }
        if (search) {
          const s = search.toLowerCase();
          list = list.filter(p => p.name?.toLowerCase().includes(s) || p.ref?.toLowerCase().includes(s) || p.brand?.toLowerCase().includes(s));
        }

        // Associer le nom de catégorie
        list = list.map(p => {
          const c = db.categories.find(cat => cat.id == p.category_id);
          return { ...p, category_name: c?.name || '' };
        });

        return jsonResponse({
          success: true,
          products: list,
          categories: db.categories
        });
      }

      if (method === 'POST') {
        const newId = (db.products.reduce((max, p) => Math.max(max, p.id || 0), 0) || 0) + 1;
        const newProduct = {
          id: newId,
          name: body.name || 'Nouvelle Pièce',
          ref: body.ref || `REF-${newId}`,
          category_id: parseInt(body.category_id) || 1,
          brand: body.brand || '',
          price: parseInt(body.price) || 0,
          stock: parseInt(body.stock) || 0,
          description: body.description || '',
          image: body.image || 'assets/images/part_filter_oil.svg',
          featured: body.featured ? 1 : 0,
          created_at: new Date().toISOString().replace('T', ' ').substring(0, 19)
        };
        db.products.unshift(newProduct);
        saveDatabase(db);
        return jsonResponse({ success: true, message: 'Pièce ajoutée au catalogue !', id: newId });
      }

      if (method === 'PUT') {
        const idx = db.products.findIndex(p => p.id == body.id);
        if (idx >= 0) {
          db.products[idx] = {
            ...db.products[idx],
            name: body.name !== undefined ? body.name : db.products[idx].name,
            ref: body.ref !== undefined ? body.ref : db.products[idx].ref,
            category_id: body.category_id !== undefined ? parseInt(body.category_id) : db.products[idx].category_id,
            brand: body.brand !== undefined ? body.brand : db.products[idx].brand,
            price: body.price !== undefined ? parseInt(body.price) : db.products[idx].price,
            stock: body.stock !== undefined ? parseInt(body.stock) : db.products[idx].stock,
            description: body.description !== undefined ? body.description : db.products[idx].description,
            image: body.image !== undefined ? body.image : db.products[idx].image,
            featured: body.featured !== undefined ? (body.featured ? 1 : 0) : db.products[idx].featured
          };
          saveDatabase(db);
          return jsonResponse({ success: true, message: 'Pièce modifiée avec succès !' });
        }
        return jsonResponse({ error: 'Pièce non trouvée' }, 404);
      }

      if (method === 'DELETE') {
        const id = params.get('id');
        db.products = db.products.filter(p => p.id != id);
        saveDatabase(db);
        return jsonResponse({ success: true, message: 'Pièce supprimée avec succès !' });
      }
    }

    // 2. /api/machines.php
    if (pathPart.endsWith('machines.php')) {
      if (method === 'GET') {
        const id = params.get('id');
        const status = params.get('status');
        const type = params.get('type');
        const forSale = params.get('for_sale');
        const forRent = params.get('for_rent');

        if (id) {
          const item = db.machines.find(m => m.id == id);
          if (!item) return jsonResponse({ error: 'Engin introuvable' }, 404);
          return jsonResponse(item);
        }

        let list = [...db.machines];
        if (status && status !== 'all') {
          list = list.filter(m => m.status === status);
        }
        if (type && type !== 'all') {
          list = list.filter(m => m.type?.toLowerCase().includes(type.toLowerCase()));
        }
        if (forSale === '1' || forSale === 'true') {
          list = list.filter(m => m.for_sale == 1 || m.for_sale === true);
        }
        if (forRent === '1' || forRent === 'true') {
          list = list.filter(m => m.for_rent === undefined || m.for_rent == 1 || m.for_rent === true);
        }

        return jsonResponse({
          success: true,
          machines: list
        });
      }

      if (method === 'POST') {
        const newId = (db.machines.reduce((max, m) => Math.max(max, m.id || 0), 0) || 0) + 1;
        const newMachine = {
          id: newId,
          name: body.name || 'Nouvel Engin',
          type: body.type || 'Pelle Mécanique',
          brand: body.brand || 'SDLG',
          model: body.model || '',
          price_day: parseInt(body.price_day) || 0,
          price_month: parseInt(body.price_month) || 0,
          sale_price: parseInt(body.sale_price) || 0,
          for_rent: body.for_rent !== undefined ? (body.for_rent ? 1 : 0) : 1,
          for_sale: body.for_sale !== undefined ? (body.for_sale ? 1 : 0) : 0,
          specs: body.specs || '',
          status: body.status || 'Disponible',
          image: body.image || 'assets/images/machine_excavator.svg',
          featured: body.featured ? 1 : 0,
          created_at: new Date().toISOString().replace('T', ' ').substring(0, 19)
        };
        db.machines.unshift(newMachine);
        saveDatabase(db);
        return jsonResponse({ success: true, message: 'Engin enregistré avec succès !', id: newId });
      }

      if (method === 'PUT') {
        const idx = db.machines.findIndex(m => m.id == body.id);
        if (idx >= 0) {
          if (body.status_only) {
            db.machines[idx].status = body.status;
          } else if (body.sale_only_toggle) {
            db.machines[idx].for_sale = body.for_sale ? 1 : 0;
            if (body.sale_price !== undefined) {
              db.machines[idx].sale_price = parseInt(body.sale_price) || 0;
            }
          } else {
            db.machines[idx] = {
              ...db.machines[idx],
              name: body.name !== undefined ? body.name : db.machines[idx].name,
              type: body.type !== undefined ? body.type : db.machines[idx].type,
              brand: body.brand !== undefined ? body.brand : db.machines[idx].brand,
              model: body.model !== undefined ? body.model : db.machines[idx].model,
              price_day: body.price_day !== undefined ? parseInt(body.price_day) : db.machines[idx].price_day,
              price_month: body.price_month !== undefined ? parseInt(body.price_month) : db.machines[idx].price_month,
              sale_price: body.sale_price !== undefined ? parseInt(body.sale_price) : (db.machines[idx].sale_price || 0),
              for_rent: body.for_rent !== undefined ? (body.for_rent ? 1 : 0) : (db.machines[idx].for_rent !== undefined ? db.machines[idx].for_rent : 1),
              for_sale: body.for_sale !== undefined ? (body.for_sale ? 1 : 0) : (db.machines[idx].for_sale || 0),
              specs: body.specs !== undefined ? body.specs : db.machines[idx].specs,
              status: body.status !== undefined ? body.status : db.machines[idx].status,
              image: body.image !== undefined ? body.image : db.machines[idx].image,
              featured: body.featured !== undefined ? (body.featured ? 1 : 0) : db.machines[idx].featured
            };
          }
          saveDatabase(db);
          return jsonResponse({ success: true, message: 'Engin mis à jour avec succès !' });
        }
        return jsonResponse({ error: 'Engin non trouvé' }, 404);
      }

      if (method === 'DELETE') {
        const id = params.get('id');
        db.machines = db.machines.filter(m => m.id != id);
        saveDatabase(db);
        return jsonResponse({ success: true, message: 'Engin supprimé du parc !' });
      }
    }

    // 3. /api/orders.php
    if (pathPart.endsWith('orders.php')) {
      if (method === 'GET') {
        const id = params.get('id');
        const status = params.get('status');

        if (id) {
          const item = db.orders.find(o => o.id == id);
          if (!item) return jsonResponse({ error: 'Commande introuvable' }, 404);
          let items = [];
          try { items = typeof item.items_json === 'string' ? JSON.parse(item.items_json) : item.items_json; } catch (e) {}
          return jsonResponse({ ...item, items });
        }

        let list = [...db.orders];
        if (status && status !== 'all') {
          list = list.filter(o => o.status === status);
        }

        const formatted = list.map(o => {
          let items = [];
          try { items = typeof o.items_json === 'string' ? JSON.parse(o.items_json) : o.items_json; } catch (e) {}
          return { ...o, items };
        });

        // Calcul statistiques
        const totalRevenue = db.orders
          .filter(o => o.status !== 'Annulée')
          .reduce((sum, o) => sum + (parseInt(o.total_amount) || 0), 0);

        const stats = {
          total_revenue: totalRevenue,
          orders_count: db.orders.length,
          pending_count: db.orders.filter(o => o.status === 'En attente').length,
          products_count: db.products.length,
          machines_available: db.machines.filter(m => m.status === 'Disponible').length,
          machines_rented: db.machines.filter(m => m.status === 'En location').length
        };

        return jsonResponse({
          success: true,
          orders: formatted,
          stats: stats
        });
      }

      if (method === 'POST') {
        const newId = (db.orders.reduce((max, o) => Math.max(max, o.id || 0), 0) || 0) + 1;
        const randomRef = 'CMD-2026-' + Math.random().toString(36).substring(2, 7).toUpperCase();
        const itemsArr = Array.isArray(body.items) ? body.items : [];
        const now = new Date();
        const pad = (n) => String(n).padStart(2, '0');
        const localCreated = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;

        const newOrder = {
          id: newId,
          order_ref: randomRef,
          customer_name: body.customer_name || 'Client',
          customer_phone: body.customer_phone || '',
          customer_email: body.customer_email || '',
          customer_city: body.customer_city || 'Abidjan',
          type: body.type || 'Vente Pièces',
          items_json: JSON.stringify(itemsArr),
          total_amount: parseInt(body.total_amount) || 0,
          status: 'En attente',
          notes: body.notes || '',
          created_at: localCreated
        };
        db.orders.unshift(newOrder);
        saveDatabase(db);
        return jsonResponse({
          success: true,
          order_ref: randomRef,
          id: newId,
          message: 'Votre commande a été transmise à notre service commercial MAXI PLUS !'
        });
      }

      if (method === 'PUT') {
        const idx = db.orders.findIndex(o => o.id == body.id);
        if (idx >= 0) {
          db.orders[idx].status = body.status;
          saveDatabase(db);
          return jsonResponse({ success: true, message: `Statut mis à jour : ${body.status}` });
        }
        return jsonResponse({ error: 'Commande non trouvée' }, 404);
      }

      if (method === 'DELETE') {
        const id = params.get('id');
        db.orders = db.orders.filter(o => o.id != id);
        saveDatabase(db);
        return jsonResponse({ success: true, message: 'Commande supprimée avec succès !' });
      }
    }

    // 4. /api/site_settings.php
    if (pathPart.endsWith('site_settings.php')) {
      if (method === 'GET') {
        return jsonResponse({
          success: true,
          settings: db.settings
        });
      }

      if (method === 'POST') {
        const key = body.key_name;
        if (!key) return jsonResponse({ error: 'Clé requise' }, 400);

        db.settings[key] = {
          key_name: key,
          value_text: body.value_text || '',
          image_url: body.image_url || '',
          description: body.description || db.settings[key]?.description || '',
          updated_at: new Date().toISOString().replace('T', ' ').substring(0, 19)
        };
        saveDatabase(db);
        return jsonResponse({
          success: true,
          message: 'Image / Contenu du site mis à jour avec succès !'
        });
      }
    }

    // 5. /api/auth.php
    if (pathPart.endsWith('auth.php')) {
      const action = params.get('action');

      if (method === 'GET' && action === 'check') {
        const session = getStoredAuth();
        return jsonResponse({
          authenticated: session.isAuth,
          user: session.user
        });
      }

      if (method === 'POST' && action === 'login') {
        const email = (body.email || '').trim().toLowerCase();
        const pwd = (body.password || '').trim();

        if (email === 'admin@maxiplus.ci' && pwd === 'Admin226') {
          const user = {
            id: 1,
            name: 'Administrateur MAXI PLUS',
            email: 'admin@maxiplus.ci',
            role: 'admin'
          };
          setStoredAuth(user);
          return jsonResponse({
            success: true,
            user: user,
            message: 'Connexion réussie.'
          });
        }
        return jsonResponse({ success: false, error: 'Identifiants invalides.' }, 401);
      }

      if (method === 'POST' && action === 'logout') {
        clearStoredAuth();
        return jsonResponse({ success: true, message: 'Déconnexion réussie.' });
      }
    }

    // 6. /api/upload.php
    if (pathPart.endsWith('upload.php')) {
      if (method === 'POST') {
        try {
          let file = null;
          if (body instanceof FormData) {
            file = body.get('image');
          }
          if (file && file instanceof File) {
            const dataUrl = await fileToDataUrl(file);
            return jsonResponse({
              success: true,
              url: dataUrl,
              message: 'Photo enregistrée avec succès !'
            });
          }
          return jsonResponse({ error: 'Aucun fichier valide' }, 400);
        } catch (err) {
          return jsonResponse({ error: 'Erreur lors du traitement du fichier' }, 500);
        }
      }
    }

    // 7. /api/brands.php
    if (pathPart.endsWith('brands.php')) {
      if (!Array.isArray(db.brands)) {
        db.brands = JSON.parse(JSON.stringify(INITIAL_DATA.brands));
        saveDatabase(db);
      }

      if (method === 'GET') {
        const id = params.get('id');
        if (id) {
          const item = db.brands.find(b => b.id == id);
          if (!item) return jsonResponse({ error: 'Marque introuvable' }, 404);
          return jsonResponse(item);
        }
        return jsonResponse({
          success: true,
          brands: [...db.brands]
        });
      }

      if (method === 'POST') {
        const newId = (db.brands.reduce((max, b) => Math.max(max, b.id || 0), 0) || 0) + 1;
        const newBrand = {
          id: newId,
          name: (body.name || 'NOUVELLE MARQUE').trim(),
          description: (body.description || 'Pièces & Engins BTP').trim(),
          icon: body.icon || '⚙️',
          image: body.image || '',
          active: body.active !== undefined ? (body.active ? 1 : 0) : 1,
          created_at: new Date().toISOString().replace('T', ' ').substring(0, 19)
        };
        db.brands.push(newBrand);
        saveDatabase(db);
        return jsonResponse({ success: true, message: 'Marque ajoutée avec succès !', id: newId, brand: newBrand });
      }

      if (method === 'PUT') {
        const idx = db.brands.findIndex(b => b.id == body.id);
        if (idx >= 0) {
          db.brands[idx] = {
            ...db.brands[idx],
            name: body.name !== undefined ? body.name.trim() : db.brands[idx].name,
            description: body.description !== undefined ? body.description.trim() : db.brands[idx].description,
            icon: body.icon !== undefined ? body.icon : db.brands[idx].icon,
            image: body.image !== undefined ? body.image : db.brands[idx].image,
            active: body.active !== undefined ? (body.active ? 1 : 0) : db.brands[idx].active
          };
          saveDatabase(db);
          return jsonResponse({ success: true, message: 'Marque modifiée avec succès !' });
        }
        return jsonResponse({ error: 'Marque non trouvée' }, 404);
      }

      if (method === 'DELETE') {
        const id = params.get('id');
        db.brands = db.brands.filter(b => b.id != id);
        saveDatabase(db);
        return jsonResponse({ success: true, message: 'Marque supprimée avec succès !' });
      }
    }

    return jsonResponse({ error: 'Endpoint non trouvé' }, 404);
  }
})();
