"""Upgrade a V17 panel only. Credentials are read from a local file."""
import argparse
import json
from pathlib import Path
from esphome.espota2 import run_ota

parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument("profile",type=Path)
parser.add_argument("image",type=Path)
parser.add_argument("--host")
args=parser.parse_args()
p=json.loads(args.profile.read_text(encoding="utf-8"))
if not args.image.name.endswith(".ota.bin") or args.image.read_bytes()[0]!=0xe9:
    parser.error("Use a V17 compatible .ota.bin")
host=args.host or p["node"]+".local"
print(p["node"],host,args.image.name)
if input("Введите имя панели для подтверждения: ").strip()!=p["node"]:
    raise SystemExit("Отмена")
status,_=run_ota(host,3232,None,args.image,noise_psk=p["api_key"])
raise SystemExit(status)

