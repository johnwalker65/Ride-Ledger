Add-Type -AssemblyName System.Drawing
$dir = Join-Path $PSScriptRoot '..\icons'
New-Item -ItemType Directory -Force -Path $dir | Out-Null

function Make-Icon([int]$size, [string]$name, [double]$scale) {
  $bmp = New-Object System.Drawing.Bitmap $size, $size
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.SmoothingMode = 'AntiAlias'
  $ocean = [System.Drawing.ColorTranslator]::FromHtml('#0F3D5E')
  $mango = [System.Drawing.ColorTranslator]::FromHtml('#FFB627')
  $g.Clear($ocean)
  $c = $size / 2
  # mango coin
  $r = $size * 0.36 * $scale
  $g.FillEllipse((New-Object System.Drawing.SolidBrush $mango), [float]($c - $r), [float]($c - $r), [float](2 * $r), [float](2 * $r))
  # division sign in ocean
  $b = New-Object System.Drawing.SolidBrush $ocean
  $w = $r * 1.1; $h = $r * 0.17
  $g.FillRectangle($b, [float]($c - $w / 2), [float]($c - $h / 2), [float]$w, [float]$h)
  $d = $r * 0.26; $off = $r * 0.45
  $g.FillEllipse($b, [float]($c - $d / 2), [float]($c - $off - $d / 2), [float]$d, [float]$d)
  $g.FillEllipse($b, [float]($c - $d / 2), [float]($c + $off - $d / 2), [float]$d, [float]$d)
  $bmp.Save((Join-Path $dir $name), [System.Drawing.Imaging.ImageFormat]::Png)
  $g.Dispose(); $bmp.Dispose()
}

Make-Icon 192 'icon-192.png' 1.0
Make-Icon 512 'icon-512.png' 1.0
Make-Icon 512 'icon-maskable-512.png' 0.8
Make-Icon 180 'apple-touch-icon.png' 1.0
Get-ChildItem $dir | Select-Object Name, Length
