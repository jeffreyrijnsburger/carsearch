# Publishes carsearch.zip as its own IIS site. Touches no other site. Safe to run again for an update.
$ErrorActionPreference = 'Stop'
$name = 'Carsearch'; $hostName = 'carsearch.infamust.com'; $root = 'C:\inetpub\Carsearch'
$stamp = Get-Date -Format 'yyyyMMdd-HHmmss'; $release = Join-Path $root "releases\$stamp"
$status = [ordered]@{ done = $false; success = $false; stage = 'preflight' }
function Save { $status | ConvertTo-Json -Depth 5 | Set-Content -LiteralPath (Join-Path $PSScriptRoot 'status.json') -Encoding UTF8 }
function Stage($s) { $status.stage = $s; Save }
try {
    Save
    $me = New-Object Security.Principal.WindowsPrincipal([Security.Principal.WindowsIdentity]::GetCurrent())
    if (-not $me.IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)) { throw 'Not elevated.' }
    Import-Module WebAdministration
    $status.os = (Get-CimInstance Win32_OperatingSystem).Caption
    $status.rewrite = [bool](Get-WebGlobalModule -Name RewriteModule -ErrorAction SilentlyContinue)
    $status.static = [bool](Get-WebGlobalModule -Name StaticFileModule -ErrorAction SilentlyContinue)
    if (-not $status.static) { throw 'IIS static content is not installed.' }
    $site = Get-Website | Where-Object { $_.Name -eq $name }
    if ($site -and $site.PhysicalPath -notlike "$root\*") { throw "A different site called $name exists." }
    $taken = Get-Website | Where-Object { $_.Name -ne $name } | Where-Object { $_.Bindings.Collection.bindingInformation -match ":$([regex]::Escape($hostName))$" }
    if ($taken) { throw 'The host name is already bound to another site.' }
    $status.update = [bool]$site

    Stage 'copy'
    New-Item -ItemType Directory -Path $release -Force | Out-Null
    $zip = Join-Path $root 'carsearch.zip'
    Copy-Item -LiteralPath (Join-Path $PSScriptRoot 'carsearch.zip') -Destination $zip -Force
    $want = (Get-Content -LiteralPath (Join-Path $PSScriptRoot 'carsearch.sha256') -Raw).Trim()
    if ((Get-FileHash -LiteralPath $zip -Algorithm SHA256).Hash -ne $want) { throw 'Package checksum does not match.' }
    Expand-Archive -LiteralPath $zip -DestinationPath $release
    Remove-Item -LiteralPath $zip

    function Add-HttpsRedirect {
        if (-not $status.rewrite) { return }
        $file = Join-Path $release 'web.config'
        $xml = [IO.File]::ReadAllText($file)
        $rule = '<rewrite><rules><rule name="https" stopProcessing="true"><match url="(.*)" /><conditions><add input="{HTTPS}" pattern="off" /><add input="{REQUEST_URI}" pattern="^/\.well-known/acme-challenge/" negate="true" /></conditions><action type="Redirect" url="https://' + $hostName + '/{R:1}" redirectType="Permanent" /></rule></rules></rewrite>'
        $at = $xml.IndexOf('</system.webServer>')
        [IO.File]::WriteAllText($file, $xml.Insert($at, $rule))
        $status.redirect = $true
    }

    Stage 'iis'
    if ($site) {
        if (Get-WebBinding -Name $name -Protocol https) { Add-HttpsRedirect }
        Set-ItemProperty "IIS:\Sites\$name" -Name physicalPath -Value $release
    } else {
        if (-not (Test-Path "IIS:\AppPools\$name")) { New-WebAppPool -Name $name | Out-Null }
        Set-ItemProperty "IIS:\AppPools\$name" -Name managedRuntimeVersion -Value ''
        New-Website -Name $name -Port 80 -HostHeader $hostName -PhysicalPath $release -ApplicationPool $name | Out-Null
    }
    & icacls.exe $root /grant "IIS AppPool\${name}:(OI)(CI)RX" /grant '*S-1-5-17:(OI)(CI)RX' | Out-Null
    if ($LASTEXITCODE -ne 0) { throw 'Could not grant read access.' }
    $status.siteId = (Get-Website | Where-Object { $_.Name -eq $name }).Id

    # The privacy page promises that no visitor log is kept.
    Stage 'visitor log'
    $status.visitorLogBefore = [bool](Get-ItemProperty "IIS:\Sites\$name" -Name logFile.enabled).Value
    Set-ItemProperty "IIS:\Sites\$name" -Name logFile.enabled -Value $false
    $status.visitorLog = [bool](Get-ItemProperty "IIS:\Sites\$name" -Name logFile.enabled).Value
    if ($status.visitorLog) { throw 'The visitor log could not be turned off.' }
    $logs = [Environment]::ExpandEnvironmentVariables((Get-ItemProperty "IIS:\Sites\$name" -Name logFile.directory).Value)
    $status.oldLogs = @(Get-ChildItem -LiteralPath (Join-Path $logs "W3SVC$($status.siteId)") -ErrorAction SilentlyContinue | ForEach-Object { "$($_.Name) $($_.Length) bytes" })

    if (-not (Get-WebBinding -Name $name -Protocol https)) {
        Stage 'local check'
        Start-Sleep -Milliseconds 800
        $page = Invoke-WebRequest -Uri 'http://127.0.0.1/' -Headers @{ Host = $hostName } -UseBasicParsing -TimeoutSec 30
        if ($page.Content -notmatch '<title>Carsearch') { throw 'The new site does not answer with the right page.' }

        Stage 'certificate'
        $wacs = @('C:\win-acme\wacs.exe', 'C:\Program Files\win-acme\wacs.exe') + @(Get-ScheduledTask -ErrorAction SilentlyContinue | Where-Object TaskName -match 'win-acme' | ForEach-Object { $_.Actions.Execute }) | Where-Object { $_ -and (Test-Path -LiteralPath $_) } | Select-Object -First 1
        if (-not $wacs) { throw 'win-acme not found.' }
        $status.wacs = $wacs
        $a = @('--baseuri', 'https://acme-v02.api.letsencrypt.org/directory', '--source', 'iis', '--siteid', "$($status.siteId)", '--host', $hostName, '--validation', 'selfhosting', '--installation', 'iis', '--installationsiteid', "$($status.siteId)", '--notaskscheduler', '--accepttos')
        Push-Location (Split-Path -Parent $wacs)
        $ErrorActionPreference = 'Continue'
        try { $log = & $wacs @a 2>&1 | Out-String; $code = $LASTEXITCODE } finally { Pop-Location; $ErrorActionPreference = 'Stop' }
        $status.acmeExit = $code
        $status.acmeLog = ($log -split "`r?`n" | Where-Object { $_.Trim() } | Select-Object -Last 14)
        if ($code -ne 0 -or -not (Get-WebBinding -Name $name -Protocol https)) { throw 'No certificate was installed.' }
        Add-HttpsRedirect
    }
    $status.renewTasks = @(Get-ScheduledTask -ErrorAction SilentlyContinue | Where-Object { $_.TaskName -match 'acme|wacs|cert' -and $_.TaskPath -eq '\' -or ($_.Actions.Execute -match 'wacs') } | ForEach-Object { "$($_.TaskName) | $($_.State) | $($_.Actions.Arguments) | next $((Get-ScheduledTaskInfo $_).NextRunTime)" })
    $status.bindings = @(Get-WebBinding -Name $name | ForEach-Object { "$($_.protocol) $($_.bindingInformation)" })
    $status.path = $release
    Get-ChildItem -LiteralPath (Join-Path $root 'releases') -Directory | Sort-Object Name -Descending | Select-Object -Skip 3 | Remove-Item -Recurse -Force
    $status.success = $true; $status.stage = 'done'
} catch { $status.error = $_.Exception.Message }
$status.done = $true
Save
