CREATE DATABASE IF NOT EXISTS `default_db`;
USE `default_db`;

-- Users (assumes existing; add missing columns safely if supported)
-- If your MySQL doesn't support IF NOT EXISTS on ALTER, run equivalent manually.
-- These may be no-ops if columns exist.
ALTER TABLE users
  ADD COLUMN IF NOT EXISTS uloga VARCHAR(15) NOT NULL DEFAULT 'KORISNIK',
  ADD COLUMN IF NOT EXISTS ime VARCHAR(50) NULL,
  ADD COLUMN IF NOT EXISTS prezime VARCHAR(50) NULL,
  ADD COLUMN IF NOT EXISTS telefon VARCHAR(30) NULL,
  ADD COLUMN IF NOT EXISTS profilnaSlikaUrl VARCHAR(255) NULL;

CREATE TABLE IF NOT EXISTS conversations (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user1_id INT NOT NULL,
  user2_id INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uniq_pair (LEAST(user1_id, user2_id), GREATEST(user1_id, user2_id)),
  INDEX idx_user1 (user1_id),
  INDEX idx_user2 (user2_id),
  CONSTRAINT fk_conv_user1 FOREIGN KEY (user1_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_conv_user2 FOREIGN KEY (user2_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS messages (
  id INT PRIMARY KEY AUTO_INCREMENT,
  conversation_id INT NOT NULL,
  sender_id INT NOT NULL,
  recipient_id INT NOT NULL,
  content TEXT NOT NULL,
  sent_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  read_at TIMESTAMP NULL DEFAULT NULL,
  INDEX idx_conv (conversation_id),
  INDEX idx_recipient (recipient_id, read_at),
  CONSTRAINT fk_msg_conv FOREIGN KEY (conversation_id) REFERENCES conversations(id) ON DELETE CASCADE,
  CONSTRAINT fk_msg_sender FOREIGN KEY (sender_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_msg_recipient FOREIGN KEY (recipient_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE OR REPLACE VIEW v_unread_counts AS
SELECT 
  m.conversation_id,
  m.recipient_id AS user_id,
  COUNT(*) AS unread_count
FROM messages m
WHERE m.read_at IS NULL
GROUP BY m.conversation_id, m.recipient_id;
