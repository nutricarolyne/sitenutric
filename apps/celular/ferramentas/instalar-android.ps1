# Instala o necessário para criar e testar o app Android (Capacitor) com um emulador leve.
# Tudo vai para %USERPROFILE%\AndroidDev. Para tirar do computador, use remover-android.cmd.

$ErrorActionPreference = 'Stop'
. (Join-Path $PSScriptRoot 'comum.ps1')

function Baixar($url, $destino) {
  if (Test-Path $destino) { Ok "já baixado: $(Split-Path $destino -Leaf)"; return }
  Write-Host "  baixando $(Split-Path $destino -Leaf)..."
  # curl.exe vem no Windows 10 e 11 e mostra o progresso; o Invoke-WebRequest é o reserva.
  if (Get-Command curl.exe -ErrorAction SilentlyContinue) {
    & curl.exe -L --fail --progress-bar -o "$destino.parcial" $url
    if ($LASTEXITCODE -ne 0) { throw "Falhou ao baixar $url" }
  } else {
    $ProgressPreference = 'SilentlyContinue'
    Invoke-WebRequest -Uri $url -OutFile "$destino.parcial" -UseBasicParsing
  }
  Move-Item "$destino.parcial" $destino -Force
}

function Extrair($zip, $pasta) {
  New-Item -ItemType Directory -Force -Path $pasta | Out-Null
  & tar.exe -xf $zip -C $pasta
  if ($LASTEXITCODE -ne 0) { Expand-Archive -Path $zip -DestinationPath $pasta -Force }
}

try {
  Write-Host 'Instalação do Android para o app da Carol' -ForegroundColor Magenta
  Write-Host "Pasta: $Raiz"
  Write-Host 'Download total: cerca de 2,5 GB. Espaço usado no disco: cerca de 8 GB.'

  Titulo 'Conferindo o espaço livre'
  $disco = Get-PSDrive -Name ($env:USERPROFILE.Substring(0, 1))
  $livreGb = [math]::Round($disco.Free / 1GB, 1)
  if ($livreGb -lt 10) { throw "Só $livreGb GB livres. Libere pelo menos 10 GB e rode de novo." }
  Ok "$livreGb GB livres"

  New-Item -ItemType Directory -Force -Path $Raiz, $Downloads, $Avd, $UserHome, $Gradle | Out-Null

  # Anota o que já existia, para a remoção não apagar nada que não seja dela.
  if (-not (Test-Path $Registro)) {
    @{
      criadoEm          = (Get-Date).ToString('s')
      dotAndroidExistia = Test-Path (Join-Path $env:USERPROFILE '.android')
      variaveisAntes    = @{}
    } | ForEach-Object {
      foreach ($nome in $Variaveis.Keys) { $_.variaveisAntes[$nome] = [Environment]::GetEnvironmentVariable($nome, 'User') }
      $_ | ConvertTo-Json | Set-Content -Path $Registro -Encoding UTF8
    }
  }

  Titulo '1/5 Java (JDK 21, Eclipse Temurin)'
  if (Test-Path (Join-Path $Jdk 'bin\java.exe')) { Ok 'já instalado' } else {
    $zip = Join-Path $Downloads 'jdk21.zip'
    Baixar 'https://api.adoptium.net/v3/binary/latest/21/ga/windows/x64/jdk/hotspot/normal/eclipse?project=jdk' $zip
    $tmp = Join-Path $Raiz 'jdk-tmp'
    Extrair $zip $tmp
    Move-Item (Get-ChildItem $tmp -Directory | Select-Object -First 1).FullName $Jdk
    Remove-Item $tmp -Recurse -Force
    Ok 'Java pronto'
  }

  Titulo '2/5 Ferramentas do Android (Google)'
  $sdkmanager = Join-Path $Sdk 'cmdline-tools\latest\bin\sdkmanager.bat'
  if (Test-Path $sdkmanager) { Ok 'já instaladas' } else {
    # Procura a versão mais nova na página oficial; se não achar, usa uma conhecida.
    $versao = '14742923'
    try {
      $pagina = (Invoke-WebRequest -Uri 'https://developer.android.com/studio' -UseBasicParsing).Content
      if ($pagina -match 'commandlinetools-win-(\d+)_latest\.zip') { $versao = $Matches[1] }
    } catch { Aviso 'não deu para conferir a versão mais nova; usando a conhecida' }
    $zip = Join-Path $Downloads "commandlinetools-win-$versao.zip"
    Baixar "https://dl.google.com/android/repository/commandlinetools-win-${versao}_latest.zip" $zip
    $tmp = Join-Path $Raiz 'cmdline-tmp'
    Extrair $zip $tmp
    New-Item -ItemType Directory -Force -Path (Join-Path $Sdk 'cmdline-tools') | Out-Null
    Move-Item (Join-Path $tmp 'cmdline-tools') (Join-Path $Sdk 'cmdline-tools\latest')
    Remove-Item $tmp -Recurse -Force
    Ok 'ferramentas prontas'
  }

  Usar-Variaveis

  Titulo '3/5 Licenças do Google'
  Write-Host '  O Google pede para você ler e aceitar as licenças do SDK. Responda "y" para cada uma.' -ForegroundColor Yellow
  & $sdkmanager --sdk_root=$Sdk --licenses
  if ($LASTEXITCODE -ne 0) { throw 'As licenças não foram aceitas. Sem elas não dá para instalar o SDK.' }

  Titulo '4/5 SDK, emulador e imagem do Android 15 (o download maior)'
  & $sdkmanager --sdk_root=$Sdk 'platform-tools' 'emulator' 'platforms;android-36' 'build-tools;36.0.0' $Imagem
  if ($LASTEXITCODE -ne 0) { throw 'Falhou ao instalar os pacotes do SDK.' }
  Ok 'pacotes instalados'

  Titulo '5/5 Criando o celular virtual (leve)'
  $avdmanager = Join-Path $Sdk 'cmdline-tools\latest\bin\avdmanager.bat'
  if (Test-Path (Join-Path $Avd "$NomeAvd.avd")) { Ok "celular virtual '$NomeAvd' já existe" } else {
    'no' | & $avdmanager create avd -n $NomeAvd -k $Imagem -d pixel_6 --force | Out-Null
    # Configuração econômica: 2 GB de RAM, 2 núcleos, disco de 4 GB.
    $config = Join-Path $Avd "$NomeAvd.avd\config.ini"
    $ajustes = @{ 'hw.ramSize' = '2048'; 'vm.heapSize' = '256'; 'hw.cpu.ncore' = '2'; 'disk.dataPartition.size' = '4G'; 'hw.keyboard' = 'yes'; 'hw.gpu.enabled' = 'yes'; 'hw.gpu.mode' = 'auto'; 'hw.audioInput' = 'no'; 'hw.audioOutput' = 'no' }
    $linhas = @(Get-Content $config | Where-Object { $_ -notmatch ('^(' + (($ajustes.Keys | ForEach-Object { [regex]::Escape($_) }) -join '|') + ')\s*=') })
    $linhas += $ajustes.GetEnumerator() | ForEach-Object { "$($_.Key)=$($_.Value)" }
    Set-Content -Path $config -Value $linhas -Encoding ASCII
    Ok "celular virtual '$NomeAvd' criado"
  }

  Titulo 'Variáveis de ambiente (para o Capacitor achar o Java e o SDK)'
  foreach ($nome in $Variaveis.Keys) { [Environment]::SetEnvironmentVariable($nome, $Variaveis[$nome], 'User') }
  $pathUsuario = [Environment]::GetEnvironmentVariable('Path', 'User')
  $partes = @($pathUsuario -split ';' | Where-Object { $_ -and $_ -notlike "$Raiz*" })
  [Environment]::SetEnvironmentVariable('Path', (($PastasPath + $partes) -join ';'), 'User')
  Ok 'configuradas (valem nos terminais abertos a partir de agora)'

  Titulo 'Aceleração do processador'
  $check = & (Join-Path $Sdk 'emulator\emulator.exe') -accel-check 2>&1 | Out-String
  if ($check -match 'is installed and usable|WHPX.*usable|AEHD.*usable') {
    Ok 'pronta. O emulador vai rodar rápido.'
  } else {
    Write-Host $check
    Aviso 'A aceleração não está ligada. Sem ela o emulador fica MUITO lento.'
    Aviso 'Para ligar: abra o PowerShell como administrador, rode o comando abaixo e reinicie o PC:'
    Write-Host '      Enable-WindowsOptionalFeature -Online -FeatureName HypervisorPlatform -All' -ForegroundColor Cyan
    Aviso 'Se mesmo assim não funcionar, a virtualização (VT-x ou SVM) precisa ser ligada na BIOS.'
  }

  Remove-Item $Downloads -Recurse -Force -ErrorAction SilentlyContinue
  Titulo 'Pronto'
  Write-Host '  Para abrir o celular virtual: abrir-emulador.cmd'
  Write-Host '  Para tirar tudo do computador: remover-android.cmd'
} catch {
  Write-Host ''
  Write-Host "ERRO: $($_.Exception.Message)" -ForegroundColor Red
  Write-Host 'Pode rodar de novo: o que já foi baixado não é baixado outra vez.'
}
Pausar
