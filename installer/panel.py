"""TX Ultimate T5-1C-86, 8 MiB ESP32. No serial or network activity on import."""
from datetime import datetime
import base64
import hashlib
import json
from pathlib import Path
import secrets
import struct
import zlib

from soundbank import BANK, CAPACITY, make_bank

SIZE = 8 * 1024 * 1024
KEYS = 0xC000
MODEL = "T5-1C-86"
BLOCK = 256 * 1024


def digest(data):
    return hashlib.sha256(data).hexdigest()


def profile(mac):
    key = secrets.token_bytes(32)
    password = secrets.token_urlsafe(18)
    raw = struct.pack("<8s6s2x32s24s", b"TX17KEYS", mac, key, password.encode("ascii"))
    return raw + struct.pack("<I", zlib.crc32(raw)), {
        "mac": mac.hex(":"), "node": "tx-ultimate-" + mac.hex()[-6:],
        "api_key": base64.b64encode(key).decode("ascii"), "ap_password": password,
    }


def check_factory(image, sha256):
    if digest(image) != sha256 or not 0x10000 < len(image) <= 0x350000:
        raise ValueError("Повреждён образ V17. Скачай выпуск заново.")
    if image[KEYS:KEYS+4096] != b"\xff"*4096 or image[0x10000]!=0xE9:
        raise ValueError("Неверная разметка прошивки")
    parts = partitions(image)
    if parts.get(b"tx_keys")!=(KEYS,4096) or parts.get(b"app0")!=(0x10000,0x340000) or parts.get(b"tx_audio")!=(BANK,CAPACITY) or parts.get(b"app1")!=(0x350000,0x340000):
        raise ValueError("Несовместимый образ")


def partitions(image):
    parts = {}
    for pos in range(0x8000, 0x8C00, 32):
        magic, _, _, off, size, name = struct.unpack_from("<HBBII16s", image, pos)
        if magic != 0x50AA:
            break
        parts[name.rstrip(b"\0")] = off, size
    return parts


def read_all(esp, report, stage):
    buf = bytearray()
    for pos in range(0, SIZE, BLOCK):
        chunk = esp.read_flash(pos, BLOCK)
        if len(chunk)!=BLOCK:
            raise OSError("Неполное чтение флеш-памяти")
        buf.extend(chunk)
        report(stage, len(buf)*100//SIZE)
    return bytes(buf)


def backup(esp, mac, folder, report):
    a = read_all(esp, report, "Резервная копия · 1/2")
    b = read_all(esp, report, "Сверка · 2/2")
    if a != b:
        raise ValueError("Два чтения различаются. Проверь питание и прижим щупа. Записи не было.")
    folder.mkdir(parents=True, exist_ok=False)
    path = folder / "backup.bin"
    path.write_bytes(a)
    if path.read_bytes()!=a:
        raise OSError("Копия на диске не совпала. Записи не было.")
    meta = dict(mac=mac.hex(":"), size=SIZE, sha256=digest(a))
    (folder/"backup.json").write_text(json.dumps(meta,indent=2),encoding="utf-8")
    return a


def restore_data(path, mac):
    meta = json.loads(path.with_suffix(".json").read_text(encoding="utf-8"))
    data = path.read_bytes()
    if meta["mac"]!=mac.hex(":") or len(data)!=SIZE or meta["sha256"]!=digest(data):
        raise ValueError("Не совпадает MAC, размер или контрольная сумма копии.")
    return data


def prepare(esp, mac, folder, report, mode, factory=None, restore=None):
    if mode=="restore":
        return [(0,restore_data(restore,mac))]
    data = backup(esp,mac,folder,report)
    if mode=="backup":
        return None
    if mode!="install":
        raise ValueError("Неизвестная операция")
    table = partitions(data)
    if table.get(b"audio")!=(0x109000,0x32000) or table.get(b"nvs")!=(0x9000,0x100000) or table.get(b"ota_0")!=(0x1F0000,0x300000):
        raise ValueError("Копия сохранена. Разметка отличается от заводской T5-86. Запись заблокирована.")
    original, expected = factory
    check_factory(original,expected)
    bank = make_bank(data,table,report)
    raw, settings = profile(mac)
    image = bytearray(original)
    image[KEYS:KEYS+len(raw)] = raw
    path = folder/"panel.json"
    path.write_text(json.dumps(settings,indent=2),encoding="utf-8")
    if json.loads(path.read_text(encoding="utf-8"))!=settings:
        raise OSError("Не удалось сохранить ключ. Записи не было.")
    return [(0,bytes(image)),(BANK,bank)]


def flash(port, speed, folder, report, mode, confirm, factory=None, restore=None):
    import esptool
    from esptool.targets import ESP32ROM
    report("Подключаюсь к ESP32",0)
    with ESP32ROM(port,115200) as rom:
        rom.connect("no-reset",attempts=3)
        mac = bytes(rom.read_mac())
        if rom.get_flash_encryption_enabled() or rom.get_secure_boot_enabled():
            raise ValueError("Защищённый модуль не поддерживается.")
        esp = esptool.run_stub(rom)
        if speed!=115200:
            esp.change_baud(speed)
        esptool.attach_flash(esp)
        if (esp.flash_id() >> 16) & 255 != 0x17:
            raise ValueError("Нужен ESP32 с флеш-памятью 8 МБ.")
        folder = folder/mac.hex()/datetime.now().strftime("%Y%m%d-%H%M%S")
        segments = prepare(esp,mac,folder,report,mode,factory,restore)
        if segments is None:
            return folder
        if not confirm(mac.hex(":"),folder):
            return None
        if bytes(esp.read_mac())!=mac:
            raise ValueError("Изменилось подключённое устройство")
        report("Запись · не отключай щуп",0)
        esptool.write_flash(esp,segments.copy(),erase_all=True,compress=True,no_progress=True)
        total = sum(len(data) for _,data in segments)
        done = 0
        for address, image in segments:
            for pos in range(0,len(image),BLOCK):
                data = image[pos:pos+BLOCK]
                if esp.read_flash(address+pos,len(data))!=data:
                    raise OSError("Проверка записи не прошла. Восстанови backup.bin.")
                done+=len(data)
                report("Проверка записи",done*100//total)
        return restore.parent if mode=="restore" else folder

