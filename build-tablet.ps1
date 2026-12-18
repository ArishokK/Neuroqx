$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $MyInvocation.MyCommand.Path

$html = Get-Content (Join-Path $root "index.html") -Raw -Encoding UTF8
$css  = Get-Content (Join-Path $root "css\styles.css") -Raw -Encoding UTF8
$data = Get-Content (Join-Path $root "js\data-clinical.js") -Raw -Encoding UTF8
$sim  = Get-Content (Join-Path $root "js\simulators.js") -Raw -Encoding UTF8
$h3d  = Get-Content (Join-Path $root "js\head3d.js") -Raw -Encoding UTF8
$app  = Get-Content (Join-Path $root "js\app.js") -Raw -Encoding UTF8

# Incrustar todas las laminas anatomicas e icono JPG como Data URI Base64
$assetsDir = Join-Path $root "assets"
$jpgs = Get-ChildItem -Path $assetsDir -Filter "*.jpg"
foreach ($img in $jpgs) {
  $bytes = [System.IO.File]::ReadAllBytes($img.FullName)
  $b64 = [System.Convert]::ToBase64String($bytes)
  $dataUri = "data:image/jpeg;base64,$b64"
  $relPath = "assets/" + $img.Name
  $data = $data.Replace($relPath, $dataUri)
  if ($img.Name -eq "app-icon.jpg") {
    $html = $html.Replace('src="assets/app-icon.jpg"', "src=`"$dataUri`"")
    $app  = $app.Replace('src="assets/app-icon.jpg"', "src=`"$dataUri`"")
  }
  Write-Host "[Incrustada] $relPath ($([math]::Round($img.Length / 1KB, 1)) KB)"
}

# Incrustar iconos PNG en favicon y apple-touch-icon
$png180 = "data:image/png;base64," + [System.Convert]::ToBase64String([System.IO.File]::ReadAllBytes((Join-Path $assetsDir "app-icon-180.png")))

# Activar Modo Tablet por defecto al abrir el archivo portable
$appPortable = $app.Replace(
  'const isTouchTablet = (navigator.maxTouchPoints > 1 && window.innerWidth <= 1366);',
  'const isTouchTablet = true;'
)

# Armar HTML unico autocontenido (sin referencias externas)
$bundle = $html
$bundle = $bundle.Replace('<link rel="manifest" href="manifest.json" />', '')
$bundle = $bundle.Replace('href="assets/app-icon-512.png"', "href=`"$png180`"")
$bundle = $bundle.Replace('href="assets/app-icon-180.png"', "href=`"$png180`"")
$bundle = $bundle.Replace('<link rel="stylesheet" href="css/styles.css" />', "<style>`n$css`n</style>")
$bundle = $bundle.Replace('<script src="js/data-clinical.js"></script>', "<script>`n$data`n</script>")
$bundle = $bundle.Replace('<script src="js/simulators.js"></script>', "<script>`n$sim`n</script>")
$bundle = $bundle.Replace('<script src="js/head3d.js"></script>', "<script>`n$h3d`n</script>")
$bundle = $bundle.Replace('<script src="js/app.js"></script>', "<script>`n$appPortable`n</script>")

$outPath = Join-Path $root "mnio-atlas-tablet.html"
[System.IO.File]::WriteAllText($outPath, $bundle, [System.Text.UTF8Encoding]::new($false))
$outInfo = Get-Item $outPath
Write-Host "`n[OK] Paquete portable para tablet generado: $($outInfo.FullName) ($([math]::Round($outInfo.Length / 1MB, 2)) MB)"
