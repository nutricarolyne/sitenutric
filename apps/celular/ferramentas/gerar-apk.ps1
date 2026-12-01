# Gera o app Android (APK de teste) com as telas atuais do site e instala no celular virtual "Carol".
# Precisa do instalar-android.cmd ter rodado antes. A primeira vez demora (o Gradle baixa o que precisa).

. (Join-Path $PSScriptRoot 'comum.ps1')

$Celular = Resolve-Path (Join-Path $PSScriptRoot '..')
$Projeto = Resolve-Path (Join-Path $Celular '..\..')
$Android = Join-Path $Celular 'android'
$Apk = Join-Path $Android 'app\build\outputs\apk\debug\app-debug.apk'
$Saida = Join-Path $Celular 'Demeter-App-teste.apk'
$Pacote = 'br.com.nutricarol.app'

function Falhou($texto) { Write-Host ''; Write-Host "  XX  $texto" -ForegroundColor Red; Pausar; exit 1 }

if (-not (Test-Path (Join-Path $Sdk 'platform-tools\adb.exe'))) { Falhou 'O Android não está instalado. Rode instalar-android.cmd primeiro.' }
if (-not (Get-Command npm -ErrorAction SilentlyContinue)) { Falhou 'O Node.js (npm) não foi encontrado. Instale em https://nodejs.org e rode de novo.' }
Usar-Variaveis

Titulo 'Bibliotecas do projeto (npm install)'
Push-Location $Projeto
npm install --no-audit --no-fund
if ($LASTEXITCODE -ne 0) { Pop-Location; Falhou 'O npm install deu erro.' }
Ok 'Bibliotecas prontas'

Titulo 'Telas do site (build)'
if (-not (Test-Path (Join-Path $Projeto 'apps\web\.env.local'))) {
  Aviso 'Sem apps\web\.env.local: o app vai abrir no modo de teste, sem o banco de verdade.'
}
npm run build
if ($LASTEXITCODE -ne 0) { Pop-Location; Falhou 'O build do site deu erro.' }
Pop-Location
Ok 'Telas prontas'

Titulo 'Copiando as telas para o app'
Push-Location $Celular
npx cap sync android
if ($LASTEXITCODE -ne 0) { Pop-Location; Falhou 'O Capacitor não conseguiu copiar as telas.' }
Pop-Location
# O Gradle precisa saber onde está o Android SDK.
Set-Content -Path (Join-Path $Android 'local.properties') -Value ('sdk.dir=' + ($Sdk -replace '\\', '\\')) -Encoding ASCII
Ok 'Telas copiadas'

Titulo 'Gerando o APK (a primeira vez leva alguns minutos)'
Push-Location $Android
& .\gradlew.bat assembleDebug --console=plain
$codigo = $LASTEXITCODE
Pop-Location
if ($codigo -ne 0 -or -not (Test-Path $Apk)) { Falhou 'O Gradle não gerou o APK. Veja a mensagem acima.' }
Copy-Item $Apk $Saida -Force
Ok "APK pronto: $Saida"

Titulo 'Instalando no celular virtual'
$adb = Join-Path $Sdk 'platform-tools\adb.exe'
$conectado = (& $adb devices) -match "`tdevice$"
if (-not $conectado) {
  Write-Host '  Nenhum celular ligado. Abrindo o emulador...'
  Start-Process -FilePath (Join-Path $Sdk 'emulator\emulator.exe') -ArgumentList @('-avd', $NomeAvd, '-no-boot-anim', '-no-audio', '-memory', '2048', '-gpu', 'auto')
  & $adb wait-for-device
  $limite = (Get-Date).AddMinutes(4)
  while ((& $adb shell getprop sys.boot_completed 2>$null) -notmatch '1') {
    if ((Get-Date) -gt $limite) { Falhou 'O emulador demorou demais para ligar. Rode de novo com ele já aberto.' }
    Start-Sleep -Seconds 3
  }
}
& $adb install -r $Saida
if ($LASTEXITCODE -ne 0) { Falhou 'Não deu para instalar no celular virtual.' }
& $adb shell monkey -p $Pacote -c android.intent.category.LAUNCHER 1 | Out-Null
Ok 'App instalado e aberto no celular virtual'

Write-Host ''
Write-Host 'Para testar num celular de verdade: copie o arquivo Demeter-App-teste.apk para o celular e abra.' -ForegroundColor Magenta
Write-Host '(O Android pede para permitir a instalação de apps desta origem.)'
Pausar
