# Assemble src/ dans dist\ — PowerShell uniquement (présent sur tout Windows, aucune installation, aucun droit administrateur).
# Usage (depuis le dossier du projet) :  powershell -ExecutionPolicy Bypass -File scripts\build.ps1
# - dist\index.html + dist\banque-<empreinte>.js : la version en ligne. La banque (scripts\banque.json) n'est retéléchargée que si elle change.
# - dist\meridien.html : le même code, en un seul fichier.
$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $PSScriptRoot
$order = Get-Content -Raw -Encoding UTF8 (Join-Path $root "scripts/order.json") | ConvertFrom-Json
$bq = Get-Content -Raw -Encoding UTF8 (Join-Path $root "scripts/banque.json") | ConvertFrom-Json
$srcDir = Join-Path $root "src"
$missing = @($order | Where-Object { -not (Test-Path (Join-Path $srcDir $_)) })
if ($missing.Count) { throw "Fichiers manquants : $($missing -join ', ')" }
$extra = @(Get-ChildItem $srcDir -Filter *.js | Where-Object { $order -notcontains $_.Name } | ForEach-Object Name)
if ($extra.Count) { throw "Fichiers .js non listés dans scripts/order.json : $($extra -join ', ')" }
$perdus = @(@($bq.donnees) + @($bq.paquets) | Where-Object { $order -notcontains $_ })
if ($perdus.Count) { throw "Fichiers de scripts/banque.json absents de scripts/order.json : $($perdus -join ', ')" }

function Add-Bytes($flux, [byte[]]$b) { $flux.Write($b, 0, $b.Length) }
function Add-Texte($flux, [string]$t) { Add-Bytes $flux ([Text.Encoding]::UTF8.GetBytes($t)) }
function Add-Fichier($flux, [string]$f) { Add-Bytes $flux ([IO.File]::ReadAllBytes((Join-Path $srcDir $f))) }
function Get-Nom([string]$f) { "paquet_" + $f.Substring(0, $f.Length - 3) }

# un paquet devient une fonction, appelée à sa place dans l'ordre : ce qu'il déclarerait serait invisible ailleurs
$banque = New-Object System.IO.MemoryStream; $js = New-Object System.IO.MemoryStream
foreach ($f in $order) { if ($bq.donnees -contains $f) { Add-Fichier $banque $f } }
foreach ($f in $order) { if ($bq.paquets -contains $f) {
  if ([regex]::IsMatch([IO.File]::ReadAllText((Join-Path $srcDir $f)), "(?m)^(const|let|var|class|function) ")) { throw "Déclaration en début de ligne dans un paquet de la banque : $f" }
  Add-Texte $banque "function $(Get-Nom $f)() {`n"; Add-Fichier $banque $f; Add-Texte $banque "}`n"
} }
foreach ($f in $order) {
  if ($bq.paquets -contains $f) { Add-Texte $js "$(Get-Nom $f)();`n" }
  elseif ($bq.donnees -notcontains $f) { Add-Fichier $js $f }
}
$sha = [Security.Cryptography.SHA256]::Create().ComputeHash($banque.ToArray())
$fichier = "banque-" + (-join ($sha[0..5] | ForEach-Object { $_.ToString("x2") })) + ".js"

$seul = New-Object System.IO.MemoryStream; $index = New-Object System.IO.MemoryStream
foreach ($m in $seul, $index) { Add-Fichier $m "head.html"; Add-Texte $m "<div id=`"app`" class=`"app`"></div>`n" }
Add-Texte $seul "<script>`n"; Add-Bytes $seul $banque.ToArray(); Add-Texte $seul "</script>`n"
Add-Fichier $index "secours.html"; Add-Texte $index "<script src=`"$fichier`" onerror=`"banqueAbsente()`"></script>`n"
foreach ($m in $seul, $index) { Add-Texte $m "<script>`n"; Add-Bytes $m $js.ToArray(); Add-Texte $m "</script>`n" }

$distDir = Join-Path $root "dist"
New-Item -ItemType Directory -Force $distDir | Out-Null
Get-ChildItem $distDir -Filter "banque-*.js" | Remove-Item
[IO.File]::WriteAllBytes((Join-Path $distDir "meridien.html"), $seul.ToArray())
[IO.File]::WriteAllBytes((Join-Path $distDir "index.html"), $index.ToArray())
[IO.File]::WriteAllBytes((Join-Path $distDir $fichier), $banque.ToArray())
$pub = Join-Path $root "public"  # manifeste, service worker, icônes : copiés tels quels dans dist\
if (Test-Path $pub) { Copy-Item -Path (Join-Path $pub "*") -Destination $distDir -Recurse -Force }
"dist\index.html : {0} Ko + {1} : {2} Ko ({3} fichiers), dist\meridien.html : {4} Ko" -f [int]($index.Length / 1024), $fichier, [int]($banque.Length / 1024), $order.Count, [int]($seul.Length / 1024)
