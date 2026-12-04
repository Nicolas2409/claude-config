# Instala esta configuracion de Claude Code en el PC actual.
# Uso (desde la carpeta del repo):  powershell -ExecutionPolicy Bypass -File .\install.ps1
#
# Que hace:
#   1. Respalda settings.json y CLAUDE.md actuales en ~/.claude/backups/claude-config-<fecha>
#   2. Copia CLAUDE.md, hooks, skills y el tema local a ~/.claude
#   3. Mezcla settings.portable.json en ~/.claude/settings.json (lo que no esta aqui se conserva)
#   4. Agrega los marketplaces e instala/habilita/deshabilita los plugins
#
# Requisitos: Claude Code instalado (comando `claude`; en Windows usa Git for Windows) y
# Node.js (para los hooks).

$ErrorActionPreference = 'Stop'
$repo   = $PSScriptRoot
$claude = Join-Path $env:USERPROFILE '.claude'
$utf8   = New-Object System.Text.UTF8Encoding $false

if (-not (Get-Command claude -ErrorAction SilentlyContinue)) {
  throw 'No se encontro el comando "claude". Instala Claude Code primero.'
}
New-Item -ItemType Directory -Force $claude | Out-Null

# 1. Respaldo
$stamp  = Get-Date -Format 'yyyyMMdd-HHmmss'
$backup = Join-Path $claude "backups\claude-config-$stamp"
New-Item -ItemType Directory -Force $backup | Out-Null
foreach ($f in 'settings.json', 'CLAUDE.md') {
  $p = Join-Path $claude $f
  if (Test-Path $p) { Copy-Item $p $backup }
}
Write-Host "Respaldo en $backup"

# 2. Archivos
Copy-Item (Join-Path $repo 'CLAUDE.md') $claude -Force
foreach ($dir in 'hooks', 'agents', 'skills') {
  if (-not (Test-Path (Join-Path $repo $dir))) { continue }
  $dst = Join-Path $claude $dir
  New-Item -ItemType Directory -Force $dst | Out-Null
  Copy-Item (Join-Path $repo "$dir\*") $dst -Recurse -Force
}
$themes = Join-Path $claude 'local-themes'
New-Item -ItemType Directory -Force $themes | Out-Null
Copy-Item (Join-Path $repo 'local-themes\*') $themes -Recurse -Force
Write-Host 'Copiados CLAUDE.md, hooks, skills y local-themes'

# 3. Ajustes: settings.portable.json con {{HOME}} -> carpeta de usuario de este PC
$homeJson = $env:USERPROFILE -replace '\\', '\\'
$text     = [IO.File]::ReadAllText((Join-Path $repo 'settings.portable.json')) -replace '\{\{HOME\}\}', $homeJson
$portable = $text | ConvertFrom-Json

$settingsPath = Join-Path $claude 'settings.json'
if (Test-Path $settingsPath) {
  $current = [IO.File]::ReadAllText($settingsPath) | ConvertFrom-Json
} else {
  $current = New-Object PSObject
}

foreach ($prop in $portable.PSObject.Properties) {
  $name = $prop.Name
  $new  = $prop.Value
  $old  = $current.PSObject.Properties[$name]
  $isObject = $new -is [System.Management.Automation.PSCustomObject]
  if ($isObject -and $old -and ($old.Value -is [System.Management.Automation.PSCustomObject])) {
    # Objetos (hooks, plugins, marketplaces...): se agregan o reemplazan sus claves, el resto se conserva
    foreach ($sub in $new.PSObject.Properties) {
      $old.Value | Add-Member -NotePropertyName $sub.Name -NotePropertyValue $sub.Value -Force
    }
  } else {
    $current | Add-Member -NotePropertyName $name -NotePropertyValue $new -Force
  }
}
[IO.File]::WriteAllText($settingsPath, ($current | ConvertTo-Json -Depth 50), $utf8)
Write-Host "Ajustes mezclados en $settingsPath"

# 4. Marketplaces y plugins
foreach ($m in $portable.extraKnownMarketplaces.PSObject.Properties) {
  $src = $m.Value.source
  $target = if ($src.source -eq 'github') { $src.repo } else { $src.path }
  Write-Host "Marketplace $($m.Name) <- $target"
  & claude plugin marketplace add $target
}
foreach ($p in $portable.enabledPlugins.PSObject.Properties) {
  Write-Host "Plugin $($p.Name)"
  & claude plugin install $p.Name
  if (-not $p.Value) { & claude plugin disable $p.Name }
}

Write-Host ''
Write-Host 'Listo. Reinicia la app de Claude para que cargue todo.'
Write-Host 'Para ver el tema en Windows: Configuracion > Personalizacion > Colores > Efectos de transparencia.'
