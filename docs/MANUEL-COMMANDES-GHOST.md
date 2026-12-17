# Manuel des commandes Ghost

Ce fichier est généré au démarrage de Ghost, après chargement des plugins, depuis `commandHandler.commands`.

Il liste exclusivement les commandes réellement chargées : nom canonique, alias, catégorie, description, syntaxe et restrictions d’accès. Le catalogue exclut `vv`.

Pour une demande d’outil, le cerveau consulte le registre vivant avec `ghost_search_commands`, puis exécute le nom canonique trouvé avec `ghost_run_command`. Les permissions normales restent appliquées et les commandes sensibles demandent confirmation.

Le manuel de cette archive est un modèle : il sera rempli sur le téléphone lors du premier démarrage, après l’installation réussie des dépendances. Ne considère pas une entrée absente comme installée.
