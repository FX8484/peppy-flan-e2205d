-- Seeds the Looniechain demo account (credentials are listed in README.md).
INSERT INTO "accounts" ("wallet_id", "display_name", "password_hash", "withdraw_hash")
VALUES ('LC-5YQM-M8SL-TNXX', 'Demo Trader', 'scrypt$d39fb145f291fbf079fda6a034df304d$5170a8dfc64a519536c1d801b8b1df80550ed901bf9d899d90f0ff7734087946', 'scrypt$c70ae7c5804976bf88620f6da93b87ba$c9b6f54fbdd1f59a998c504f57d75548cfe6480cee8077fdf09384574b6004c3')
ON CONFLICT ("wallet_id") DO NOTHING;
