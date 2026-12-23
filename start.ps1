# Small local web server for the paint shop. Only this PC can reach it. Close the window to stop.
$root = (Resolve-Path (Join-Path $PSScriptRoot 'docs')).Path
$types = @{ '.html'='text/html; charset=utf-8'; '.js'='text/javascript; charset=utf-8'; '.json'='application/json'; '.webmanifest'='application/manifest+json'; '.png'='image/png'; '.glb'='model/gltf-binary'; '.txt'='text/plain; charset=utf-8' }
$url = $null
foreach ($port in 8196..8205) { $l = New-Object System.Net.HttpListener; $l.Prefixes.Add("http://localhost:$port/"); try { $l.Start(); $url = "http://localhost:$port/"; break } catch { } }
if (-not $url) { Write-Host 'No free port between 8196 and 8205.'; exit 1 }
Write-Host "W196 paint shop is running at $url"; Write-Host 'Close this window to stop it.'
if (-not $env:PAINTSHOP_NO_BROWSER) { Start-Process $url }
while ($l.IsListening) {
  $c = $l.GetContext()
  try {
    $rel = [Uri]::UnescapeDataString($c.Request.Url.AbsolutePath).TrimStart('/'); if (-not $rel) { $rel = 'index.html' }
    $f = [IO.Path]::GetFullPath((Join-Path $root $rel))
    if ($f.StartsWith($root + [IO.Path]::DirectorySeparatorChar) -and [IO.File]::Exists($f)) {
      $d = [IO.File]::ReadAllBytes($f); $t = $types[[IO.Path]::GetExtension($f)]; if (-not $t) { $t = 'application/octet-stream' }
      $c.Response.ContentType = $t; $c.Response.ContentLength64 = $d.Length; if ($c.Request.HttpMethod -ne 'HEAD') { $c.Response.OutputStream.Write($d, 0, $d.Length) }
    } else { $c.Response.StatusCode = 404 }
  } catch { } finally { try { $c.Response.Close() } catch { } }
}
