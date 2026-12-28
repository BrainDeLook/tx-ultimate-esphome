import base64
import json
from pathlib import Path
import struct
import sys
import tempfile
import unittest
import zlib

ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/"installer"))
import panel
import soundbank
from unittest.mock import patch

class Memory:
    def __init__(self,data):
        self.data=data
        self.reads=0

    def read_flash(self,pos,n):
        self.reads+=n
        return self.data[pos:pos+n]

class TestInstaller(unittest.TestCase):
    def setUp(self):
        self.tmp=tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.dest=Path(self.tmp.name)/"copy"
        self.mac=bytes.fromhex("002233445566")
        self.report=lambda step,n: None
        image=bytearray(b"\xff"*panel.SIZE)
        for i,(name,offset,size) in enumerate([(b"nvs",0x9000,0x100000),(b"audio",0x109000,0x32000),(b"ota_0",0x1f0000,0x300000)]):
            struct.pack_into("<HBBII16s",image,0x8000+32*i,0x50aa,1,1,offset,size,name)
        self.stock=bytes(image)
        self.esp=Memory(self.stock)

    def test_backup_restore(self):
        panel.backup(self.esp,self.mac,self.dest,self.report)
        path=self.dest/"backup.bin"
        self.assertEqual(self.esp.reads,2*panel.SIZE)
        self.assertEqual(panel.restore_data(path,self.mac),self.stock)
        with self.assertRaises(ValueError):
            panel.restore_data(path,b"123456")
        path.write_bytes(b"X"+self.stock[1:])
        with self.assertRaises(ValueError):
            panel.restore_data(path,self.mac)

    def test_bad_contact(self):
        class Unstable(Memory):
            def read_flash(self,pos,n):
                block=super().read_flash(pos,n)
                return b"X"+block[1:] if self.reads>panel.SIZE else block
        with self.assertRaises(ValueError):
            panel.backup(Unstable(self.stock),self.mac,self.dest,self.report)
        self.assertFalse(self.dest.exists())

    def test_unknown_layout(self):
        with self.assertRaisesRegex(ValueError,"разметка|Разметка"):
            panel.prepare(Memory(bytes(panel.SIZE)),self.mac,self.dest,self.report,"install")
        self.assertTrue((self.dest/"backup.bin").exists())
        self.assertFalse((self.dest/"panel.json").exists())

    def test_isolation(self):
        a,b=[panel.profile(m) for m in (self.mac,b"123456")]
        self.assertNotEqual(a[1]["api_key"],b[1]["api_key"])
        self.assertNotEqual(a[1]["ap_password"],b[1]["ap_password"])
        self.assertEqual(a[1]["node"],"tx-ultimate-445566")
        self.assertEqual(a[0][16:48],base64.b64decode(a[1]["api_key"]))
        self.assertEqual(a[0][48:72].decode(),a[1]["ap_password"])
        self.assertEqual(struct.unpack_from("<I",a[0],72)[0],zlib.crc32(a[0][:72]))

    def test_local_bank(self):
        def trailer(data):
            return data+bytes(1)+struct.pack("<I",len(data))
        # Deliberately invalid synthetic metadata, no vendor audio.
        samples=[b"ID3"+bytes([i])*600 for i in range(7)]
        app=b"".join(map(trailer,samples))
        self.assertEqual(soundbank.find_resources(app),samples)
        self.assertIsNone(soundbank.find_resources(app[:-1]))
        self.assertIsNone(soundbank.find_resources(app+trailer(samples[0])))
        with self.assertRaises(ValueError):
            soundbank.decode_mp3(samples[0])

    def test_no_bank_refuses_install(self):
        with self.assertRaises(ValueError):
            soundbank.make_bank(self.stock,panel.partitions(self.stock),self.report)

    @patch("panel.make_bank",return_value=b"test")
    def test_install(self, mock_bank):
        path=ROOT/"installer/TX17.factory.bin"
        if not path.exists():self.skipTest("build firmware first")
        fw=path.read_bytes()
        segments=panel.prepare(self.esp,self.mac,self.dest,self.report,"install",(fw,path.with_suffix(".sha256").read_text().strip()))
        self.assertEqual(segments[1],(0x690000,b"test"))
        _,img=segments[0]
        settings=json.loads((self.dest/"panel.json").read_text())
        self.assertEqual(img[0xc008:0xc00e],self.mac)
        self.assertEqual(img[0xc010:0xc030],base64.b64decode(settings["api_key"]))
        self.assertEqual(img[:0xc000]+img[0xc04c:],fw[:0xc000]+fw[0xc04c:])
        self.assertEqual(panel.restore_data(self.dest/"backup.bin",self.mac),self.stock)

if __name__=="__main__":
    unittest.main()

