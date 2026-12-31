"""Standalone USB installer. Run with --self-test for an offline smoke test."""
from pathlib import Path
import base64
import json
import os
import queue
import struct
import sys
import threading
import tkinter as tk
from tkinter import filedialog, messagebox, ttk
import zlib

from panel import flash, profile, check_factory

if sys.stdout is None:
    sys.stdout = open(os.devnull, "w")
if sys.stderr is None:
    sys.stderr = sys.stdout

from serial.tools import list_ports
import esptool

HERE=Path(__file__).resolve().parent
BASE=Path.home()/"Sonoff-TX-Backups"
BIN=HERE/"TX17.factory.bin"

def factory():
    return BIN.read_bytes(), BIN.with_suffix(".sha256").read_text().split()[0]


def self_test():
    check_factory(*factory())
    import miniaudio
    assert miniaudio.lib is not None
    mac=bytes.fromhex("001122334455")
    raw,info=profile(mac)
    assert raw[:8]==b"TX17KEYS" and raw[8:14]==mac
    assert len(raw)==76 and zlib.crc32(raw[:72])==struct.unpack("<I",raw[72:])[0]
    assert raw[16:48]==base64.b64decode(info["api_key"])
    assert info["node"]=="tx-ultimate-334455"
    assert profile(mac)[0]!=raw
    from esptool.targets import ESP32ROM
    assert ESP32ROM.CHIP_NAME=="ESP32"
    import esptool.loader as loader
    loader.StubFlasher(ESP32ROM)
    root=tk.Tk()
    root.withdraw()
    Installer(root,scan=False)
    root.update_idletasks()
    root.destroy()


class Installer:
    def __init__(self,root,scan=True):
        self.root=root
        self.events=queue.Queue()
        self.running=False
        self.folder=BASE
        root.title("TX Ultimate   /   V17")
        root.configure(bg="#101822")
        root.geometry("642x624")
        root.minsize(610,600)
        root.protocol("WM_DELETE_WINDOW",self.close)
        root.option_add("*Font","{Segoe UI} 10")
        self.body=tk.Frame(root,bg="#101822",padx=24,pady=18)
        self.body.pack(fill="both",expand=True)
        self.label("SONOFF    /    T5-1C-86   •   8 МБ", "#62e4cd",11)
        self.label("Установка V17 · 17.4.0", "#ffffff",21)
        self.label("1. Полностью отсоедини панель от силовой части и сети 230 В.\n2. Подключи UART 3,3 В. При подаче питания замкни BOOT на GND.\n3. Отпусти BOOT. Выбери порт и не двигай щуп до конца проверки.")
        self.ready=tk.BooleanVar()
        tk.Checkbutton(self.body,text="Это одноклавишная T5-1C-86 без подключения к сети 230 В",variable=self.ready,fg="white",bg="#101822",activebackground="#101822",activeforeground="white",selectcolor="#273747",anchor="w").pack(fill="x",pady=8)
        row=tk.Frame(self.body,bg="#101822")
        row.pack(fill="x")
        self.ports=ttk.Combobox(row,state="readonly",width=28)
        self.ports.pack(side="left",expand=True,fill="x")
        self.scan_button=ttk.Button(row,text="Обновить",command=self.scan)
        self.scan_button.pack(side="left",padx=5)
        self.slow=tk.BooleanVar()
        tk.Checkbutton(row,text="Медленно",variable=self.slow,fg="white",bg="#101822",selectcolor="#273747",activebackground="#101822",activeforeground="white").pack(side="right")
        self.main=tk.Button(self.body,text="Сделать копию и установить V17",command=lambda:self.start("install"),bg="#76e4cf",fg="#0a2226",relief="flat",font=("Segoe UI",12,"bold"),pady=9)
        self.main.pack(fill="x",pady=12)
        row=tk.Frame(self.body,bg="#101822")
        row.pack(fill="x")
        self.actions=[self.main,self.scan_button]
        for op,title in [("backup","Только резервная копия"),("restore","Восстановить из копии")]:
            button=ttk.Button(row,text=title,command=lambda m=op:self.start(m))
            button.pack(side="left",expand=True,fill="x")
            self.actions.append(button)
        self.status=self.label("Двойная проверка копии и перенос 7 звуков с панели.", "#92dcff")
        self.progress=ttk.Progressbar(self.body,maximum=100)
        self.progress.pack(fill="x",pady=6)
        self.label("Копии и ключи лежат в личной папке Sonoff-TX-Backups.\nНе передавай эти файлы другим людям.", "#acbdd0")
        ttk.Button(self.body,text="Открыть папку",command=self.open_folder).pack(anchor="w",pady=5)
        if scan:
            self.scan()
        root.after(100,self.poll)

    def label(self,text,color="#d4ddea",size=10):
        w=tk.Label(self.body,text=text,justify="left",anchor="w",wraplength=550,bg="#101822",fg=color,font=("Segoe UI",size))
        w.pack(fill="x",pady=4)
        return w

    def close(self):
        if not self.running:
            self.root.destroy()

    def scan(self):
        self.devices=[p.device for p in list_ports.comports()]
        self.ports.set("")
        self.ports["values"]=self.devices
        if len(self.devices)==1:
            self.ports.current(0)

    def open_folder(self):
        BASE.mkdir(exist_ok=True)
        os.startfile(str(self.folder if self.folder.exists() else BASE))

    def start(self,mode):
        if self.running:return
        if not self.ready.get() or not self.ports.get():
            messagebox.showwarning("Подключение","Подтверди модель и отключение от сети. Выбери COM-порт.")
            return
        path=None
        if mode=="restore":
            name=filedialog.askopenfilename(initialdir=BASE,filetypes=[("Резервная копия","backup.bin")])
            if not name:return
            path=Path(name)
        self.running=True
        for b in self.actions:b.configure(state="disabled")
        self.ports.configure(state="disabled")
        args=(mode,self.ports.get(),115200 if self.slow.get() else 460800,path)
        threading.Thread(target=self.worker,args=args,daemon=False).start()

    def worker(self,mode,port,speed,path):
        def report(stage,percent):
            self.events.put(("progress",stage,percent))
        def confirm(mac,folder):
            answer=queue.Queue()
            self.events.put(("ask",mode,mac,folder,answer))
            return answer.get()
        try:
            image=factory() if mode=="install" else None
            if image:check_factory(*image)
            folder=flash(port,speed,BASE,report,mode,confirm,image,path)
        except Exception as exc:
            self.events.put(("error",str(exc)))
        else:
            self.events.put(("done",mode,folder))

    def poll(self):
        while not self.events.empty():
            kind,*args=self.events.get()
            if kind=="progress":
                stage,n=args
                self.progress["value"]=n
                self.status.configure(text=stage+" · "+str(n)+"%")
            elif kind=="ask":
                mode,mac,folder,answer=args
                if mode=="install":self.folder=folder
                title="Копия проверена. Все 7 сигналов извлечены. Установить V17?" if mode=="install" else "Восстановить копию? Текущие настройки будут потеряны."
                answer.put(messagebox.askyesno("Подтверждение записи",title+"\n\nMAC "+mac+"\nБудет стёрта вся флеш-память этой панели.",default="no"))
            else:
                self.running=False
                for b in self.actions:b.configure(state="normal")
                self.ports.configure(state="readonly")
                if kind=="error":
                    self.status.configure(text="Операция прервана. Проверь подключение и резервную копию.")
                    messagebox.showerror("Не удалось завершить",args[0][:600])
                else:
                    mode,folder=args
                    if folder:self.folder=folder
                    self.status.configure(text="Готово · "+str(folder) if folder else "Запись отменена.")
                    if folder and mode=="install":
                        node=json.loads((folder/"panel.json").read_text())["node"]
                        messagebox.showinfo("Прошивка проверена","Сними питание UART, убери перемычку BOOT и щуп. После штатной сборки и включения подключись к Wi-Fi "+node+". Пароль точки доступа и ключ HA находятся в panel.json.")
                        self.open_folder()
        self.root.after(100,self.poll)


if __name__=="__main__":
    if "--self-test" in sys.argv:
        self_test()
    else:
        app=tk.Tk()
        Installer(app)
        app.mainloop()

