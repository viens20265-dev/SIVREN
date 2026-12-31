CREATE TABLE IF NOT EXISTS storefront_orders (
  id uuid PRIMARY KEY,
  access_hash text NOT NULL,
  request_hash text NOT NULL,
  status text NOT NULL DEFAULT 'awaiting_payment'
    CHECK (status IN ('awaiting_payment', 'paid', 'processing', 'ready_for_pickup', 'shipped', 'fulfilled', 'refunded')),
  method text NOT NULL CHECK (method IN ('pickup', 'delivery')),
  customer jsonb NOT NULL,
  items jsonb NOT NULL,
  subtotal integer NOT NULL CHECK (subtotal > 0),
  shipping integer NOT NULL CHECK (shipping >= 0),
  gateway_order text UNIQUE,
  gateway_payment text UNIQUE,
  gateway_refunded integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  paid_at timestamptz,
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS storefront_orders_created_idx ON storefront_orders (created_at DESC);

ALTER TABLE storefront_orders ADD COLUMN IF NOT EXISTS customer_id uuid;
ALTER TABLE storefront_orders ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE storefront_orders FROM PUBLIC;
DO $$
BEGIN
  IF EXISTS (SELECT FROM pg_roles WHERE rolname = 'anon') THEN
    REVOKE ALL ON TABLE storefront_orders FROM anon;
  END IF;
  IF EXISTS (SELECT FROM pg_roles WHERE rolname = 'authenticated') THEN
    REVOKE ALL ON TABLE storefront_orders FROM authenticated;
  END IF;
END $$;
