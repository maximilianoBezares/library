param(
    [ValidateSet(10, 100)][int]$Concurrency,
    [ValidateSet('localhost', '127.0.0.1', '::1')][string]$JmeterHost = 'localhost',
    [Parameter(Mandatory)][string]$Output,
    [int]$Duration = 60,
    [switch]$Diagnostic
)

$ErrorActionPreference = 'Stop'
if (Test-Path -LiteralPath $Output) { throw "Evidence already exists at $Output" }
if (netstat -ano | Select-String ':(7070|50051)\s+.*LISTENING') { throw 'Port 7070 or 50051 is occupied.' }
$repo = (Get-Location).Path
New-Item -ItemType Directory -Path $Output | Out-Null
$javaPid = $null
$env:DB_URL = 'jdbc:sqlite:database-bench.db'
$app = Join-Path $repo 'build/install/library/bin/library.bat'
$commands = Join-Path $Output 'commands.txt'

function Log-Command([string]$Line) {
    Add-Content -LiteralPath $commands -Value $Line -Encoding utf8
}

function Invoke-Native([string]$File, [string]$Arguments, [string]$Label) {
    Log-Command "$File $Arguments"
    $p = Start-Process -FilePath $File -ArgumentList $Arguments -WorkingDirectory $repo -WindowStyle Hidden -PassThru -RedirectStandardOutput "$Output/$Label.stdout.log" -RedirectStandardError "$Output/$Label.stderr.log"
    $p.WaitForExit()
}

function Invoke-Ab([int]$Requests, [string]$Label) {
    Invoke-Native 'C:\Apache24\bin\ab.exe' ('-k -n ' + $Requests + ' -c ' + $Concurrency + ' -H "Accept-Encoding: gzip" http://localhost:7070/books') $Label
    $out = Get-Content -LiteralPath "$Output/$Label.stdout.log" -Raw
    if ($out -notmatch "(?m)^Complete requests:\s+$Requests\s*$" -or $out -notmatch '(?m)^Failed requests:\s+0\s*$' -or $out -match '(?m)^Non-2xx responses:\s+[1-9]') {
        throw "AB did not complete $Requests requests without errors. See $Label.stdout.log."
    }
    Write-Host "$Label complete=$Requests failed=0"
}

function Invoke-Jmeter([string]$Label, [bool]$Dashboard) {
    $jtl = "$Output/$Label.jtl"
    $args = "C:\JMeter\bin\jmeter.bat -n -t docs/bench/library.jmx -Jthreads=$Concurrency -Jramp=0 -Jduration=$Duration -Jhost=$JmeterHost -l $jtl -j $Output/$Label.jmeter.log"
    if ($Dashboard) { $args += " -e -o $Output/$Label-report" }
    Invoke-Native $env:ComSpec "/d /c $args" $Label
    if (!(Test-Path -LiteralPath $jtl)) { throw "JMeter did not write $jtl." }
    $rows = @(Import-Csv -LiteralPath $jtl)
    $books = @($rows | Where-Object label -eq 'GET /books')
    $bad = @($rows | Where-Object success -ne 'true')
    $bookBad = @($books | Where-Object success -ne 'true')
    $errors = ($bad | Group-Object responseCode | ForEach-Object { "$($_.Count) $($_.Name)" }) -join ', '
    $line = "$Label all=$($rows.Count) errors=$($bad.Count) books=$($books.Count) bookErrors=$($bookBad.Count) $errors"
    Add-Content -LiteralPath "$Output/validity.txt" -Value $line -Encoding utf8
    Write-Host $line
    if ($rows.Count -eq 0 -or $books.Count -eq 0 -or ($Dashboard -and !(Test-Path -LiteralPath "$Output/$Label-report/statistics.json"))) { throw "Incomplete JMeter evidence for $Label." }
    return [bool]($bad.Count -eq 0)
}

function Test-BooksPage {
    $chrome = 'C:\Program Files\Google\Chrome\Application\chrome.exe'
    $profile = Join-Path $env:TEMP ('library-stage4-chrome-' + [guid]::NewGuid())
    $dom = Join-Path $profile 'dom.html'
    New-Item -ItemType Directory -Path $profile | Out-Null
    $args = '--headless --disable-gpu --no-first-run --user-data-dir="' + $profile + '\profile" --dump-dom --timeout=20000 --virtual-time-budget=10000 http://localhost:7070/'
    Log-Command "$chrome $args"
    $browser = Start-Process -FilePath $chrome -ArgumentList $args -WindowStyle Hidden -PassThru -RedirectStandardOutput $dom -RedirectStandardError "$Output/browser.stderr.log"
    if (!$browser.WaitForExit(30000)) {
        $browser.Kill()
        throw 'The isolated browser did not return the rendered page.'
    }
    $html = Get-Content -LiteralPath $dom -Raw
    $books = [regex]::Match($html, '(?s)<tbody id="books-body">(.*?)</tbody>').Groups[1].Value
    $count = [regex]::Matches($books, '<tr(?:\s|>)').Count
    $total = [regex]::Match($html, 'id="stat-books">([^<]+)').Groups[1].Value
    "Rendered book rows=$count; catalog total=$total" | Set-Content -LiteralPath "$Output/browser-books.txt"
    if ($count -ne 100 -or $total -ne '10000') { throw "Unexpected rendered books: rows=$count total=$total." }
}

try {
    Log-Command "DB_URL=$env:DB_URL $app"
    $launcher = Start-Process -FilePath $app -WorkingDirectory $repo -WindowStyle Hidden -PassThru -RedirectStandardOutput "$Output/server.stdout.log" -RedirectStandardError "$Output/server.stderr.log"
    $ready = $false
    for ($i = 0; $i -lt 25; $i++) {
        Start-Sleep -Seconds 1
        $listener = netstat -ano | Select-String ':7070\s+.*LISTENING\s+(\d+)\s*$' | Select-Object -First 1
        if ($listener) {
            $javaPid = [int]$listener.Matches[0].Groups[1].Value
            try {
                $r = Invoke-WebRequest -Uri 'http://localhost:7070/books?page=1&size=1' -TimeoutSec 2 -UseBasicParsing
                $p = $r.Content | ConvertFrom-Json
                if ($r.StatusCode -eq 200 -and @($p.items).Count -eq 1 -and $p.total -eq 10000) { $ready = $true; break }
            } catch {}
        }
        if ($launcher.HasExited -and !$listener) { break }
    }
    if (!$ready) { throw "Server did not become ready. See $Output/server.*.log." }
    "HTTP 200, total=10000, PID=$javaPid" | Set-Content -LiteralPath "$Output/server-ready.txt"
    & jps.exe -lv | Set-Content -LiteralPath "$Output/jps-lv.txt"
    if ($Diagnostic) {
        $valid = Invoke-Jmeter "diagnostic-c$Concurrency" $true
        if (!$valid) { exit 2 }
    } elseif ($Concurrency -eq 10) {
        $browserCheck = $true
        try {
            Test-BooksPage
        } catch {
            $browserCheck = $false
            $_.Exception.Message | Set-Content -LiteralPath "$Output/browser-check-error.txt"
            Write-Host $_.Exception.Message
        }
        $valid = Invoke-Jmeter 'verification-c10' $true
        if (!$valid -or !$browserCheck) { exit 2 }
    } else {
        Invoke-Ab 500 'warmup-ab'
        $warmValid = Invoke-Jmeter 'warmup-jmeter' $false
        if (!$warmValid) { Write-Host 'Discarded warm-up had connection errors.' }
        $count = 0
        for ($attempt = 1; $attempt -le 5; $attempt++) {
            if (Invoke-Jmeter "jmeter-c100-attempt$attempt" $true) { $count++ }
            if ($count -eq 3) { break }
            if ($attempt -eq 2 -and $count -eq 0) { break }
        }
        if ($count -ne 3) { throw "Only $count valid measured JMeter runs." }
        foreach ($run in 1..3) { Invoke-Ab 2000 "ab-books-c100-run$run" }
    }
} finally {
    if ($javaPid) { Stop-Process -Id $javaPid -ErrorAction SilentlyContinue }
    if ($launcher -and !$launcher.HasExited) { Stop-Process -Id $launcher.Id -ErrorAction SilentlyContinue }
}
