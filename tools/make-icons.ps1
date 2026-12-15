Add-Type -AssemblyName System.Drawing
$dir = Join-Path $PSScriptRoot '..\icons'
New-Item -ItemType Directory -Force -Path $dir | Out-Null

function Make-Icon([int]$size, [string]$name, [double]$scale) {
  $bmp = New-Object System.Drawing.Bitmap $size, $size
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.SmoothingMode = 'HighQuality'
  $asphalt = [System.Drawing.ColorTranslator]::FromHtml('#121317')
  $iron = [System.Drawing.ColorTranslator]::FromHtml('#242731')
  $amber = [System.Drawing.ColorTranslator]::FromHtml('#FF7A1A')
  $tach = [System.Drawing.ColorTranslator]::FromHtml('#FFB800')
  $g.Clear($asphalt)

  $c = $size / 2.0
  $r = $size * 0.37 * $scale
  $cut = $r * 0.42

  # Octagonal machined tank badge
  $pts = @(
    (New-Object System.Drawing.PointF ([float]($c - $r + $cut)), ([float]($c - $r))),
    (New-Object System.Drawing.PointF ([float]($c + $r - $cut)), ([float]($c - $r))),
    (New-Object System.Drawing.PointF ([float]($c + $r)), ([float]($c - $r + $cut))),
    (New-Object System.Drawing.PointF ([float]($c + $r)), ([float]($c + $r - $cut))),
    (New-Object System.Drawing.PointF ([float]($c + $r - $cut)), ([float]($c + $r))),
    (New-Object System.Drawing.PointF ([float]($c - $r + $cut)), ([float]($c + $r))),
    (New-Object System.Drawing.PointF ([float]($c - $r)), ([float]($c + $r - $cut))),
    (New-Object System.Drawing.PointF ([float]($c - $r)), ([float]($c - $r + $cut)))
  )
  $g.FillPolygon((New-Object System.Drawing.SolidBrush $amber), $pts)
  $pen = New-Object System.Drawing.Pen $iron, ([float]($size * 0.022))
  $g.DrawPolygon($pen, $pts)

  # Inner dark tire/sprocket ring
  $ri = $r * 0.78
  $g.FillEllipse((New-Object System.Drawing.SolidBrush $asphalt), [float]($c - $ri), [float]($c - $ri), [float](2 * $ri), [float](2 * $ri))

  # High-vis division / road-line emblem inside
  $bTach = New-Object System.Drawing.SolidBrush $tach
  $bAmber = New-Object System.Drawing.SolidBrush $amber
  $w = $ri * 1.15; $h = $ri * 0.22
  $g.FillRectangle($bAmber, [float]($c - $w / 2), [float]($c - $h / 2), [float]$w, [float]$h)
  $d = $ri * 0.30; $off = $ri * 0.46
  $g.FillEllipse($bTach, [float]($c - $d / 2), [float]($c - $off - $d / 2), [float]$d, [float]$d)
  $g.FillEllipse($bTach, [float]($c - $d / 2), [float]($c + $off - $d / 2), [float]$d, [float]$d)

  $bmp.Save((Join-Path $dir $name), [System.Drawing.Imaging.ImageFormat]::Png)
  $g.Dispose(); $bmp.Dispose()
}

Make-Icon 192 'icon-192.png' 1.0
Make-Icon 512 'icon-512.png' 1.0
Make-Icon 512 'icon-maskable-512.png' 0.8
Make-Icon 180 'apple-touch-icon.png' 1.0
Get-ChildItem $dir | Select-Object Name, Length
