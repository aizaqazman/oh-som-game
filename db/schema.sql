CREATE TABLE IF NOT EXISTS players (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nama varchar(20) NOT NULL,
  dicipta timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS matches (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  player_id uuid NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  skor_pemain smallint NOT NULL DEFAULT 0,
  skor_lawan smallint NOT NULL DEFAULT 0,
  pusingan smallint NOT NULL DEFAULT 1,
  status text NOT NULL DEFAULT 'aktif' CHECK (status IN ('aktif', 'menang', 'kalah')),
  dicipta timestamptz NOT NULL DEFAULT now(),
  tamat timestamptz
);

CREATE INDEX IF NOT EXISTS matches_player_status ON matches (player_id, status);

CREATE TABLE IF NOT EXISTS rounds (
  match_id uuid NOT NULL REFERENCES matches(id) ON DELETE CASCADE,
  no smallint NOT NULL,
  pilihan_pemain text NOT NULL CHECK (pilihan_pemain IN ('batu', 'gunting', 'kertas')),
  pilihan_lawan text NOT NULL CHECK (pilihan_lawan IN ('batu', 'gunting', 'kertas')),
  keputusan text NOT NULL CHECK (keputusan IN ('menang', 'kalah', 'seri')),
  PRIMARY KEY (match_id, no)
);

CREATE TABLE IF NOT EXISTS player_vouchers (
  match_id uuid PRIMARY KEY REFERENCES matches(id),
  player_id uuid NOT NULL UNIQUE REFERENCES players(id),
  nama varchar(20) NOT NULL,
  tawaran text NOT NULL,
  luput timestamptz NOT NULL,
  ditebus timestamptz,
  dicipta timestamptz NOT NULL DEFAULT now()
);
