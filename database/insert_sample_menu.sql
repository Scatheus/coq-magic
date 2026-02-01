-- Insert sample menu items into menu_items table
-- This populates the database with the initial menu so it can be edited in the Dashboard

INSERT INTO public.menu_items (title, description, price, category, image_url, is_available) VALUES
-- POULETS
('Poulet Fermier Rôti', 'Poulet fermier entier aux herbes de Provence et citron frais', 280, 'poulet', '/assets/menu/486505443_653224453981742_2717349209824111003_n.jpg', true),
('Poulet Garni', 'Poulet rôti servir avec légumes grillés et sauce maison', 320, 'poulet', '/assets/menu/500131425_699838215987032_4381003076473150448_n.jpg', true),
('Demi Poulet Premium', 'Demi poulet rôti au feu de bois avec frites maison', 180, 'poulet', '/assets/menu/502520394_701970282440492_185943894896886123_n.jpg', true),

-- COQUELETS
('Coquelet Rôti', 'Jeune poulet fermier rôti aux épices', 240, 'coquelet', '/assets/menu/524260736_743742804929906_7168297407142944157_n.jpg', true),
('Coquelet Double', 'Deux coquelets rôtis à la braise avec accompagnements', 400, 'coquelet', '/assets/menu/525311389_746771377960382_79534211007598000_n.jpg', true),

-- MECHOUIS
('Méchoui Agneau', 'Agneau entier rôti lentement au feu de bois, saveur authentique', 480, 'mechoui', '/assets/menu/525682344_745859348051585_7909368640683066328_n.jpg', true),
('Méchoui Chèvre', 'Chèvre jeune rôtie avec sauce béarnaise', 420, 'mechoui', '/assets/menu/525811360_746756687961851_6361567346188804258_n.jpg', true),
('Méchoui Mixte', 'Sélection d''agneau et chèvre pour partager', 620, 'mechoui', '/assets/menu/540225905_772010765436443_1447915217376967714_n.jpg', true),

-- GRILLADES
('Assortiment Grillade', 'Sélection de viandes rôties au feu de bois', 550, 'grillade', '/assets/menu/540991502_771025415534978_3591720617709454728_n.jpg', true),
('Côtes d''Agneau Rôties', 'Côtes d''agneau grillées au feu de bois avec herbes fraîches', 380, 'grillade', '/assets/menu/547982097_782451081059078_3851315465183214248_n.jpg', true),
('Kébab Maison', 'Brochette de viande mariée et grillée à la perfection', 220, 'grillade', '/assets/menu/548647713_783994197571433_3016064773641344128_n.jpg', true),

-- SALADES
('Salade Coq Magic', 'Salade verte, légumes frais, fromage et vinaigrette maison', 120, 'salade', '/assets/menu/552212289_789826993654820_6268778218265962509_n.jpg', true),
('Salade Méditerranéenne', 'Tomates, concombre, olives, feta et huile d''olive', 140, 'salade', '/assets/menu/554646692_791436556827197_8710864013122178493_n.jpg', true),
('Salade de Jeunes Pousses', 'Roquette, épinards, noisettes et sauce balsamique', 130, 'salade', '/assets/menu/557124617_794785546492298_2307654867107258961_n.jpg', true),

-- BOISSONS
('Jus Orange Frais', 'Jus pressé à froid', 45, 'boissons', '/assets/menu/570003544_816337147670471_1810991576075244509_n.jpg', true),
('Jus Citron Menthe', 'Boisson rafraîchissante traditionnelle', 50, 'boissons', '/assets/menu/571111861_817153550922164_5336922176833118175_n.jpg', true),
('Café Marocain', 'Café corsé avec épices et menthe', 30, 'boissons', '/assets/menu/571597850_815331741104345_3574222768965869709_n.jpg', true),
('Thé à la Menthe', 'Thé traditionnel servir chaud', 35, 'boissons', '/assets/menu/583335324_836284245675761_9116676398525065519_n.jpg', true),
('Verre de Vin Rouge', 'Sélection du sommelier', 65, 'boissons', '/assets/menu/584282387_836290955675090_5945154656933095939_n.jpg', true),

-- JUS
('Jus Pomme Carotte', 'Mélange frais de fruits et légumes', 55, 'jus', '/assets/menu/585483976_837489878888531_2547911776037091173_n.jpg', true),
('Jus Ananas Frais', 'Ananas frais pressé', 60, 'jus', '/assets/menu/589911925_843760518261467_8595966983092875529_n.jpg', true),
('Jus Détox', 'Betterave, pomme, gingembre', 70, 'jus', '/assets/menu/593295601_845839651386887_5604860664402313022_n.jpg', true);
