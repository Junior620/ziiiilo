# SEO ZIIIILO : état, procédure et stratégie

Document de travail du 29/11/2026. Domaine officiel : **`https://ziiiilo.tech`** (apex).

Règle de lecture : aucune position, aucun volume de recherche ni aucun trafic n'est affirmé ici sans mesure datée. Les hypothèses sont signalées comme telles. Les cinq statuts ci-dessous ne se confondent jamais.

| Statut | Signification | Qui le constate |
| --- | --- | --- |
| **Testé en local** | Le build de production répond comme prévu sur `localhost` (tests Playwright, curl). | Le développeur |
| **Vérifié en production** | La même vérification passe sur `https://ziiiilo.tech` après déploiement. | Le développeur, après le déploiement |
| **URL soumise** | Le sitemap a été envoyé dans Search Console et Bing, ou l'URL a été envoyée par IndexNow ou par l'outil d'inspection. | Le propriétaire des consoles |
| **Indexation confirmée** | Search Console (« Page indexée ») ou Bing Webmaster Tools l'indique pour cette URL. | Le propriétaire des consoles |
| **Position observée** | Position moyenne lue dans Search Console ou Bing, avec la date, la période et les filtres. | Le propriétaire des consoles |

## 1. Ce qui est en place (statut : testé en local)

| Sujet | Mise en œuvre | Fichiers |
| --- | --- | --- |
| Robots | Production : tout est autorisé sauf `/api/` et `/design-tokens`, avec un sitemap absolu. Preview Vercel : `Disallow: /`. Le blocage des robots d'entraînement IA est préparé en commentaire, sans être activé (décision 3). | `src/app/robots.ts` |
| Sitemap | 45 URL : 30 françaises et 15 anglaises traduites. Les alternances `fr`, `en` et `x-default` n'apparaissent que pour les vraies paires. Pas de `lastmod`, faute de date de contenu fiable. | `src/app/sitemap.ts` |
| Canoniques | Une canonique par page, vers elle-même, sur l'apex. Les paramètres `utm_*` et `?service=` gardent la canonique propre. | `src/lib/seo.ts` |
| 404 | Les URL inconnues, les slugs inconnus et les pages `/en/…` non traduites répondent 404 avec `noindex`. | `src/proxy.ts`, `src/i18n/pages.ts` |
| Titles et descriptions | Les titres de recherche (`seo.<page>`) sont distincts des H1 Figma et uniques sur tout le sitemap (vérifié par test). | `src/content/fr.json`, `en.json` |
| Données structurées | Accueil : `Organization` + `ProfessionalService` (adresse à Douala, téléphone, NIU) et `WebSite`. `BreadcrumbList` sur les pages qui ont un fil d'Ariane. `FAQPage` sur les FAQ. Aucun avis, horaire ni note n'est inventé. | `OrganizationJsonLd.tsx`, `Misc.tsx` |
| Anglais | Parcours prioritaire publié : accueil, services et leurs 8 détails, liste des réalisations, CocoaTrack, À propos, FAQ, Contact. Un sélecteur FR · EN apparaît seulement si la paire existe. Traduction publiée sans relecture préalable (décision du propriétaire, DESIGN §10). | `src/i18n/pages.ts`, `LanguageSwitch.tsx` |
| Langue automatique | Un navigateur qui préfère l'anglais est redirigé (307, `Cache-Control: no-store`, `Vary: Accept-Language, Cookie`) d'une page française vers sa version anglaise, si elle existe. Les robots (Googlebot, Bingbot, aperçus) ne sont jamais redirigés : chaque langue reste explorable à son adresse, avec ses hreflang. Le choix du sélecteur prime (cookie `ziiiilo-langue`). | `src/proxy.ts`, `src/i18n/preference.ts`, `tests/e2e/langue.spec.ts` |
| Parcours commercial | Les marqueurs du hero sont des liens vers les services. Chaque service liste trois réalisations associées. L'appel à l'action ouvre `/contact?service=<slug>`, qui présélectionne le type de projet. CocoaTrack renvoie vers le service « logiciels sur mesure ». | `Hero.tsx`, `services/[slug]/page.tsx`, `services.ts` |
| Consoles | Les balises de vérification Google et Bing sont alimentées par `GOOGLE_SITE_VERIFICATION` et `BING_SITE_VERIFICATION`, et absentes si ces variables sont vides. | `layout.tsx`, `.env.example` |
| IndexNow | Le fichier de clé est servi. `pnpm indexnow` compare le sitemap déployé au dernier envoi (empreinte du titre, de la description et du texte principal) et liste les URL ajoutées, modifiées et retirées. Il n'envoie rien sans `--send`, refuse d'envoyer hors production, et sort toujours avec le code 0. | `scripts/indexnow.mjs`, `public/d81ffdb35d6344de5c979ac1185dbffc.txt` |
| Non-régression | `tests/e2e/seo.spec.ts` envoie de vraies requêtes HTTP sur le build : robots, sitemap, statuts 200 et 404, absence de `noindex`, canoniques, unicité des titres, hreflang réciproques, H1 et description dans le HTML brut, JSON-LD. | `tests/e2e/seo.spec.ts` |

L'API Google Indexing n'est pas utilisée : elle est réservée aux offres d'emploi et aux diffusions en direct.

### Preuves HTTP (build de production local, 29/11/2026)

| URL | Statut | Canonique | Robots | Sitemap | H1 dans le HTML | hreflang |
| --- | --- | --- | --- | --- | --- | --- |
| `/` | 200 | `https://ziiiilo.tech` | indexable | oui | oui | fr, en, x-default |
| `/services/logiciels-sur-mesure` | 200 | elle-même | indexable | oui | oui | fr, en, x-default |
| `/realisations/cocoatrack` | 200 | elle-même | indexable | oui | oui | fr, en, x-default |
| `/en` | 200 | `https://ziiiilo.tech/en` | indexable | oui | oui | fr, en, x-default |
| `/en/services/logiciels-sur-mesure` | 200 | elle-même | indexable | oui | oui | fr, en, x-default |
| `/contact?utm_source=x` | 200 | `https://ziiiilo.tech/contact` | indexable | URL propre : oui | oui | fr, en, x-default |
| `/api/contact` (GET) | 405 | aucune | sans objet | non | non | aucun |
| `/page-inconnue` | 404 | aucune | `noindex` | non | sans objet | aucun |
| `/en/legal-notice` (non traduite) | 404 | aucune | `noindex` | non | sans objet | aucun |

### Lighthouse mobile (local, scripts Kaspersky du poste bloqués)

| Page | Performance 26/11 → 29/11 | Accessibilité | SEO |
| --- | --- | --- | --- |
| Accueil | 76 → 82 | 96 | 100 |
| `/services/logiciels-sur-mesure` | non mesuré → 78 | 96 | 100 |
| `/realisations/cocoatrack` | non mesuré → 61 | 100 | 100 |
| Contact | 85 → 85 | 100 | 100 |

« Bonnes pratiques » est à 82 à cause des scripts que l'antivirus injecte en HTTP sur le poste de test, pas à cause du site. Ces scores sont des mesures de laboratoire sur un poste local. Ils ne remplacent pas les données terrain (Core Web Vitals de Search Console) une fois le site indexé. CocoaTrack (LCP 7,6 s en laboratoire) est la page à alléger en priorité : beaucoup de maquettes au-dessus de la ligne de flottaison.

## 2. Procédure après chaque déploiement de production

### Une seule fois (propriétaire du compte Vercel et des consoles)

1. **Inverser la redirection du domaine (bloquant).** Le 29/11/2026, `https://ziiiilo.tech/*` répond par un 308 vers `https://www.ziiiilo.tech/*`, alors que canoniques, sitemap et JSON-LD déclarent l'apex. Dans Vercel, ouvrir Project, puis Settings, puis Domains. Mettre `ziiiilo.tech` en domaine principal, puis `www.ziiiilo.tech` en « Redirect to ziiiilo.tech » (308). Vérifier ensuite que `curl -I https://ziiiilo.tech/` répond 200 et que `curl -I https://www.ziiiilo.tech/services` répond 308 vers `https://ziiiilo.tech/services`.
2. **Google Search Console.** Ajouter une propriété « Domaine » (`ziiiilo.tech`, vérification DNS TXT, la plus robuste) ou une propriété « Préfixe d'URL » (`https://ziiiilo.tech/`, avec `GOOGLE_SITE_VERIFICATION` dans Vercel puis un redéploiement). Envoyer le sitemap `https://ziiiilo.tech/sitemap.xml`.
3. **Bing Webmaster Tools.** Importer la propriété depuis Search Console, ou utiliser `BING_SITE_VERIFICATION`. Envoyer le même sitemap.
4. Inspecter l'URL dans Search Console et demander l'indexation de `https://ziiiilo.tech/`, de `https://ziiiilo.tech/services/logiciels-sur-mesure` et de `https://ziiiilo.tech/en`. Le statut devient alors « URL soumise ».

### À chaque déploiement de production

1. Contrôler en production :
   ```
   curl -sI https://ziiiilo.tech/ ; curl -s https://ziiiilo.tech/robots.txt ; curl -s https://ziiiilo.tech/sitemap.xml | head
   ```
   Si tout est conforme, le statut passe à « vérifié en production ». Pour rejouer les tests sur le site déployé :
   ```
   PLAYWRIGHT_BASE_URL=https://ziiiilo.tech pnpm exec playwright test tests/e2e/seo.spec.ts --project=desktop-1440
   ```
2. Simuler, puis envoyer à IndexNow :
   ```
   pnpm indexnow
   pnpm indexnow --send
   ```
   Le premier envoi soumet les 45 URL. Les suivants ne soumettent que ce qui a changé. L'état local `.indexnow-state.json` n'est pas versionné : lancer l'envoi depuis le même poste, ou accepter qu'un nouveau poste resoumette tout (sans conséquence).
3. Une semaine plus tard, dans Search Console, ouvrir Pages et lire les motifs d'exclusion : « Explorée, actuellement non indexée », « Autre page avec balise canonique correcte », « Page avec redirection ». Ce dernier motif signifie que l'étape 1 de la procédure unique n'est pas faite.

## 3. Concurrents (recherche du 29/11/2026)

Méthode : outil de recherche web de l'assistant, **moteur basé aux États-Unis, non localisé à Douala**. Cette recherche ne reflète donc ni les résultats Google vus depuis le Cameroun, ni des positions. Elle sert uniquement à repérer qui existe et ce que chacun montre comme preuves.

| Nom cité dans la mission | Résultat |
| --- | --- |
| Qodalys | **Non retrouvé.** La seule correspondance est « Quodalys », un cabinet d'expertise comptable à Annecy (France), sans rapport. Faire confirmer le nom exact ou l'URL. |
| HotakouLabs | **Non retrouvé.** La seule correspondance est Hotakou, au Japon (bornes de recharge), sans rapport. Faire confirmer le nom exact ou l'URL. |
| Orbit Technologies | **Trouvé** : orbit-tech.net, bureaux à Douala (Bonapriso) et à Dakar. Voir l'analyse ci-dessous. |

### Orbit Technologies : ce que montre la page d'accueil (seule page lue)

- **Une page par service** (ingénierie logicielle, intégration, BI, agence web, parc informatique, réseaux) et une par produit (FATAC, SECARIS, ARYA, BANDA).
- **Preuves chiffrées et logos** : « 10+ ans d'expérience », « 100+ clients », « 7 pays d'Afrique », et 13 logos clients (opérateurs, banque, écoles). Ni étude de cas ni témoignage.
- **Contact** : formulaire avec un champ « Téléphone ou WhatsApp », une liste de pays et un sujet par produit, et la promesse d'un rappel sous 24 heures ouvrées.
- **Langues** : FR, EN, ES et PT.

### Autres acteurs repérés à Douala (annuaires, non vérifiés)

LocalHost Digital (fiche Clutch, sur-mesure, projet minimum et taux horaire affichés), Swiftech (Akwa, certifications citées), Fotetsa (studio web et mobile, Douala, Yaoundé et Canada), DeeLynx, AKC, JOUZ SARL, Kolonell (contenus de blog sur les logiciels de logistique à Douala). Les annuaires TechBehemoths, GoodFirms, Clutch et Sortlist recensent ces acteurs et sont eux-mêmes des pages qui reçoivent des recherches comme « custom software development company Cameroon ».

### Trois décisions qui en découlent

1. **Gagner sur la preuve, pas sur le volume.** Orbit affiche des chiffres et des logos ; ZIIIILO ne peut pas, et ne doit pas, inventer de chiffres. En revanche, ZIIIILO a des **études de cas détaillées**, qu'Orbit ne montre pas sur son accueil. Chaque page de service doit donc renvoyer vers ses études (c'est fait), et chaque nouvelle réalisation publiée doit devenir une étude.
2. **Être présent dans les annuaires que les acheteurs consultent** : fiches Clutch, GoodFirms, TechBehemoths et Sortlist complètes, avec un lien vers la page de service correspondante et non vers l'accueil. Ces fiches sont à créer par le propriétaire ; ce document n'en crée aucune.
3. **Faciliter la prise de contact comme les concurrents** : champ pays et mention WhatsApp quand un numéro WhatsApp est confirmé (`site.contact.whatsapp` est vide). Ne pas promettre de délai de rappel tant que ZIIIILO ne l'a pas validé.

Sources consultées le 29/11/2026 : orbit-tech.net ; clutch.co/profile/localhost-digital ; techbehemoths.com/companies/custom-software-development/douala ; goodfirms.co/companies/web-development-agency/cameroon ; maligah.com (fiches Swiftech, Fotetsa, DeeLynx, JOUZ SARL) ; sortlist.co.uk/agency/akc-invent ; pappers.fr (Quodalys) ; hotakou.jp.

## 4. Matrice requêtes → pages → preuves

Les requêtes sont des **hypothèses d'intention**, à confirmer ou écarter avec les requêtes réelles de Search Console après 4 à 8 semaines d'indexation. Aucun volume n'est supposé.

| Marché, langue | Requête (hypothèse) | Intention | Page cible | Preuve sur la page | Action restante | Priorité |
| --- | --- | --- | --- | --- | --- | --- |
| Cameroun, FR | logiciel sur mesure Douala ; logiciel de gestion Cameroun | Commerciale | `/services/logiciels-sur-mesure` | CocoaTrack, SCPB Commercial, StafTrack | Mesurer ; ajouter une FAQ prix et délais quand ZIIIILO aura validé une fourchette | 1 |
| Cameroun, FR | création application mobile Douala | Commerciale | `/services/applications-mobiles` | Ninety One Foot Academy, SCPB Survey, FleetRent | Mesurer | 1 |
| Cameroun, FR | création site web Douala ; agence web Douala | Commerciale | `/services/sites-web` | STE-SCPB, Golden Beans, Agora Film Invest | Concurrence forte (nombreuses agences web) ; mesurer avant tout effort | 2 |
| Cameroun, FR | transformation digitale entreprise Cameroun | Information puis commerciale | `/services/transformation-digitale` | Méthode en 5 étapes | Ajouter une étude illustrant ce service | 2 |
| Cameroun, FR | traçabilité cacao EUDR logiciel | Spécialisée | `/realisations/cocoatrack` | Étude détaillée (maquettes, limites EUDR explicites) | Soumise à l'accord STE-SCPB (`publication.cocoatrack`) | 2 |
| International, EN | custom software development company Cameroon | Commerciale | `/en/services/logiciels-sur-mesure` | Études (les liens mènent aux pages FR) | Faire relire l'anglais ; traduire une deuxième étude | 2 |
| International, EN | software company Douala | Navigation, commerciale | `/en`, `/en/about` | Adresse, NIU, JSON-LD | Fiche Google Business Profile | 3 |
| Marque | ziiiilo | Navigation | `/` | Organization, logo | Vérifier le panneau de marque et les liens sociaux quand les comptes existent | 1 |
| Produits | location de véhicules logiciel ; documents perdus Cameroun | Commerciale | `/solutions/fleetrent`, `/solutions/doccloud` | Pages produit | Pages en français seulement ; à traduire si la cible est internationale | 3 |
| Cameroun, FR | entreprise intégration IA Cameroun ; intégrer l’IA dans mon logiciel métier ; créer un assistant IA pour mon entreprise ; automatisation des processus IA Douala | Achat | `/services/ia-automatisation` | Cas d’usage avec contrôle humain, méthode avec test sur échantillon, FAQ, 4 études liées (OCR, IA générative, n8n, Machine Learning) | Hypothèses à mesurer ; ajuster le vocabulaire du title et du H1 sur les requêtes réelles après 8 semaines | 1 |
| Cameroun, FR | comment éviter de ressaisir mes factures ; retrouver une procédure dans tous mes documents ; trier les demandes clients plus vite | Pratique (problème connu, outil inconnu) | Section `#cas-usage` de la page IA (Documents et factures, Recherche documentaire, Service client) | Situation, rôle de l’outil, contrôle humain, indicateurs à mesurer | Pas d’article séparé tant que Search Console ne montre pas d’impressions sur ces formulations ; si oui, une page pratique qui renvoie vers l’offre | 2 |
| Cameroun, FR | automatiser une tâche sans IA ; relier deux logiciels ; automatisation Excel | Achat, besoin simple | `/services/automatisation-integration` | FAQ de la page IA (« une simple règle suffit ») et encart réciproque | Surveiller la cannibalisation : si les deux pages apparaissent sur les mêmes requêtes, renforcer la distinction dans les titles | 2 |
| International, EN | AI integration services in Cameroon ; integrate AI into existing business software ; workflow automation for businesses | Achat | `/en/services/ai-automation` | Mêmes sections traduites ; formulaire en anglais (objet `[EN]`) | Faire relire l’anglais ; mesurer les impressions hors Cameroun séparément | 2 |

## 5. Référence à mesurer (à remplir, rien n'est mesuré aujourd'hui)

À relever dans Search Console et Bing **4 semaines après « URL soumise »**, puis tous les mois. Période : 90 jours glissants. Filtres : requêtes de marque (« ziiiilo ») et hors marque séparées, pays Cameroun et autres pays séparés, appareil mobile et ordinateur séparés.

| Indicateur | Source | Date | Valeur |
| --- | --- | --- | --- |
| Pages indexées / pages du sitemap (45) | Search Console, Pages | à mesurer | à mesurer |
| Clics hors marque, Cameroun | Search Console, Performances | à mesurer | à mesurer |
| Impressions hors marque, Cameroun | Search Console, Performances | à mesurer | à mesurer |
| Position moyenne de `/services/logiciels-sur-mesure` (hors marque) | Search Console, Performances, filtre page | à mesurer | à mesurer |
| Impressions des pages `/en` | Search Console, filtre page contenant `/en` | à mesurer | à mesurer |
| Core Web Vitals mobiles | Search Console, Signaux Web essentiels | à mesurer | à mesurer |
| Pages indexées Bing | Bing Webmaster Tools | à mesurer | à mesurer |
| Demandes de contact reçues (total, dont `[EN]` dans l'objet) | Boîte de réception | à mesurer | à mesurer |
| Page IA : impressions, clics, CTR et position, FR et EN séparés, Cameroun et autres pays séparés | Search Console, filtre page `/services/ia-automatisation` puis `/en/services/ai-automation` | à mesurer | à mesurer |
| Page IA : 20 premières requêtes hors marque (vocabulaire réel des prospects) | Search Console, onglet Requêtes avec le filtre page | à mesurer | à mesurer |
| Demandes « Projet IA » (objet commençant par « [Projet IA] », dont `[EN]`) | Boîte de réception | à mesurer | à mesurer |
| Demandes « Projet IA » qualifiées (une tâche précise, un outil, une fréquence) | Tableau de suivi commercial | à mesurer | à mesurer |

## 6. Plan de mesure minimal, sans donnée personnelle

**Vercel Web Analytics** est activé depuis le 30/11/2026 (`analyticsTool`, composant `ConsentedAnalytics`). Il ne dépose aucun cookie et n'est chargé qu'après accord « Mesure d'audience » dans le bandeau : les visiteurs qui refusent ne sont pas comptés, les chiffres sont donc un minimum. Il donne les pages vues, les pages d'entrée, les sites d'origine et les pays, dans le tableau de bord Vercel (onglet Analytics). Les événements personnalisés (clic, envoi de formulaire) demandent l'offre Pro de Vercel : sur l'offre Hobby, la mesure des conversions reste celle des trois sources ci-dessous :

1. **Search Console et Bing** pour la visibilité (section 5).
2. **E-mails de demande** : chaque envoi réussi du formulaire produit exactement un e-mail. L'objet porte `[EN]` quand la demande vient d'une page anglaise, et le type de projet présélectionné indique le service d'origine. Compter les e-mails par mois, par langue et par type de projet, sans copier de nom ni d'adresse dans le tableau.
3. **Prospect qualifié**, hors outil : dans le tableau de suivi commercial de ZIIIILO, une colonne « source » (« recherche Google », « recommandation », « annuaire », etc.), demandée au premier échange.

Si les événements personnalisés sont activés plus tard, ils ne mesureront que des actions sans donnée personnelle : clic sur `tel:`, clic sur `mailto:` et formulaire envoyé avec succès, compté une seule fois, toujours après consentement.

Pour l'offre IA, les trois étapes de conversion se mesurent ainsi :

| Étape | Mesure aujourd'hui | Événement personnalisé à brancher (offre Pro) |
| --- | --- | --- |
| Visite de la page | Pages vues dans Vercel Web Analytics (visiteurs ayant accepté) ; clics Search Console sur `/services/ia-automatisation` et `/en/services/ai-automation` | `ia_page_view` : page vue, avec la langue |
| Clic vers le formulaire | Non mesuré sur l'offre Hobby | `ia_contact_click` : clic sur un bouton qui mène à `#projet-ia`, avec l'emplacement (`hero`, `use_case`, `solution`, `sector`, `cta`) et le besoin présélectionné |
| Demande envoyée | Un e-mail « [Projet IA] … » par envoi réussi, `[EN]` pour l'anglais | `ia_request_sent` : réponse 200 de `/api/contact`, avec la langue, le secteur et le besoin choisis |

Aucun de ces événements ne contient le nom, l'e-mail, le téléphone, l'entreprise, les outils ni la description saisis.

## 7. Fiche Google Business Profile (à faire par le propriétaire)

- Nom exact : « ZIIIILO » (ou « ZIIIILO SARL »), le même que sur le site, sans mot-clé ajouté.
- Adresse identique au site : Bonamoussadi, Rond-point Maetur, BP 8283 Douala. Placer le repère sur la carte au bon endroit.
- Téléphone : +237 695 607 089. Site web : `https://ziiiilo.tech/` (apex, une fois la redirection inversée).
- Catégorie principale à choisir parmi celles de Google, la plus proche de « Développeur de logiciels ». Catégories secondaires : conception de sites web, développement d'applications mobiles, si elles sont proposées.
- Description : reprendre la description de l'accueil, sans promesse chiffrée.
- Horaires : seulement des horaires réels.
- Photos : uniquement des photos réelles (locaux, équipe avec leur accord). Aucune maquette présentée comme une photo.
- Avis : les demander aux clients réels après livraison. Ne jamais en rédiger ni en acheter.
- Ensuite, ajouter l'URL de la fiche dans `site.social` ou dans `sameAs` (`OrganizationJsonLd`). Ce champ n'existe pas encore pour Google : il faudra l'ajouter le moment venu.

## 8. Pistes d'autorité (liens et mentions réels)

| Ressource | Audience | Responsable | Signal attendu |
| --- | --- | --- | --- |
| Fiches Clutch, GoodFirms, TechBehemoths, Sortlist | Acheteurs qui comparent des prestataires | Propriétaire | Lien vers une page de service ; avis vérifiés de clients réels |
| Mention « réalisé par ZIIIILO » sur les sites clients livrés (avec accord) | Visiteurs des clients | ZIIIILO et le client | Lien depuis un site réel du secteur |
| Article ou étude sur la traçabilité du cacao et l'EUDR, après accord de STE-SCPB | Filière cacao, exportateurs | ZIIIILO | Mentions dans la presse spécialisée ou par des partenaires |
| Annuaires et écosystème locaux (incubateurs, chambres de commerce, GICAM si adhérent) | Entreprises camerounaises | Propriétaire | Fiche et lien d'une source locale |
| Comptes LinkedIn et Facebook officiels | Prospects, recrutement | Propriétaire | `sameAs` dans le JSON-LD, panneau de marque |

## 9. Feuille de route 30/60/90 jours

| Échéance | Actions | Statut visé |
| --- | --- | --- |
| **J+0 à J+30** | Inverser la redirection Vercel. Vérifier Search Console et Bing. Envoyer le sitemap. Faire le premier `pnpm indexnow --send`. Créer la fiche Google Business Profile. Faire relire l'anglais des 4 pages prioritaires. | Vérifié en production, puis URL soumise |
| **J+30 à J+60** | Premier relevé de la section 5. Corriger les motifs d'exclusion. Compléter les fiches annuaires. Alléger les maquettes de CocoaTrack (LCP). Relever les requêtes réelles et mettre à jour la matrice. | Indexation confirmée |
| **J+60 à J+90** | Deuxième relevé. Récrire titres et descriptions des pages à fortes impressions et faible taux de clics. Publier une nouvelle étude ou traduire une deuxième étude en anglais. | Position observée, avec date |
| **Offre IA, J+0 à J+90** | J+0 : envoyer les 2 URL de la page IA par IndexNow et demander l'indexation dans Search Console. J+30 : vérifier l'indexation FR et EN et relever les premières requêtes. J+60 : comparer les requêtes réelles aux hypothèses de la matrice ; ajuster le title, la description ou le H1 si le CTR est faible. J+90 : bilan impressions → clics → demandes « Projet IA » → prospects qualifiés ; décider s'il faut une page pratique (factures, recherche documentaire, service client). | Position observée, demandes comptées |

### Tableau de bord mensuel (une ligne par mois)

Mois · pages indexées / 45 · clics hors marque CM · impressions hors marque CM · impressions `/en` · demandes reçues (FR / EN) · prospects qualifiés · action décidée.

### Règles « constat → décision »

| Constat | Décision |
| --- | --- |
| Motif « Page avec redirection » sur des URL de l'apex | La redirection n'est pas inversée : la corriger avant toute autre action. |
| « Explorée, actuellement non indexée » sur un service | Enrichir la page (preuves, FAQ réelle) et renforcer les liens internes vers elle, puis redemander l'indexation. |
| Beaucoup d'impressions, peu de clics (moins de 1 % sur 90 jours) | Récrire le titre et la description de la page, puis mesurer de nouveau 4 semaines plus tard. |
| Aucune impression `/en` après 60 jours d'indexation | Garder les pages anglaises ; prioriser les annuaires internationaux plutôt que de traduire davantage. |
| Demandes `[EN]` reçues | Faire relire l'anglais en priorité et traduire l'étude la plus proche de la demande. |
| Une page légale ou un doublon apparaît dans les requêtes | Normal pour une requête de marque ; rien à faire. |

## 10. Trois décisions pour le dirigeant

1. **Domaine principal** : faire inverser la redirection dans Vercel (`ziiiilo.tech` principal, `www` en 308) et donner accès aux consoles Google et Bing à la personne qui suivra le tableau de bord. Tant que ce n'est pas fait, aucune URL du sitemap n'est directement indexable.
2. **Preuves publiables** : décider quelles réalisations peuvent nommer le client et montrer des résultats (avec l'accord écrit du client), notamment CocoaTrack avec STE-SCPB. C'est le principal levier face à des concurrents qui affichent des chiffres et des logos.
3. **Robots d'entraînement IA** : autoriser (situation actuelle) ou bloquer GPTBot, Google-Extended, CCBot, etc. Le blocage est préparé dans `src/app/robots.ts`. Il n'affecte pas Google Search ni Bing, mais retire le site des corpus d'entraînement et de certaines réponses d'assistants.
