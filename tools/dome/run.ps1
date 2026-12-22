param($keys,$size=480,$spp=16,$total=60,$frames=((0..59) -join ','))   # 例：pwsh run.ps1 'mill+sea'　試し描き：pwsh run.ps1 'mill' 360 12 60 '0,22'
foreach($k in $keys.Split('+')){
 New-Item -ItemType Directory -Force "$PSScriptRoot\$k" | Out-Null
 $p=Start-Process "C:\Program Files\Blender Foundation\Blender 5.1\blender.exe" -ArgumentList "--background --factory-startup -t 3 --python dome.py -- $k/ $size $spp $total $frames $k" -NoNewWindow -PassThru -RedirectStandardOutput "$PSScriptRoot\$k.log" -RedirectStandardError "$PSScriptRoot\$k.err" -WorkingDirectory $PSScriptRoot
 try{$p.PriorityClass='BelowNormal'}catch{}; $p.WaitForExit()
 "$k frames=$((Select-String -Path "$PSScriptRoot\$k.log" -Pattern '^FRAME').Count)"; Select-String -Path "$PSScriptRoot\$k.err","$PSScriptRoot\$k.log" -Pattern 'Error|line \d+, in' | ForEach-Object Line
}
