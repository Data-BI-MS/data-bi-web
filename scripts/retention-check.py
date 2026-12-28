import sqlite3
from pathlib import Path
from datetime import datetime, timezone
root = Path(__file__).resolve().parents[1]
db = sqlite3.connect(':memory:')
for p in sorted((root / 'migrations').glob('*.sql')):
    db.executescript(p.read_text())
row = ('test-old', '2020-01-01T00:00:00.000Z', 'Ficticio', 'email', 'example@example.invalid', 'data-bi.app', 'contact', 'two_unchecked_checkboxes', 1, 1, 'test', 'test', 'terms', 'privacy')
db.execute('INSERT INTO consent_audit VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)', row)
recent = ('test-recent', datetime.now(timezone.utc).isoformat(), *row[2:])
db.execute('INSERT INTO consent_audit VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)', recent)
assert db.execute('SELECT id FROM consent_retention_due').fetchall() == [('test-old',)]
assert db.execute('SELECT COUNT(*) FROM consent_audit').fetchone() == (2,)
print('OK · Candidatos de retención a 12 meses, sin eliminación de datos.')
