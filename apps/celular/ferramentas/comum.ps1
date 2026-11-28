# Configuração comum dos scripts do Android: tudo fica numa pasta só, para remover depois sem deixar rastro.

$Raiz = Join-Path $env:USERPROFILE 'AndroidDev'
$Jdk = Join-Path $Raiz 'jdk'
$Sdk = Join-Path $Raiz 'sdk'
$Avd = Join-Path $Raiz 'avd'
$UserHome = Join-Path $Raiz 'android-user'
$Gradle = Join-Path $Raiz 'gradle'
$Downloads = Join-Path $Raiz 'downloads'
$Registro = Join-Path $Raiz 'instalacao.json'
$NomeAvd = 'Carol'
$Imagem = 'system-images;android-35;google_apis;x86_64'

# Variáveis de ambiente do usuário que a instalação cria (a remoção apaga as mesmas).
$Variaveis = [ordered]@{
  JAVA_HOME         = $Jdk
  ANDROID_HOME      = $Sdk
  ANDROID_SDK_ROOT  = $Sdk
  ANDROID_AVD_HOME  = $Avd
  ANDROID_USER_HOME = $UserHome
  GRADLE_USER_HOME  = $Gradle
}

# Pastas que vão para o PATH do usuário.
$PastasPath = @(
  (Join-Path $Jdk 'bin'),
  (Join-Path $Sdk 'cmdline-tools\latest\bin'),
  (Join-Path $Sdk 'platform-tools'),
  (Join-Path $Sdk 'emulator')
)

function Titulo($texto) { Write-Host ''; Write-Host "== $texto ==" -ForegroundColor Magenta }
function Ok($texto) { Write-Host "  OK  $texto" -ForegroundColor Green }
function Aviso($texto) { Write-Host "  !!  $texto" -ForegroundColor Yellow }

# Vale para este terminal, sem precisar reabrir.
function Usar-Variaveis {
  foreach ($nome in $Variaveis.Keys) { Set-Item -Path "Env:$nome" -Value $Variaveis[$nome] }
  $env:Path = ($PastasPath -join ';') + ';' + $env:Path
}

function Pausar { Write-Host ''; Read-Host 'Aperte Enter para fechar' | Out-Null }
