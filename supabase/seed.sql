-- ==============================================================================
-- DONNÉES INITIALES MAXI PLUS SARL (SEED POSTGRESQL)
-- ==============================================================================

-- 1. Catégories
insert into public.categories (id, name, slug, description, icon) values
  (1, 'Filtration', 'filtration', 'Filtres à huile, à air, carburant et hydrauliques pour engins', 'Filter'),
  (2, 'Pièces d''usure godet & chenille', 'usure-chenille', 'Dents de godet, adaptateurs, patins de chenille, boulons', 'ShieldAlert'),
  (3, 'Hydraulique', 'hydraulique', 'Flexibles haute pression, joints, raccords et joints spi', 'Activity'),
  (4, 'Freinage & Transmission', 'freinage-transmission', 'Plaquettes, disques, courroies et embrayages', 'Disc'),
  (5, 'Chariots Élévateurs', 'chariots-elevateurs', 'Fourches, chaînes de mât, galets, batteries et roues', 'Forklift'),
  (6, 'Électrique & Capteurs', 'electrique', 'Capteurs, relais, faisceaux et phares LED de chantier', 'Zap'),
  (7, 'Moteurs & Composants Lourds', 'composants-lourds', 'Moteurs complets, ponts, boîtes de transmission', 'Cpu')
on conflict (id) do nothing;

-- 2. Pièces détachées
insert into public.products (id, name, ref, category_id, brand, price, stock, description, image, featured, created_at) values
  (1, 'Filtre à Huile Moteur SDLG / Weichai WD615', 'FIL-SDLG-01', 1, 'SDLG / Weichai', 25000, 45, 'Filtre à huile haute filtration pour chargeuses SDLG LG956L et moteurs Weichai. Protège contre l''abrasion et garantit une lubrification optimale.', 'assets/images/part_filter_oil.svg', 1, '2026-11-23 00:23:03+00'),
  (2, 'Filtre à Carburant Décanteur XCMG ZL50GN', 'FIL-XCMG-02', 1, 'XCMG', 32000, 30, 'Séparateur d''eau et filtre carburant pour chargeuse XCMG. Essentiel pour la qualité du gasoil en Côte d''Ivoire.', 'assets/images/part_filter_fuel.svg', 1, '2026-11-23 00:23:03+00'),
  (3, 'Dents de Godet Pelle 20T SDLG / Cat avec clavettes', 'DEN-SDLG-20T', 2, 'SDLG / LiuGong', 18500, 120, 'Dents renforcées en acier forgé haute résistance à l''abrasion pour godet de pelle mécanique 20-22 tonnes.', 'assets/images/part_bucket_teeth.svg', 1, '2026-11-23 00:23:03+00'),
  (4, 'Flexible Hydraulique 4 Nappes 5000 PSI 1 pouce', 'FLEX-HYD-5000', 3, 'Multimarques', 45000, 60, 'Flexible hydraulique ultra-haute pression certifié pour circuits hydrauliques de pelles et chargeuses.', 'assets/images/part_hydraulic_hose.svg', 1, '2026-11-23 00:23:03+00'),
  (5, 'Kit Joints Vérin de Bras LiuGong CLG922E', 'JNT-LIU-922', 3, 'LiuGong', 75000, 18, 'Kit complet de joints d''étanchéité Parker haute température pour vérins de levage.', 'assets/images/part_seal_kit.svg', 0, '2026-11-23 00:23:03+00'),
  (6, 'Plaquettes de Frein Essieu Chargeuse XCMG', 'FRN-XCMG-30', 4, 'XCMG', 38000, 25, 'Jeu de plaquettes de frein avant/arrière pour chargeuses série ZL50 et LW500.', 'assets/images/part_brake_pads.svg', 0, '2026-11-23 00:23:03+00'),
  (7, 'Fourches Forgées Chariot Élévateur Heli 3T (Paire)', 'FRC-HELI-3T', 5, 'Heli / Hangcha', 240000, 8, 'Paire de fourches en acier allié certifiées ISO 2330 pour chariots élévateurs 2.5T à 3.5T.', 'assets/images/part_forks.svg', 1, '2026-11-23 00:23:03+00'),
  (8, 'Phare de Travail LED Chantier 48W 24V Étanche', 'ELEC-LED-48W', 6, 'Universel', 18000, 85, 'Projecteur LED étanche IP68 antichoc pour travaux de nuit sur pelles et bulldozers.', 'assets/images/part_light_led.svg', 1, '2026-11-23 00:23:03+00'),
  (9, 'Pompe Hydraulique Principale SDLG 956L (Sur Commande)', 'POMP-SDLG-956', 7, 'SDLG', 1250000, 5, 'Pompe hydraulique d''origine à engrenages haute performance pour chargeuse sur pneus.', 'assets/images/part_hydraulic_pump.svg', 1, '2026-11-23 00:23:03+00')
on conflict (id) do nothing;

-- 3. Engins (Location & En Vente)
insert into public.machines (id, name, type, brand, model, price_day, price_month, sale_price, for_rent, for_sale, specs, status, image, featured, created_at) values
  (1, 'Pelle Hydraulique SDLG E6210F (21 Tonnes)', 'Pelle Mécanique', 'SDLG', 'E6211F', 220000, 4800000, 48500000, 1, 1, 'Poids: 21.2 T | Godet: 1.0 m³ | Moteur: DDE Deutz 123 kW | Climatisation | Chenilles renforcées', 'Disponible', 'assets/images/machine_excavator.svg', 1, '2026-11-23 00:23:03+00'),
  (2, 'Chargeuse sur Pneus XCMG ZL50GN (5 Tonnes)', 'Chargeuse', 'XCMG', 'ZL50GN', 180000, 3900000, 36000000, 1, 1, 'Capacité godet: 3.0 m³ | Charge utile: 5000 kg | Moteur Weichai 162 kW | Confort cabine ROPS/FOPS', 'Disponible', 'assets/images/machine_loader.svg', 1, '2026-11-23 00:23:03+00'),
  (3, 'Bulldozer Bouteur Shantui SD16 (17 Tonnes)', 'Bulldozer', 'Shantui', 'SD16', 260000, 5500000, 54000000, 1, 0, 'Lame droite orientable 4.5 m³ | Ripper arrière 3 dents | Moteur Shangchai 120 kW', 'En location', 'assets/images/machine_bulldozer.svg', 1, '2026-11-23 00:23:03+00'),
  (4, 'Camion Benne 6x4 Sinotruk HOWO 371HP (20 m³)', 'Poids Lourd', 'Sinotruk', 'HOWO 371', 150000, 3200000, 42000000, 1, 1, 'Charge max: 30T | Benne renforcée roche 20m³ | Ponts doubles réducteurs | Idéal carrière & terrassement', 'Disponible', 'assets/images/machine_dump_truck.svg', 1, '2026-11-23 00:23:03+00'),
  (5, 'Tracteur Routier 6x4 Shacman F3000 avec Porte-Engin', 'Tracteur Poids Lourd', 'Shacman', 'F3000', 290000, 6200000, 58000000, 1, 0, 'Puissance 420 ch | Remorque surbaissée 60T 3 essieux | Transfert de pelles et bulldozers sur chantiers', 'Disponible', 'assets/images/machine_tractor_truck.svg', 1, '2026-11-23 00:23:03+00'),
  (6, 'Chariot Élévateur Diesel Heli CPCD35 (3.5 Tonnes)', 'Manutention', 'Heli', 'CPCD35', 65000, 1400000, 16500000, 1, 0, 'Capacité: 3500 kg | Hauteur mât triplex: 4.8m | Déplacement latéral des fourches | Pneus pleins souples', 'En maintenance', 'assets/images/machine_forklift.svg', 1, '2026-11-23 00:23:03+00')
on conflict (id) do nothing;

-- 4. Commandes initiales
insert into public.orders (id, order_ref, customer_name, customer_phone, customer_email, customer_city, type, items_json, total_amount, status, notes, created_at) values
  (1, 'CMD-2026-001', 'Entreprise Ivoirienne de Terrassement (EIT)', '+225 07 45 88 12 34', 'contact@eit-ci.com', 'Abidjan - Yopougon Zone Industrielle', 'Vente Pièces', '[{"name":"Filtre à Huile Moteur SDLG / Weichai WD615","quantity":4,"price":25000},{"name":"Dents de Godet Pelle 20T SDLG","quantity":10,"price":18500},{"name":"Flexible Hydraulique 4 Nappes","quantity":2,"price":45000}]'::jsonb, 375000, 'Confirmée', 'Livraison urgente sur chantier 4ème Pont Yopougon.', '2026-11-23 00:23:03+00'),
  (2, 'CMD-2026-002', 'BTP Génie Civil Kouassi & Frères', '+225 05 12 33 44 55', 'kouassi.btp@gmail.com', 'San-Pedro', 'Location Engin', '[{"name":"Pelle Hydraulique SDLG E6210F (21 Tonnes)","duration":"15 jours","rate_day":220000}]'::jsonb, 3300000, 'En cours de livraison / En location', 'Location avec chauffeur opérateur qualifié pour aménagement portuaire.', '2026-11-23 00:23:03+00'),
  (4, 'CMD-2026-8D933', 'N''guessan', '0758951226', '', 'Abidjan', 'Vente Pièces', '[{"id":8,"name":"Phare de Travail LED Chantier 48W 24V Étanche","ref":"ELEC-LED-48W","price":18000,"quantity":1,"total":18000}]'::jsonb, 18000, 'En attente', 'je veux valider la commande de cette pièce', '2026-11-24 00:47:51+00'),
  (5, 'CMD-2026-6E961', 'LNWEB', '0595356928', '', 'Abidjan', 'Location Engin', '[{"machine_id":1,"name":"Pelle Hydraulique SDLG E6210F (21 Tonnes)","type":"Pelle Mécanique","brand":"SDLG","duration":"3 Jour(s)","rate":220000,"total":660000}]'::jsonb, 660000, 'En attente', 'Location: Pelle Hydraulique SDLG E6210F (21 Tonnes). Chantier: Abidjan.', '2026-11-24 01:43:35+00')
on conflict (id) do nothing;

-- 5. Marques BTP
insert into public.brands (id, name, description, icon, image, active) values
  (1, 'SDLG', 'Pelles & Chargeuses', '🚜', '', 1),
  (2, 'XCMG', 'Engins Lourds BTP', '🏗️', '', 1),
  (3, 'LIUGONG', 'Chargeuses & Niveleuses', '⚙️', '', 1),
  (4, 'SHANTUI', 'Bulldozers & Bouteurs', '🚧', '', 1),
  (5, 'SANY', 'Grues & Terrassement', '🛠️', '', 1),
  (6, 'CATERPILLAR', 'Moteurs & Pièces Cat', '⚡', '', 1),
  (7, 'KOMATSU', 'Hydraulique & Chantiers', '🔧', '', 1),
  (8, 'HOWO SINOTRUK', 'Bennes 6x4 & 8x4', '🚛', '', 1),
  (9, 'SHACMAN', 'Tracteurs Routiers F3000', '🚚', '', 1),
  (10, 'WEICHAI', 'Moteurs Diesel WD615', '🔩', '', 1),
  (11, 'CUMMINS', 'Motorisation Industrielle', '🔋', '', 1),
  (12, 'HELI', 'Chariots Élévateurs 3T-5T', '📦', '', 1)
on conflict (id) do nothing;

-- 6. Paramètres et images du site
insert into public.site_settings (key_name, value_text, image_url, description) values
  ('hero_title', 'L''EXPERTISE BTP & PIÈCES D''ENGINS', '', 'Titre principal Hero'),
  ('hero_subtitle', 'Importation directe, distribution de pièces certifiées et location de matériel lourd en Côte d''Ivoire.', '', 'Sous-titre Hero'),
  ('hero_badge', 'LEADER PIÈCES CHINOISES & TOUTES MARQUES (SDLG, XCMG, LIUGONG, CAT)', '', 'Badge d''accroche Hero'),
  ('hero_image', 'uploads/img_20261124_040547_59914e01.png', 'uploads/img_20261124_040547_59914e01.png', 'Grande image d''engin section Hero'),
  ('hero_video_thumb', 'uploads/img_20261124_040606_9ea999c2.png', 'uploads/img_20261124_040606_9ea999c2.png', 'Image miniature aperçu chantier dans le Hero'),
  ('logo_image', 'assets/images/logo.jpg', 'assets/images/logo.jpg', 'Logo officiel MAXI PLUS SARL'),
  ('service_parts_image', 'uploads/img_20261123_125940_f009a76d.png', 'uploads/img_20261123_125940_f009a76d.png', 'Image illustrant la vente de pièces détachées'),
  ('service_rental_image', 'assets/images/service_rental.svg', 'assets/images/service_rental.svg', 'Image illustrant la location d''engins lourds'),
  ('mobile_app_image', 'assets/images/mobile_mockup.svg', 'assets/images/mobile_mockup.svg', 'Image mockup smartphone commande WhatsApp'),
  ('cta_banner_image', 'assets/images/cta_banner.svg', 'assets/images/cta_banner.svg', 'Image de fond bannière devis d''urgence')
on conflict (key_name) do nothing;

-- Synchroniser les séquences d'auto-incrémentation après les insertions explicites
select setval(pg_get_serial_sequence('public.categories', 'id'), coalesce((select max(id) from public.categories), 1), true);
select setval(pg_get_serial_sequence('public.products', 'id'), coalesce((select max(id) from public.products), 1), true);
select setval(pg_get_serial_sequence('public.machines', 'id'), coalesce((select max(id) from public.machines), 1), true);
select setval(pg_get_serial_sequence('public.orders', 'id'), coalesce((select max(id) from public.orders), 1), true);
select setval(pg_get_serial_sequence('public.brands', 'id'), coalesce((select max(id) from public.brands), 1), true);
