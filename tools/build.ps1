$ErrorActionPreference='Stop'
Set-Location (Split-Path $PSScriptRoot -Parent)
if(!(Test-Path firmware/secrets.yaml)){
  python -c "import base64,secrets,pathlib;pathlib.Path('firmware/secrets.yaml').write_text('build_key: '+base64.b64encode(secrets.token_bytes(32)).decode())"
  if($LASTEXITCODE){throw 'key'}
}
$env:ESPHOME_BUILD_PATH="$PWD/build"
python -m esphome compile firmware/tx-ultimate.yaml
if($LASTEXITCODE){throw 'firmware'}
$base='build/tx-ultimate/build'
New-Item -ItemType Directory -Force dist|Out-Null
Copy-Item "$base/firmware.factory.bin" installer/TX17.factory.bin
Copy-Item "$base/firmware.ota.bin" dist/TX17-RC2.ota.bin
(Get-FileHash installer/TX17.factory.bin).Hash.ToLowerInvariant()|Set-Content -Encoding ascii installer/TX17.factory.sha256
python -m unittest discover -s tests -v
if($LASTEXITCODE){throw 'tests'}
python -m PyInstaller --clean --noconfirm --onefile --windowed --name TX-Ultimate-V17-RC2 --hidden-import _cffi_backend --collect-data esptool --collect-submodules esptool.targets --add-data "installer/TX17.factory.bin:." --add-data "installer/TX17.factory.sha256:." installer/install.py
if($LASTEXITCODE){throw 'installer'}
$check=Start-Process -FilePath "$PWD/dist/TX-Ultimate-V17-RC2.exe" -ArgumentList '--self-test' -WindowStyle Hidden -PassThru -Wait
if($check.ExitCode){throw 'smoke test'}
Copy-Item card/tx-ultimate.js dist/

