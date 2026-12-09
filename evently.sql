-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Hôte : 127.0.0.1
-- Généré le : mer. 09 déc. 2026 à 02:09
-- Version du serveur : 10.4.32-MariaDB
-- Version de PHP : 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Base de données : `evently`
--

-- --------------------------------------------------------

--
-- Structure de la table `assistance_tickets`
--

CREATE TABLE `assistance_tickets` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `user_id` bigint(20) UNSIGNED NOT NULL,
  `type` varchar(30) NOT NULL,
  `sujet` varchar(150) NOT NULL,
  `message` text NOT NULL,
  `reponse` text DEFAULT NULL,
  `repondu_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Structure de la table `cache`
--

CREATE TABLE `cache` (
  `key` varchar(255) NOT NULL,
  `value` mediumtext NOT NULL,
  `expiration` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `cache`
--

INSERT INTO `cache` (`key`, `value`, `expiration`) VALUES
('laravel_cache_5c785c036466adea360111aa28563bfd556b5fba', 'i:2;', 1796754666),
('laravel_cache_5c785c036466adea360111aa28563bfd556b5fba:timer', 'i:1796754666;', 1796754666);

-- --------------------------------------------------------

--
-- Structure de la table `cache_locks`
--

CREATE TABLE `cache_locks` (
  `key` varchar(255) NOT NULL,
  `owner` varchar(255) NOT NULL,
  `expiration` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Structure de la table `events`
--

CREATE TABLE `events` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `organisateur_id` bigint(20) UNSIGNED NOT NULL,
  `salle_id` bigint(20) UNSIGNED NOT NULL,
  `titre` varchar(150) NOT NULL,
  `type` varchar(60) NOT NULL,
  `date` date NOT NULL,
  `statut` varchar(20) NOT NULL DEFAULT 'Planifié',
  `nb_invites` int(10) UNSIGNED NOT NULL,
  `budget_prevu` int(10) UNSIGNED NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `events`
--

INSERT INTO `events` (`id`, `organisateur_id`, `salle_id`, `titre`, `type`, `date`, `statut`, `nb_invites`, `budget_prevu`, `created_at`, `updated_at`) VALUES
(3, 1, 2, 'Anniver de anass', 'Anniversaire', '2026-12-29', 'En cours', 30, 12000, '2026-12-02 19:22:00', '2026-12-03 01:15:02');

-- --------------------------------------------------------

--
-- Structure de la table `event_prestataire`
--

CREATE TABLE `event_prestataire` (
  `event_id` bigint(20) UNSIGNED NOT NULL,
  `prestataire_id` bigint(20) UNSIGNED NOT NULL,
  `confirme` tinyint(1) NOT NULL DEFAULT 0,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `event_prestataire`
--

INSERT INTO `event_prestataire` (`event_id`, `prestataire_id`, `confirme`, `created_at`, `updated_at`) VALUES
(3, 2, 0, '2026-12-02 19:22:00', '2026-12-02 19:22:00'),
(3, 4, 0, '2026-12-02 19:22:00', '2026-12-02 19:22:00');

-- --------------------------------------------------------

--
-- Structure de la table `failed_jobs`
--

CREATE TABLE `failed_jobs` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `uuid` varchar(255) NOT NULL,
  `connection` text NOT NULL,
  `queue` text NOT NULL,
  `payload` longtext NOT NULL,
  `exception` longtext NOT NULL,
  `failed_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Structure de la table `invites`
--

CREATE TABLE `invites` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `event_id` bigint(20) UNSIGNED NOT NULL,
  `nom` varchar(120) NOT NULL,
  `email` varchar(150) NOT NULL,
  `statut_rsvp` varchar(20) NOT NULL DEFAULT 'Non envoyée',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Structure de la table `jobs`
--

CREATE TABLE `jobs` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `queue` varchar(255) NOT NULL,
  `payload` longtext NOT NULL,
  `attempts` tinyint(3) UNSIGNED NOT NULL,
  `reserved_at` int(10) UNSIGNED DEFAULT NULL,
  `available_at` int(10) UNSIGNED NOT NULL,
  `created_at` int(10) UNSIGNED NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Structure de la table `job_batches`
--

CREATE TABLE `job_batches` (
  `id` varchar(255) NOT NULL,
  `name` varchar(255) NOT NULL,
  `total_jobs` int(11) NOT NULL,
  `pending_jobs` int(11) NOT NULL,
  `failed_jobs` int(11) NOT NULL,
  `failed_job_ids` longtext NOT NULL,
  `options` mediumtext DEFAULT NULL,
  `cancelled_at` int(11) DEFAULT NULL,
  `created_at` int(11) NOT NULL,
  `finished_at` int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Structure de la table `migrations`
--

CREATE TABLE `migrations` (
  `id` int(10) UNSIGNED NOT NULL,
  `migration` varchar(255) NOT NULL,
  `batch` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `migrations`
--

INSERT INTO `migrations` (`id`, `migration`, `batch`) VALUES
(1, '0001_01_01_000000_create_users_table', 1),
(2, '0001_01_01_000001_create_cache_table', 1),
(3, '0001_01_01_000002_create_jobs_table', 1),
(4, '2026_11_29_123632_create_personal_access_tokens_table', 1),
(5, '2026_11_30_000001_add_role_to_users_table', 1),
(6, '2026_11_30_000002_create_salles_table', 1),
(7, '2026_11_30_000003_create_prestataires_table', 1),
(8, '2026_11_30_000004_create_events_table', 1),
(9, '2026_11_30_000005_create_event_prestataire_table', 1),
(10, '2026_11_30_000006_create_invites_table', 1),
(11, '2026_12_01_000001_add_photos_et_descriptions', 2),
(12, '2026_12_08_000001_add_photo_to_salles_if_missing', 3),
(13, '2026_12_08_000002_create_assistance_tables', 4);

-- --------------------------------------------------------

--
-- Structure de la table `password_reset_tokens`
--

CREATE TABLE `password_reset_tokens` (
  `email` varchar(255) NOT NULL,
  `token` varchar(255) NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Structure de la table `personal_access_tokens`
--

CREATE TABLE `personal_access_tokens` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `tokenable_type` varchar(255) NOT NULL,
  `tokenable_id` bigint(20) UNSIGNED NOT NULL,
  `name` text NOT NULL,
  `token` varchar(64) NOT NULL,
  `abilities` text DEFAULT NULL,
  `last_used_at` timestamp NULL DEFAULT NULL,
  `expires_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `personal_access_tokens`
--

INSERT INTO `personal_access_tokens` (`id`, `tokenable_type`, `tokenable_id`, `name`, `token`, `abilities`, `last_used_at`, `expires_at`, `created_at`, `updated_at`) VALUES
(9, 'App\\Models\\User', 4, 'admin', '76d75d2906db794f8b3f88665cc200546d80401464fc0c721da9746aa598ebc7', '[\"admin\"]', '2026-11-30 01:01:27', '2026-11-30 09:01:25', '2026-11-30 01:01:25', '2026-11-30 01:01:27'),
(13, 'App\\Models\\User', 4, 'admin', 'ef2e6024c5d4273e96249c42aada222aea5cc45d7c1fe7209375c6ee0df3d7ab', '[\"admin\"]', '2026-12-01 16:44:55', '2026-12-01 23:34:15', '2026-12-01 15:34:15', '2026-12-01 16:44:55'),
(14, 'App\\Models\\User', 1, 'utilisateur', 'c29508815bb9d31f486568bc698933c0163d3e97d619914ed8b67b20a193466c', '[\"organisateur\"]', '2026-12-01 15:46:05', '2026-12-02 15:46:04', '2026-12-01 15:46:04', '2026-12-01 15:46:05'),
(16, 'App\\Models\\User', 4, 'admin', '801fbf2038037b6874458d65be5f91bbc2b7ab6f76433f1d788b62913391ecae', '[\"admin\"]', '2026-12-02 17:41:04', '2026-12-03 01:41:03', '2026-12-02 17:41:03', '2026-12-02 17:41:04'),
(27, 'App\\Models\\User', 1, 'utilisateur', '5dde082e639a21bbdbc5c32a98abb04f70c58d2008ce8f0e95f93ab9ac9eb5ca', '[\"organisateur\"]', '2026-12-03 01:15:04', '2026-12-03 19:26:09', '2026-12-02 19:26:09', '2026-12-03 01:15:04'),
(28, 'App\\Models\\User', 4, 'admin', '9ede7d35aadc2f8bc9b233e08e85f27df420e6ffa06bc27bf9d683c6da7503a7', '[\"admin\"]', '2026-12-03 01:14:39', '2026-12-03 03:34:17', '2026-12-02 19:34:17', '2026-12-03 01:14:39'),
(29, 'App\\Models\\User', 4, 'admin', 'c77e72e3de9932eea22e9f8f21d21bd5ce5fdf8c62b290566094bbbffe87edad', '[\"admin\"]', '2026-12-04 16:56:34', '2026-12-05 00:22:26', '2026-12-04 16:22:26', '2026-12-04 16:56:34'),
(31, 'App\\Models\\User', 4, 'admin', '37e92ab7d49839d9277938dd178c0e7f881db9978d7bb97fa6ed65461029a8e8', '[\"admin\"]', '2026-12-07 01:04:05', '2026-12-07 09:03:36', '2026-12-07 01:03:36', '2026-12-07 01:04:05'),
(44, 'App\\Models\\User', 4, 'admin', 'cf8417808ccc0cc324dcec114aba5b3a43e4fad0206c1cce3bdcb7aa29bb2bf5', '[\"admin\"]', '2026-12-07 16:02:42', '2026-12-08 00:02:40', '2026-12-07 16:02:40', '2026-12-07 16:02:42'),
(45, 'App\\Models\\User', 4, 'admin', '44ef9500ca2c6e098fac6dc4345dc72d9c340d7da8789c4d7d5ac0643b949ba4', '[\"admin\"]', '2026-12-08 00:09:36', '2026-12-08 08:08:44', '2026-12-08 00:08:44', '2026-12-08 00:09:36'),
(47, 'App\\Models\\User', 4, 'admin', '15010814e571612d0a89bcb9012196c0d3d906ef92389b9aaed5120a7d60399e', '[\"admin\"]', '2026-12-08 14:56:09', '2026-12-08 19:34:20', '2026-12-08 11:34:20', '2026-12-08 14:56:09'),
(50, 'App\\Models\\User', 1, 'utilisateur', '0f5611c79155e846595957bc5ff8b6bd1bc17bf6637523441d9559fb46c1b5b8', '[\"organisateur\"]', '2026-12-08 14:56:33', '2026-12-09 14:56:31', '2026-12-08 14:56:31', '2026-12-08 14:56:33'),
(55, 'App\\Models\\User', 4, 'admin', '9188e7e867da06b9e1a4d708d6553a3d8b44287994e6aefbd58d525646c8b864', '[\"admin\"]', '2026-12-08 18:20:36', '2026-12-09 02:20:35', '2026-12-08 18:20:35', '2026-12-08 18:20:36'),
(57, 'App\\Models\\User', 1, 'utilisateur', '4083be0ced9f14e216ff8bc752ed20e58901a9c4f59bbb7aeea106602f3aa6cb', '[\"organisateur\"]', '2026-12-08 18:30:15', '2026-12-09 18:30:14', '2026-12-08 18:30:14', '2026-12-08 18:30:15');

-- --------------------------------------------------------

--
-- Structure de la table `prestataires`
--

CREATE TABLE `prestataires` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `user_id` bigint(20) UNSIGNED DEFAULT NULL,
  `nom` varchar(120) NOT NULL,
  `service` varchar(60) NOT NULL,
  `telephone` varchar(30) NOT NULL,
  `tarif` int(10) UNSIGNED NOT NULL,
  `photo` varchar(255) DEFAULT NULL,
  `description` text DEFAULT NULL,
  `inclus` text DEFAULT NULL,
  `specialites` text DEFAULT NULL,
  `options` text DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `prestataires`
--

INSERT INTO `prestataires` (`id`, `user_id`, `nom`, `service`, `telephone`, `tarif`, `photo`, `description`, `inclus`, `specialites`, `options`, `created_at`, `updated_at`) VALUES
(1, NULL, 'Traiteur Al Baraka', 'Traiteur', '0612345678', 12000, NULL, NULL, NULL, NULL, NULL, '2026-11-29 12:12:52', '2026-11-29 12:12:52'),
(2, NULL, 'DJ Atlas Sound', 'DJ / Musique', '0623456789', 4000, NULL, NULL, NULL, NULL, NULL, '2026-11-29 12:12:52', '2026-11-29 12:12:52'),
(3, NULL, 'Fleurs & Déco', 'Décoration', '0634567890', 3000, NULL, NULL, NULL, NULL, NULL, '2026-11-29 12:12:52', '2026-11-29 12:12:52'),
(4, NULL, 'Photo Studio Souss', 'Photographe', '0645678901', 2500, NULL, NULL, NULL, NULL, NULL, '2026-11-29 12:12:52', '2026-11-29 12:12:52'),
(5, NULL, 'Sono Pro', 'Sonorisation', '0656789012', 3500, NULL, NULL, NULL, NULL, NULL, '2026-11-29 12:12:52', '2026-11-29 12:12:52'),
(6, 3, 'DJ Démo', 'DJ / Musique', '0600000000', 3000, 'prestataires/A1usEaAG48ShoRA39UvoYDcHMaWakfV5XXpggdl2.png', NULL, NULL, NULL, NULL, '2026-11-29 12:12:53', '2026-12-08 14:55:57');

-- --------------------------------------------------------

--
-- Structure de la table `salles`
--

CREATE TABLE `salles` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `nom` varchar(120) NOT NULL,
  `capacite` int(10) UNSIGNED NOT NULL,
  `adresse` varchar(255) NOT NULL,
  `tarif` int(10) UNSIGNED NOT NULL,
  `photo` varchar(255) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `salles`
--

INSERT INTO `salles` (`id`, `nom`, `capacite`, `adresse`, `tarif`, `photo`, `created_at`, `updated_at`) VALUES
(1, 'Salle Atlas', 200, 'Agadir, Founty', 8000, NULL, '2026-11-29 12:12:52', '2026-11-29 12:12:52'),
(2, 'Salle Océan', 120, 'Agadir, Corniche', 5000, NULL, '2026-11-29 12:12:52', '2026-11-29 12:12:52'),
(3, 'Salle Sahara', 300, 'Agadir, Hay Mohammadi', 12000, NULL, '2026-11-29 12:12:52', '2026-11-29 12:12:52'),
(4, 'Salle Lumière', 150, 'Agadir, Founty', 7000, 'salles/94BOi1irJEI0RvCX1nW5ukYYECPviMObtzaLtSfi.png', '2026-12-08 14:54:45', '2026-12-08 14:55:05');

-- --------------------------------------------------------

--
-- Structure de la table `sessions`
--

CREATE TABLE `sessions` (
  `id` varchar(255) NOT NULL,
  `user_id` bigint(20) UNSIGNED DEFAULT NULL,
  `ip_address` varchar(45) DEFAULT NULL,
  `user_agent` text DEFAULT NULL,
  `payload` longtext NOT NULL,
  `last_activity` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Structure de la table `users`
--

CREATE TABLE `users` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `name` varchar(255) NOT NULL,
  `email` varchar(255) NOT NULL,
  `telephone` varchar(30) DEFAULT NULL,
  `email_verified_at` timestamp NULL DEFAULT NULL,
  `password` varchar(255) NOT NULL,
  `role` varchar(20) NOT NULL DEFAULT 'organisateur',
  `remember_token` varchar(100) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `users`
--

INSERT INTO `users` (`id`, `name`, `email`, `telephone`, `email_verified_at`, `password`, `role`, `remember_token`, `created_at`, `updated_at`) VALUES
(1, 'Organisateur1', 'organisateur@evently.test', NULL, NULL, '$2y$12$mDa.ubMxphkw/LUJ2epg9.xWtwj/lKCp/S/2SFe54aGKuuHC8bj0C', 'organisateur', NULL, '2026-11-29 12:12:52', '2026-12-01 15:36:02'),
(2, 'Organisateur2', 'organisateur2@evently.test', NULL, NULL, '$2y$12$8cO2DqAogytklsZHcCViv.RE6zes1Up89VfgjZLyDvxNKbUzRV8ae', 'organisateur', NULL, '2026-11-29 12:12:53', '2026-12-01 15:36:24'),
(3, 'DJ Démo', 'prestataire@evently.test', NULL, NULL, '$2y$12$Xvm/xR/I4mYaNqfc1IGMteF2bNPfTaNtvrF0FFdUB0G2SK.ZQOwlu', 'prestataire', NULL, '2026-11-29 12:12:53', '2026-11-29 12:12:53'),
(4, 'Administrateur', 'admin@evently.ma', NULL, NULL, '$2y$12$ak.GzJbdzDGImgsZTh1vuOBfEKs44zQDb4X4gq9JEwAa/Mwi2gr86', 'admin', NULL, '2026-11-29 12:13:21', '2026-11-29 12:13:21');

--
-- Index pour les tables déchargées
--

--
-- Index pour la table `assistance_tickets`
--
ALTER TABLE `assistance_tickets`
  ADD PRIMARY KEY (`id`),
  ADD KEY `assistance_tickets_user_id_foreign` (`user_id`);

--
-- Index pour la table `cache`
--
ALTER TABLE `cache`
  ADD PRIMARY KEY (`key`);

--
-- Index pour la table `cache_locks`
--
ALTER TABLE `cache_locks`
  ADD PRIMARY KEY (`key`);

--
-- Index pour la table `events`
--
ALTER TABLE `events`
  ADD PRIMARY KEY (`id`),
  ADD KEY `events_organisateur_id_foreign` (`organisateur_id`),
  ADD KEY `events_salle_id_date_index` (`salle_id`,`date`),
  ADD KEY `events_statut_index` (`statut`);

--
-- Index pour la table `event_prestataire`
--
ALTER TABLE `event_prestataire`
  ADD PRIMARY KEY (`event_id`,`prestataire_id`),
  ADD KEY `event_prestataire_prestataire_id_foreign` (`prestataire_id`);

--
-- Index pour la table `failed_jobs`
--
ALTER TABLE `failed_jobs`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `failed_jobs_uuid_unique` (`uuid`);

--
-- Index pour la table `invites`
--
ALTER TABLE `invites`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `invites_event_id_email_unique` (`event_id`,`email`);

--
-- Index pour la table `jobs`
--
ALTER TABLE `jobs`
  ADD PRIMARY KEY (`id`),
  ADD KEY `jobs_queue_index` (`queue`);

--
-- Index pour la table `job_batches`
--
ALTER TABLE `job_batches`
  ADD PRIMARY KEY (`id`);

--
-- Index pour la table `migrations`
--
ALTER TABLE `migrations`
  ADD PRIMARY KEY (`id`);

--
-- Index pour la table `password_reset_tokens`
--
ALTER TABLE `password_reset_tokens`
  ADD PRIMARY KEY (`email`);

--
-- Index pour la table `personal_access_tokens`
--
ALTER TABLE `personal_access_tokens`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `personal_access_tokens_token_unique` (`token`),
  ADD KEY `personal_access_tokens_tokenable_type_tokenable_id_index` (`tokenable_type`,`tokenable_id`),
  ADD KEY `personal_access_tokens_expires_at_index` (`expires_at`);

--
-- Index pour la table `prestataires`
--
ALTER TABLE `prestataires`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `prestataires_user_id_unique` (`user_id`);

--
-- Index pour la table `salles`
--
ALTER TABLE `salles`
  ADD PRIMARY KEY (`id`);

--
-- Index pour la table `sessions`
--
ALTER TABLE `sessions`
  ADD PRIMARY KEY (`id`),
  ADD KEY `sessions_user_id_index` (`user_id`),
  ADD KEY `sessions_last_activity_index` (`last_activity`);

--
-- Index pour la table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `users_email_unique` (`email`),
  ADD KEY `users_role_index` (`role`);

--
-- AUTO_INCREMENT pour les tables déchargées
--

--
-- AUTO_INCREMENT pour la table `assistance_tickets`
--
ALTER TABLE `assistance_tickets`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT pour la table `events`
--
ALTER TABLE `events`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT pour la table `failed_jobs`
--
ALTER TABLE `failed_jobs`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT pour la table `invites`
--
ALTER TABLE `invites`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT pour la table `jobs`
--
ALTER TABLE `jobs`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT pour la table `migrations`
--
ALTER TABLE `migrations`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=14;

--
-- AUTO_INCREMENT pour la table `personal_access_tokens`
--
ALTER TABLE `personal_access_tokens`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=58;

--
-- AUTO_INCREMENT pour la table `prestataires`
--
ALTER TABLE `prestataires`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- AUTO_INCREMENT pour la table `salles`
--
ALTER TABLE `salles`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT pour la table `users`
--
ALTER TABLE `users`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- Contraintes pour les tables déchargées
--

--
-- Contraintes pour la table `assistance_tickets`
--
ALTER TABLE `assistance_tickets`
  ADD CONSTRAINT `assistance_tickets_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Contraintes pour la table `events`
--
ALTER TABLE `events`
  ADD CONSTRAINT `events_organisateur_id_foreign` FOREIGN KEY (`organisateur_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `events_salle_id_foreign` FOREIGN KEY (`salle_id`) REFERENCES `salles` (`id`);

--
-- Contraintes pour la table `event_prestataire`
--
ALTER TABLE `event_prestataire`
  ADD CONSTRAINT `event_prestataire_event_id_foreign` FOREIGN KEY (`event_id`) REFERENCES `events` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `event_prestataire_prestataire_id_foreign` FOREIGN KEY (`prestataire_id`) REFERENCES `prestataires` (`id`) ON DELETE CASCADE;

--
-- Contraintes pour la table `invites`
--
ALTER TABLE `invites`
  ADD CONSTRAINT `invites_event_id_foreign` FOREIGN KEY (`event_id`) REFERENCES `events` (`id`) ON DELETE CASCADE;

--
-- Contraintes pour la table `prestataires`
--
ALTER TABLE `prestataires`
  ADD CONSTRAINT `prestataires_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
