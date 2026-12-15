Add-Type -AssemblyName System.Drawing
$dir = Join-Path $PSScriptRoot '..\icons'
New-Item -ItemType Directory -Force -Path $dir | Out-Null

function C([string]$hex) { [System.Drawing.ColorTranslator]::FromHtml($hex) }
function P([double]$x, [double]$y) { New-Object System.Drawing.PointF ([float]$x), ([float]$y) }

# Sunrise-over-the-ridge badge: warm gradient, cream sun, forest mountains.
function Make-Icon([int]$size, [string]$name, [double]$scale) {
  $bmp = New-Object System.Drawing.Bitmap $size, $size
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.SmoothingMode = 'HighQuality'

  $rect = New-Object System.Drawing.RectangleF 0, 0, $size, $size
  $grad = New-Object System.Drawing.Drawing2D.LinearGradientBrush $rect, (C '#F59E0B'), (C '#E8590C'), 60.0
  $g.FillRectangle($grad, $rect)

  $s = $size * $scale
  $o = ($size - $s) / 2.0   # inset so the maskable icon keeps its safe zone

  # Sun
  $sr = $s * 0.17
  $g.FillEllipse((New-Object System.Drawing.SolidBrush (C '#FFF3DC')), [float]($o + $s * 0.50 - $sr), [float]($o + $s * 0.30 - $sr), [float](2 * $sr), [float](2 * $sr))

  # Back ridge (soft cream)
  $back = @(
    (P ($o + $s * 0.00) ($o + $s * 0.78)), (P ($o + $s * 0.18) ($o + $s * 0.55)), (P ($o + $s * 0.34) ($o + $s * 0.70)),
    (P ($o + $s * 0.56) ($o + $s * 0.46)), (P ($o + $s * 0.78) ($o + $s * 0.68)), (P ($o + $s * 1.00) ($o + $s * 0.52)),
    (P ($o + $s * 1.00) ($o + $s * 1.00)), (P ($o + $s * 0.00) ($o + $s * 1.00))
  )
  $g.FillPolygon((New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(150, 255, 243, 220))), $back)

  # Front ridge (forest)
  $front = @(
    (P ($o + $s * 0.00) ($o + $s * 0.92)), (P ($o + $s * 0.26) ($o + $s * 0.66)), (P ($o + $s * 0.44) ($o + $s * 0.82)),
    (P ($o + $s * 0.66) ($o + $s * 0.60)), (P ($o + $s * 1.00) ($o + $s * 0.90)),
    (P ($o + $s * 1.00) ($o + $s * 1.00)), (P ($o + $s * 0.00) ($o + $s * 1.00))
  )
  $g.FillPolygon((New-Object System.Drawing.SolidBrush (C '#1F6B4F')), $front)

  # Winding road on the front ridge
  $pen = New-Object System.Drawing.Pen (C '#FFF3DC'), ([float]($s * 0.028))
  $pen.StartCap = 'Round'; $pen.EndCap = 'Round'
  $pen.DashStyle = 'Dash'
  $g.DrawBezier($pen, (P ($o + $s * 0.36) ($o + $s * 1.00)), (P ($o + $s * 0.62) ($o + $s * 0.92)), (P ($o + $s * 0.40) ($o + $s * 0.84)), (P ($o + $s * 0.66) ($o + $s * 0.68)))

  $bmp.Save((Join-Path $dir $name), [System.Drawing.Imaging.ImageFormat]::Png)
  $g.Dispose(); $bmp.Dispose()
}

Make-Icon 192 'icon-192.png' 1.0
Make-Icon 512 'icon-512.png' 1.0
Make-Icon 512 'icon-maskable-512.png' 0.8
Make-Icon 180 'apple-touch-icon.png' 1.0
Get-ChildItem $dir | Select-Object Name, Length
