# Cambios de seguridad

Cada entrada dice qué se cambió, cómo estaba antes y el comando exacto para deshacerlo.

## 2026-12-16 12:13 - Permisos de los .env a 600
- Estado anterior: modos anteriores: Desktop/clientes/web-y/.env=644 Desktop/clientes/app-x/.env=644
- Cómo deshacer: `bash "$(ls -dt ~/.claude/plugins/cache/*/seguridad/*/scripts 2>/dev/null | head -1)/arreglar.sh" env-permisos deshacer` o pídele a Claude: deshaz env-permisos
