/**
 * Fallback menu data when Supabase is unavailable or empty.
 * Used for instant first paint and offline resilience.
 */
export const SAMPLE_MENU = [
  { id: 101, title: 'Poulet Fermier Rôti', cat: 'poulets', desc: 'Poulet fermier entier aux herbes de Provence et citron frais', price: 280, img: '/assets/menu/486505443_653224453981742_2717349209824111003_n.jpg' },
  { id: 102, title: 'Poulet Garni', cat: 'poulets', desc: 'Poulet rôti servir avec légumes grillés et sauce maison', price: 320, img: '/assets/menu/500131425_699838215987032_4381003076473150448_n.jpg' },
  { id: 103, title: 'Demi Poulet Premium', cat: 'poulets', desc: 'Demi poulet rôti au feu de bois avec frites maison', price: 180, img: '/assets/menu/502520394_701970282440492_185943894896886123_n.jpg' },
  { id: 201, title: 'Coquelet Rôti', cat: 'coquelets', desc: 'Jeune poulet fermier rôti aux épices', price: 240, img: '/assets/menu/524260736_743742804929906_7168297407142944157_n.jpg' },
  { id: 202, title: 'Coquelet Double', cat: 'coquelets', desc: 'Deux coquelets rôtis à la braise avec accompagnements', price: 400, img: '/assets/menu/525311389_746771377960382_79534211007598000_n.jpg' },
  { id: 301, title: 'Méchoui Agneau', cat: 'mechouis', desc: 'Agneau entier rôti lentement au feu de bois, saveur authentique', price: 480, img: '/assets/menu/525682344_745859348051585_7909368640683066328_n.jpg' },
  { id: 302, title: 'Méchoui Chèvre', cat: 'mechouis', desc: 'Chèvre jeune rôtie avec sauce béarnaise', price: 420, img: '/assets/menu/525811360_746756687961851_6361567346188804258_n.jpg' },
  { id: 303, title: 'Méchoui Mixte', cat: 'mechouis', desc: "Sélection d'agneau et chèvre pour partager", price: 620, img: '/assets/menu/540225905_772010765436443_1447915217376967714_n.jpg' },
  { id: 401, title: 'Assortiment Grillade', cat: 'grillades', desc: 'Sélection de viandes rôties au feu de bois', price: 550, img: '/assets/menu/540991502_771025415534978_3591720617709454728_n.jpg' },
  { id: 402, title: "Côtes d'Agneau Rôties", cat: 'grillades', desc: "Côtes d'agneau grillées au feu de bois avec herbes fraîches", price: 380, img: '/assets/menu/547982097_782451081059078_3851315465183214248_n.jpg' },
  { id: 403, title: 'Kébab Maison', cat: 'grillades', desc: 'Brochette de viande mariée et grillée à la perfection', price: 220, img: '/assets/menu/548647713_783994197571433_3016064773641344128_n.jpg' },
  { id: 501, title: 'Salade Coq Magic', cat: 'salades', desc: 'Salade verte, légumes frais, fromage et vinaigrette maison', price: 120, img: '/assets/menu/552212289_789826993654820_6268778218265962509_n.jpg' },
  { id: 502, title: 'Salade Méditerranéenne', cat: 'salades', desc: "Tomates, concombre, olives, feta et huile d'olive", price: 140, img: '/assets/menu/554646692_791436556827197_8710864013122178493_n.jpg' },
  { id: 503, title: 'Salade de Jeunes Pousses', cat: 'salades', desc: 'Roquette, épinards, noisettes et sauce balsamique', price: 130, img: '/assets/menu/557124617_794785546492298_2307654867107258961_n.jpg' },
  { id: 601, title: 'Jus Orange Frais', cat: 'boissons', desc: 'Jus pressé à froid', price: 45, img: '/assets/menu/570003544_816337147670471_1810991576075244509_n.jpg' },
  { id: 602, title: 'Jus Citron Menthe', cat: 'boissons', desc: 'Boisson rafraîchissante traditionnelle', price: 50, img: '/assets/menu/571111861_817153550922164_5336922176833118175_n.jpg' },
  { id: 603, title: 'Café Marocain', cat: 'boissons', desc: 'Café corsé avec épices et menthe', price: 30, img: '/assets/menu/571597850_815331741104345_3574222768965869709_n.jpg' },
  { id: 604, title: 'Thé à la Menthe', cat: 'boissons', desc: 'Thé traditionnel servir chaud', price: 35, img: '/assets/menu/583335324_836284245675761_9116676398525065519_n.jpg' },
  { id: 605, title: 'Verre de Vin Rouge', cat: 'boissons', desc: 'Sélection du sommelier', price: 65, img: '/assets/menu/584282387_836290955675090_5945154656933095939_n.jpg' },
  { id: 701, title: 'Jus Pomme Carotte', cat: 'jus', desc: 'Mélange frais de fruits et légumes', price: 55, img: '/assets/menu/585483976_837489878888531_2547911776037091173_n.jpg' },
  { id: 702, title: 'Jus Ananas Frais', cat: 'jus', desc: 'Ananas frais pressé', price: 60, img: '/assets/menu/589911925_843760518261467_8595966983092875529_n.jpg' },
  { id: 703, title: 'Jus Détox', cat: 'jus', desc: 'Betterave, pomme, gingembre', price: 70, img: '/assets/menu/593295601_845839651386887_5604860664402313022_n.jpg' },
];
