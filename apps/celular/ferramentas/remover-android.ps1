# Tira do computador tudo o que instalar-android.cmd colocou: a pasta AndroidDev, as variáveis e o PATH.

. (Join-Path $PSScriptRoot 'comum.ps1')

Write-Host 'Remoção do Android do app da Carol' -ForegroundColor Magenta
Write-Host "Vai apagar a pasta $Raiz (Java, SDK, emulador e o celular virtual) e as variáveis que a instalação criou."
Write-Host 'O projeto da Carol não é tocado.'
if (-not (Test-Path $Raiz)) { Write-Host 'Nada para remover: a pasta não existe.' -ForegroundColor Green }
$resposta = Read-Host 'Digite REMOVER para confirmar'
if ($resposta -ne 'REMOVER') { Write-Host 'Cancelado. Nada foi apagado.'; Pausar; exit }

Titulo 'Fechando o emulador e o adb'
$adb = Join-Path $Sdk 'platform-tools\adb.exe'
if (Test-Path $adb) { & $adb kill-server 2>$null }
Get-Process -Name 'emulator', 'qemu-system-*', 'adb', 'java' -ErrorAction SilentlyContinue |
  Where-Object { $_.Path -like "$Raiz*" } | Stop-Process -Force -ErrorAction SilentlyContinue
Start-Sleep -Seconds 2
Ok 'fechados'

$registro = $null
if (Test-Path $Registro) { $registro = Get-Content $Registro -Raw | ConvertFrom-Json }

Titulo 'Variáveis de ambiente'
foreach ($nome in $Variaveis.Keys) {
  # Volta ao valor de antes da instalação, se existia; senão apaga.
  $antes = if ($registro) { $registro.variaveisAntes.$nome } else { $null }
  [Environment]::SetEnvironmentVariable($nome, $antes, 'User')
}
$pathUsuario = [Environment]::GetEnvironmentVariable('Path', 'User')
$partes = @($pathUsuario -split ';' | Where-Object { $_ -and $_ -notlike "$Raiz*" })
[Environment]::SetEnvironmentVariable('Path', ($partes -join ';'), 'User')
Ok 'restauradas'

Titulo 'Arquivos'
if (Test-Path $Raiz) { Remove-Item $Raiz -Recurse -Force -ErrorAction SilentlyContinue }
if (Test-Path $Raiz) { Aviso "Algum arquivo estava em uso. Reinicie o PC e rode de novo para terminar." } else { Ok "pasta $Raiz apagada" }
# O adb às vezes cria %USERPROFILE%\.android mesmo assim; só apaga se não existia antes da instalação.
$dotAndroid = Join-Path $env:USERPROFILE '.android'
if ($registro -and -not $registro.dotAndroidExistia -and (Test-Path $dotAndroid)) {
  Remove-Item $dotAndroid -Recurse -Force -ErrorAction SilentlyContinue
  Ok 'pasta .android apagada'
}

Titulo 'Pronto'
Write-Host '  Se você ligou a "Plataforma do Hipervisor do Windows" para o emulador e quiser desligar:'
Write-Host '  PowerShell como administrador:  Disable-WindowsOptionalFeature -Online -FeatureName HypervisorPlatform' -ForegroundColor Cyan
Write-Host '  e reinicie. (Deixar ligada não pesa no PC.)'
Pausar
