# devserver.ps1 — 프로젝트 폴더를 http://localhost:8765/ 로 여는 작은 개발 서버
# 사용법 (프로젝트 폴더에서):  powershell -ExecutionPolicy Bypass -File tools\devserver.ps1
#   게임:      http://localhost:8765/index.html
#   도트 변환기: http://localhost:8765/tools/pixelizer.html  ([📁 assets에 바로 저장] 버튼 사용 가능)
# 저장은 assets/ 폴더 안의 .png 파일만 허용합니다. 이 컴퓨터(localhost)에서만 접속됩니다.
param([int]$Port = 8765)

$root = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$assets = Join-Path $root 'assets'
$mime = @{ '.html'='text/html; charset=utf-8'; '.js'='text/javascript; charset=utf-8'; '.css'='text/css; charset=utf-8';
           '.png'='image/png'; '.jpg'='image/jpeg'; '.jpeg'='image/jpeg'; '.webp'='image/webp'; '.gif'='image/gif';
           '.json'='application/json'; '.md'='text/plain; charset=utf-8'; '.txt'='text/plain; charset=utf-8' }

$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add("http://localhost:$Port/")
$listener.Start()
Write-Host "개발 서버 실행 중: http://localhost:$Port/  (끄려면 Ctrl+C)"

function Send-Text($res, [int]$code, [string]$text) {
  $b = [Text.Encoding]::UTF8.GetBytes($text)
  $res.StatusCode = $code; $res.ContentType = 'text/plain; charset=utf-8'
  $res.OutputStream.Write($b, 0, $b.Length)
}

try {
  while ($listener.IsListening) {
    $ctx = $listener.GetContext()
    $req = $ctx.Request; $res = $ctx.Response
    try {
      $res.Headers.Add('Cache-Control', 'no-store')
      $rel = [Uri]::UnescapeDataString($req.Url.AbsolutePath).TrimStart('/')
      if ($req.HttpMethod -eq 'POST' -and $rel -eq '__save') {
        $p = $req.QueryString['path']
        if (-not $p -or $p -notmatch '^assets/[A-Za-z0-9_/\-]+\.png$' -or $p.Contains('..')) { Send-Text $res 400 "저장 경로가 올바르지 않음: $p"; continue }
        $full = [IO.Path]::GetFullPath((Join-Path $root $p))
        if (-not $full.StartsWith($assets + [IO.Path]::DirectorySeparatorChar)) { Send-Text $res 400 "assets 밖에는 저장할 수 없음"; continue }
        $ms = New-Object IO.MemoryStream
        $req.InputStream.CopyTo($ms)
        $bytes = $ms.ToArray()
        if ($bytes.Length -lt 8 -or $bytes[0] -ne 0x89 -or $bytes[1] -ne 0x50) { Send-Text $res 400 "PNG 파일이 아님"; continue }
        New-Item -ItemType Directory -Force (Split-Path $full) | Out-Null
        [IO.File]::WriteAllBytes($full, $bytes)
        Send-Text $res 200 "$p 저장 ($($bytes.Length) B)"
        continue
      }
      if ($rel -eq '') { $rel = 'index.html' }
      $full = [IO.Path]::GetFullPath((Join-Path $root $rel))
      if (-not $full.StartsWith($root) -or -not (Test-Path $full -PathType Leaf)) { Send-Text $res 404 "없음: $rel"; continue }
      $ext = [IO.Path]::GetExtension($full).ToLower()
      $res.ContentType = if ($mime.ContainsKey($ext)) { $mime[$ext] } else { 'application/octet-stream' }
      $b = [IO.File]::ReadAllBytes($full)
      $res.OutputStream.Write($b, 0, $b.Length)
    } catch {
      try { Send-Text $res 500 $_.Exception.Message } catch {}
    } finally {
      try { $res.Close() } catch {}
    }
  }
} finally {
  $listener.Stop()
}
