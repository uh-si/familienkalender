#!/bin/bash
# Automatische Prüfungen der Integration (ohne echtes Home Assistant, ohne Internet).
# Nutzung: test/run_tests.sh            – alle Backend-Tests inkl. Lebenszyklus (Einrichten/Neuladen/Entladen)
#          HA_SRC=<HA-Quellcode> python3.14 test/ha_api_check.py  – Abgleich mit echten HA-Schnittstellen
set -u
cd "$(dirname "$0")" || exit 1
find .. -name __pycache__ -prune -exec rm -rf {} +
rc=0
for t in test_core test_backend test_features test_timetable test_resource test_pdf test_lifecycle check_translations test_languages test_names test_regions test_changes test_feed test_sources test_v4 hassil_check check_no_comments; do
  echo "::group::$t"
  if python3 "$t.py"; then echo "::endgroup::"; else echo "::endgroup::"; echo "::error::$t fehlgeschlagen"; rc=1; fi
done
exit $rc
