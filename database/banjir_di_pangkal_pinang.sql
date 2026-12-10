-- phpMyAdmin SQL Dump
-- version 5.2.3
-- https://www.phpmyadmin.net/
--
-- Host: localhost:3306
-- Generation Time: Dec 07, 2026 at 08:49 AM
-- Server version: 8.4.3
-- PHP Version: 8.3.33

CREATE DATABASE IF NOT EXISTS `banjir_di_pangkal_pinang`
  DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `banjir_di_pangkal_pinang`;

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `banjir_di_pangkal_pinang`
--

-- --------------------------------------------------------

--
-- Table structure for table `evacuation_points`
--

CREATE TABLE `evacuation_points` (
  `point_id` int NOT NULL,
  `area_id` int NOT NULL,
  `point_name` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `address` text COLLATE utf8mb4_unicode_ci,
  `capacity` int DEFAULT NULL,
  `contact_person` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `location` point DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `evacuation_points`
--

INSERT INTO `evacuation_points` (`point_id`, `area_id`, `point_name`, `address`, `capacity`, `contact_person`, `location`, `created_at`) VALUES
(1, 6, 'Masjid / Posko Evakuasi Keramat', 'Jl. Keramat / sekitar Air Nangka, Kec. Rangkui, Kota Pangkalpinang', 150, 'Posko BPBD Pangkalpinang', 0x0000000001010000007b14ae47e1865a408b6ce7fba9f100c0, '2023-06-19 02:00:00'),
(2, 7, 'Balai / Posko Kelurahan Genas', 'Jl. Gedung Nasional, Kec. Taman Sari, Kota Pangkalpinang', 120, 'Koordinator Kelurahan Genas', 0x000000000101000000ac1c5a643b875a40ba490c022b0701c0, '2023-06-19 02:30:00'),
(3, 5, 'Posko Darurat Rejosari', 'Jl. Mitro, Kec. Taman Sari, Kota Pangkalpinang', 100, 'Tim Reaksi Cepat BPBD', 0x000000000101000000dd24068195875a4096438b6ce7fb00c0, '2023-06-19 03:00:00'),
(4, 3, 'Posko Evakuasi Bukit Sari', 'Jl. Jumat Yahya, Kec. Gerunggang, Kota Pangkalpinang', 100, 'Koordinator Kelurahan Bukit Sari', 0x0000000001010000007593180456865a400c022b8716d900c0, '2023-06-19 03:30:00'),
(5, 6, 'Posko Kampung Bintang', 'Jl. Kampung Bintang, Kec. Rangkui, Kota Pangkalpinang', 120, 'Posko BPBD Pangkalpinang', 0x0000000001010000002db29defa7865a40cba145b6f3fd00c0, '2023-06-19 04:00:00');

-- --------------------------------------------------------

--
-- Table structure for table `flood_areas`
--

CREATE TABLE `flood_areas` (
  `area_id` int NOT NULL,
  `area_name` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `district` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `city` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT 'Pangkalpinang',
  `risk_level` enum('Rendah','Sedang','Tinggi') COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `area_none_ha` decimal(12,2) DEFAULT '0.00',
  `area_low_ha` decimal(12,2) DEFAULT '0.00',
  `area_medium_ha` decimal(12,2) DEFAULT '0.00',
  `area_high_ha` decimal(12,2) DEFAULT '0.00',
  `total_area_ha` decimal(12,2) DEFAULT '0.00',
  `description` text COLLATE utf8mb4_unicode_ci,
  `data_source` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `data_year` year DEFAULT NULL,
  `boundary` polygon DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `flood_areas`
--

INSERT INTO `flood_areas` (`area_id`, `area_name`, `district`, `city`, `risk_level`, `area_none_ha`, `area_low_ha`, `area_medium_ha`, `area_high_ha`, `total_area_ha`, `description`, `data_source`, `data_year`, `boundary`, `created_at`) VALUES
(1, 'Kecamatan Bukit Intan', 'Bukit Intan', 'Pangkalpinang', 'Tinggi', 1490.40, 19.40, 996.60, 1060.30, 3566.60, 'Sebaran luas bahaya banjir berdasarkan kategori wilayah', 'KLHS RPJMD Pangkalpinang 2025-2029 Tabel 3.28 dan KRB BPBD 2023', NULL, NULL, '2026-12-07 07:23:03'),
(2, 'Kecamatan Gabek', 'Gabek', 'Pangkalpinang', 'Tinggi', 635.50, 0.70, 689.20, 719.30, 2044.70, 'Sebaran luas bahaya banjir berdasarkan kategori wilayah', 'KLHS RPJMD Pangkalpinang 2025-2029 Tabel 3.28 dan KRB BPBD 2023', NULL, NULL, '2026-12-07 07:23:03'),
(3, 'Kecamatan Gerunggang', 'Gerunggang', 'Pangkalpinang', 'Tinggi', 2434.20, 0.00, 137.70, 535.80, 3107.70, 'Sebaran luas bahaya banjir berdasarkan kategori wilayah', 'KLHS RPJMD Pangkalpinang 2025-2029 Tabel 3.28 dan KRB BPBD 2023', NULL, NULL, '2026-12-07 07:23:03'),
(4, 'Kecamatan Girimaya', 'Girimaya', 'Pangkalpinang', 'Tinggi', 285.20, 0.00, 84.40, 64.90, 434.50, 'Sebaran luas bahaya banjir berdasarkan kategori wilayah', 'KLHS RPJMD Pangkalpinang 2025-2029 Tabel 3.28 dan KRB BPBD 2023', NULL, NULL, '2026-12-07 07:23:03'),
(5, 'Kecamatan Pangkalbalam', 'Pangkalbalam', 'Pangkalpinang', 'Tinggi', 121.80, 0.00, 139.20, 211.30, 472.30, 'Sebaran luas bahaya banjir berdasarkan kategori wilayah', 'KLHS RPJMD Pangkalpinang 2025-2029 Tabel 3.28 dan KRB BPBD 2023', NULL, NULL, '2026-12-07 07:23:03'),
(6, 'Kecamatan Rangkui', 'Rangkui', 'Pangkalpinang', 'Tinggi', 133.30, 0.00, 164.20, 203.30, 500.90, 'Sebaran luas bahaya banjir berdasarkan kategori wilayah', 'KLHS RPJMD Pangkalpinang 2025-2029 Tabel 3.28 dan KRB BPBD 2023', NULL, NULL, '2026-12-07 07:23:03'),
(7, 'Kecamatan Tamansari', 'Tamansari', 'Pangkalpinang', 'Tinggi', 95.90, 0.00, 25.50, 201.70, 323.10, 'Sebaran luas bahaya banjir berdasarkan kategori wilayah', 'KLHS RPJMD Pangkalpinang 2025-2029 Tabel 3.28 dan KRB BPBD 2023', NULL, NULL, '2026-12-07 07:23:03');

-- --------------------------------------------------------

--
-- Table structure for table `flood_incidents`
--

CREATE TABLE `flood_incidents` (
  `incident_id` int NOT NULL,
  `area_id` int NOT NULL,
  `event_date` date NOT NULL,
  `location_name` varchar(150) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `water_level_cm` decimal(8,2) DEFAULT NULL,
  `impact_description` text COLLATE utf8mb4_unicode_ci,
  `source_name` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `location` point DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `water_level_min_cm` decimal(8,2) DEFAULT NULL,
  `water_level_max_cm` decimal(8,2) DEFAULT NULL,
  `latitude` double GENERATED ALWAYS AS (st_y(`location`)) STORED,
  `longitude` double GENERATED ALWAYS AS (st_x(`location`)) STORED
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `flood_incidents`
--

INSERT INTO `flood_incidents` (`incident_id`, `area_id`, `event_date`, `location_name`, `water_level_cm`, `impact_description`, `source_name`, `location`, `created_at`, `water_level_min_cm`, `water_level_max_cm`) VALUES
(1, 6, '2023-06-19', 'Air Nangka (Kelurahan Keramat)', NULL, 'Terdampak 33 rumah dan 33 kepala keluarga.', 'Laporan BPBD Kota Pangkalpinang, 19 Juni 2023', NULL, '2026-12-07 07:24:52', 10.00, 80.00),
(2, 7, '2023-06-19', 'Gedung Nasional (Kelurahan Genas)', NULL, 'Terdampak 40 rumah dan 40 kepala keluarga; jalan tergenang sekitar 500 meter.', 'Laporan BPBD Kota Pangkalpinang, 19 Juni 2023', NULL, '2026-12-07 07:24:52', 10.00, 80.00),
(3, 5, '2023-06-19', 'Jalan Mitro (Kelurahan Rejosari)', NULL, 'Genangan air terjadi pada beberapa titik jalan sepanjang sekitar 200 meter.', 'Laporan BPBD Kota Pangkalpinang, 19 Juni 2023', NULL, '2026-12-07 07:24:52', 10.00, 30.00),
(4, 3, '2023-06-19', 'Jalan Jumat Yahya (Kelurahan Bukit Sari)', NULL, 'Genangan air terjadi pada jalan sepanjang sekitar 300 meter.', 'Laporan BPBD Kota Pangkalpinang, 19 Juni 2023', NULL, '2026-12-07 07:24:52', 10.00, 40.00),
(5, 6, '2023-06-19', 'Kampung Bintang (Kelurahan Bintang)', NULL, 'Genangan air terjadi pada jalan sepanjang sekitar 100 meter.', 'Laporan BPBD Kota Pangkalpinang, 19 Juni 2023', NULL, '2026-12-07 07:24:52', 10.00, 50.00);

-- --------------------------------------------------------

--
-- Table structure for table `reports`
--

CREATE TABLE `reports` (
  `report_id` int NOT NULL,
  `user_id` int NOT NULL,
  `area_id` int NOT NULL,
  `report_date` datetime DEFAULT CURRENT_TIMESTAMP,
  `description` text COLLATE utf8mb4_unicode_ci,
  `photo_url` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `status` enum('Menunggu','Diproses','Selesai') COLLATE utf8mb4_unicode_ci DEFAULT 'Menunggu',
  `location` point DEFAULT NULL,
  `latitude` double GENERATED ALWAYS AS (st_y(`location`)) STORED,
  `longitude` double GENERATED ALWAYS AS (st_x(`location`)) STORED
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `reports`
--

INSERT INTO `reports` (`report_id`, `user_id`, `area_id`, `report_date`, `description`, `photo_url`, `status`, `location`) VALUES
(1, 1, 6, '2023-06-19 00:00:00', 'Air Nangka (Kelurahan Keramat) - Terdampak 33 rumah dan 33 kepala keluarga. Sumber: Laporan BPBD Kota Pangkalpinang, 19 Juni 2023.', NULL, 'Selesai', NULL),
(2, 1, 7, '2023-06-19 00:00:00', 'Gedung Nasional (Kelurahan Genas) - Terdampak 40 rumah dan 40 kepala keluarga, jalan terdampak. Sumber: Laporan BPBD Kota Pangkalpinang, 19 Juni 2023.', NULL, 'Selesai', NULL),
(3, 1, 5, '2023-06-19 00:00:00', 'Jalan Mitro (Kelurahan Rejosari) - Genangan air terjadi pada beberapa titik jalan sekitar. Sumber: Laporan BPBD Kota Pangkalpinang, 19 Juni 2023.', NULL, 'Selesai', NULL),
(4, 1, 3, '2023-06-19 00:00:00', 'Jalan Jumat Yahya (Kelurahan Bukit Sari) - Genangan air terjadi pada jalan sepanjang sekitar. Sumber: Laporan BPBD Kota Pangkalpinang, 19 Juni 2023.', NULL, 'Selesai', NULL),
(5, 1, 6, '2023-06-19 00:00:00', 'Kampung Bintang (Kelurahan Bintang) - Genangan air terjadi pada jalan sepanjang sekitar. Sumber: Laporan BPBD Kota Pangkalpinang, 19 Juni 2023.', NULL, 'Selesai', NULL);

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `user_id` int NOT NULL,
  `full_name` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `email` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `password_hash` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `role` enum('admin','masyarakat') COLLATE utf8mb4_unicode_ci DEFAULT 'masyarakat',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`user_id`, `full_name`, `email`, `password_hash`, `role`, `created_at`) VALUES
(1, 'bagus', 'bagussu134@gmail.com', 'ISI_HASH_PASSWORD', 'admin', '2026-12-07 07:40:33');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `evacuation_points`
--
ALTER TABLE `evacuation_points`
  ADD PRIMARY KEY (`point_id`),
  ADD KEY `area_id` (`area_id`);

--
-- Indexes for table `flood_areas`
--
ALTER TABLE `flood_areas`
  ADD PRIMARY KEY (`area_id`),
  ADD UNIQUE KEY `district` (`district`);

--
-- Indexes for table `flood_incidents`
--
ALTER TABLE `flood_incidents`
  ADD PRIMARY KEY (`incident_id`),
  ADD KEY `area_id` (`area_id`);

--
-- Indexes for table `reports`
--
ALTER TABLE `reports`
  ADD PRIMARY KEY (`report_id`),
  ADD KEY `user_id` (`user_id`),
  ADD KEY `area_id` (`area_id`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`user_id`),
  ADD UNIQUE KEY `email` (`email`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `evacuation_points`
--
ALTER TABLE `evacuation_points`
  MODIFY `point_id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT for table `flood_areas`
--
ALTER TABLE `flood_areas`
  MODIFY `area_id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=8;

--
-- AUTO_INCREMENT for table `flood_incidents`
--
ALTER TABLE `flood_incidents`
  MODIFY `incident_id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=8;

--
-- AUTO_INCREMENT for table `reports`
--
ALTER TABLE `reports`
  MODIFY `report_id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT for table `users`
--
ALTER TABLE `users`
  MODIFY `user_id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `evacuation_points`
--
ALTER TABLE `evacuation_points`
  ADD CONSTRAINT `evacuation_points_ibfk_1` FOREIGN KEY (`area_id`) REFERENCES `flood_areas` (`area_id`) ON DELETE RESTRICT ON UPDATE CASCADE;

--
-- Constraints for table `flood_incidents`
--
ALTER TABLE `flood_incidents`
  ADD CONSTRAINT `flood_incidents_ibfk_1` FOREIGN KEY (`area_id`) REFERENCES `flood_areas` (`area_id`) ON DELETE RESTRICT ON UPDATE CASCADE;

--
-- Constraints for table `reports`
--
ALTER TABLE `reports`
  ADD CONSTRAINT `reports_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  ADD CONSTRAINT `reports_ibfk_2` FOREIGN KEY (`area_id`) REFERENCES `flood_areas` (`area_id`) ON DELETE RESTRICT ON UPDATE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
