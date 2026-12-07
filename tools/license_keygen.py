#!/usr/bin/env python3
"""
DrillSim PRO — ОФИСНЫЙ генератор лицензионных ключей (HWID-bound).

ВАЖНО (TASK-7, решение от 2026-12-07):
  Алгоритм проверки留在 клиенте до подключения серверной валидации.
  Поэтому сам секрет НИКОГДА не должен попадать в публичный репозиторий.
  Секрет читается из переменной окружения DRILLSIM_LICENSE_SALT.

Формат ключа: DSK1-YYYYMMDD-XXXX-XXXX-XXXX  (или DSK1-LIFETIME-XXXX-XXXX-XXXX)
Сигнатура:   first12( sha256( f"{HWID}|{expTag}|{SALT}" ).upper() )

Использование:
  export DRILLSIM_LICENSE_SALT='ваш секрет'
  python3 tools/license_keygen.py <HWID> [--days 365 | --lifetime]
"""
import argparse
import datetime as dt
import hashlib
import os
import sys


def make_key(hwid: str, exp_tag: str, salt: str) -> str:
    payload = f"{hwid}|{exp_tag}|{salt}".encode("ascii")
    sig = hashlib.sha256(payload).hexdigest()[:12].upper()
    return f"DSK1-{exp_tag}-{sig[:4]}-{sig[4:8]}-{sig[8:12]}"


def main() -> int:
    ap = argparse.ArgumentParser(description="DrillSim PRO license key generator (office-only)")
    ap.add_argument("hwid", help="HWID устройства ученика (из окна активации)")
    group = ap.add_mutually_exclusive_group(required=True)
    group.add_argument("--days", type=int, help="лицензия на N дней (заканчивается в 23:59 даты выдачи+N)")
    group.add_argument("--lifetime", action="store_true", help="бессрочная лицензия")
    args = ap.parse_args()

    salt = os.environ.get("DRILLSIM_LICENSE_SALT")
    if not salt:
        print("ERROR: задайте переменную окружения DRILLSIM_LICENSE_SALT (секрет не хранится в git).", file=sys.stderr)
        return 1

    hwid = args.hwid.strip().upper()
    if args.lifetime:
        exp_tag = "LIFETIME"
    else:
        exp_date = dt.date.today() + dt.timedelta(days=args.days)
        exp_tag = exp_date.strftime("%Y%m%d")

    print(make_key(hwid, exp_tag, salt))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
