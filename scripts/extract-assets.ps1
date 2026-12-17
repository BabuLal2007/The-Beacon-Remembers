Add-Type -AssemblyName System.Drawing

$src = "D:\New folder\SOURCE_ASSETS"
$dst = "D:\New folder\public\assets"

$dirs = @(
    "$dst\characters",
    "$dst\portraits",
    "$dst\cinematics",
    "$dst\env",
    "$dst\objects\collectibles",
    "$dst\objects\coastal",
    "$dst\objects\crates",
    "$dst\objects\doors",
    "$dst\objects\mechanisms",
    "$dst\objects\ruins",
    "$dst\objects\mech_parts",
    "$dst\objects\states",
    "$dst\vfx",
    "$dst\ui\icons"
)
foreach ($d in $dirs) { New-Item -ItemType Directory -Force -Path $d | Out-Null }

function Save-ResizedImage($srcPath, $dstPath, $w, $h, $maskCornerWatermark) {
    $srcBmp = New-Object System.Drawing.Bitmap($srcPath)
    $outBmp = New-Object System.Drawing.Bitmap($w, $h, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
    $g = [System.Drawing.Graphics]::FromImage($outBmp)
    $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
    $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
    $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
    $g.Clear([System.Drawing.Color]::Transparent)
    $g.DrawImage($srcBmp, 0, 0, $w, $h)
    if ($maskCornerWatermark) {
        # Blend out tiny Gemini star mark in bottom-right corner if opaque
        $sample = $outBmp.GetPixel($w - 48, $h - 10)
        $patchBrush = New-Object System.Drawing.SolidBrush($sample)
        $g.FillRectangle($patchBrush, $w - 46, $h - 46, 46, 46)
        $patchBrush.Dispose()
    }
    $g.Dispose()
    $srcBmp.Dispose()
    $outBmp.Save($dstPath, [System.Drawing.Imaging.ImageFormat]::Png)
    $outBmp.Dispose()
}

function Remove-PaperBackground($bmp, $x0, $y0, $w, $h, $tol) {
    # Copy region to new ARGB bitmap and flood-fill background from corners/border
    $sub = New-Object System.Drawing.Bitmap($w, $h, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
    $g = [System.Drawing.Graphics]::FromImage($sub)
    $g.DrawImage($bmp, (New-Object System.Drawing.Rectangle(0, 0, $w, $h)), (New-Object System.Drawing.Rectangle($x0, $y0, $w, $h)), [System.Drawing.GraphicsUnit]::Pixel)
    $g.Dispose()

    $rect = New-Object System.Drawing.Rectangle(0, 0, $w, $h)
    $data = $sub.LockBits($rect, [System.Drawing.Imaging.ImageLockMode]::ReadWrite, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
    $bytes = New-Object byte[] ($w * $h * 4)
    [System.Runtime.InteropServices.Marshal]::Copy($data.Scan0, $bytes, 0, $bytes.Length)

    # Sample background color from top-left pixel
    $bgB = [int]$bytes[0]; $bgG = [int]$bytes[1]; $bgR = [int]$bytes[2]
    $visited = New-Object bool[] ($w * $h)
    $q = New-Object System.Collections.Generic.Queue[int]

    for ($x = 0; $x -lt $w; $x++) {
        $q.Enqueue($x); $visited[$x] = $true
        $idxB = ($h - 1) * $w + $x
        $q.Enqueue($idxB); $visited[$idxB] = $true
    }
    for ($y = 0; $y -lt $h; $y++) {
        $idxL = $y * $w
        if (-not $visited[$idxL]) { $q.Enqueue($idxL); $visited[$idxL] = $true }
        $idxR = $y * $w + ($w - 1)
        if (-not $visited[$idxR]) { $q.Enqueue($idxR); $visited[$idxR] = $true }
    }

    while ($q.Count -gt 0) {
        $idx = $q.Dequeue()
        $off = $idx * 4
        $db = [math]::Abs([int]$bytes[$off] - $bgB)
        $dg = [math]::Abs([int]$bytes[$off+1] - $bgG)
        $dr = [math]::Abs([int]$bytes[$off+2] - $bgR)
        $dist = $dr + $dg + $db
        if ($dist -le $tol) {
            $bytes[$off+3] = 0
            $px = $idx % $w
            $py = [math]::Floor($idx / $w)
            if ($px -gt 0) { $n = $idx - 1; if (-not $visited[$n]) { $visited[$n] = $true; $q.Enqueue($n) } }
            if ($px -lt $w - 1) { $n = $idx + 1; if (-not $visited[$n]) { $visited[$n] = $true; $q.Enqueue($n) } }
            if ($py -gt 0) { $n = $idx - $w; if (-not $visited[$n]) { $visited[$n] = $true; $q.Enqueue($n) } }
            if ($py -lt $h - 1) { $n = $idx + $w; if (-not $visited[$n]) { $visited[$n] = $true; $q.Enqueue($n) } }
        } elseif ($dist -le ($tol + 24)) {
            $alpha = [int]((($dist - $tol) / 24.0) * 255)
            if ($alpha -lt $bytes[$off+3]) { $bytes[$off+3] = [byte]$alpha }
        }
    }

    [System.Runtime.InteropServices.Marshal]::Copy($bytes, 0, $data.Scan0, $bytes.Length)
    $sub.UnlockBits($data)
    return $sub
}

function Get-AlphaBounds($bmp, $x0, $y0, $cw, $ch, $inset, $stripCorner) {
    $minX = $cw; $minY = $ch; $maxX = -1; $maxY = -1
    $xEnd = $cw - $inset - 1
    $yEnd = $ch - $inset - 1
    for ($y = $inset; $y -le $yEnd; $y++) {
        for ($x = $inset; $x -le $xEnd; $x++) {
            if ($stripCorner -and $x -ge ($cw - 56) -and $y -ge ($ch - 56)) { continue }
            $a = $bmp.GetPixel($x0 + $x, $y0 + $y).A
            if ($a -gt 12) {
                if ($x -lt $minX) { $minX = $x }
                if ($x -gt $maxX) { $maxX = $x }
                if ($y -lt $minY) { $minY = $y }
                if ($y -gt $maxY) { $maxY = $y }
            }
        }
    }
    if ($maxX -lt $minX) { return $null }
    return @{ x = $minX; y = $minY; w = ($maxX - $minX + 1); h = ($maxY - $minY + 1) }
}

function Build-NormalizedSheet($srcPath, $dstPath, $cols, $rows, $maxFrames, $frameSize, $targetCharH, $refCellH, $inset, $stripCorner, $footAlign) {
    $srcBmp = New-Object System.Drawing.Bitmap($srcPath)
    $cw = [math]::Floor($srcBmp.Width / $cols)
    $ch = [math]::Floor($srcBmp.Height / $rows)
    $outRows = [math]::Ceiling($maxFrames / $cols)
    $outW = $cols * $frameSize
    $outH = $outRows * $frameSize
    $outBmp = New-Object System.Drawing.Bitmap($outW, $outH, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
    $g = [System.Drawing.Graphics]::FromImage($outBmp)
    $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
    $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
    $g.Clear([System.Drawing.Color]::Transparent)

    $scale = $targetCharH / [double]$refCellH
    $footBase = $frameSize - 10
    $idx = 0

    for ($r = 0; $r -lt $rows; $r++) {
        for ($c = 0; $c -lt $cols; $c++) {
            if ($idx -ge $maxFrames) { break }
            $x0 = $c * $cw; $y0 = $r * $ch
            $b = Get-AlphaBounds $srcBmp $x0 $y0 $cw $ch $inset $stripCorner
            if ($null -ne $b) {
                # Create clean cell copy without corner watermark or gridlines
                $dw = [math]::Round($b.w * $scale)
                $dh = [math]::Round($b.h * $scale)
                if ($dw -gt ($frameSize - 8)) {
                    $clamp = ($frameSize - 8) / [double]$dw
                    $dw = [math]::Round($dw * $clamp); $dh = [math]::Round($dh * $clamp)
                }
                $dx = $c * $frameSize + [math]::Round(($frameSize - $dw) / 2.0)
                if ($footAlign) {
                    # Preserve lift off ground relative to cell bottom
                    $cellBotGap = ($ch - $inset) - ($b.y + $b.h)
                    $scaledLift = [math]::Round([math]::Max(0, ($cellBotGap - 24)) * $scale)
                    $dy = $r * $frameSize + $footBase - $dh - $scaledLift
                } else {
                    $dy = $r * $frameSize + [math]::Round(($frameSize - $dh) / 2.0)
                }
                $srcRect = New-Object System.Drawing.Rectangle(($x0 + $b.x), ($y0 + $b.y), $b.w, $b.h)
                $dstRect = New-Object System.Drawing.Rectangle($dx, $dy, $dw, $dh)
                $g.DrawImage($srcBmp, $dstRect, $srcRect, [System.Drawing.GraphicsUnit]::Pixel)
            }
            $idx++
        }
    }
    $g.Dispose()
    $srcBmp.Dispose()
    $outBmp.Save($dstPath, [System.Drawing.Imaging.ImageFormat]::Png)
    $outBmp.Dispose()
}

function Slice-GridItems($srcPath, $outDir, $names, $cols, $rows, $outSize, $stripLastCorner) {
    $srcBmp = New-Object System.Drawing.Bitmap($srcPath)
    $cw = [math]::Floor($srcBmp.Width / $cols)
    $ch = [math]::Floor($srcBmp.Height / $rows)
    $idx = 0
    for ($r = 0; $r -lt $rows; $r++) {
        for ($c = 0; $c -lt $cols; $c++) {
            if ($idx -ge $names.Count) { break }
            $name = $names[$idx]
            $isLast = ($r -eq ($rows - 1)) -and ($c -eq ($cols - 1)) -and $stripLastCorner
            $b = Get-AlphaBounds $srcBmp ($c * $cw) ($r * $ch) $cw $ch 2 $isLast
            if ($null -ne $b) {
                $maxDim = [math]::Max($b.w, $b.h)
                $scale = ($outSize - 8) / [double]$maxDim
                $dw = [math]::Max(1, [math]::Round($b.w * $scale))
                $dh = [math]::Max(1, [math]::Round($b.h * $scale))
                $outBmp = New-Object System.Drawing.Bitmap($outSize, $outSize, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
                $g = [System.Drawing.Graphics]::FromImage($outBmp)
                $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
                $g.Clear([System.Drawing.Color]::Transparent)
                $dx = [math]::Round(($outSize - $dw) / 2.0)
                $dy = [math]::Round(($outSize - $dh) / 2.0)
                $g.DrawImage($srcBmp, (New-Object System.Drawing.Rectangle($dx, $dy, $dw, $dh)), (New-Object System.Drawing.Rectangle(($c*$cw + $b.x), ($r*$ch + $b.y), $b.w, $b.h)), [System.Drawing.GraphicsUnit]::Pixel)
                $g.Dispose()
                $outBmp.Save((Join-Path $outDir "$name.png"), [System.Drawing.Imaging.ImageFormat]::Png)
                $outBmp.Dispose()
            }
            $idx++
        }
    }
    $srcBmp.Dispose()
}

Write-Output "1/7 Extracting Batch 02 character spritesheets..."
# Reference standing height in Idle/Walk/Run is ~665px. Target standing height in 256x256 frame is 216px.
Build-NormalizedSheet "$src\Batch 02\Gemini_Generated_Image_95931f67a44c3053.png" "$dst\characters\apprentice_idle.png" 4 2 8 256 216 675 2 $false $true
Build-NormalizedSheet "$src\Batch 02\Gemini_Generated_Image_76a25583a87c5eec.png" "$dst\characters\apprentice_walk.png" 4 2 8 256 216 665 2 $false $true
Build-NormalizedSheet "$src\Batch 02\Gemini_Generated_Image_0d37bf6333265c56.png" "$dst\characters\apprentice_run.png" 4 2 8 256 216 655 2 $false $true
# Jump sheet standing frame is ~457px tall -> refCellH=457 scales jump up cleanly to match 216px!
Build-NormalizedSheet "$src\Batch 02\Gemini_Generated_Image_7178b0be88a327b0.png" "$dst\characters\apprentice_jump.png" 4 3 12 256 216 457 2 $false $true
Build-NormalizedSheet "$src\Batch 02\Gemini_Generated_Image_be21dd3d99d5accb.png" "$dst\characters\apprentice_actions.png" 4 2 8 256 216 665 2 $false $true
# Lantern sheet has 1-2px dark gridlines; inset=10 strips them cleanly; standing height ~440px
Build-NormalizedSheet "$src\Batch 02\Gemini_Generated_Image_beea5bd7e994ff6e.png" "$dst\characters\apprentice_lantern.png" 4 3 10 256 216 440 10 $false $true

# Memory Moth (centered)
Build-NormalizedSheet "$src\Batch 02\Gemini_Generated_Image_539b76e77feb664c.png" "$dst\characters\moth_fly.png" 4 2 8 192 150 560 2 $false $false

# Drowned Echo (strip corner watermark)
Build-NormalizedSheet "$src\Batch 02\Gemini_Generated_Image_36a41d3ef31e64e7.png" "$dst\characters\echo_float.png" 4 2 8 256 220 680 2 $true $false
Build-NormalizedSheet "$src\Batch 02\Gemini_Generated_Image_bef09088e9e911f2.png" "$dst\characters\echo_actions.png" 4 2 8 256 220 680 2 $true $true

Write-Output "2/7 Extracting Keeper, Apprentice & Moth portraits and Keeper poses..."
function Save-PaperCrop($srcBmp, $dstPath, $x, $y, $w, $h, $outW, $outH, $tol, $footAlign) {
    $clean = Remove-PaperBackground $srcBmp $x $y $w $h $tol
    $b = Get-AlphaBounds $clean 0 0 $w $h 1 $false
    if ($null -ne $b) {
        $scale = [math]::Min(($outW - 12) / [double]$b.w, ($outH - 12) / [double]$b.h)
        $dw = [math]::Round($b.w * $scale); $dh = [math]::Round($b.h * $scale)
        $outBmp = New-Object System.Drawing.Bitmap($outW, $outH, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
        $g = [System.Drawing.Graphics]::FromImage($outBmp)
        $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
        $g.Clear([System.Drawing.Color]::Transparent)
        $dx = [math]::Round(($outW - $dw) / 2.0)
        $dy = if ($footAlign) { $outH - 8 - $dh } else { [math]::Round(($outH - $dh) / 2.0) }
        $g.DrawImage($clean, (New-Object System.Drawing.Rectangle($dx, $dy, $dw, $dh)), (New-Object System.Drawing.Rectangle($b.x, $b.y, $b.w, $b.h)), [System.Drawing.GraphicsUnit]::Pixel)
        $g.Dispose()
        $outBmp.Save($dstPath, [System.Drawing.Imaging.ImageFormat]::Png)
        $outBmp.Dispose()
    }
    $clean.Dispose()
}

# Keeper sheet
$keeperBmp = New-Object System.Drawing.Bitmap("$src\Batch 01\Gemini_Generated_Image_a5b321f624a8b047.png")
Save-PaperCrop $keeperBmp "$dst\characters\keeper_cane.png" 175 940 340 555 256 256 58 $true
Save-PaperCrop $keeperBmp "$dst\characters\keeper_key.png" 845 940 320 555 256 256 58 $true
Save-PaperCrop $keeperBmp "$dst\characters\keeper_point.png" 1525 940 400 555 256 256 58 $true
Save-PaperCrop $keeperBmp "$dst\characters\keeper_read.png" 2235 940 290 555 256 256 58 $true
# Keeper 6 portraits
Save-PaperCrop $keeperBmp "$dst\portraits\keeper_neutral.png" 1805 95 275 315 192 192 58 $false
Save-PaperCrop $keeperBmp "$dst\portraits\keeper_sorrow.png" 2082 95 275 315 192 192 58 $false
Save-PaperCrop $keeperBmp "$dst\portraits\keeper_concerned.png" 2352 95 270 315 192 192 58 $false
Save-PaperCrop $keeperBmp "$dst\portraits\keeper_warm.png" 1805 425 275 315 192 192 58 $false
Save-PaperCrop $keeperBmp "$dst\portraits\keeper_shocked.png" 2082 425 275 315 192 192 58 $false
Save-PaperCrop $keeperBmp "$dst\portraits\keeper_stern.png" 2352 425 270 315 192 192 58 $false
$keeperBmp.Dispose()

# Apprentice portraits from Batch 01
$appBmp = New-Object System.Drawing.Bitmap("$src\Batch 01\Gemini_Generated_Image_ac6884f0847ae6b6.png")
Save-PaperCrop $appBmp "$dst\portraits\apprentice_neutral.png" 145 100 280 280 192 192 58 $false
Save-PaperCrop $appBmp "$dst\portraits\apprentice_surprised.png" 1805 300 270 290 192 192 58 $false
Save-PaperCrop $appBmp "$dst\portraits\apprentice_determined.png" 2080 300 270 290 192 192 58 $false
Save-PaperCrop $appBmp "$dst\portraits\apprentice_worried.png" 2350 300 270 290 192 192 58 $false
$appBmp.Dispose()

# Memory Moth portraits & perched pose from Batch 02
$mothRefBmp = New-Object System.Drawing.Bitmap("$src\Batch 02\Gemini_Generated_Image_db37877014699ad3.png")
Save-PaperCrop $mothRefBmp "$dst\portraits\moth_curious.png" 2060 140 280 280 192 192 55 $false
Save-PaperCrop $mothRefBmp "$dst\portraits\moth_happy.png" 2350 140 285 280 192 192 55 $false
Save-PaperCrop $mothRefBmp "$dst\portraits\moth_startled.png" 2060 440 280 285 192 192 55 $false
Save-PaperCrop $mothRefBmp "$dst\portraits\moth_glowing.png" 2350 440 285 285 192 192 55 $false
Save-PaperCrop $mothRefBmp "$dst\characters\moth_perched.png" 1650 845 480 600 192 192 55 $false
$mothRefBmp.Dispose()

# Drowned Echo portrait crop
$echoBmp = New-Object System.Drawing.Bitmap("$dst\characters\echo_float.png")
$ep = New-Object System.Drawing.Bitmap(192, 192, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
$ge = [System.Drawing.Graphics]::FromImage($ep)
$ge.DrawImage($echoBmp, (New-Object System.Drawing.Rectangle(0,0,192,192)), (New-Object System.Drawing.Rectangle(52,18,152,152)), [System.Drawing.GraphicsUnit]::Pixel)
$ge.Dispose(); $echoBmp.Dispose()
$ep.Save("$dst\portraits\echo_portrait.png", [System.Drawing.Imaging.ImageFormat]::Png); $ep.Dispose()

Write-Output "3/7 Extracting Batch 01 cinematics & Batch 05 title logo..."
Save-ResizedImage "$src\Batch 01\Gemini_Generated_Image_6981d37f52e35aad.png" "$dst\cinematics\opening_arrival.png" 1280 720 $true
Save-ResizedImage "$src\Batch 01\Gemini_Generated_Image_4da202a3d57925dc.png" "$dst\cinematics\lantern_discovery.png" 1280 720 $true
Save-ResizedImage "$src\Batch 01\Gemini_Generated_Image_e046a4e82491c9a1.png" "$dst\cinematics\keeper_memory.png" 1280 720 $true
Save-ResizedImage "$src\Batch 01\Gemini_Generated_Image_d1cc53b1967bec2d.png" "$dst\cinematics\ending_sunrise.png" 1280 720 $true

# Title logo trimmed & resized
$logoBmp = New-Object System.Drawing.Bitmap("$src\Batch 05\Gemini_Generated_Image_4a353e615a2a17f5.png")
$lb = Get-AlphaBounds $logoBmp 0 0 $logoBmp.Width $logoBmp.Height 4 $true
$lw = 900; $lh = [math]::Round($lw * $lb.h / [double]$lb.w)
$logoOut = New-Object System.Drawing.Bitmap($lw, $lh, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
$gl = [System.Drawing.Graphics]::FromImage($logoOut)
$gl.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
$gl.DrawImage($logoBmp, (New-Object System.Drawing.Rectangle(0,0,$lw,$lh)), (New-Object System.Drawing.Rectangle($lb.x,$lb.y,$lb.w,$lb.h)), [System.Drawing.GraphicsUnit]::Pixel)
$gl.Dispose(); $logoBmp.Dispose()
$logoOut.Save("$dst\ui\title_logo.png", [System.Drawing.Imaging.ImageFormat]::Png); $logoOut.Dispose()

Write-Output "4/7 Extracting Batch 03 environments (1280x720)..."
$envMap = @{
    "Gemini_Generated_Image_7cd421367ad1aba8.png" = @("ch1_shore_sky.png", $true)
    "Gemini_Generated_Image_7cd421367ad1aba8 (1).png" = @("ch1_shore_far.png", $false)
    "Gemini_Generated_Image_7cd421367ad1aba8 (2).png" = @("ch1_shore_sea.png", $false)
    "Gemini_Generated_Image_7cd421367ad1aba8 (3).png" = @("ch1_shore_ground.png", $false)
    "Gemini_Generated_Image_7cd421367ad1aba8 (4).png" = @("ch1_shore_fg.png", $false)
    "Gemini_Generated_Image_c6407b5a9f0e5de9.png" = @("ch1_shore_boat.png", $true)
    "Gemini_Generated_Image_5b549bada44cc940.png" = @("ch1_memory_chamber.png", $true)
    "Gemini_Generated_Image_6cff75aa26312a4d.png" = @("ch1_broken_pier.png", $true)
    "Gemini_Generated_Image_684df2859b1a9204.png" = @("ch2_village_dark.png", $true)
    "Gemini_Generated_Image_9fde03b0528a8ed6.png" = @("ch2_village_lit.png", $true)
    "Gemini_Generated_Image_9711f69701fcd5d5.png" = @("ch2_cottage_ext.png", $true)
    "Gemini_Generated_Image_9fbe46c090eb56a9.png" = @("ch2_keeper_study.png", $true)
    "Gemini_Generated_Image_bbf55a916f7f619c.png" = @("ch2_courtyard.png", $true)
    "Gemini_Generated_Image_aff3de529ebf87f3.png" = @("ch3_storm_terrace.png", $true)
    "Gemini_Generated_Image_6221d1320c2f0996.png" = @("ch3_bridge_broken.png", $true)
    "Gemini_Generated_Image_d524e29ac3b7b8d3.png" = @("ch3_bridge_rebuilt.png", $true)
    "Gemini_Generated_Image_1414fd25c6586ab6.png" = @("ch3_passage_sky.png", $true)
    "Gemini_Generated_Image_1414fd25c6586ab6 (1).png" = @("ch3_passage_far.png", $false)
    "Gemini_Generated_Image_1414fd25c6586ab6 (2).png" = @("ch3_passage_sea.png", $false)
    "Gemini_Generated_Image_1414fd25c6586ab6 (3).png" = @("ch3_passage_path.png", $false)
    "Gemini_Generated_Image_1414fd25c6586ab6 (4).png" = @("ch3_passage_fg.png", $false)
    "Gemini_Generated_Image_e895eba5c9b8f2ff.png" = @("ch4_approach_sky.png", $true)
    "Gemini_Generated_Image_e895eba5c9b8f2ff (1).png" = @("ch4_approach_tower.png", $false)
    "Gemini_Generated_Image_e895eba5c9b8f2ff (2).png" = @("ch4_approach_sea.png", $false)
    "Gemini_Generated_Image_e895eba5c9b8f2ff (3).png" = @("ch4_approach_path.png", $false)
    "Gemini_Generated_Image_e895eba5c9b8f2ff (4).png" = @("ch4_approach_fg.png", $false)
    "Gemini_Generated_Image_5a9a4c40d164e6a3.png" = @("ch4_exterior_full.png", $true)
    "Gemini_Generated_Image_fc027cea324dd79a.png" = @("ch4_lighthouse_door.png", $true)
    "Gemini_Generated_Image_ca270dc4e22f7587.png" = @("ch4_entry_hall.png", $true)
    "Gemini_Generated_Image_53468d206efb1747.png" = @("ch4_stairs_upper.png", $true)
    "Gemini_Generated_Image_3feb583671c23db1.png" = @("ch4_lens_room.png", $true)
}
foreach ($k in $envMap.Keys) {
    $v = $envMap[$k]
    Save-ResizedImage "$src\Batch 03\$k" "$dst\env\$($v[0])" 1280 720 $v[1]
}

Write-Output "5/7 Extracting Batch 04 props, objects & modular ruins..."
Slice-GridItems "$src\Batch 04\Gemini_Generated_Image_064b186a8346b13c.png" "$dst\objects\collectibles" @("gold_crystal","cyan_crystal","memory_orb","ornate_key","lens_shard","memory_flower","pocket_watch","moth_emblem") 4 2 128 $false
Slice-GridItems "$src\Batch 04\Gemini_Generated_Image_219a5ba15f4e62c4.png" "$dst\objects\coastal" @("fishing_net","fishing_rod","rope_coil","anchor","wooden_bucket","wall_lantern","broken_chair","rowboat","sailcloth","signpost","wicker_basket","mossy_rock") 4 3 192 $false
Slice-GridItems "$src\Batch 04\Gemini_Generated_Image_3611571c2ccb1032.png" "$dst\objects\states" @("lantern_unlit","lantern_lit","lantern_magic") 3 1 192 $false
Slice-GridItems "$src\Batch 04\Gemini_Generated_Image_5d6929559d9b6401.png" "$dst\objects\states" @("pedestal_dormant","pedestal_cyan","pedestal_gold") 3 1 192 $true
Slice-GridItems "$src\Batch 04\Gemini_Generated_Image_8bff89a9a2dc3b42.png" "$dst\objects\crates" @("crate_small","crate_large","crate_broken","crate_open","barrel_small","barrel_large","barrel_broken","crate_roped") 4 2 160 $false
Slice-GridItems "$src\Batch 04\Gemini_Generated_Image_aea2ac267ee22f50.png" "$dst\objects\mechanisms" @("shrine_cyan","shrine_gold","cage_locked","cage_unlocked","tripod_lantern","compass_seal","hand_switch","gear_emblem") 4 2 192 $false
Slice-GridItems "$src\Batch 04\Gemini_Generated_Image_af0f5850847c2c2f.png" "$dst\objects\ruins" @("ledge_short","bridge_slab","bridge_broken","pillar_tall","pillar_broken","arch_ruin","rune_cube","stone_steps","stone_wall","pillar_base") 5 2 192 $false
Slice-GridItems "$src\Batch 04\Gemini_Generated_Image_e7c4438c98bd07c2.png" "$dst\objects\mech_parts" @("gear_large","gear_small","valve_wheel","ratchet_lever","brass_crank","pressure_gauge","s_crank","gear_broken","pulley_hook","fresnel_shard") 5 2 160 $false

# 5 Doors (horizontal uneven spacing)
$doorBmp = New-Object System.Drawing.Bitmap("$src\Batch 04\Gemini_Generated_Image_a9269097b7748205.png")
$doorNames = @("door_plank","door_lighthouse","door_stone_rune","door_study","door_clockwork")
$doorRanges = @(@(50,530), @(545,1070), @(1090,1640), @(1650,2140), @(2150,2670))
for ($i=0; $i -lt 5; $i++) {
    $rx0 = $doorRanges[$i][0]; $rw = $doorRanges[$i][1] - $rx0
    $b = Get-AlphaBounds $doorBmp $rx0 0 $rw $doorBmp.Height 2 $false
    if ($null -ne $b) {
        $outBmp = New-Object System.Drawing.Bitmap(192, 256, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
        $g = [System.Drawing.Graphics]::FromImage($outBmp)
        $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
        $g.Clear([System.Drawing.Color]::Transparent)
        $scale = [math]::Min(180 / [double]$b.w, 244 / [double]$b.h)
        $dw = [math]::Round($b.w * $scale); $dh = [math]::Round($b.h * $scale)
        $dx = [math]::Round((192 - $dw) / 2.0); $dy = 250 - $dh
        $g.DrawImage($doorBmp, (New-Object System.Drawing.Rectangle($dx,$dy,$dw,$dh)), (New-Object System.Drawing.Rectangle(($rx0+$b.x),$b.y,$b.w,$b.h)), [System.Drawing.GraphicsUnit]::Pixel)
        $g.Dispose()
        $outBmp.Save("$dst\objects\doors\$($doorNames[$i]).png", [System.Drawing.Imaging.ImageFormat]::Png)
        $outBmp.Dispose()
    }
}
$doorBmp.Dispose()

Write-Output "6/7 Extracting Batch 04 VFX sequences..."
Build-NormalizedSheet "$src\Batch 04\Gemini_Generated_Image_f56abff5359d0a9e.png" "$dst\vfx\memory_ring.png" 4 2 8 256 230 680 2 $false $false
Build-NormalizedSheet "$src\Batch 04\Gemini_Generated_Image_cd0a5daeca460b6b.png" "$dst\vfx\beacon_flare.png" 4 2 8 256 230 680 2 $true $false
Build-NormalizedSheet "$src\Batch 04\Gemini_Generated_Image_bc0ff7719f341313.png" "$dst\vfx\gear_reconstruct.png" 4 3 12 224 196 540 2 $false $false
Build-NormalizedSheet "$src\Batch 04\Gemini_Generated_Image_2c8cac8428e10a45.png" "$dst\vfx\gear_dissolve.png" 4 2 8 224 196 680 2 $false $false
Slice-GridItems "$src\Batch 04\Gemini_Generated_Image_6c0841ed63915bb1.png" "$dst\vfx" @("fx_rain_light","fx_rain_heavy","fx_wave","fx_gold_dust","fx_gold_swirl","fx_cyan_sparkle","fx_mist","fx_splash","fx_lightning","fx_petals") 5 2 192 $false

Write-Output "7/7 Extracting Batch 05 UI Icons (24)..."
$iconNames = @(
    "icon_lantern","icon_crystal","icon_shards","icon_key","icon_door","icon_gear",
    "icon_map","icon_backpack","icon_journal","icon_shrine","icon_interact","icon_walk",
    "icon_jump","icon_settings","icon_sfx","icon_music","icon_pause","icon_play",
    "icon_resume","icon_restart","icon_locked","icon_unlocked","icon_check","icon_waypoint"
)
Slice-GridItems "$src\Batch 05\Gemini_Generated_Image_426adfa75d520b7a.png" "$dst\ui\icons" $iconNames 6 4 128 $true

Write-Output "ALL ASSET EXTRACTION COMPLETE!"
