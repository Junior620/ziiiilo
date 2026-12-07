# Veille concurrentielle : ozirus.agency face à ziiiilo.tech

Relevé du 07/12/2026. Analyse seulement : aucun code du site n'a été modifié.

## Méthode et limites

- **Ozirus** : https://ozirus.agency/ (accueil, page `/mvp`, pages `/terms` et `/privacy`), lue dans le navigateur intégré puis capturée avec Playwright (Chromium, 1440 × 900 et 390 × 844).
- **ZIIIILO** : site en ligne https://ziiiilo.tech/ (accueil, IA & Automatisation, Réalisations, une étude de cas, FleetRent, FAQ, Contact), capturé dans les mêmes conditions (`?nosplash`, cookies refusés). Lecture du code : `src/content/fr.json`, `src/config/site.ts`, `docs/DESIGN.md`, `docs/A-FOURNIR.md`, `docs/seo/strategie.md`.
- **Aucune action** sur le site concurrent au-delà de la lecture : aucun formulaire envoyé et aucun rendez-vous réservé. La fenêtre de réservation n'a été ouverte que jusqu'au choix du créneau, pour la décrire. Aucun bandeau cookies n'est apparu chez Ozirus, il n'y avait donc rien à refuser.
- **Chiffres d'Ozirus** : relevés tels qu'affichés. Ils ne sont ni vérifiés ni vérifiables (aucune source, aucune étude détaillée). Ils ne sont cités que pour décrire ce que fait le concurrent.
- Les textes d'Ozirus sont résumés, pas recopiés.

## 1. Ce que montre Ozirus

| Aspect | Constat |
| --- | --- |
| **Positionnement** | Une agence centrée sur l'IA qui s'adresse à **deux publics nommés dès le titre** : la PME qui veut intégrer l'IA, et le porteur d'un projet IA. Elle se présente comme internationale (Afrique, Europe, Amérique du Nord), avec un contact à Douala. |
| **Structure** | Un accueil en une seule page (ancres Services, Produits, Résultats, Contact) et une page de vente `/mvp`. Pas de page par service, ni de page À propos, de blog ou de FAQ générale. `/en`, `/blog`, `/sitemap.xml` et `/robots.txt` répondent 404. |
| **Offre** | 4 services : intégration IA, agents et automatisations, lancement de projets IA, logiciels sur mesure. Un produit maison (logiciel de gestion avec IA). Une **offre packagée à prix affiché** : un MVP en 15 jours ou en 30 jours, prix forfaitaires HT en euros, présentés comme remisés. |
| **Par secteur** | Un carrousel de 16 secteurs sur l'accueil (commerce, restaurants, santé, pharmacies, hôtels, immobilier, BTP, écoles, logistique…). Chaque carte décrit un scénario WhatsApp concret et 3 micro-indicateurs (« 24/7 », « J-1 », « < 5 s »), avec des photos de banques d'images. |
| **Preuves** | Le bloc « Résultats » annonce 3 chiffres globaux (nombre de PME accompagnées, ROI moyen, taux de renouvellement) et 2 cas chiffrés de quelques lignes, sans page de détail. La page `/mvp` ajoute des chiffres d'expérience (années, applications livrées). Il n'y a ni témoignage ni logo client. |
| **Visage humain** | Le CTO est nommé, et une **vidéo de présentation** d'environ 5 minutes, découpée en chapitres, ouvre la page `/mvp`. |
| **Appels à l'action** | « Diagnostic gratuit » apparaît partout (en-tête, héros, CTA final), avec une promesse explicite : un appel de 30 minutes, gratuit et sans engagement, pour repartir avec un plan chiffré. Un **bouton WhatsApp** propose un message prérempli. La page `/mvp` propose « Réserver un appel ». |
| **Formulaires** | Le diagnostic s'ouvre dans une **fenêtre modale** à 4 champs (nom, e-mail, entreprise, message), sans quitter la page. Sur `/mvp`, une **réservation en 4 étapes** (l'appel, le créneau, le projet, la confirmation) affiche un vrai calendrier de créneaux de 30 minutes en visio. |
| **Argumentaire MVP** | Les erreurs fréquentes y sont opposées au rôle du CTO, avec un comparatif « prestataire classique / CTO partenaire » et une méthode au jour près (jours 1-5, 6-20, 21-26, 27-30). La page détaille la liste des livrables et ce que le client garde : code source, comptes et accès à son nom, aucune prise de participation. Elle explique l'usage de l'IA dans le développement (l'IA écrit, le CTO relit) et liste les technologies. Une FAQ de 8 questions la complète. |
| **Interactions** | Défilement fluide (Lenis), sections épinglées à défilement horizontal, et une **démo produit pilotée par le défilement** : une conversation WhatsApp sur téléphone, puis 6 étapes de la commande au retour du client. La page `/mvp` propose aussi un choix de produit qui ouvre une démo immersive. Un bandeau défilant liste les briques (WhatsApp Business, Mobile Money, Stripe, CRM…). Le son est activable sur `/mvp`. |
| **SEO visible** | Title et description, Open Graph, Twitter, mots-clés, et un JSON-LD `ProfessionalService` avec `areaServed` (pays listés). En revanche, robots.txt, sitemap et manifeste répondent tous 404, et les pages légales portent le title de l'accueil. Le site est en français seulement. |
| **Confiance et juridique** | Le contact est une adresse Gmail. Il n'y a pas de mentions légales (ni RCCM ni siège détaillé). Les CGV et la politique de confidentialité parlent de formations et de « packs en marque blanche », pas des services vendus sur le site. Aucun bandeau cookies n'a été observé, alors qu'un script tiers servi depuis le domaine est chargé (nature non vérifiée). |

## 2. Ce que ZIIIILO a déjà (et parfois mieux)

- **Études de cas** : 10 études détaillées (rôle, statut, modules, captures), filtrables. Ozirus n'en a aucune : il n'affiche que 2 encarts de résultats.
- **Page IA & Automatisation** très complète : profils « Pour qui ? », cas d'usage avec contrôle humain, **sélecteur de 12 secteurs × 3 cas d'usage**, démonstrations A à D, méthode en 6 étapes, technologies, réalisations liées, principes de confiance, FAQ et formulaire dédié.
- **SEO technique** : sitemap (48 URL), robots, canonical, hreflang FR/EN, Open Graph par page, JSON-LD Organisation avec raison sociale, et une stratégie documentée (`docs/seo/strategie.md`).
- **Langues** : `/en` est publié. Ozirus est en français seulement.
- **Juridique et confiance** : mentions légales (raison sociale, capital, NIU, siège, hébergeurs), confidentialité, cookies, CGU, bandeau de consentement (aucun outil de mesure sans accord), adresse e-mail sur le domaine, téléphone et barre d'actions mobile « Appeler / Démarrer un projet ».
- **Formulaire de contact** plus qualifiant : type de projet, téléphone, consentement, protection anti-robot, et un bloc « Ce qui se passe ensuite ».
- **Pages de services** : 10 services, dont 8 ont une page de détail. Ozirus n'en a aucune.

## 3. Ce qui manque chez nous, classé par intérêt

Chaque point indique ce que fait le concurrent, ce que nous avons et la proposition. Rien n'est à inventer : quand une donnée est nécessaire, elle figure dans la ligne « À fournir ».

### 1. Des résultats mesurés et chiffrés (preuve)
- **Ozirus** : un bloc « Résultats » avec 3 chiffres globaux et 2 cas avec gain chiffré, sur l'accueil. Voir [ozirus-accueil-resultats-chiffres.png](ozirus-accueil-resultats-chiffres.png).
- **Nous** : des études riches, mais aucun résultat mesuré. Les statuts restent « en développement », « pilote en préparation » ou « à confirmer ». Voir [ziiiilo-accueil-realisations.png](ziiiilo-accueil-realisations.png) et [ziiiilo-etude-de-cas-scpb-commercial.png](ziiiilo-etude-de-cas-scpb-commercial.png).
- **Proposition** : ajouter à chaque étude un encart « Résultats » (indicateur, valeur, période, méthode de mesure), puis un bloc de 2 ou 3 résultats sur l'accueil, avec renvoi vers l'étude. Nos études permettent de **sourcer** chaque chiffre, ce que le concurrent ne fait pas : c'est notre avantage.
- **À fournir** : des mesures réelles avec l'accord écrit du client, par exemple pour les Prévisions Cacao & Robusta après la période de test du 29/01/2027, ou SCPB Survey après son pilote. En attendant, le bloc reste masqué.

### 2. Un premier pas clair et sans risque comme appel à l'action principal
- **Ozirus** : « Diagnostic gratuit » apparaît dans l'en-tête, le héros et le CTA final, avec durée, gratuité et livrable annoncés. Voir [ozirus-accueil-hero.png](ozirus-accueil-hero.png) et [ozirus-accueil-cta-final-footer.png](ozirus-accueil-cta-final-footer.png).
- **Nous** : « Parlons de votre projet » et « Démarrer un projet », vers un formulaire. La nature du premier échange (durée, coût, ce que le client obtient) n'est pas dite. Voir [ziiiilo-accueil-hero.png](ziiiilo-accueil-hero.png) et [ziiiilo-contact-haut.png](ziiiilo-contact-haut.png).
- **Proposition** : nommer le premier pas (par exemple « Premier échange de 30 minutes ») et dire ce que le client en retire, dans le héros, le CTA final, la page IA et la page Contact. Sur la page IA, ce pas peut s'appeler « audit » ou « diagnostic », un vocabulaire que nos contenus utilisent déjà.
- **À fournir** : la durée, la gratuité ou non, et ce qui est remis à l'issue (une note, une estimation…). Aucun délai de réponse ne doit être promis sans validation, conformément à la stratégie SEO §3.

### 3. WhatsApp comme canal de contact
- **Ozirus** : un bouton WhatsApp avec message prérempli, à côté du CTA principal. Voir [ozirus-accueil-cta-final-footer.png](ozirus-accueil-cta-final-footer.png).
- **Nous** : le bloc WhatsApp existe déjà dans le code, mais il est masqué, car `site.contact.whatsapp` est vide. Voir [ziiiilo-contact-haut.png](ziiiilo-contact-haut.png).
- **Proposition** : renseigner le numéro et ajouter un message prérempli (rédigé par nous) au lien `wa.me`, sur Contact, sur le CTA final et dans la barre d'actions mobile. Sur notre marché, c'est le gain le plus rapide.
- **À fournir** : confirmer si le +237 695 607 089 répond sur WhatsApp, ou donner un autre numéro.

### 4. La prise de rendez-vous en ligne
- **Ozirus** : une fenêtre en 4 étapes avec les créneaux réels du calendrier, un appel de 30 minutes en visio et le fuseau horaire affiché. Voir [ozirus-mvp-reservation-etape1.png](ozirus-mvp-reservation-etape1.png) et [ozirus-mvp-reservation-creneaux.png](ozirus-mvp-reservation-creneaux.png).
- **Nous** : le formulaire, l'e-mail et le téléphone, puis l'organisation de l'échange par retour.
- **Proposition** : sur Contact et sur la page IA, ajouter « Choisir un créneau » à côté du formulaire. Le formulaire reste la voie principale.
- **À fournir** : l'outil (Cal.com, prise de rendez-vous Google Agenda…), les plages disponibles et la personne qui reçoit les appels. Si l'outil pose des cookies, il faut mettre à jour la politique de cookies et la confidentialité, et ne le charger qu'après consentement.

### 5. Une offre packagée à périmètre et prix affichés
- **Ozirus** : 2 formules MVP (15 et 30 jours) avec prix HT, comparaison, contenu détaillé et remise affichée. Voir [ozirus-accueil-offre-mvp-prix.png](ozirus-accueil-offre-mvp-prix.png) et [ozirus-mvp-offres-prix.png](ozirus-mvp-offres-prix.png).
- **Nous** : aucun prix. Le devis est établi après échange (FAQ) et le champ budget du formulaire est masqué, faute de fourchettes (`site.form.budgets` est vide). Voir [ziiiilo-faq.png](ziiiilo-faq.png).
- **Proposition** : une ou deux offres d'entrée au périmètre fixe, par exemple un audit IA de processus ou un prototype cadré. Il faut écrire noir sur blanc ce qui est inclus et ce qui ne l'est pas, et prévoir un prix « à partir de » si ZIIIILO l'accepte. À défaut de prix, les fourchettes de budget du formulaire suffisent déjà à qualifier les demandes.
- **À fournir** : décision commerciale, périmètres, prix ou fourchettes (en FCFA et, pour l'international, en EUR).

### 6. Un visage : le dirigeant ou l'équipe, en photo ou en vidéo
- **Ozirus** : le CTO est nommé et une vidéo de présentation chapitrée ouvre la page de vente. Voir [ozirus-mvp-video-fondateur.png](ozirus-mvp-video-fondateur.png).
- **Nous** : la section Équipe est masquée (`features.showTeam: false`) et le directeur de la publication n'apparaît que dans les mentions légales.
- **Proposition** : dans À propos, un bloc dirigeant (photo, fonction, quelques lignes). Plus tard, une courte vidéo sur la façon de travailler, à placer sur la page IA ou sur Contact.
- **À fournir** : noms, fonctions, photos et accord des personnes. Pour la vidéo : le script à valider d'abord, en partant des textes du site.

### 7. Une entrée « par secteur » dès l'accueil
- **Ozirus** : 16 secteurs sur l'accueil, chacun avec un scénario concret. Voir [ozirus-accueil-secteurs.png](ozirus-accueil-secteurs.png).
- **Nous** : un sélecteur de 12 secteurs existe déjà, mais seulement sur la page IA. L'accueil n'y renvoie que par le bloc d'offre IA. Voir [ziiiilo-ia-secteurs.png](ziiiilo-ia-secteurs.png) et [ziiiilo-accueil-offre-ia.png](ziiiilo-accueil-offre-ia.png).
- **Proposition** : sur l'accueil, ajouter une rangée de secteurs (étiquettes) qui mène à `/services/ia-automatisation#secteurs` avec le secteur présélectionné. Les contenus existent déjà, aucune donnée nouvelle n'est nécessaire. En revanche, il ne faut **pas** reprendre les micro-indicateurs façon Ozirus (« < 5 s », « 0 % ») : nos règles interdisent les chiffres de productivité non mesurés.
- **À fournir** : rien, sauf une maquette Figma si l'accueil doit évoluer (le guide fait foi).

### 8. Ce que le client garde : propriété du code, accès, livrables
- **Ozirus** : la page détaille la liste des livrables, la remise du code source et des comptes au nom du client, l'absence de prise de participation et la suite possible. Voir [ozirus-mvp-livrables.png](ozirus-mvp-livrables.png) et [ozirus-mvp-garanties-chiffres.png](ozirus-mvp-garanties-chiffres.png).
- **Nous** : la FAQ et les pages ne disent pas à qui appartiennent le code et les accès. Le mot « code source » n'apparaît nulle part dans `fr.json`.
- **Proposition** : deux questions de FAQ (« À qui appartient le code ? », « Que me remettez-vous à la livraison ? ») et une liste de livrables par service.
- **À fournir** : la position contractuelle réelle de ZIIIILO (cession, licence, cas des produits SaaS comme FleetRent), à faire valider juridiquement.

### 9. Une démo produit interactive
- **Ozirus** : un parcours piloté par le défilement (conversation WhatsApp, paiement, tableau de bord, alertes) et des démos immersives par type de produit. Voir [ozirus-accueil-demo-produit.png](ozirus-accueil-demo-produit.png) et [ozirus-mvp-choix-produit-demo.png](ozirus-mvp-choix-produit-demo.png).
- **Nous** : des maquettes statiques soignées (FleetRent, études) et des démos à onglets marquées « Données fictives » sur la page IA. Voir [ziiiilo-solution-fleetrent.png](ziiiilo-solution-fleetrent.png) et [ziiiilo-ia-exemples-demo.png](ziiiilo-ia-exemples-demo.png).
- **Proposition** : sur la page FleetRent, un parcours en étapes (le client cherche, réserve, l'agence reçoit et suit), avec des données fictives signalées comme telles et une version qui respecte le mouvement réduit. L'intérêt est moyen et l'effort réel : à faire après les points 1 à 5.
- **À fournir** : l'ordre réel des écrans de FleetRent et les statuts des fonctionnalités.

### 10. Les paiements et canaux locaux visibles
- **Ozirus** : un bandeau des briques (WhatsApp Business, Mobile Money, Stripe, CRM…), et « Mobile Money » cité dans plusieurs scénarios.
- **Nous** : « Mobile Money » n'apparaît qu'une fois dans `fr.json`. Le bandeau de technologies du héros ne cite pas les intégrations de paiement.
- **Proposition** : dans « API & intégrations », citer les intégrations de paiement et de messagerie **réellement livrées** dans nos projets, avec un lien vers l'étude concernée.
- **À fournir** : la liste des intégrations effectivement réalisées. Pour DocCloud, les prestataires de paiement sont encore « à confirmer ».

## 4. Aspects où rien ne manque

- **Blog et ressources** : ni Ozirus ni nous n'en avons. Rien ne manque face à ce concurrent, et notre stratégie SEO prévoit de n'écrire d'article que si Search Console le justifie.
- **Langues** : nous sommes en avance (FR + EN, contre FR seul).
- **SEO technique** : nous sommes en avance (sitemap, robots, hreflang, Open Graph par page). La seule idée à reprendre est `areaServed` dans le JSON-LD, si ZIIIILO confirme les pays servis.
- **Juridique, cookies, coordonnées** : nous sommes en avance. Ozirus n'a pas de mentions légales, ses CGV ne correspondent pas à son offre, son contact est en Gmail et il n'a pas de bandeau de consentement.
- **Études de cas et pages de services** : nous sommes nettement en avance.
- **Formulaire** : le nôtre est plus qualifiant. La fenêtre modale d'Ozirus (contact sans quitter la page) est un confort, pas un manque. Elle n'est utile que si l'on adopte le point 2.
- **Animations** : les deux sites sont riches. Rien à copier. Seul point d'attention : notre splash d'ouverture d'environ 8 s à la première visite, alors que le contenu d'Ozirus est immédiat. Il serait utile de mesurer son effet sur le taux de rebond une fois la mesure d'audience consentie en place.

## 5. Index des captures (à envoyer pour vérification)

Toutes les captures sont en 1440 × 900, sauf les captures « mobile » (390 × 844, densité 2). Elles ont été prises le 07/12/2026.

| Sujet | Ozirus | ZIIIILO |
| --- | --- | --- |
| Héros de l'accueil | [ozirus-accueil-hero.png](ozirus-accueil-hero.png) | [ziiiilo-accueil-hero.png](ziiiilo-accueil-hero.png) |
| Héros mobile | [ozirus-mobile-accueil-hero.png](ozirus-mobile-accueil-hero.png) | [ziiiilo-mobile-accueil-hero.png](ziiiilo-mobile-accueil-hero.png) |
| Services | [ozirus-accueil-services.png](ozirus-accueil-services.png) | [ziiiilo-accueil-services.png](ziiiilo-accueil-services.png) |
| IA / offre principale | [ozirus-accueil-offre-mvp-prix.png](ozirus-accueil-offre-mvp-prix.png) | [ziiiilo-accueil-offre-ia.png](ziiiilo-accueil-offre-ia.png), [ziiiilo-ia-hero.png](ziiiilo-ia-hero.png) |
| Par secteur | [ozirus-accueil-secteurs.png](ozirus-accueil-secteurs.png) | [ziiiilo-ia-secteurs.png](ziiiilo-ia-secteurs.png) |
| Démo produit | [ozirus-accueil-demo-produit.png](ozirus-accueil-demo-produit.png), [ozirus-mvp-choix-produit-demo.png](ozirus-mvp-choix-produit-demo.png) | [ziiiilo-solution-fleetrent.png](ziiiilo-solution-fleetrent.png), [ziiiilo-ia-exemples-demo.png](ziiiilo-ia-exemples-demo.png) |
| Preuves / réalisations | [ozirus-accueil-resultats-chiffres.png](ozirus-accueil-resultats-chiffres.png), [ozirus-mvp-garanties-chiffres.png](ozirus-mvp-garanties-chiffres.png) | [ziiiilo-accueil-realisations.png](ziiiilo-accueil-realisations.png), [ziiiilo-realisations-liste.png](ziiiilo-realisations-liste.png), [ziiiilo-etude-de-cas-scpb-commercial.png](ziiiilo-etude-de-cas-scpb-commercial.png) |
| Méthode | [ozirus-mvp-methode-jours.png](ozirus-mvp-methode-jours.png) | [ziiiilo-accueil-methode.png](ziiiilo-accueil-methode.png) |
| Argumentaire / approche | [ozirus-mvp-argumentaire-cto.png](ozirus-mvp-argumentaire-cto.png), [ozirus-mvp-comparatif-prestataire-cto.png](ozirus-mvp-comparatif-prestataire-cto.png), [ozirus-mvp-cto-augmente-ia.png](ozirus-mvp-cto-augmente-ia.png) | [ziiiilo-accueil-approche.png](ziiiilo-accueil-approche.png) |
| Offres et prix | [ozirus-mvp-hero.png](ozirus-mvp-hero.png), [ozirus-mvp-offres-intro.png](ozirus-mvp-offres-intro.png), [ozirus-mvp-offres-prix.png](ozirus-mvp-offres-prix.png), [ozirus-mvp-livrables.png](ozirus-mvp-livrables.png) | aucun équivalent ; voir [ziiiilo-faq.png](ziiiilo-faq.png) (devis après échange) |
| Visage humain | [ozirus-mvp-video-fondateur.png](ozirus-mvp-video-fondateur.png) | aucun (section Équipe masquée) |
| FAQ | [ozirus-mvp-faq.png](ozirus-mvp-faq.png) | [ziiiilo-faq.png](ziiiilo-faq.png), [ziiiilo-ia-faq.png](ziiiilo-ia-faq.png) |
| Formulaire / prise de contact | [ozirus-formulaire-diagnostic-modal.png](ozirus-formulaire-diagnostic-modal.png), [ozirus-mvp-reservation-etape1.png](ozirus-mvp-reservation-etape1.png), [ozirus-mvp-reservation-creneaux.png](ozirus-mvp-reservation-creneaux.png) | [ziiiilo-contact-haut.png](ziiiilo-contact-haut.png), [ziiiilo-contact-formulaire.png](ziiiilo-contact-formulaire.png) |
| CTA final et pied de page | [ozirus-accueil-cta-final-footer.png](ozirus-accueil-cta-final-footer.png), [ozirus-mvp-cta-final.png](ozirus-mvp-cta-final.png) | [ziiiilo-accueil-cta-final-footer.png](ziiiilo-accueil-cta-final-footer.png) |

### Consigne suggérée pour la vérification par Claude Opus

> Voici des captures de deux sites d'agences numériques basées à Douala (fichiers `ozirus-*` et `ziiiilo-*`) et une analyse comparative. Vérifie que chaque constat de l'analyse est visible sur les captures, signale ceux qui ne le sont pas ou qui sont inexacts, et dis si le classement des 10 propositions te paraît juste pour une PME B2B au Cameroun. Rappel : ZIIIILO s'interdit tout chiffre, logo client ou témoignage non sourcé.

Les constats sur le SEO (robots, sitemap, JSON-LD), les pages légales et les scripts ne se voient pas sur les captures : ils viennent de la lecture du code des pages, le 07/12/2026.
