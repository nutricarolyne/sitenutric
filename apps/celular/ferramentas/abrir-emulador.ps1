# Abre o celular virtual com as opções mais leves. Fechar a janela do emulador desliga tudo.

. (Join-Path $PSScriptRoot 'comum.ps1')
$emulador = Join-Path $Sdk 'emulator\emulator.exe'
if (-not (Test-Path $emulador)) { Write-Host 'O Android não está instalado. Rode instalar-android.cmd primeiro.' -ForegroundColor Red; Pausar; exit 1 }
Usar-Variaveis
Write-Host "Abrindo o celular virtual '$NomeAvd'. A primeira vez demora alguns minutos." -ForegroundColor Magenta
Write-Host 'Para desligar, feche a janela do emulador.'
# Sem animação de inicialização e sem áudio: abre mais rápido e pesa menos.
Start-Process -FilePath $emulador -ArgumentList @('-avd', $NomeAvd, '-no-boot-anim', '-no-audio', '-memory', '2048', '-gpu', 'auto')
