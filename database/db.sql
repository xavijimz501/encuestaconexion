CREATE TABLE `survey_active_ec` (
  `id` int NOT NULL AUTO_INCREMENT,
  `nombre` varchar(45) CHARACTER SET utf8mb4 COLLATE utf8mb4_spanish_ci DEFAULT NULL,
  `token` varchar(45) CHARACTER SET utf8mb4 COLLATE utf8mb4_spanish_ci DEFAULT NULL,
  `nivel` varchar(45) CHARACTER SET utf8mb4 COLLATE utf8mb4_spanish_ci DEFAULT NULL,
  `estadoId` varchar(45) CHARACTER SET utf8mb4 COLLATE utf8mb4_spanish_ci DEFAULT NULL,
  `escuelaId` varchar(45) CHARACTER SET utf8mb4 COLLATE utf8mb4_spanish_ci DEFAULT NULL,
  `ronda` int NOT NULL DEFAULT '1',
  `isActive` tinyint DEFAULT NULL,
  `createdAt` datetime DEFAULT NULL,
  PRIMARY KEY (`id`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 73 DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_spanish_ci;

CREATE TABLE `questions_ec` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `survey_id` int DEFAULT NULL,
  `texto` text CHARACTER SET utf8mb4 COLLATE utf8mb4_spanish_ci,
  `tipo` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_spanish_ci DEFAULT NULL,
  `orden` decimal(10, 2) DEFAULT NULL,
  `parent_question_id` int DEFAULT NULL,
  `parent_option_id` int DEFAULT NULL,
  `parent_operator` varchar(45) CHARACTER SET utf8mb4 COLLATE utf8mb4_spanish_ci DEFAULT NULL,
  `parent_value` varchar(45) CHARACTER SET utf8mb4 COLLATE utf8mb4_spanish_ci DEFAULT NULL,
  `nivel` varchar(45) CHARACTER SET utf8mb4 COLLATE utf8mb4_spanish_ci DEFAULT NULL,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE KEY `id` (`id`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 57 DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_spanish_ci;

CREATE TABLE `options_ec` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `question_id` int DEFAULT NULL,
  `texto` text CHARACTER SET utf8mb4 COLLATE utf8mb4_spanish_ci,
  `orden` int DEFAULT '0',
  `is_exclusive` tinyint DEFAULT NULL,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE KEY `id` (`id`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 261 DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_spanish_ci;

CREATE TABLE `responses_ec` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `survey_id` int DEFAULT NULL,
  `state_id` int DEFAULT NULL,
  `nivel` varchar(45) CHARACTER SET utf8mb4 COLLATE utf8mb4_spanish_ci DEFAULT NULL,
  `school_id` int DEFAULT NULL,
  `ronda` int NOT NULL DEFAULT '1',
  `session_id` int DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE KEY `id` (`id`) USING BTREE,
  KEY `idx_responses_school` (`school_id`),
  KEY `idx_responses_school_ronda` (`school_id`, `ronda`)
) ENGINE = InnoDB AUTO_INCREMENT = 10299 DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_spanish_ci;

CREATE TABLE `answers_ec` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `response_id` int DEFAULT NULL,
  `question_id` int DEFAULT NULL,
  `option_id` int DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `valor_texto` text CHARACTER SET utf8mb4 COLLATE utf8mb4_spanish_ci,
  `valor_numero` decimal(10, 0) DEFAULT NULL,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE KEY `id` (`id`) USING BTREE,
  KEY `idx_answers_response` (`response_id`) USING BTREE,
  KEY `idx_answers_question` (`question_id`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 278266 DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_spanish_ci;

CREATE TABLE `informe_rally_ec` (
  `idinforme` int NOT NULL AUTO_INCREMENT,
  `idestado` int NOT NULL,
  `idescuela` int NOT NULL,
  `nivel` varchar(45) CHARACTER SET utf8mb4 COLLATE utf8mb4_spanish_ci NOT NULL,
  `general` text CHARACTER SET utf8mb4 COLLATE utf8mb4_spanish_ci,
  `estacion_1` text CHARACTER SET utf8mb4 COLLATE utf8mb4_spanish_ci,
  `estacion_2` text CHARACTER SET utf8mb4 COLLATE utf8mb4_spanish_ci,
  `estacion_3` text CHARACTER SET utf8mb4 COLLATE utf8mb4_spanish_ci,
  `estacion_4` text CHARACTER SET utf8mb4 COLLATE utf8mb4_spanish_ci,
  `estacion_5` text CHARACTER SET utf8mb4 COLLATE utf8mb4_spanish_ci,
  `contratiempos` text CHARACTER SET utf8mb4 COLLATE utf8mb4_spanish_ci,
  `fecha` datetime DEFAULT CURRENT_TIMESTAMP,
  `mejoras` text COLLATE utf8mb4_spanish_ci,
  PRIMARY KEY (`idinforme`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 5 DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_spanish_ci;

CREATE TABLE `general_data_ec` (
  `id` int NOT NULL AUTO_INCREMENT,
  `estado_id` int DEFAULT NULL,
  `iniciativa_id` int DEFAULT NULL,
  `rol_id` int DEFAULT NULL,
  `asistentes` int DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE = InnoDB AUTO_INCREMENT = 41 DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_general_ci;

CREATE TABLE `cat_schools_ec` (
  `id` int NOT NULL AUTO_INCREMENT,
  `id_entidad` int DEFAULT NULL,
  `clave_plantel` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_spanish_ci DEFAULT NULL,
  `id_zona` int DEFAULT NULL,
  `entidad` varchar(150) CHARACTER SET utf8mb4 COLLATE utf8mb4_spanish_ci DEFAULT NULL,
  `municipio` varchar(150) CHARACTER SET utf8mb4 COLLATE utf8mb4_spanish_ci DEFAULT NULL,
  `nombre_instituto` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_spanish_ci DEFAULT NULL,
  `nivel` enum('media', 'superior') CHARACTER SET utf8mb4 COLLATE utf8mb4_spanish_ci DEFAULT NULL,
  `total_matricula` int DEFAULT NULL,
  `numero_encuestas` int DEFAULT NULL,
  `hombres` int DEFAULT NULL,
  `mujeres` int DEFAULT NULL,
  `createdAt` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 35 DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_spanish_ci;

CREATE TABLE `cat_claves_entidades` (
  `id_entidad` int NOT NULL,
  `coordenadas` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_spanish_ci DEFAULT NULL,
  `cve_ent` int DEFAULT NULL,
  `entidad_federativa` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_spanish_ci DEFAULT NULL,
  `id_pais` int DEFAULT NULL,
  `_id` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_spanish_ci DEFAULT NULL,
  `region` varchar(50) COLLATE utf8mb4_spanish_ci DEFAULT NULL,
  PRIMARY KEY (`id_entidad`) USING BTREE,
  KEY `fk_idpais` (`id_pais`) USING BTREE,
  KEY `id_entidad` (`id_entidad`) USING BTREE,
  CONSTRAINT `fk_idpais` FOREIGN KEY (`id_pais`) REFERENCES `cat_paises` (`idpais`) ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_spanish_ci;

CREATE TABLE `cat_carreras_tecnm` (
  `id_carrera` int DEFAULT NULL,
  `tipo` varchar(255) COLLATE utf8mb4_spanish_ci DEFAULT NULL,
  `nombre_carrera` varchar(255) COLLATE utf8mb4_spanish_ci DEFAULT NULL,
  `activo` int DEFAULT NULL
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_spanish_ci;

CREATE TABLE `cat_carreras_ms` (
  `id_carrera` int DEFAULT NULL,
  `tipo` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_spanish_ci DEFAULT NULL,
  `nombre_carrera` varchar(400) CHARACTER SET utf8mb4 COLLATE utf8mb4_spanish_ci DEFAULT NULL,
  `escuela` varchar(400) CHARACTER SET utf8mb4 COLLATE utf8mb4_spanish_ci DEFAULT NULL,
  `activo` int DEFAULT NULL
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_spanish_ci;

CREATE TABLE `cat_roles_ec` (
  `id` int NOT NULL AUTO_INCREMENT,
  `nombre` varchar(100) COLLATE utf8mb4_general_ci NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE = InnoDB AUTO_INCREMENT = 8 DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_general_ci;

CREATE TABLE `cat_initiatives_ec` (
  `id` int NOT NULL AUTO_INCREMENT,
  `nombre` varchar(150) COLLATE utf8mb4_general_ci NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE = InnoDB AUTO_INCREMENT = 4 DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_general_ci;

CREATE TABLE `cat_palabras_ec` (
  `id` int NOT NULL AUTO_INCREMENT,
  `palabra` varchar(100) COLLATE utf8mb4_general_ci NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `palabra` (`palabra`)
) ENGINE = InnoDB AUTO_INCREMENT = 5 DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_general_ci;

CREATE TABLE `usuarios` (
  `idusuario` int NOT NULL AUTO_INCREMENT,
  `correo` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_spanish_ci DEFAULT NULL,
  `nombre` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_spanish_ci DEFAULT NULL,
  `password` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_spanish_ci DEFAULT NULL,
  `confirmapassword` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_spanish_ci DEFAULT NULL,
  `llave` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_spanish_ci DEFAULT NULL,
  `idresetpassword` int DEFAULT NULL,
  `bloqueado` int DEFAULT NULL,
  `idpais` int unsigned DEFAULT NULL,
  PRIMARY KEY (`idusuario`) USING BTREE,
  UNIQUE KEY `correo` (`correo`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 541 DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_spanish_ci;



////////////////////////////////////////////////////////////////////////////////////////////////////////////

-- 1. Catálogos independientes
CREATE TABLE `cat_roles_ec` (
  `id` int NOT NULL AUTO_INCREMENT,
  `nombre` varchar(100) COLLATE utf8mb4_general_ci NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE = InnoDB AUTO_INCREMENT = 8 DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_general_ci;

CREATE TABLE `cat_initiatives_ec` (
  `id` int NOT NULL AUTO_INCREMENT,
  `nombre` varchar(150) COLLATE utf8mb4_general_ci NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE = InnoDB AUTO_INCREMENT = 4 DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_general_ci;

CREATE TABLE `cat_palabras_ec` (
  `id` int NOT NULL AUTO_INCREMENT,
  `palabra` varchar(100) COLLATE utf8mb4_general_ci NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `palabra` (`palabra`)
) ENGINE = InnoDB AUTO_INCREMENT = 5 DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_general_ci;

CREATE TABLE `cat_carreras_tecnm` (
  `id_carrera` int DEFAULT NULL,
  `tipo` varchar(255) COLLATE utf8mb4_spanish_ci DEFAULT NULL,
  `nombre_carrera` varchar(255) COLLATE utf8mb4_spanish_ci DEFAULT NULL,
  `activo` int DEFAULT NULL
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_spanish_ci;

CREATE TABLE `cat_carreras_ms` (
  `id_carrera` int DEFAULT NULL,
  `tipo` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_spanish_ci DEFAULT NULL,
  `nombre_carrera` varchar(400) CHARACTER SET utf8mb4 COLLATE utf8mb4_spanish_ci DEFAULT NULL,
  `escuela` varchar(400) CHARACTER SET utf8mb4 COLLATE utf8mb4_spanish_ci DEFAULT NULL,
  `activo` int DEFAULT NULL
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_spanish_ci;

CREATE TABLE `cat_schools_ec` (
  `id` int NOT NULL AUTO_INCREMENT,
  `id_entidad` int DEFAULT NULL,
  `clave_plantel` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_spanish_ci DEFAULT NULL,
  `id_zona` int DEFAULT NULL,
  `entidad` varchar(150) CHARACTER SET utf8mb4 COLLATE utf8mb4_spanish_ci DEFAULT NULL,
  `municipio` varchar(150) CHARACTER SET utf8mb4 COLLATE utf8mb4_spanish_ci DEFAULT NULL,
  `nombre_instituto` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_spanish_ci DEFAULT NULL,
  `nivel` enum('media', 'superior') CHARACTER SET utf8mb4 COLLATE utf8mb4_spanish_ci DEFAULT NULL,
  `total_matricula` int DEFAULT NULL,
  `numero_encuestas` int DEFAULT NULL,
  `hombres` int DEFAULT NULL,
  `mujeres` int DEFAULT NULL,
  `createdAt` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 35 DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_spanish_ci;

-- 2. Tablas base sin FK declarada
CREATE TABLE `usuarios` (
  `idusuario` int NOT NULL AUTO_INCREMENT,
  `correo` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_spanish_ci DEFAULT NULL,
  `nombre` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_spanish_ci DEFAULT NULL,
  `password` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_spanish_ci DEFAULT NULL,
  `confirmapassword` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_spanish_ci DEFAULT NULL,
  `llave` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_spanish_ci DEFAULT NULL,
  `idresetpassword` int DEFAULT NULL,
  `bloqueado` int DEFAULT NULL,
  `idpais` int unsigned DEFAULT NULL,
  PRIMARY KEY (`idusuario`) USING BTREE,
  UNIQUE KEY `correo` (`correo`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 541 DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_spanish_ci;

CREATE TABLE `informe_rally_ec` (
  `idinforme` int NOT NULL AUTO_INCREMENT,
  `idestado` int NOT NULL,
  `idescuela` int NOT NULL,
  `nivel` varchar(45) CHARACTER SET utf8mb4 COLLATE utf8mb4_spanish_ci NOT NULL,
  `general` text CHARACTER SET utf8mb4 COLLATE utf8mb4_spanish_ci,
  `estacion_1` text CHARACTER SET utf8mb4 COLLATE utf8mb4_spanish_ci,
  `estacion_2` text CHARACTER SET utf8mb4 COLLATE utf8mb4_spanish_ci,
  `estacion_3` text CHARACTER SET utf8mb4 COLLATE utf8mb4_spanish_ci,
  `estacion_4` text CHARACTER SET utf8mb4 COLLATE utf8mb4_spanish_ci,
  `estacion_5` text CHARACTER SET utf8mb4 COLLATE utf8mb4_spanish_ci,
  `contratiempos` text CHARACTER SET utf8mb4 COLLATE utf8mb4_spanish_ci,
  `fecha` datetime DEFAULT CURRENT_TIMESTAMP,
  `mejoras` text COLLATE utf8mb4_spanish_ci,
  PRIMARY KEY (`idinforme`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 5 DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_spanish_ci;

CREATE TABLE `general_data_ec` (
  `id` int NOT NULL AUTO_INCREMENT,
  `estado_id` int DEFAULT NULL,
  `iniciativa_id` int DEFAULT NULL,
  `rol_id` int DEFAULT NULL,
  `asistentes` int DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE = InnoDB AUTO_INCREMENT = 41 DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_general_ci;

-- 3. Tabla con FOREIGN KEY explícita (requiere `cat_paises` ya creada)
CREATE TABLE `cat_claves_entidades` (
  `id_entidad` int NOT NULL,
  `coordenadas` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_spanish_ci DEFAULT NULL,
  `cve_ent` int DEFAULT NULL,
  `entidad_federativa` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_spanish_ci DEFAULT NULL,
  `id_pais` int DEFAULT NULL,
  `_id` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_spanish_ci DEFAULT NULL,
  `region` varchar(50) COLLATE utf8mb4_spanish_ci DEFAULT NULL,
  PRIMARY KEY (`id_entidad`) USING BTREE,
  KEY `fk_idpais` (`id_pais`) USING BTREE,
  KEY `id_entidad` (`id_entidad`) USING BTREE,
  CONSTRAINT `fk_idpais` FOREIGN KEY (`id_pais`) REFERENCES `cat_paises` (`idpais`) ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_spanish_ci;

-- 4. Jerarquía de encuestas y respuestas
CREATE TABLE `survey_active_ec` (
  `id` int NOT NULL AUTO_INCREMENT,
  `nombre` varchar(45) CHARACTER SET utf8mb4 COLLATE utf8mb4_spanish_ci DEFAULT NULL,
  `token` varchar(45) CHARACTER SET utf8mb4 COLLATE utf8mb4_spanish_ci DEFAULT NULL,
  `nivel` varchar(45) CHARACTER SET utf8mb4 COLLATE utf8mb4_spanish_ci DEFAULT NULL,
  `estadoId` varchar(45) CHARACTER SET utf8mb4 COLLATE utf8mb4_spanish_ci DEFAULT NULL,
  `escuelaId` varchar(45) CHARACTER SET utf8mb4 COLLATE utf8mb4_spanish_ci DEFAULT NULL,
  `isActive` tinyint DEFAULT NULL,
  `createdAt` datetime DEFAULT NULL,
  PRIMARY KEY (`id`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 73 DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_spanish_ci;

CREATE TABLE `questions_ec` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `survey_id` int DEFAULT NULL,
  `texto` text CHARACTER SET utf8mb4 COLLATE utf8mb4_spanish_ci,
  `tipo` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_spanish_ci DEFAULT NULL,
  `orden` decimal(10, 2) DEFAULT NULL,
  `parent_question_id` int DEFAULT NULL,
  `parent_option_id` int DEFAULT NULL,
  `parent_operator` varchar(45) CHARACTER SET utf8mb4 COLLATE utf8mb4_spanish_ci DEFAULT NULL,
  `parent_value` varchar(45) CHARACTER SET utf8mb4 COLLATE utf8mb4_spanish_ci DEFAULT NULL,
  `nivel` varchar(45) CHARACTER SET utf8mb4 COLLATE utf8mb4_spanish_ci DEFAULT NULL,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE KEY `id` (`id`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 57 DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_spanish_ci;

CREATE TABLE `options_ec` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `question_id` int DEFAULT NULL,
  `texto` text CHARACTER SET utf8mb4 COLLATE utf8mb4_spanish_ci,
  `orden` int DEFAULT '0',
  `is_exclusive` tinyint DEFAULT NULL,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE KEY `id` (`id`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 261 DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_spanish_ci;

CREATE TABLE `responses_ec` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `survey_id` int DEFAULT NULL,
  `state_id` int DEFAULT NULL,
  `nivel` varchar(45) CHARACTER SET utf8mb4 COLLATE utf8mb4_spanish_ci DEFAULT NULL,
  `school_id` int DEFAULT NULL,
  `session_id` int DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE KEY `id` (`id`) USING BTREE,
  KEY `idx_responses_school` (`school_id`)
) ENGINE = InnoDB AUTO_INCREMENT = 10299 DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_spanish_ci;

CREATE TABLE `answers_ec` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `response_id` int DEFAULT NULL,
  `question_id` int DEFAULT NULL,
  `option_id` int DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `valor_texto` text CHARACTER SET utf8mb4 COLLATE utf8mb4_spanish_ci,
  `valor_numero` decimal(10, 0) DEFAULT NULL,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE KEY `id` (`id`) USING BTREE,
  KEY `idx_answers_response` (`response_id`) USING BTREE,
  KEY `idx_answers_question` (`question_id`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 278266 DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_spanish_ci;
