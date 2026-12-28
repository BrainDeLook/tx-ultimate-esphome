"""Read the seven consecutive, length-trailed MP3 resources in a T5 stock app."""
from array import array
import math
import re
import struct
import sys
import zlib

import miniaudio

BANK = 0x690000
CAPACITY = 0x100000
COUNT = 7
MAX_MP3 = 128 * 1024
HEADER = struct.Struct("<8s7I")
MAGIC = b"TX17PCM2"


def find_resources(app):
    # Each complete resource is followed by NUL and its own byte count.
    # Require a chain of exactly seven in one app. Never combine OTA slots.
    links = {}
    for mark in re.finditer(rb"(?=\x00..\x00\x00)", app, re.S):
        end = mark.start()
        length = struct.unpack_from("<I", app, end+1)[0]
        if length < 512 or length > min(end, MAX_MP3):
            continue
        start = end-length
        if app.startswith((b"ID3",b"\xff\xfb",b"\xff\xf3",b"\xff\xe3"),start):
            links[start] = end
    heads = links.keys() - {e+5 for e in links.values()}
    chains = []
    for pos in heads:
        ranges = []
        while pos in links:
            end = links[pos]
            ranges.append((pos,end))
            pos = end+5
        if len(ranges)==COUNT:
            chains.append(ranges)
    if len(chains)!=1:
        return None
    return [app[a:b] for a,b in chains[0]]


def decode_mp3(blob):
    # Check every frame before passing a bounded stream to the native decoder.
    pos=0
    if blob.startswith(b"ID3"):
        if blob[3] not in (3,4) or any(b>=128 for b in blob[6:10]):
            raise ValueError("Неверный заголовок звука")
        pos=10+sum(b<<(7*(3-i)) for i,b in enumerate(blob[6:10]))
    start=pos
    duration=0
    while pos+4<=len(blob):
        header=blob[pos:pos+4]
        bitrate=(0,32,40,48,56,64,80,96,112,128,160,192,224,256,320,0)[header[2]>>4]
        rate=(44100,48000,32000,0)[(header[2]>>2)&3]
        if header[:2]!=b"\xff\xfb" or not rate or not bitrate:
            raise ValueError("Неизвестный формат сигнала Sonoff")
        duration+=1152/rate
        pos+=144000*bitrate//rate+((header[2]>>1)&1)
    if pos!=len(blob) or not 0.05<=duration<=5:
        raise ValueError("Неполная или слишком длинная запись Sonoff")
    pcm=miniaudio.decode(blob[start:],nchannels=1,sample_rate=16000).samples
    if not 800<=len(pcm)<=80000:
        raise ValueError("Неверная длина декодированной записи")
    first=next((i for i,v in enumerate(pcm) if abs(v)>12),None)
    if first is None:
        raise ValueError("Вместо сигнала получена тишина")
    last=next(i for i,v in enumerate(reversed(pcm)) if abs(v)>12)
    pcm=pcm[max(0,first-96):len(pcm)-max(0,last-320)]
    if len(pcm)<160:
        raise ValueError("Слишком короткий сигнал")
    rms=math.sqrt(sum(v*v for v in pcm)/len(pcm))
    gain=min(1,6200/rms)
    data=array("h",(round(v*gain*min(1,i/48,(len(pcm)-1-i)/128)) for i,v in enumerate(pcm)))
    if sys.byteorder!="little":
        data.byteswap()
    return data.tobytes()


def make_bank(stock,table,report):
    candidates=set()
    for slot in (b"ota_0",b"ota_1"):
        if slot not in table:
            continue
        pos,size=table[slot]
        if size!=0x300000 or pos not in (0x1f0000,0x4f0000):
            raise ValueError("Незнакомая разметка приложений T5")
        app=stock[pos:pos+size]
        if app[:1]!=b"\xe9":
            continue
        chain=find_resources(app)
        if chain:
            candidates.add(tuple(chain))
    if len(candidates)!=1:
        raise ValueError("Нет однозначного набора из семи сигналов. Бэкап сохранён. Запись отменена.")
    clips=[]
    for i,mp3 in enumerate(candidates.pop(),1):
        report(f"Подготовка звуков · {i} из 7",i*100//COUNT)
        clips.append(decode_mp3(mp3))
    head=HEADER.pack(MAGIC,*map(len,clips))
    body=b"".join(clips)
    bank=head+struct.pack("<I",zlib.crc32(head+body))+body
    if len(bank)>CAPACITY:
        raise ValueError("Записи не помещаются в раздел звука")
    return bank

